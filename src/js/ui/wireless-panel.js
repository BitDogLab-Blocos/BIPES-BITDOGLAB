// Interactive modal controller for wireless Bluetooth (BLE) uploads to BitDogLab Pico W.
'use strict';

(function(global) {
  var Code = global.Code || (global.Code = {});

  var COPY = {
    'pt-br': {
      triggerLabel: 'Enviar sem cabo',
      triggerTooltip: 'Enviar o programa em blocos para a BitDogLab Pico W via Bluetooth (BLE)',
      modalTitle: 'Enviar programa sem cabo (Bluetooth)',
      badge: 'Pico W · BLE',
      intro: 'Envie os blocos atuais diretamente para a sua BitDogLab Pico W via Bluetooth, salvando como main.py na placa.',
      unsupported: 'Este navegador não suporta Web Bluetooth. Use Google Chrome, Microsoft Edge ou Opera (no PC, Chromebook ou Android) em HTTPS ou localhost.',
      unsupportedInsecure: 'O envio Bluetooth exige conexão segura. Abra a plataforma em HTTPS ou http://localhost (não funciona abrindo o arquivo local diretamente).',
      unsupportedBraveLinux: 'Web Bluetooth está desativado neste navegador (comum no Brave e no Linux). No Brave, ative brave://flags/#brave-web-bluetooth-api e brave://flags/#enable-experimental-web-platform-features e reinicie o navegador (no Chrome/Linux, ative a flag experimental).',
      sendBtn: 'Escolher placa e enviar',
      resendBtn: 'Reenviar para %1',
      setupTitle: 'Qual BitDogLab programa sem cabo?',
      setupNote: 'Vire sua BitDogLab e olhe na parte de baixo: o envio sem cabo só funciona na placa que tem o chip metálico quadrado (destacado em vermelho abaixo), com MicroPython (Pico W) e o boot.py gravado uma única vez.',
      boardOkBadge: '✓ Programa sem cabo',
      boardOkCaption: '↑ Olhe embaixo da BitDogLab: tem o chip metálico (Bluetooth/Wi-Fi) na região marcada.',
      boardNoBadge: '✕ Só via cabo USB',
      boardNoCaption: '↑ Sem chip metálico na parte de baixo (apenas o logo da framboesa). Use pelo cabo USB.',
      installBootBtn: 'Instalar boot.py via cabo USB',
      tip1: 'Olhe o código exibido na tela OLED da placa (ex.: BitDogLab-4821) para selecionar a placa certa.',
      tip2: 'Se a tela inicial aparecer apagada ou rabiscada, aperte o Botão B na placa para alternar entre display pequeno e grande.',
      tip3: 'Com o boot.py instalado, a placa permanece visível no Bluetooth mesmo enquanto o programa roda.',
      statusSelecting: 'Selecione sua BitDogLab na janela do Bluetooth...',
      statusConnecting: 'Conectando em %1...',
      statusWaking: 'Acordando %1 para entrar em modo de gravação...',
      statusSending: 'Enviando programa para %1 (%2%)...',
      statusFinalizing: 'Salvando main.py em %1...',
      statusDone: 'Programa enviado e iniciado em %1 (%2 bytes)!',
      errEmpty: 'Monte alguns blocos na área de trabalho antes de enviar sem cabo.',
      errCancelled: 'Seleção Bluetooth cancelada.',
      errGloballyDisabled: 'O Bluetooth está bloqueado nas configurações do navegador. Ative em Configurações > Privacidade e segurança > Configurações do site > Dispositivos Bluetooth.',
      errAdapterUnavailable: 'Adaptador Bluetooth não encontrado ou desligado neste aparelho. Ligue o Bluetooth do sistema e tente novamente.',
      errGeneric: 'Falha no envio Bluetooth: %1',
      usbNotConnected: 'Conecte a BitDogLab Pico W pelo cabo USB para instalar o boot.py.',
      usbUnsupported: 'Web Serial não disponível neste navegador. Use Chrome, Edge ou Brave para gravar o boot.py via cabo USB.',
      usbConnecting: 'Selecione a porta USB da BitDogLab na janela do navegador...',
      usbConnectCancelled: 'Conexão USB cancelada ou porta não respondeu.',
      usbDisconnected: 'Conexão USB interrompida durante a gravação do boot.py.',
      usbFetching: 'Carregando BLE/boot.py...',
      usbInstalling: 'Gravando boot.py via USB (%1%)...',
      usbVerifying: 'Verificando boot.py na placa...',
      usbDone: 'boot.py gravado e verificado (%1 bytes)! A placa está reiniciando com o Bluetooth ativo.',
      usbVerifyFailed: 'Falha ao verificar o boot.py na placa. Tente novamente.',
      usbFetchFailed: 'Não foi possível carregar BLE/boot.py.',
      closeLabel: 'Fechar janela de envio sem cabo'
    },
    en: {
      triggerLabel: 'Send wirelessly',
      triggerTooltip: 'Upload your block program to BitDogLab Pico W over Bluetooth (BLE)',
      modalTitle: 'Send program wirelessly (Bluetooth)',
      badge: 'Pico W · BLE',
      intro: 'Send your current blocks directly to BitDogLab Pico W over Bluetooth, saving as main.py on the board.',
      unsupported: 'This browser does not support Web Bluetooth. Use Google Chrome, Microsoft Edge, or Opera (on PC, Chromebook, or Android) over HTTPS or localhost.',
      unsupportedInsecure: 'Bluetooth upload requires a secure context. Open the platform over HTTPS or http://localhost (local file:// URLs are blocked by the browser).',
      unsupportedBraveLinux: 'Web Bluetooth is disabled in this browser (common on Brave and Linux). On Brave, enable both brave://flags/#brave-web-bluetooth-api and brave://flags/#enable-experimental-web-platform-features and relaunch (on Chrome/Linux, enable the experimental flag).',
      sendBtn: 'Pick board and send',
      resendBtn: 'Send again to %1',
      setupTitle: 'Which BitDogLab works wirelessly?',
      setupNote: 'Flip your BitDogLab over and check the underside: wireless upload only works on boards that have the square metallic chip (highlighted in red below), running MicroPython (Pico W) with boot.py installed once.',
      boardOkBadge: '✓ Wireless ready',
      boardOkCaption: '↑ Check under the BitDogLab: has the metallic Bluetooth/Wi-Fi chip in the red area.',
      boardNoBadge: '✕ USB cable only',
      boardNoCaption: '↑ No metallic chip underneath (only the raspberry logo). Use via USB cable.',
      installBootBtn: 'Install boot.py via USB cable',
      tip1: 'Check the code shown on the board OLED screen (e.g. BitDogLab-4821) to pick the right board.',
      tip2: 'If the boot screen looks blank or garbled, press Button B on the board to toggle small/large OLED.',
      tip3: 'Once boot.py is installed, the board stays discoverable over Bluetooth even while main.py runs.',
      statusSelecting: 'Select your BitDogLab in the Bluetooth picker...',
      statusConnecting: 'Connecting to %1...',
      statusWaking: 'Waking %1 into upload mode...',
      statusSending: 'Sending program to %1 (%2%)...',
      statusFinalizing: 'Saving main.py on %1...',
      statusDone: 'Program uploaded and running on %1 (%2 bytes)!',
      errEmpty: 'Add some blocks to the workspace before sending wirelessly.',
      errCancelled: 'Bluetooth device selection cancelled.',
      errGloballyDisabled: 'Bluetooth is blocked in browser settings. Enable it in Settings > Privacy and security > Site settings > Bluetooth devices.',
      errAdapterUnavailable: 'Bluetooth adapter is off or unavailable on this device. Turn Bluetooth on and try again.',
      errGeneric: 'Bluetooth upload failed: %1',
      usbNotConnected: 'Connect your BitDogLab Pico W over USB to install boot.py.',
      usbUnsupported: 'Web Serial is not available in this browser. Use Chrome, Edge, or Brave to install boot.py via USB.',
      usbConnecting: 'Select your BitDogLab USB port in the browser dialog...',
      usbConnectCancelled: 'USB connection cancelled or board did not respond.',
      usbDisconnected: 'USB connection lost while writing boot.py.',
      usbFetching: 'Loading BLE/boot.py...',
      usbInstalling: 'Writing boot.py over USB (%1%)...',
      usbVerifying: 'Verifying boot.py on the board...',
      usbDone: 'boot.py saved and verified (%1 bytes)! Board is rebooting with Bluetooth active.',
      usbVerifyFailed: 'Failed to verify boot.py on the board. Please try again.',
      usbFetchFailed: 'Could not load BLE/boot.py.',
      closeLabel: 'Close wireless upload dialog'
    }
  };

  var state = {
    busy: false,
    lastFocused: null
  };

  function currentLang() {
    var raw = String((Code && Code.LANG) || document.documentElement.lang || 'pt-br').toLowerCase();
    return raw.indexOf('en') === 0 ? 'en' : 'pt-br';
  }

  function t(key, a, b) {
    var dict = COPY[currentLang()] || COPY['pt-br'];
    var str = dict[key] || key;
    if (a != null) str = str.replace('%1', String(a));
    if (b != null) str = str.replace('%2', String(b));
    return str;
  }

  function generateCurrentMicroPython() {
    if (!Code || !Code.workspace || !global.Blockly || !global.Blockly.Python) {
      return '';
    }
    if (typeof Code.workspace.getAllBlocks === 'function' && Code.workspace.getAllBlocks(false).length === 0) {
      return '';
    }
    if (global.Tool && typeof global.Tool.validateWorkspaceBeforeCodeAction === 'function') {
      if (!global.Tool.validateWorkspaceBeforeCodeAction('enviar via Bluetooth')) {
        return null; // blocked by contract validator (already notified user)
      }
    }
    delete global.Blockly.Python.buzzerDisplayConfig;
    delete global.Blockly.Python.activeDisplayType;
    var rawCode = global.Blockly.Python.workspaceToCode(Code.workspace);
    var code = Code.wrapWithInfiniteLoop ? Code.wrapWithInfiniteLoop(rawCode, Code.workspace) : rawCode;
    if (global.ExecutionRunner && typeof global.ExecutionRunner.prepareGeneratedCode === 'function') {
      code = global.ExecutionRunner.prepareGeneratedCode(code);
    }
    return code || '';
  }

  function setStatus(text, tone, progressPct) {
    var box = document.getElementById('wirelessStatusBox');
    var label = document.getElementById('wirelessStatusText');
    var fill = document.getElementById('wirelessProgressFill');
    if (!box || !label) return;
    box.hidden = !text;
    box.classList.remove('is-success', 'is-error');
    if (tone === 'success') box.classList.add('is-success');
    if (tone === 'error') box.classList.add('is-error');
    label.textContent = text || '';
    if (fill && typeof progressPct === 'number') {
      fill.style.width = Math.max(0, Math.min(100, progressPct)) + '%';
    }
  }

  function setBusy(busy) {
    state.busy = busy;
    var sendBtn = document.getElementById('wirelessSendButton');
    var resendBtn = document.getElementById('wirelessResendButton');
    var installBtn = document.getElementById('wirelessInstallBootButton');
    var supported = global.WebBluetoothUploader && global.WebBluetoothUploader.isSupported();
    if (sendBtn) sendBtn.disabled = busy || !supported;
    if (resendBtn) resendBtn.disabled = busy || !supported;
    if (installBtn) installBtn.disabled = busy;
  }

  function unsupportedMessage() {
    if (global.isSecureContext === false) {
      return t('unsupportedInsecure');
    }
    var ua = (global.navigator && global.navigator.userAgent) || '';
    var isBrave = !!(global.navigator && global.navigator.brave);
    var isLinuxChromium = /Linux/i.test(ua) && /Chrome|Chromium|Edg|OPR/i.test(ua) && !/Android/i.test(ua);
    if (isBrave || isLinuxChromium) {
      return t('unsupportedBraveLinux');
    }
    return t('unsupported');
  }

  function refreshCopy() {
    var trigger = document.getElementById('wirelessUploadButton');
    var triggerSpan = trigger && trigger.querySelector('.wireless-trigger-text');
    if (trigger) trigger.title = t('triggerTooltip');
    if (triggerSpan) triggerSpan.textContent = t('triggerLabel');

    var title = document.getElementById('wirelessModalTitle');
    var badge = document.getElementById('wirelessModalBadge');
    var closeBtn = document.getElementById('closeWirelessModal');
    var intro = document.getElementById('wirelessIntroText');
    var warn = document.getElementById('wirelessUnsupportedWarning');
    var sendBtn = document.getElementById('wirelessSendButton');
    var resendBtn = document.getElementById('wirelessResendButton');
    var setupTitle = document.getElementById('wirelessSetupTitle');
    var setupNote = document.getElementById('wirelessSetupNote');
    var installBtn = document.getElementById('wirelessInstallBootButton');
    var tip1 = document.getElementById('wirelessTip1');
    var tip2 = document.getElementById('wirelessTip2');
    var tip3 = document.getElementById('wirelessTip3');

    if (title) title.textContent = t('modalTitle');
    if (badge) badge.textContent = t('badge');
    if (closeBtn) closeBtn.setAttribute('aria-label', t('closeLabel'));
    if (intro) intro.textContent = t('intro');
    if (warn) {
      warn.textContent = unsupportedMessage();
      warn.hidden = !!(global.WebBluetoothUploader && global.WebBluetoothUploader.isSupported());
    }
    if (sendBtn) sendBtn.textContent = t('sendBtn');

    var lastName = global.WebBluetoothUploader && global.WebBluetoothUploader.getLastDeviceName();
    if (resendBtn) {
      resendBtn.hidden = !lastName;
      if (lastName) resendBtn.textContent = t('resendBtn', lastName);
    }

    if (setupTitle) setupTitle.textContent = t('setupTitle');
    if (setupNote) setupNote.textContent = t('setupNote');
    var okBadge = document.getElementById('wirelessBoardOkBadge');
    var okCaption = document.getElementById('wirelessBoardOkCaption');
    var noBadge = document.getElementById('wirelessBoardNoBadge');
    var noCaption = document.getElementById('wirelessBoardNoCaption');
    if (okBadge) okBadge.textContent = t('boardOkBadge');
    if (okCaption) okCaption.textContent = t('boardOkCaption');
    if (noBadge) noBadge.textContent = t('boardNoBadge');
    if (noCaption) noCaption.textContent = t('boardNoCaption');
    if (installBtn) installBtn.textContent = t('installBootBtn');
    if (tip1) tip1.textContent = t('tip1');
    if (tip2) tip2.textContent = t('tip2');
    if (tip3) tip3.textContent = t('tip3');

    setBusy(state.busy);
  }

  async function handleSend(forcePicker) {
    if (state.busy || !global.WebBluetoothUploader) return;

    var code = generateCurrentMicroPython();
    if (code === null) {
      return; // Validation warning already shown
    }
    if (!code) {
      setStatus(t('errEmpty'), 'error', 0);
      return;
    }

    setBusy(true);
    setStatus(t('statusSelecting'), '', 5);

    try {
      var res = await global.WebBluetoothUploader.uploadCode(code, {
        forcePicker: forcePicker,
        onStatus: function(stage, info) {
          var name = (info && info.deviceName) || 'BitDogLab';
          if (stage === 'selecting') setStatus(t('statusSelecting'), '', 5);
          else if (stage === 'connecting') setStatus(t('statusConnecting', name), '', 15);
          else if (stage === 'waking') setStatus(t('statusWaking', name), '', 25);
          else if (stage === 'sending') setStatus(t('statusSending', name, 0), '', 30);
          else if (stage === 'finalizing') setStatus(t('statusFinalizing', name), '', 95);
        },
        onProgress: function(pct) {
          var name = global.WebBluetoothUploader.getLastDeviceName() || 'BitDogLab';
          var barPct = 30 + Math.round(pct * 0.65);
          setStatus(t('statusSending', name, pct), '', barPct);
        }
      });

      setStatus(t('statusDone', res.deviceName, res.bytes), 'success', 100);
      if (global.UI && global.UI.notify && typeof global.UI.notify.send === 'function') {
        global.UI.notify.send(t('statusDone', res.deviceName, res.bytes));
      }
    } catch (err) {
      if (err && err.bleCode === 'CANCELLED') {
        setStatus(t('errCancelled'), '', 0);
      } else if (err && err.bleCode === 'GLOBALLY_DISABLED') {
        setStatus(t('errGloballyDisabled'), 'error', 0);
      } else if (err && err.bleCode === 'ADAPTER_UNAVAILABLE') {
        setStatus(t('errAdapterUnavailable'), 'error', 0);
      } else {
        setStatus(t('errGeneric', (err && err.message) || String(err)), 'error', 0);
      }
    } finally {
      setBusy(false);
      refreshCopy();
    }
  }

  function getMux() {
    return typeof mux !== 'undefined' ? mux : global.mux;
  }

  function getScanner() {
    return typeof i2cScanner !== 'undefined' ? i2cScanner : global.i2cScanner;
  }

  function getFiles() {
    return typeof Files !== 'undefined' ? Files : global.Files;
  }

  function getSerial() {
    return global.Channel && global.Channel.webserial;
  }

  async function handleInstallBootViaUsb() {
    if (state.busy) return;

    var serial = getSerial();
    var muxApi = getMux();
    if (!serial || !muxApi || typeof navigator === 'undefined' || !navigator.serial) {
      setStatus(t('usbUnsupported'), 'error', 0);
      return;
    }

    setBusy(true);

    // Preserve browser user gesture by calling serial.connect() synchronously before any await.
    var alreadyReady = !!(muxApi.connected() && (typeof muxApi.ready !== 'function' || muxApi.ready()));
    var connectPromise = null;
    if (!alreadyReady) {
      setStatus(t('usbConnecting'), '', 3);
      connectPromise = serial.connect();
    } else {
      setStatus(t('usbFetching'), '', 5);
    }

    var bootUrl = new URL('../../BLE/boot.py?t=' + Date.now(), document.baseURI).href;
    var fetchPromise = fetch(bootUrl, { cache: 'no-store' }).then(function(resp) {
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      return resp.text();
    });

    if (connectPromise) {
      var connected = false;
      try {
        connected = !!(await connectPromise);
      } catch (e) {
        connected = false;
      }
      if (!connected || !muxApi.connected() || (typeof muxApi.ready === 'function' && !muxApi.ready())) {
        setStatus(t('usbConnectCancelled'), 'error', 0);
        setBusy(false);
        return;
      }
    }

    setStatus(t('usbFetching'), '', 8);
    var bootCode = '';
    try {
      bootCode = await fetchPromise;
    } catch (err) {
      setStatus(t('usbFetchFailed'), 'error', 0);
      setBusy(false);
      return;
    }

    var bytes = new TextEncoder().encode(bootCode);
    var binary = '';
    for (var i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    var b64 = btoa(binary);

    // 56 base64 chars -> command line is 92 chars (< 100-byte SERIAL_CONFIG.PACKET_SIZE).
    var chunkSize = 56;
    var chunks = [];
    for (var c = 0; c < b64.length; c += chunkSize) {
      chunks.push(b64.slice(c, c + chunkSize));
    }

    var session = serial._session;
    var scanner = getScanner();
    var filesObj = getFiles();
    var originalScan = scanner && scanner._sendScan ? scanner._sendScan.bind(scanner) : null;
    if (scanner) {
      scanner._sendScan = function() {};
      if (typeof scanner.stop === 'function') scanner.stop();
    }

    var finished = false;
    var startTimer = null;
    var connectionWatch = null;

    function isActive() {
      return !finished && serial._session === session && muxApi.connected() &&
        (typeof muxApi.ready !== 'function' || muxApi.ready());
    }

    function finishUsb(ok, msg, triggerBoardReset) {
      if (finished) return;
      finished = true;
      clearTimeout(startTimer);
      clearInterval(connectionWatch);
      if (scanner && originalScan) {
        scanner._sendScan = originalScan;
        if (!triggerBoardReset) {
          setTimeout(function() {
            if (serial._session === session && serial.isReady && serial.isReady()) {
              scanner.start(serial);
            }
          }, 500);
        }
      }
      setBusy(false);
      setStatus(msg, ok ? 'success' : 'error', ok ? 100 : 0);
      if (ok && triggerBoardReset && muxApi.connected() && serial._session === session) {
        setTimeout(function() {
          if (muxApi.connected() && serial._session === session) {
            muxApi.bufferPush('import machine; machine.mem32[0x40058010]=0; machine.reset()\r');
          }
        }, 120);
      }
    }

    connectionWatch = setInterval(function() {
      if (!isActive()) {
        finishUsb(false, t('usbDisconnected'), false);
      }
    }, 150);

    muxApi.clearBuffer();
    muxApi.bufferPush('\x03\x03');

    startTimer = setTimeout(function() {
      if (!isActive()) {
        finishUsb(false, t('usbDisconnected'), false);
        return;
      }

      var total = chunks.length + 4;
      var step = 0;
      function advance() {
        step += 1;
        var pct = Math.min(98, 10 + Math.round((step * 88) / total));
        setStatus(t('usbInstalling', pct), '', pct);
      }

      function enqueue(cmd, next) {
        if (!isActive()) return;
        muxApi.bufferPush(cmd, function() {
          if (!isActive()) return;
          advance();
          if (next) next();
        });
      }

      muxApi.clearBuffer();
      enqueue("import ubinascii; _bf=open('boot.tmp','wb')\r", function() {
        var idx = 0;
        function sendNext() {
          if (idx >= chunks.length) {
            enqueue('_bf.close(); del _bf\r', function() {
              setStatus(t('usbVerifying'), '', 97);
              enqueue("import os; 'boot.py' in os.listdir() and os.remove('boot.py')\r", function() {
                if (filesObj) filesObj.received_string = '';
                enqueue("os.rename('boot.tmp','boot.py'); print('__BIPES_BOOT_SAVED__', os.stat('boot.py')[6])\r", function() {
                  setTimeout(function() {
                    if (!isActive()) return;
                    var received = (filesObj && filesObj.received_string) || '';
                    var match = received.match(/__BIPES_BOOT_SAVED__\s+(\d+)/);
                    var savedBytes = match ? Number(match[1]) : -1;
                    if (savedBytes === bytes.length) {
                      finishUsb(true, t('usbDone', savedBytes), true);
                    } else {
                      finishUsb(false, t('usbVerifyFailed'), false);
                    }
                  }, 80);
                });
              });
            });
            return;
          }
          var piece = chunks[idx++];
          enqueue("_bf.write(ubinascii.a2b_base64('" + piece + "'))\r", sendNext);
        }
        sendNext();
      });
    }, 500);
  }

  function openModal() {
    var modal = document.getElementById('wirelessUploadModal');
    if (!modal) return;
    state.lastFocused = document.activeElement;
    setStatus('', '', 0);
    refreshCopy();
    modal.hidden = false;
    var closeBtn = document.getElementById('closeWirelessModal');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    var modal = document.getElementById('wirelessUploadModal');
    if (!modal || modal.hidden || state.busy) return;
    modal.hidden = true;
    if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
      state.lastFocused.focus();
    }
    state.lastFocused = null;
  }

  function init() {
    var trigger = document.getElementById('wirelessUploadButton');
    var modal = document.getElementById('wirelessUploadModal');
    var closeBtn = document.getElementById('closeWirelessModal');
    var sendBtn = document.getElementById('wirelessSendButton');
    var resendBtn = document.getElementById('wirelessResendButton');
    var installBtn = document.getElementById('wirelessInstallBootButton');

    if (!trigger || !modal) return;

    refreshCopy();

    trigger.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (sendBtn) sendBtn.addEventListener('click', function() { handleSend(true); });
    if (resendBtn) resendBtn.addEventListener('click', function() { handleSend(false); });
    if (installBtn) installBtn.addEventListener('click', handleInstallBootViaUsb);

    modal.addEventListener('click', function(event) {
      if (event.target === modal) closeModal();
    });

    document.addEventListener('keydown', function(event) {
      if (event.key === 'Escape' && !modal.hidden) closeModal();
    });
  }

  global.WirelessPanel = {
    open: openModal,
    close: closeModal,
    refreshCopy: refreshCopy
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
