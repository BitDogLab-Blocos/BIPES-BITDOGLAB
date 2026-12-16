// Web Bluetooth (BLE) uploader for BitDogLab Pico W using Nordic UART Service (NUS).
// Talks directly to BLE/boot.py (BEGIN:<bytes> -> READY/REBOOTING -> chunks -> OK).
'use strict';

(function(global) {
  var NUS_SERVICE_UUID = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
  var NUS_RX_UUID = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';
  var NUS_TX_UUID = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';
  var NAME_PREFIX = 'BitDogLab-';

  var DEFAULT_CHUNK_SIZE = 80;
  var FALLBACK_CHUNK_SIZE = 20;
  var HANDSHAKE_TIMEOUT_MS = 6000;
  var FINISH_TIMEOUT_MS = 10000;
  var WAKEUP_INITIAL_DELAY_MS = 1800;
  var WAKEUP_RETRY_DELAY_MS = 800;
  var WAKEUP_MAX_ATTEMPTS = 10;
  var MAX_WAKEUP_ROUNDS = 5;

  var lastDevice = null;

  function delay(ms) {
    return new Promise(function(resolve) {
      setTimeout(resolve, ms);
    });
  }

  function makeError(code, message) {
    var err = new Error(message || code);
    err.bleCode = code;
    return err;
  }

  function isSupported() {
    return !!(
      global.navigator &&
      global.navigator.bluetooth &&
      typeof global.navigator.bluetooth.requestDevice === 'function'
    );
  }

  function getLastDeviceName() {
    return (lastDevice && lastDevice.name) ? lastDevice.name : null;
  }

  function clearLastDevice() {
    if (lastDevice && lastDevice.gatt && lastDevice.gatt.connected) {
      try {
        lastDevice.gatt.disconnect();
      } catch (e) {}
    }
    lastDevice = null;
  }

  async function writePacket(rxChar, bytes) {
    if (typeof rxChar.writeValueWithResponse === 'function') {
      await rxChar.writeValueWithResponse(bytes);
    } else if (typeof rxChar.writeValue === 'function') {
      await rxChar.writeValue(bytes);
    } else if (typeof rxChar.writeValueWithoutResponse === 'function') {
      await rxChar.writeValueWithoutResponse(bytes);
      await delay(18);
    } else {
      throw makeError('WRITE_UNSUPPORTED', 'BLE characteristic does not support write.');
    }
  }

  async function openNusLink(device) {
    var server = device.gatt.connected
      ? device.gatt
      : await device.gatt.connect();
    var service = await server.getPrimaryService(NUS_SERVICE_UUID);
    var rxChar = await service.getCharacteristic(NUS_RX_UUID);
    var txChar = await service.getCharacteristic(NUS_TX_UUID);

    var lineQueue = [];
    var waiters = [];
    var pendingText = '';
    var decoder = new TextDecoder();

    function onNotify(event) {
      var value = event && event.target && event.target.value;
      if (!value) return;
      var view = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
      pendingText += decoder.decode(view, { stream: true });
      var lines = pendingText.split(/\r?\n/);
      pendingText = lines.pop() || '';
      for (var i = 0; i < lines.length; i++) {
        var line = lines[i].trim();
        if (!line) continue;
        if (waiters.length > 0) {
          var next = waiters.shift();
          clearTimeout(next.timer);
          next.resolve(line);
        } else {
          lineQueue.push(line);
        }
      }
    }

    await txChar.startNotifications();
    txChar.addEventListener('characteristicvaluechanged', onNotify);

    function waitForLine(timeoutMs) {
      if (lineQueue.length > 0) {
        return Promise.resolve(lineQueue.shift());
      }
      return new Promise(function(resolve, reject) {
        var entry = { resolve: resolve, reject: reject, timer: null };
        entry.timer = setTimeout(function() {
          var idx = waiters.indexOf(entry);
          if (idx !== -1) waiters.splice(idx, 1);
          reject(makeError('TIMEOUT', 'Timed out waiting for response from BitDogLab.'));
        }, timeoutMs || HANDSHAKE_TIMEOUT_MS);
        waiters.push(entry);
      });
    }

    function cleanup() {
      try {
        txChar.removeEventListener('characteristicvaluechanged', onNotify);
      } catch (e) {}
      try {
        if (typeof txChar.stopNotifications === 'function') {
          txChar.stopNotifications().catch(function() {});
        }
      } catch (e) {}
      while (waiters.length > 0) {
        var w = waiters.shift();
        clearTimeout(w.timer);
      }
    }

    return {
      rxChar: rxChar,
      txChar: txChar,
      waitForLine: waitForLine,
      cleanup: cleanup
    };
  }

  async function reconnectAfterWakeup(device, wakeupDelayMs, retryDelayMs) {
    try {
      if (device.gatt && device.gatt.connected) {
        device.gatt.disconnect();
      }
    } catch (e) {}

    await delay(wakeupDelayMs != null ? wakeupDelayMs : WAKEUP_INITIAL_DELAY_MS);

    var lastErr = null;
    for (var attempt = 1; attempt <= WAKEUP_MAX_ATTEMPTS; attempt++) {
      try {
        return await openNusLink(device);
      } catch (err) {
        lastErr = err;
        await delay(retryDelayMs != null ? retryDelayMs : WAKEUP_RETRY_DELAY_MS);
      }
    }
    throw makeError(
      'RECONNECT_FAILED',
      (lastErr && lastErr.message) || 'Could not reconnect after board wakeup.'
    );
  }

  async function selectDevice(forcePicker) {
    if (!isSupported()) {
      throw makeError('UNSUPPORTED', 'Web Bluetooth API is not supported in this browser.');
    }
    if (!forcePicker && lastDevice && lastDevice.gatt) {
      return lastDevice;
    }
    try {
      var device = await global.navigator.bluetooth.requestDevice({
        filters: [{ namePrefix: NAME_PREFIX }],
        optionalServices: [NUS_SERVICE_UUID]
      });
      lastDevice = device;
      return device;
    } catch (err) {
      var msg = (err && err.message) ? String(err.message) : '';
      if (err && (err.name === 'AbortError' || (err.name === 'NotFoundError' && /cancel/i.test(msg)))) {
        throw makeError('CANCELLED', 'Bluetooth device selection cancelled.');
      }
      if (/globally disabled/i.test(msg)) {
        throw makeError('GLOBALLY_DISABLED', msg);
      }
      if (/adapter not available/i.test(msg)) {
        throw makeError('ADAPTER_UNAVAILABLE', msg);
      }
      throw err;
    }
  }

  async function uploadCode(codeText, options) {
    var opts = options || {};
    var onStatus = typeof opts.onStatus === 'function' ? opts.onStatus : function() {};
    var onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : function() {};
    var payload = new TextEncoder().encode(String(codeText || ''));

    if (!payload.length) {
      throw makeError('EMPTY_CODE', 'No MicroPython code to send.');
    }

    onStatus('selecting');
    var device = await selectDevice(opts.forcePicker !== false);
    var deviceName = device.name || 'BitDogLab';

    var link = null;
    var wokeUp = false;

    try {
      onStatus('connecting', { deviceName: deviceName });
      link = await openNusLink(device);

      var beginBytes = new TextEncoder().encode('BEGIN:' + payload.length + '\n');
      await writePacket(link.rxChar, beginBytes);

      var reply = await link.waitForLine(opts.handshakeTimeoutMs || HANDSHAKE_TIMEOUT_MS);
      var wakeupRounds = 0;
      while (reply === 'REBOOTING' && wakeupRounds < MAX_WAKEUP_ROUNDS) {
        wakeupRounds += 1;
        wokeUp = true;
        onStatus('waking', { deviceName: deviceName });
        link.cleanup();
        link = await reconnectAfterWakeup(device, opts.wakeupDelayMs, opts.retryDelayMs);
        await writePacket(link.rxChar, beginBytes);
        reply = await link.waitForLine(opts.handshakeTimeoutMs || HANDSHAKE_TIMEOUT_MS);
      }

      if (reply !== 'READY') {
        throw makeError('HANDSHAKE_FAILED', 'Unexpected board reply: ' + reply);
      }

      onStatus('sending', { deviceName: deviceName, totalBytes: payload.length });
      onProgress(0, 0, payload.length);

      var chunkSize = opts.chunkSize || DEFAULT_CHUNK_SIZE;
      var offset = 0;

      while (offset < payload.length) {
        var end = Math.min(offset + chunkSize, payload.length);
        var slice = payload.slice(offset, end);
        try {
          await writePacket(link.rxChar, slice);
        } catch (writeErr) {
          if (chunkSize > FALLBACK_CHUNK_SIZE) {
            chunkSize = FALLBACK_CHUNK_SIZE;
            continue;
          }
          throw writeErr;
        }
        offset = end;
        var pct = Math.min(100, Math.round((offset * 100) / payload.length));
        onProgress(pct, offset, payload.length);
      }

      onStatus('finalizing', { deviceName: deviceName });
      var doneReply = await link.waitForLine(opts.finishTimeoutMs || FINISH_TIMEOUT_MS);
      if (doneReply !== 'OK') {
        throw makeError('UPLOAD_FAILED', 'Board did not confirm upload: ' + doneReply);
      }

      onStatus('done', { deviceName: deviceName, bytes: payload.length, wokeUp: wokeUp });
      return { deviceName: deviceName, bytes: payload.length, wokeUp: wokeUp };
    } finally {
      if (link) link.cleanup();
      try {
        if (device && device.gatt && device.gatt.connected) {
          device.gatt.disconnect();
        }
      } catch (e) {}
    }
  }

  var api = {
    NUS_SERVICE_UUID: NUS_SERVICE_UUID,
    NUS_RX_UUID: NUS_RX_UUID,
    NUS_TX_UUID: NUS_TX_UUID,
    NAME_PREFIX: NAME_PREFIX,
    isSupported: isSupported,
    getLastDeviceName: getLastDeviceName,
    clearLastDevice: clearLastDevice,
    uploadCode: uploadCode
  };

  global.WebBluetoothUploader = api;
  if (global.Channel) {
    global.Channel.webbluetooth = api;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
