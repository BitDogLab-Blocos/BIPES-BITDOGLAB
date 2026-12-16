# Bluetooth (BLE) Boot for BitDogLab

[Versão em Português](README.md)

This directory contains the `boot.py` script that enables wireless code upload over Bluetooth Low Energy (BLE) and displays each BitDogLab board's unique Bluetooth identifier on the OLED screen.

## Requirements

- **Hardware:** BitDogLab equipped with a **Raspberry Pi Pico W** (**CYW43439** wireless chip). The standard Raspberry Pi Pico (non-W) does not have a Bluetooth radio.
- **Firmware:** Official **Raspberry Pi Pico W** MicroPython firmware (the **W** variant `.uf2`, stable release with the `bluetooth` module). The non-W Pico `.uf2` does not include BLE support.

## Installation on the board

1. Flash the official MicroPython `.uf2` firmware for **Raspberry Pi Pico W** using BOOTSEL mode.
2. Copy `boot.py` from this folder to the root directory of the board's flash filesystem.
3. Power-cycle the board (unplug and reconnect USB/battery).

## How it works

In MicroPython, `boot.py` always runs automatically before `main.py` at startup:

1. `boot.py` automatically detects the OLED I2C bus on both **BitDogLab V7** (`GP3/GP2`) and **BitDogLab V6** (`GP15/GP14`).
2. It displays the board's Bluetooth name on the OLED screen and starts BLE advertising using the standard **Nordic UART Service (NUS)**.
3. If a `main.py` file already exists on the board, `boot.py` waits **10 seconds** for a Bluetooth connection before launching `main.py`. If no `main.py` exists, it waits indefinitely.
4. Even after `main.py` starts running, the **CYW43439** chip keeps BLE advertising active in the background. When the web interface sends an upload request (`WAKE` or `BEGIN:`), a hardware interrupt (`ble.irq`) replies `REBOOTING`, sets the upload flag in the `SCRATCH1` register, and calls `machine.soft_reset()` to re-enter upload mode without touching the board.
5. In upload mode, incoming code chunks are written to `main.tmp` and renamed to `main.py` once 100% of the bytes arrive. MicroPython then runs the new `main.py` with background BLE advertising active again.
6. On software reboots (`Ctrl+D` from Thonny or BIPES over USB), the RP2040 `SCRATCH1` register causes `boot.py` to skip the wait window so USB serial tools connect immediately without timing out.

## Button A and Button B functions

Buttons A (`GP5`) and B (`GP6`) share the same GPIOs on both V6 and V7:

- **Button A (`A:Main`):** immediately skips the 10-second countdown and runs the saved `main.py`. Useful when Bluetooth upload is not needed.
- **Button B (`B:Tela`):** toggles the display driver between **small OLED (`SSD1306`, 128x64)** and **large OLED (`SH1107`, 128x128)**, saves the choice in `ble_config.json`, redraws the screen immediately, and resets the countdown for another **10 seconds**. If the screen appears blank or garbled on first boot, press Button B once to switch and store the board's display model.

## Why the code shown on the display matters

When multiple BitDogLab boards are powered on in the same room (such as classrooms and workshops), all of them advertise over Bluetooth at the same time. The identifier displayed on the OLED screen (for example, `BitDogLab-4821`) matches the exact Bluetooth device name, allowing each user to identify their physical board and select the right device in the web interface without manual labels or accidentally uploading code to someone else's board.

## How the unique board code is generated (Hexadecimal)

Every Raspberry Pi Pico W has a factory-programmed **8-byte (64-bit)** unique serial number stored in flash memory, read via `machine.unique_id()`.

- In hexadecimal representation (`ubinascii.hexlify`), **1 byte** maps to **2 characters** (`00` to `FF`).
- Therefore, the full **8 bytes** produce **16 hexadecimal characters**.
- Because the leading bytes are often identical across boards from the same manufacturing batch, `boot.py` takes the **last 2 bytes** (`machine.unique_id()[-2:]`), producing **4 uppercase hexadecimal characters**.

```python
code = ubinascii.hexlify(machine.unique_id()[-2:]).decode().upper()
name = "BitDogLab-" + code
```

### Examples

| Full factory ID (8 bytes / 16 hex chars) | Last 2 bytes (`[-2:]`) | Name shown on OLED and Bluetooth |
| --- | --- | --- |
| `E6614103E72B4821` | `4821` | `BitDogLab-4821` |
| `E6614103E72BA3F2` | `A3F2` | `BitDogLab-A3F2` |
| `E6614103E72B09C4` | `09C4` | `BitDogLab-09C4` |

Because the identifier comes directly from hardware, it stays constant for each board and requires no manual configuration.
