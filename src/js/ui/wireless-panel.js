// Interactive modal controller for wireless Bluetooth (BLE) uploads to BitDogLab Pico W.
'use strict';

(function(global) {
  var Code = global.Code || (global.Code = {});

  var COPY = {
    'pt-br': {
      triggerLabel: 'Enviar sem cabo',
      triggerTooltip: 'Enviar o programa em blocos para a BitDogLab Pico W via Bluetooth (BLE)',
      modalTitle: 'Enviar sem cabo (Bluetooth)',
      badge: 'Bluetooth',
      intro: 'Mande seu programa direto para a BitDogLab sem usar fio!',
      unsupported: 'Este navegador não tem Bluetooth. Use Google Chrome, Microsoft Edge ou Opera.',
      unsupportedInsecure: 'O envio Bluetooth precisa de HTTPS ou http://localhost.',
      unsupportedBraveLinux: 'Bluetooth desativado neste navegador. No Brave, ative brave://flags/#brave-web-bluetooth-api e brave://flags/#enable-experimental-web-platform-features e reinicie.',
      sendBtn: 'Escolher placa e enviar',
      resendBtn: 'Reenviar para %1',
      setupTitle: 'Sua BitDogLab funciona sem cabo?',
      setupNote: 'Vire a placa e olhe embaixo:',
      boardOkBadge: '✓ Funciona!',
      boardOkCaption: 'Tem este quadrado cinza (Bluetooth)',
      boardNoBadge: '✕ Só no cabo',
      boardNoCaption: 'Não tem o quadrado cinza',
      usbHint: 'Primeira vez? Ligue no cabo USB e clique abaixo (só precisa fazer 1 vez):',
      flagsReady: '✓ Bluetooth já está ativo no seu navegador (%1)!',
      flagsDetected: 'Detectamos o %1. Ative o Bluetooth no navegador:',
      flagsStep: 'Copie cada link, cole na barra de endereço, mude para Enabled e clique em Relaunch.',
      flagsCopyBtn: 'Copiar',
      flagsCopiedBtn: '✓ Copiado!',
      flagsUnsupported: 'Este navegador não suporta Bluetooth. Abra a plataforma no Google Chrome, Microsoft Edge ou Brave.',
      installBootBtn: 'Configurar Bluetooth pelo cabo USB',
      removeHint: 'Vai usar só o cabo USB? Você pode remover a configuração Bluetooth para agilizar a conexão com cabo:',
      removeBootBtn: 'Remover configuração Bluetooth (cabo USB)',
      usbRemoving: 'Removendo boot.py da placa via USB...',
      usbRemoveDone: 'Bluetooth removido da placa! A placa está reiniciando no modo normal (cabo USB).',
      usbRemoveFailed: 'Não foi possível confirmar a remoção do boot.py. Tente novamente.',
      tip1: 'Veja o nome na tela da placa (ex.: BitDogLab-4821).',
      tip2: 'Tela apagada ou estranha? Aperte o Botão B.',
      tip3: 'Depois de configurar, envie sempre sem cabo!',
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
      usbDone: 'Configurado (%1 bytes)! A placa está reiniciando com Bluetooth ativo.',
      usbDoneWithName: 'Pronto! Sua placa é a %1. Pode tirar o cabo e enviar sem fio!',
      knownBoardLabel: 'Nome Bluetooth da sua placa:',
      usbVerifyFailed: 'Falha ao verificar o boot.py na placa. Tente novamente.',
      usbFetchFailed: 'Não foi possível carregar BLE/boot.py.',
      closeLabel: 'Fechar janela de envio sem cabo'
    },
    en: {
      triggerLabel: 'Send wirelessly',
      triggerTooltip: 'Upload your block program to BitDogLab Pico W over Bluetooth (BLE)',
      modalTitle: 'Send wirelessly (Bluetooth)',
      badge: 'Bluetooth',
      intro: 'Send your program straight to BitDogLab with no cable!',
      unsupported: 'This browser does not support Web Bluetooth. Use Google Chrome, Microsoft Edge, or Opera.',
      unsupportedInsecure: 'Bluetooth upload needs HTTPS or http://localhost.',
      unsupportedBraveLinux: 'Bluetooth is off in this browser. On Brave, enable brave://flags/#brave-web-bluetooth-api and brave://flags/#enable-experimental-web-platform-features and relaunch.',
      sendBtn: 'Pick board and send',
      resendBtn: 'Send again to %1',
      setupTitle: 'Does your BitDogLab work wirelessly?',
      setupNote: 'Flip your board over and look underneath:',
      boardOkBadge: '✓ Works!',
      boardOkCaption: 'Has this silver square (Bluetooth)',
      boardNoBadge: '✕ Cable only',
      boardNoCaption: 'No silver square underneath',
      usbHint: 'First time? Plug in the USB cable and click below (only needed once):',
      flagsReady: '✓ Bluetooth is already enabled in your browser (%1)!',
      flagsDetected: 'Detected %1. Enable Web Bluetooth in your browser:',
      flagsStep: 'Copy each link, paste it in the address bar, set to Enabled, and click Relaunch.',
      flagsCopyBtn: 'Copy',
      flagsCopiedBtn: '✓ Copied!',
      flagsUnsupported: 'This browser does not support Web Bluetooth. Open the platform in Google Chrome, Microsoft Edge, or Brave.',
      installBootBtn: 'Set up Bluetooth via USB cable',
      removeHint: 'Using USB cable only? You can remove the Bluetooth setup for faster cable connections:',
      removeBootBtn: 'Remove Bluetooth setup (USB cable)',
      usbRemoving: 'Removing boot.py from board over USB...',
      usbRemoveDone: 'Bluetooth removed! Board is rebooting in normal USB-cable mode.',
      usbRemoveFailed: 'Could not verify boot.py removal. Please try again.',
      tip1: 'Check the name on the board screen (e.g. BitDogLab-4821).',
      tip2: 'Screen blank or garbled? Press Button B.',
      tip3: 'Once set up, send wirelessly anytime!',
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
      usbDone: 'Setup complete (%1 bytes)! Board is rebooting with Bluetooth active.',
      usbDoneWithName: 'Ready! Your board is %1. You can unplug the cable and send wirelessly!',
      knownBoardLabel: 'Your board Bluetooth name:',
      usbVerifyFailed: 'Failed to verify boot.py on the board. Please try again.',
      usbFetchFailed: 'Could not load BLE/boot.py.',
      closeLabel: 'Close wireless upload dialog'
    }
  };

  var state = {
    busy: false,
    lastFocused: null,
    configuredBoardName: null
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
    if (tone === 'success' || tone === 'error') {
      var bodyEl = document.querySelector('#wirelessUploadModal .wireless-body');
      if (bodyEl && bodyEl.scrollTop > 0) bodyEl.scrollTop = 0;
    }
  }

  function setBusy(busy) {
    state.busy = busy;
    var sendBtn = document.getElementById('wirelessSendButton');
    var resendBtn = document.getElementById('wirelessResendButton');
    var knownBanner = document.getElementById('wirelessKnownBoardBanner');
    var knownLabel = document.getElementById('wirelessKnownBoardLabel');
    var knownName = document.getElementById('wirelessKnownBoardName');
    var installBtn = document.getElementById('wirelessInstallBootButton');
    var removeBtn = document.getElementById('wirelessRemoveBootButton');
    var supported = global.WebBluetoothUploader && global.WebBluetoothUploader.isSupported();
    if (sendBtn) sendBtn.disabled = busy || !supported;
    if (resendBtn) resendBtn.disabled = busy || !supported;
    if (installBtn) installBtn.disabled = busy;
    if (removeBtn) removeBtn.disabled = busy;
  }

  function detectBrowserFlags() {
    var ua = (global.navigator && global.navigator.userAgent) || '';
    var isBrave = !!(global.navigator && global.navigator.brave);
    if (isBrave) {
      return {
        name: 'Brave',
        flags: [
          'brave://flags/#brave-web-bluetooth-api',
          'brave://flags/#enable-experimental-web-platform-features'
        ]
      };
    }
    if (/Edg\//i.test(ua)) {
      return {
        name: 'Microsoft Edge',
        flags: ['edge://flags/#enable-experimental-web-platform-features']
      };
    }
    if (/OPR\//i.test(ua)) {
      return {
        name: 'Opera',
        flags: ['opera://flags/#enable-experimental-web-platform-features']
      };
    }
    if (/Chrome|Chromium/i.test(ua)) {
      return {
        name: 'Google Chrome',
        flags: ['chrome://flags/#enable-experimental-web-platform-features']
      };
    }
    return { name: '', flags: [] };
  }

  function copyFlagText(text, btn) {
    function markCopied() {
      btn.textContent = t('flagsCopiedBtn');
      btn.classList.add('is-copied');
      setTimeout(function() {
        btn.textContent = t('flagsCopyBtn');
        btn.classList.remove('is-copied');
      }, 1800);
    }
    if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
      global.navigator.clipboard.writeText(text).then(markCopied).catch(function() {
        fallbackCopy(text, markCopied);
      });
    } else {
      fallbackCopy(text, markCopied);
    }
  }

  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    if (done) done();
  }

  function renderBrowserFlagsBox() {
    var box = document.getElementById('wirelessBrowserFlagsBox');
    if (!box) return;
    var supported = !!(global.WebBluetoothUploader && global.WebBluetoothUploader.isSupported());
    var info = detectBrowserFlags();
    box.innerHTML = '';
    box.hidden = false;

    if (supported) {
      box.classList.add('is-ready');
      var okP = document.createElement('p');
      okP.className = 'wireless-flags-title';
      okP.textContent = t('flagsReady', info.name || 'Web Bluetooth');
      box.appendChild(okP);
      return;
    }

    box.classList.remove('is-ready');
    var titleP = document.createElement('p');
    titleP.className = 'wireless-flags-title';

    if (!info.flags.length) {
      titleP.textContent = t('flagsUnsupported');
      box.appendChild(titleP);
      return;
    }

    titleP.textContent = t('flagsDetected', info.name);
    box.appendChild(titleP);

    for (var i = 0; i < info.flags.length; i++) {
      (function(flagUrl) {
        var row = document.createElement('div');
        row.className = 'wireless-flag-row';
        var code = document.createElement('code');
        code.className = 'wireless-flag-url';
        code.textContent = flagUrl;
        code.title = flagUrl;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'wireless-flag-copy';
        btn.textContent = t('flagsCopyBtn');
        btn.addEventListener('click', function() { copyFlagText(flagUrl, btn); });
        row.appendChild(code);
        row.appendChild(btn);
        box.appendChild(row);
      })(info.flags[i]);
    }

    var stepP = document.createElement('p');
    stepP.className = 'wireless-flags-step';
    stepP.textContent = t('flagsStep');
    box.appendChild(stepP);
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
    var knownBanner = document.getElementById('wirelessKnownBoardBanner');
    var knownLabel = document.getElementById('wirelessKnownBoardLabel');
    var knownName = document.getElementById('wirelessKnownBoardName');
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
    var displayBoardName = state.configuredBoardName || lastName;
    if (knownBanner) {
      knownBanner.hidden = !displayBoardName;
      if (knownLabel) knownLabel.textContent = t('knownBoardLabel');
      if (knownName) knownName.textContent = displayBoardName || '';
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
    var usbHint = document.getElementById('wirelessUsbHint');
    if (usbHint) usbHint.textContent = t('usbHint');
    renderBrowserFlagsBox();
    if (installBtn) installBtn.textContent = t('installBootBtn');
    var removeHint = document.getElementById('wirelessRemoveHint');
    if (removeHint) removeHint.textContent = t('removeHint');
    var removeBtn = document.getElementById('wirelessRemoveBootButton');
    if (removeBtn) removeBtn.textContent = t('removeBootBtn');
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

      var total = chunks.length + 5;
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
              setStatus(t('usbVerifying'), '', 96);
              enqueue("import os; 'boot.py' in os.listdir() and os.remove('boot.py')\r", function() {
                if (filesObj) filesObj.received_string = '';
                enqueue("os.rename('boot.tmp','boot.py'); print('__BIPES_BOOT_SAVED__', os.stat('boot.py')[6])\r", function() {
                  enqueue("import machine; print('__BIPES_BLE_NAME__', ubinascii.hexlify(machine.unique_id()[-2:]))\r", function() {
                    setTimeout(function() {
                      if (!isActive()) return;
                      var received = (filesObj && filesObj.received_string) || '';
                      var match = received.match(/__BIPES_BOOT_SAVED__\s+(\d+)/);
                      var savedBytes = match ? Number(match[1]) : -1;
                      var nameMatch = received.match(/__BIPES_BLE_NAME__\s+b?['"]?([0-9a-fA-F]{4})['"]?/);
                      var boardName = nameMatch ? ('BitDogLab-' + nameMatch[1].toUpperCase()) : null;
                      if (savedBytes === bytes.length) {
                        if (boardName) {
                          state.configuredBoardName = boardName;
                          refreshCopy();
                        }
                        finishUsb(
                          true,
                          boardName ? t('usbDoneWithName', boardName) : t('usbDone', savedBytes),
                          true
                        );
                      } else {
                        finishUsb(false, t('usbVerifyFailed'), false);
                      }
                    }, 90);
                  });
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

  async function handleRemoveBootViaUsb() {
    if (state.busy) return;

    var serial = getSerial();
    var muxApi = getMux();
    var filesObj = getFiles();
    if (!serial || !muxApi || !filesObj || typeof filesObj._executeFsScript !== 'function' ||
        typeof navigator === 'undefined' || !navigator.serial) {
      setStatus(t('usbUnsupported'), 'error', 0);
      return;
    }

    setBusy(true);

    // Preserve browser user gesture by calling serial.connect() synchronously before any await.
    var alreadyReady = !!(muxApi.connected() && (typeof muxApi.ready !== 'function' || muxApi.ready()));
    if (!alreadyReady) {
      setStatus(t('usbConnecting'), '', 15);
      var connected = false;
      try {
        connected = !!(await serial.connect());
      } catch (e) {
        connected = false;
      }
      if (!connected || !muxApi.connected() || (typeof muxApi.ready === 'function' && !muxApi.ready())) {
        setStatus(t('usbConnectCancelled'), 'error', 0);
        setBusy(false);
        return;
      }
    }

    setStatus(t('usbRemoving'), '', 55);

    var session = serial._session;
    var body = [
      "for name in ('boot.py', 'boot.tmp'):",
      ' try:',
      '  os.remove(name)',
      ' except OSError:',
      '  pass',
      "if 'boot.py' not in os.listdir():",
      " print(start+'OK'+end)",
      'else:',
      " print(start+'ERR:boot.py still exists'+end)"
    ].join('\n');

    filesObj._executeFsScript(
      t('usbRemoving'),
      body,
      7000,
      function() {
        setBusy(false);
        setStatus(t('usbRemoveDone'), 'success', 100);
        setTimeout(function() {
          if (muxApi.connected() && serial._session === session) {
            muxApi.bufferPush('import machine; machine.mem32[0x40058010]=0; machine.reset()\r');
          }
        }, 120);
      },
      function() {
        setBusy(false);
        setStatus(t('usbRemoveFailed'), 'error', 0);
      }
    );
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
    var knownBanner = document.getElementById('wirelessKnownBoardBanner');
    var knownLabel = document.getElementById('wirelessKnownBoardLabel');
    var knownName = document.getElementById('wirelessKnownBoardName');
    var installBtn = document.getElementById('wirelessInstallBootButton');
    var removeBtn = document.getElementById('wirelessRemoveBootButton');

    if (!trigger || !modal) return;

    refreshCopy();

    trigger.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (sendBtn) sendBtn.addEventListener('click', function() { handleSend(true); });
    if (resendBtn) resendBtn.addEventListener('click', function() { handleSend(false); });
    if (installBtn) installBtn.addEventListener('click', handleInstallBootViaUsb);
    if (removeBtn) removeBtn.addEventListener('click', handleRemoveBootViaUsb);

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
