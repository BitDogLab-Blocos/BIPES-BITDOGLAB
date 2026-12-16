# BitDogLab Wireless Boot (Raspberry Pi Pico W - CYW43439)
# Save this file in the board root directory as: boot.py
import framebuf
import json
import machine
import micropython
import os
import select
import sys
import time
import ubinascii
from machine import I2C, Pin

try:
    import bluetooth
except ImportError:
    bluetooth = None

NUS_UUID = bluetooth.UUID("6E400001-B5A3-F393-E0A9-E50E24DCCA9E") if bluetooth else None
RX_UUID = bluetooth.UUID("6E400002-B5A3-F393-E0A9-E50E24DCCA9E") if bluetooth else None
TX_UUID = bluetooth.UUID("6E400003-B5A3-F393-E0A9-E50E24DCCA9E") if bluetooth else None

CFG_FILE = "ble_config.json"
WAIT_MS = 10000
UPLOAD_WAIT_MS = 30000

# RP2040 SCRATCH1 register: cleared on power-on/hard reset, preserved on soft_reset (Ctrl+D).
# _BOOT_MAGIC   -> normal soft reboot (Thonny / BIPES USB): skip boot window.
# _UPLOAD_MAGIC -> woken by background BLE IRQ: enter immediate upload mode.
_SCRATCH1 = 0x40058010
_BOOT_MAGIC = 0x317D0601
_UPLOAD_MAGIC = 0x317D0602

# Keep background BLE references alive while main.py runs
_BG_BLE = None


def get_board_name():
    code = ubinascii.hexlify(machine.unique_id()[-2:]).decode().upper()
    return "BitDogLab-" + code


def detect_i2c():
    # Probes V7 (GP3/GP2) first, then V6 (GP15/GP14)
    for scl, sda in ((3, 2), (15, 14)):
        try:
            i2c = I2C(1, scl=Pin(scl), sda=Pin(sda), freq=100000)
            found = i2c.scan()
            if 0x3C in found:
                return i2c, 0x3C
            if 0x3D in found:
                return i2c, 0x3D
        except Exception:
            pass
    return None, None


def load_display_mode():
    try:
        with open(CFG_FILE, "r") as f:
            mode = json.load(f).get("display", "SMALL")
            return "LARGE" if mode == "LARGE" else "SMALL"
    except Exception:
        return "SMALL"


def save_display_mode(mode):
    try:
        with open(CFG_FILE, "w") as f:
            json.dump({"display": mode}, f)
    except Exception:
        pass


class OledBoot:
    def __init__(self, i2c, addr, mode):
        self.i2c = i2c
        self.addr = addr
        self.mode = mode
        self.w = 128
        self.h = 128 if mode == "LARGE" else 64
        self.pages = self.h // 8
        self.buf = bytearray(self.pages * self.w)
        self.fb = framebuf.FrameBuffer(self.buf, self.w, self.h, framebuf.MONO_VLSB)
        self._init_hw()

    def _cmd(self, seq):
        self.i2c.writeto(self.addr, b"\x00" + bytes(seq))

    def _init_hw(self):
        if self.mode == "LARGE":
            # SH1107 128x128 (rotate=90)
            self._cmd([
                0xAE, 0xA8, 0x7F, 0x20, 0xB0,
                0xAD, 0x81, 0xD5, 0x50, 0xDB, 0x35,
                0xD9, 0x22, 0x81, 0x80, 0xA6,
                0xD3, 0x00, 0xA0, 0xC0, 0xAF,
            ])
        else:
            # SSD1306 128x64
            self._cmd([
                0xAE, 0x20, 0x00, 0x40, 0xA1, 0xA8, 0x3F,
                0xC8, 0xD3, 0x00, 0xDA, 0x12, 0xD5, 0x80,
                0xD9, 0xF1, 0xDB, 0x30, 0x81, 0xFF, 0xA4,
                0xA6, 0x8D, 0x14, 0xAF,
            ])

    def show(self):
        mv = memoryview(self.buf)
        for p in range(self.pages):
            if self.mode == "LARGE":
                self._cmd([0xB0 | p, 0x00, 0x10])
            else:
                self._cmd([0x21, 0, 127, 0x22, p, p])
            self.i2c.writeto(self.addr, b"\x40" + bytes(mv[p * 128:(p + 1) * 128]))

    def draw(self, name, status, secs=None):
        self.fb.fill(0)
        large = self.mode == "LARGE"
        y = 14 if large else 2
        step = 20 if large else 13
        self.fb.text("BLUETOOTH v2", 16, y, 1)
        x_name = max(0, (128 - len(name) * 8) // 2)
        self.fb.text(name, x_name, y + step, 1)
        self.fb.text(status[:16], 4, y + step * 2, 1)
        if secs is not None:
            self.fb.text("Main em %ds" % secs, 20, y + step * 3, 1)
        self.fb.text("A:Main  B:Tela", 8, self.h - 10, 1)
        self.show()

    def clear(self):
        self.fb.fill(0)
        self.show()


def _replace_main():
    try:
        os.rename("main.tmp", "main.py")
    except OSError:
        try:
            os.remove("main.py")
        except OSError:
            pass
        os.rename("main.tmp", "main.py")


def _install_background_ble(ble, tx_h, rx_h, adv_data, resp_data):
    global _BG_BLE
    _mem32 = machine.mem32
    _WDT = machine.WDT
    _reset = machine.reset
    bg = {"conn": None, "rebooting": False}

    def re_advertise(_):
        if not bg["rebooting"]:
            try:
                ble.gap_advertise(150_000, adv_data=adv_data, resp_data=resp_data)
            except Exception:
                pass

    def bg_irq(event, data):
        if event == 1:  # _IRQ_CENTRAL_CONNECT
            bg["conn"] = data[0]
        elif event == 2:  # _IRQ_CENTRAL_DISCONNECT
            bg["conn"] = None
            if not bg["rebooting"]:
                try:
                    micropython.schedule(re_advertise, 0)
                except Exception:
                    pass
        elif event == 3:  # _IRQ_GATTS_WRITE
            conn_h, attr_h = data
            if attr_h != rx_h:
                return
            chunk = ble.gatts_read(rx_h)
            if chunk and (chunk.startswith(b"BEGIN:") or chunk.startswith(b"WAKE")):
                bg["rebooting"] = True
                try:
                    ble.gatts_notify(conn_h, tx_h, b"REBOOTING\n")
                except Exception:
                    pass
                try:
                    ble.gap_advertise(None)
                except Exception:
                    pass
                try:
                    _mem32[_SCRATCH1] = _UPLOAD_MAGIC
                except Exception:
                    pass
                try:
                    # Hardware watchdog forces a guaranteed RP2040 reset in 350 ms
                    # after REBOOTING is transmitted, independent of main.py/REPL.
                    _WDT(timeout=350)
                except Exception:
                    _reset()

    ble.irq(bg_irq)
    try:
        ble.gap_advertise(150_000, adv_data=adv_data, resp_data=resp_data)
    except Exception:
        pass
    _BG_BLE = (ble, bg, bg_irq, re_advertise)


def start_ble_boot():
    if bluetooth is None:
        return

    # Enable Ctrl+C (0x03) KeyboardInterrupt during boot.py so WebSerial/BIPES
    # can interrupt the boot window immediately without waiting 10s.
    try:
        micropython.kbd_intr(3)
    except Exception:
        pass

    btn_a = Pin(5, Pin.IN, Pin.PULL_UP)
    btn_b = Pin(6, Pin.IN, Pin.PULL_UP)

    upload_wakeup = False
    try:
        scratch = machine.mem32[_SCRATCH1]
        if scratch == _UPLOAD_MAGIC:
            upload_wakeup = True
        elif scratch == _BOOT_MAGIC and btn_b.value() != 0:
            return
        machine.mem32[_SCRATCH1] = _BOOT_MAGIC
    except Exception:
        pass

    usb_poll = None
    try:
        usb_poll = select.poll()
        usb_poll.register(sys.stdin, select.POLLIN)
    except Exception:
        usb_poll = None

    name = get_board_name()
    i2c, addr = detect_i2c()
    mode = load_display_mode()
    oled = None
    if i2c is not None:
        try:
            oled = OledBoot(i2c, addr, mode)
        except Exception:
            oled = None

    has_main = "main.py" in os.listdir()

    ble = bluetooth.BLE()
    ble.active(True)
    ((tx_h, rx_h),) = ble.gatts_register_services((
        (
            NUS_UUID,
            (
                (TX_UUID, bluetooth.FLAG_NOTIFY),
                (RX_UUID, bluetooth.FLAG_WRITE | bluetooth.FLAG_WRITE_NO_RESPONSE),
            ),
        ),
    ))
    ble.gatts_set_buffer(rx_h, 512, True)

    adv_data = b"\x02\x01\x06" + bytes([len(name) + 1, 0x09]) + name.encode()
    resp_data = bytes([17, 0x07]) + bytes(NUS_UUID)

    rx_queue = []
    state = {
        "conn": None,
        "disconnected": False,
        "file": None,
        "expected": 0,
        "got": 0,
        "done": False,
    }

    def notify(msg):
        if state["conn"] is not None:
            try:
                ble.gatts_notify(state["conn"], tx_h, msg)
            except Exception:
                pass

    def on_irq(event, data):
        if event == 1:  # _IRQ_CENTRAL_CONNECT
            state["conn"] = data[0]
        elif event == 2:  # _IRQ_CENTRAL_DISCONNECT
            state["conn"] = None
            state["disconnected"] = True
        elif event == 3:  # _IRQ_GATTS_WRITE
            _, attr_h = data
            if attr_h != rx_h:
                return
            chunk = ble.gatts_read(rx_h)
            if chunk:
                rx_queue.append(bytes(chunk))

    def advertise():
        ble.gap_advertise(100_000, adv_data=adv_data, resp_data=resp_data)

    ble.irq(on_irq)
    advertise()
    print("[BLE v2] Pronto:", name, "| Display:", mode, "| UploadWakeup:", upload_wakeup)

    wait_ms = UPLOAD_WAIT_MS if upload_wakeup else WAIT_MS
    deadline = time.ticks_add(time.ticks_ms(), wait_ms)
    last_sec = -1
    last_pct = -2
    last_b = 0
    interrupted_by_usb = False

    try:
        while not state["done"]:
            if usb_poll is not None and usb_poll.poll(0):
                ch = sys.stdin.read(1)
                if ch in ("\x03", "\x01", "\x04"):
                    interrupted_by_usb = True
                    break

            now = time.ticks_ms()

            if state["disconnected"]:
                state["disconnected"] = False
                if state["file"] is not None:
                    state["file"].close()
                    state["file"] = None
                    try:
                        os.remove("main.tmp")
                    except OSError:
                        pass
                state["expected"] = 0
                state["got"] = 0
                last_pct = -2
                if not state["done"]:
                    advertise()
                    deadline = time.ticks_add(now, wait_ms)
                    last_sec = -1

            while rx_queue:
                chunk = rx_queue.pop(0)
                if state["file"] is None:
                    if chunk.startswith(b"WAKE"):
                        notify(b"READY\n")
                        continue
                    if chunk.startswith(b"BEGIN:"):
                        nl = chunk.find(b"\n")
                        header = chunk[:nl] if nl != -1 else chunk
                        rest = chunk[nl + 1:] if nl != -1 else b""
                        try:
                            state["expected"] = int(header.split(b":")[1].strip())
                        except Exception:
                            notify(b"ERR\n")
                            continue
                        state["got"] = 0
                        state["file"] = open("main.tmp", "wb")
                        notify(b"READY\n")
                        if rest:
                            state["file"].write(rest)
                            state["got"] += len(rest)
                else:
                    state["file"].write(chunk)
                    state["got"] += len(chunk)

                if state["file"] is not None and state["got"] >= state["expected"]:
                    state["file"].close()
                    state["file"] = None
                    _replace_main()
                    if oled:
                        try:
                            oled.draw(name, "Salvo! Rodando..")
                        except Exception:
                            pass
                    notify(b"OK\n")
                    time.sleep_ms(200)
                    state["done"] = True
                    break

            if state["done"]:
                break

            if btn_a.value() == 0 and has_main and state["conn"] is None:
                break

            if btn_b.value() == 0 and time.ticks_diff(now, last_b) > 350 and state["conn"] is None:
                last_b = now
                mode = "LARGE" if mode == "SMALL" else "SMALL"
                save_display_mode(mode)
                if i2c is not None:
                    try:
                        oled = OledBoot(i2c, addr, mode)
                    except Exception:
                        oled = None
                deadline = time.ticks_add(now, WAIT_MS)
                last_sec = -1

            if state["conn"] is not None:
                if state["expected"] > 0:
                    pct = min(100, int(state["got"] * 100 / state["expected"]))
                    step_pct = (pct // 20) * 20
                    if oled and step_pct != last_pct:
                        last_pct = step_pct
                        try:
                            oled.draw(name, "Recebendo %d%%" % step_pct)
                        except Exception:
                            pass
                elif oled and last_pct != -1:
                    last_pct = -1
                    try:
                        oled.draw(name, "Conectado!")
                    except Exception:
                        pass
            else:
                idle_msg = "Pronto p/ envio" if upload_wakeup else "Aguardando PC.."
                if has_main:
                    rem = time.ticks_diff(deadline, now)
                    if rem <= 0:
                        break
                    sec = (rem + 999) // 1000
                    if oled and sec != last_sec:
                        last_sec = sec
                        try:
                            oled.draw(name, idle_msg, sec)
                        except Exception:
                            pass
                elif oled and last_sec != 0:
                    last_sec = 0
                    try:
                        oled.draw(name, idle_msg)
                    except Exception:
                        pass

            time.sleep_ms(10)
    except KeyboardInterrupt:
        interrupted_by_usb = True
    finally:
        if state["file"] is not None:
            try:
                state["file"].close()
            except Exception:
                pass
        if oled is not None:
            try:
                oled.clear()
            except Exception:
                pass
        if interrupted_by_usb:
            try:
                ble.gap_advertise(None)
                ble.irq(None)
            except Exception:
                pass
        else:
            # Mantem o anuncio BLE ativo no CYW43439 enquanto main.py executa
            _install_background_ble(ble, tx_h, rx_h, adv_data, resp_data)


try:
    start_ble_boot()
except KeyboardInterrupt:
    pass
