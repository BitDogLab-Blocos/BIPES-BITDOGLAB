// Didactic logic-flow extractor: turns workspace blocks + code structure into
// a concise Setup -> Interrupt (IRQ) -> Loop flowchart model.
'use strict';

(function(global) {
  var Code = global.Code || (global.Code = {});

  var COPY = {
    'pt-br': {
      startNode: 'Início',
      setupTitle: 'SETUP (1× ao ligar)',
      setupDefault: 'Inicializa placa BitDogLab',
      setupFlagsPrefix: 'Avisos: ',
      setupVarsPrefix: 'Variáveis: ',
      irqTitle: 'INTERRUPÇÃO (IRQ)',
      irqLinkLoop: 'avisa o loop',
      irqLinkRobot: 'cancela missão',
      irqButtonTrigger: 'Botão %1 apertado',
      irqButtonAction: '%1 = 1',
      irqRobotTrigger: 'Botão B apertado',
      irqRobotAction: 'Para motores e cancela',
      irqDisplayButtonsTrigger: 'Botão %1 apertado',
      irqDisplayButtonsAction: 'Soma +1 no contador',
      displayButtonState: 'Mostrar estado do botão %1',
      displayButtonStateCount: 'Mostrar botão %1 e contador',
      loopWhileTitle: 'LOOP (repete sem parar)',
      loopWhilePause: 'Pausa 50 ms',
      loopWhileReturn: 'repete',
      loopFiniteTitle: 'SEQUÊNCIA COM REPETIÇÃO',
      loopRobotTitle: 'SEQUÊNCIA DO ROBÔ',
      loopCustomTitle: 'LOOP DE EXECUÇÃO',
      loopStaticTitle: 'CONFIGURAÇÃO FIXA',
      loopNoneTitle: 'FLUXO DO PROGRAMA',
      endNode: 'Fim',
      endRobotNode: 'Fim (motores parados)',
      btnQuestionIrq: '%1 == 1 ?',
      btnFlagReset: '%1 = 0',
      btnQuestionHold: 'Botão %1 segurado ?',
      contactQuestion: 'Contato %1 ativo ?',
      ifQuestion: '%1 ?',
      ifDefaultCondition: 'Condição verdadeira',
      yesLabel: 'Sim',
      noLabel: 'Não',
      releasedLabel: 'Solto',
      repeatTimes: 'Repetir %1×',
      repeatForever: 'Repetir sempre',
      repeatWhile: 'Enquanto %1',
      repeatUntil: 'Até %1',
      emptyMessage: 'Monte alguns blocos na aba Blocos para gerar o fluxograma.',
      blockedMessage: 'Corrija o aviso nos blocos antes de visualizar o fluxograma.',
      buttonShort: { A: 'A', B: 'B', C: 'C', JOYSTICK: 'Joy' },
      flagPrefix: 'aviso_',
      setupPeripherals: [
        { key: 'matrix', re: /neopixel\.NeoPixel|LED_MATRIX/, label: 'Prepara Matriz 5×5' },
        { key: 'oled', re: /SSD1306_I2C|SH1107_I2C|\boled\s*=/, label: 'Prepara Display OLED' },
        { key: 'buttons_irq', re: /(?:botao|button)_\w+\.irq\(/, label: 'Prepara Botões (IRQ)' },
        { key: 'buttons', re: /(?:botao|button)_\w+\s*=\s*Pin\(/, label: 'Prepara Botões' },
        { key: 'led', re: /(?:led_(?:vermelho|verde|azul)|(?:red|green|blue)_led)\s*=\s*PWM\(/, label: 'Prepara LED RGB' },
        { key: 'buzzer', re: /buzzer\s*=\s*PWM\(/, label: 'Prepara Buzzer' },
        { key: 'joystick', re: /(?:joystick|_servo_joy|joy)_[xy]\s*=\s*ADC\(/, label: 'Prepara Joystick' },
        { key: 'mic', re: /(?:adc_mic|microfone|microphone)\s*=\s*ADC\(|ADC\(Pin\(28\)\)/, label: 'Prepara Microfone' },
        { key: 'robot', re: /_robo_|motor_/, label: 'Prepara Robô e Giroscópio' },
        { key: 'mpu6050', re: /_mpu6050|MPU6050/i, label: 'Prepara Sensor MPU6050' },
        { key: 'servo', re: /_servo_pins|_servo_pwms|servo\w*\s*=\s*PWM\(/, label: 'Prepara Servo motor' },
        { key: 'aht20', re: /_aht20|_aht_esq|AHT20\(/, label: 'Prepara Sensor AHT20' },
        { key: 'dht', re: /_dht11_|DHT11|dht\./i, label: 'Prepara Sensor DHT11' },
        { key: 'ultra', re: /HCSR04|ultrassonico|ultrasonic|medir_distancia/, label: 'Prepara Sensor de distância' },
        { key: 'ldr', re: /sensor_luz|light_sensor|ldr/i, label: 'Prepara Sensor de luz' },
        { key: 'contact', re: /_contact_|(?:contato|contact)_(?:dig|comum|common)/, label: 'Prepara Contatos externos' },
        { key: 'ext_led', re: /(?:led_externo|external_led)/, label: 'Prepara LEDs externos' },
        { key: 'csv', re: /_save_data_states/, label: 'Prepara Gravação CSV' }
      ],
      colourNames: {
        '#ef4444': 'vermelho',
        '#facc15': 'amarelo',
        '#22c55e': 'verde',
        '#3b82f6': 'azul'
      },
      robotArrows: {
        robo_setas_iniciar: 'Preparar robô (Botão A)',
        robo_setas_frente: 'Ir 1 casa ↑',
        robo_setas_direita: 'Ir 1 casa →',
        robo_setas_esquerda: 'Ir 1 casa ←',
        robo_setas_voltar: 'Ir 1 casa ↓',
        robo_setas_finalizar: 'Finalizar missão',
        robo_setas_rosto_feliz: 'Mostrar rosto feliz',
        robo_setas_rosto_triste: 'Mostrar rosto triste',
        robo_setas_coracao: 'Mostrar coração',
        robo_setas_led_aceso: 'Acender LED',
        robo_setas_led_piscando: 'Piscar LED',
        robo_setas_bipe: 'Tocar bipe',
        robo_setas_sucesso: 'Tocar som de vitória'
      }
    },
    en: {
      startNode: 'Start',
      setupTitle: 'SETUP (once on boot)',
      setupDefault: 'Initialize BitDogLab board',
      setupFlagsPrefix: 'Flags: ',
      setupVarsPrefix: 'Variables: ',
      irqTitle: 'INTERRUPT (IRQ)',
      irqLinkLoop: 'notifies loop',
      irqLinkRobot: 'cancels mission',
      irqButtonTrigger: 'Button %1 pressed',
      irqButtonAction: '%1 = 1',
      irqRobotTrigger: 'Button B pressed',
      irqRobotAction: 'Stop motors & cancel',
      irqDisplayButtonsTrigger: 'Button %1 pressed',
      irqDisplayButtonsAction: 'Adds +1 to counter',
      displayButtonState: 'Show Button %1 state',
      displayButtonStateCount: 'Show Button %1 and counter',
      loopWhileTitle: 'LOOP (repeats forever)',
      loopWhilePause: 'Pause 50 ms',
      loopWhileReturn: 'repeat',
      loopFiniteTitle: 'FINITE SEQUENCE',
      loopRobotTitle: 'ROBOT SEQUENCE',
      loopCustomTitle: 'EXECUTION LOOP',
      loopStaticTitle: 'STATIC SETUP',
      loopNoneTitle: 'PROGRAM FLOW',
      endNode: 'End',
      endRobotNode: 'End (motors stopped)',
      btnQuestionIrq: '%1 == 1 ?',
      btnFlagReset: '%1 = 0',
      btnQuestionHold: 'Button %1 held ?',
      contactQuestion: 'Contact %1 closed ?',
      ifQuestion: '%1 ?',
      ifDefaultCondition: 'Condition true',
      yesLabel: 'Yes',
      noLabel: 'No',
      releasedLabel: 'Released',
      repeatTimes: 'Repeat %1×',
      repeatForever: 'Repeat forever',
      repeatWhile: 'While %1',
      repeatUntil: 'Until %1',
      emptyMessage: 'Add some blocks in the Blocks tab to generate the flowchart.',
      blockedMessage: 'Fix the block warning before viewing the flowchart.',
      buttonShort: { A: 'A', B: 'B', C: 'C', JOYSTICK: 'Joy' },
      flagPrefix: 'flag_',
      setupPeripherals: [
        { key: 'matrix', re: /neopixel\.NeoPixel|LED_MATRIX/, label: 'Init 5×5 LED Matrix' },
        { key: 'oled', re: /SSD1306_I2C|SH1107_I2C|\boled\s*=/, label: 'Init OLED Display' },
        { key: 'buttons_irq', re: /(?:botao|button)_\w+\.irq\(/, label: 'Init Buttons (IRQ)' },
        { key: 'buttons', re: /(?:botao|button)_\w+\s*=\s*Pin\(/, label: 'Init Buttons' },
        { key: 'led', re: /(?:led_(?:vermelho|verde|azul)|(?:red|green|blue)_led)\s*=\s*PWM\(/, label: 'Init RGB LED' },
        { key: 'buzzer', re: /buzzer\s*=\s*PWM\(/, label: 'Init Buzzer' },
        { key: 'joystick', re: /(?:joystick|_servo_joy|joy)_[xy]\s*=\s*ADC\(/, label: 'Init Joystick' },
        { key: 'mic', re: /(?:adc_mic|microfone|microphone)\s*=\s*ADC\(|ADC\(Pin\(28\)\)/, label: 'Init Microphone' },
        { key: 'robot', re: /_robo_|motor_/, label: 'Init Robot & Gyro' },
        { key: 'mpu6050', re: /_mpu6050|MPU6050/i, label: 'Init MPU6050 sensor' },
        { key: 'servo', re: /_servo_pins|_servo_pwms|servo\w*\s*=\s*PWM\(/, label: 'Init Servo motor' },
        { key: 'aht20', re: /_aht20|_aht_esq|AHT20\(/, label: 'Init AHT20 sensor' },
        { key: 'dht', re: /_dht11_|DHT11|dht\./i, label: 'Init DHT11 sensor' },
        { key: 'ultra', re: /HCSR04|ultrassonico|ultrasonic|medir_distancia/, label: 'Init Distance sensor' },
        { key: 'ldr', re: /sensor_luz|light_sensor|ldr/i, label: 'Init Light sensor' },
        { key: 'contact', re: /_contact_|(?:contato|contact)_(?:dig|comum|common)/, label: 'Init External contacts' },
        { key: 'ext_led', re: /(?:led_externo|external_led)/, label: 'Init External LEDs' },
        { key: 'csv', re: /_save_data_states/, label: 'Init CSV logger' }
      ],
      colourNames: {
        '#ef4444': 'red',
        '#facc15': 'yellow',
        '#22c55e': 'green',
        '#3b82f6': 'blue'
      },
      robotArrows: {
        robo_setas_iniciar: 'Prepare robot (Button A)',
        robo_setas_frente: 'Move 1 cell ↑',
        robo_setas_direita: 'Move 1 cell →',
        robo_setas_esquerda: 'Move 1 cell ←',
        robo_setas_voltar: 'Move 1 cell ↓',
        robo_setas_finalizar: 'Finish mission',
        robo_setas_rosto_feliz: 'Show happy face',
        robo_setas_rosto_triste: 'Show sad face',
        robo_setas_coracao: 'Show heart',
        robo_setas_led_aceso: 'Turn LED on',
        robo_setas_led_piscando: 'Blink LED',
        robo_setas_bipe: 'Play beep',
        robo_setas_sucesso: 'Play victory sound'
      }
    }
  };

  function resolveLang(lang) {
    var raw = String(lang || (Code && Code.LANG) || 'pt-br').toLowerCase();
    return raw.indexOf('en') === 0 ? 'en' : 'pt-br';
  }

  function format1(template, value) {
    return String(template || '').replace('%1', value == null ? '' : String(value));
  }

  function isEnabledBlock(block) {
    if (!block) return false;
    return typeof block.isEnabled === 'function' ? block.isEnabled() : true;
  }

  function stripEmojis(text) {
    // Keep simple geometric arrows, remove pictographs and stopwatch symbols for clean B&W chart
    return String(text || '')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}\uFE0F]/gu, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function cleanLabel(text) {
    var cleaned = stripEmojis(text)
      .replace(/\(\s*(?:Valor guardado em|Stored value in)\s+([^)]+?)\s*\)/gi, '$1')
      // Strip hardware wiring / I2C / pin configuration suffixes from flowchart labels
      .replace(/\s*TRIG\/SCL\s+\d+\s+ECHO\/SDA\s+\d+/gi, '')
      .replace(/\s*SCL\s+(?:Conexão|Connection)\s+\d+\s+SDA\s+(?:Conexão|Connection)\s+\d+/gi, '')
      .replace(/\s*\(I2C[01]\)/gi, '')
      .replace(/(Nível de luz \(%\)|Light level \(%\)|Temperatura DHT11|DHT11 temperature|Umidade DHT11|DHT11 humidity)\s+(?:na\s+Conexão|on\s+Connection)\s+\d+/gi, '$1')
      // Strip display hardware model/size selectors across OLED, DHT11, LDR, HC-SR04, MPU6050
      .replace(/\s*\b(?:tipo de display|tamanho da tela|tela)\b\s+(?:pequen[oa]\s+OLED|grande\s+SH1107)/gi, '')
      .replace(/\s*\b(?:display type|screen size|screen)\b\s+(?:small\s+OLED|large\s+SH1107)/gi, '')
      .replace(/\(\s+/g, '(')
      .replace(/\s+\)/g, ')')
      .replace(/\s+/g, ' ')
      .trim();
    return cleaned;
  }

  function getVarDisplayName(block) {
    if (!block || typeof block.getField !== 'function') return '';
    var field = block.getField('VAR');
    if (field && typeof field.getText === 'function') {
      return cleanLabel(field.getText());
    }
    var raw = typeof block.getFieldValue === 'function' ? block.getFieldValue('VAR') : '';
    return cleanLabel(raw);
  }

  function describeExpr(block, copy) {
    if (!block) return '';
    if (block.type === 'variables_valor_guardado') {
      return getVarDisplayName(block) || 'var';
    }
    if (block.type === 'math_number') {
      return String(block.getFieldValue('NUM'));
    }
    if (block.type === 'logic_compare') {
      var ops = { EQ: '=', NEQ: '≠', LT: '<', LTE: '≤', GT: '>', GTE: '≥' };
      var op = ops[block.getFieldValue('OP')] || '=';
      var a = describeExpr(block.getInputTargetBlock('A'), copy) || '?';
      var b = describeExpr(block.getInputTargetBlock('B'), copy) || '?';
      return a + ' ' + op + ' ' + b;
    }
    if (block.type === 'logic_operation') {
      var lop = block.getFieldValue('OP') === 'OR' ? (copy.yesLabel === 'Sim' ? 'OU' : 'OR') : (copy.yesLabel === 'Sim' ? 'E' : 'AND');
      var la = describeExpr(block.getInputTargetBlock('A'), copy) || '?';
      var lb = describeExpr(block.getInputTargetBlock('B'), copy) || '?';
      return la + ' ' + lop + ' ' + lb;
    }
    if (block.type === 'logic_negate') {
      var neg = copy.yesLabel === 'Sim' ? 'NÃO ' : 'NOT ';
      return neg + (describeExpr(block.getInputTargetBlock('BOOL'), copy) || '?');
    }
    if (block.type === 'ldr_valor' || block.type === 'dht11_temperatura' || block.type === 'dht11_umidade') {
      return cleanLabel(typeof block.toString === 'function' ? block.toString() : block.type)
        .replace(/\s+(?:na\s+Conexão|on\s+Connection)\s+\d+/gi, '')
        .trim();
    }
    return cleanLabel(typeof block.toString === 'function' ? block.toString() : block.type);
  }

  function describeBlockText(block, copy) {
    if (!block) return '';
    if (block.type === 'variables_guardar') {
      var vn = getVarDisplayName(block) || 'var';
      var vv = describeExpr(block.getInputTargetBlock('VALUE'), copy) || '0';
      return vn + ' = ' + vv;
    }
    if (block.type === 'variables_alterar') {
      var target = block.getInputTargetBlock && block.getInputTargetBlock('TARGET');
      var an = (target && target.type === 'variables_valor_guardado')
        ? getVarDisplayName(target)
        : getVarDisplayName(block);
      var av = describeExpr(block.getInputTargetBlock('VALUE'), copy) || '0';
      return (an || 'var') + ' = ' + av;
    }
    if (block.type === 'variables_adicionar') {
      var pn = getVarDisplayName(block) || 'var';
      var pa = describeExpr(block.getInputTargetBlock('AMOUNT'), copy) || '1';
      return pn + ' = ' + pn + ' + ' + pa;
    }
    if (block.type === 'variables_tirar') {
      var mn = getVarDisplayName(block) || 'var';
      var ma = describeExpr(block.getInputTargetBlock('AMOUNT'), copy) || '1';
      return mn + ' = ' + mn + ' - ' + ma;
    }
    if (block.type === 'display_mostrar_estado_botao') {
      var bShort = getButtonShort(block, copy);
      var hasCount = typeof block.getFieldValue === 'function' && block.getFieldValue('MOSTRAR_CONTAGEM') === 'TRUE';
      return format1(hasCount ? copy.displayButtonStateCount : copy.displayButtonState, bShort);
    }
    if (copy.robotArrows[block.type]) {
      var arrowText = copy.robotArrows[block.type];
      var colorVal = typeof block.getFieldValue === 'function' ? block.getFieldValue('COR') : null;
      if (colorVal) {
        var colorName = copy.colourNames[String(colorVal).toLowerCase()];
        if (colorName) {
          arrowText += ' (' + colorName + ')';
        }
      }
      return arrowText;
    }

    var raw = typeof block.toString === 'function' ? block.toString() : block.type;
    return cleanLabel(raw) || block.type;
  }

  function describeCondition(condBlock, copy) {
    if (!condBlock) return copy.ifDefaultCondition;
    var text = describeExpr(condBlock, copy).replace(/\?+$/, '').trim();
    return text || copy.ifDefaultCondition;
  }

  function getButtonShort(block, copy) {
    var code = typeof block.getFieldValue === 'function' ? block.getFieldValue('BOTAO') : 'A';
    return copy.buttonShort[code] || code || 'A';
  }

  function getFlagName(btnShort, copy) {
    return copy.flagPrefix + btnShort;
  }

  function getLoopMeta(loopMode, copy) {
    if (loopMode === 'finite_repeat') {
      return { title: copy.loopFiniteTitle, repeatsForever: false, endLabel: copy.endNode };
    }
    if (loopMode === 'sequential_robot') {
      return { title: copy.loopRobotTitle, repeatsForever: false, endLabel: copy.endRobotNode };
    }
    if (loopMode === 'custom_loop') {
      return { title: copy.loopCustomTitle, repeatsForever: true, pauseLabel: null, returnLabel: copy.loopWhileReturn };
    }
    if (loopMode === 'static_config') {
      return { title: copy.loopStaticTitle, repeatsForever: false, endLabel: copy.endNode };
    }
    if (loopMode === 'while_true') {
      return {
        title: copy.loopWhileTitle,
        repeatsForever: true,
        pauseLabel: copy.loopWhilePause,
        returnLabel: copy.loopWhileReturn
      };
    }
    return { title: copy.loopNoneTitle, repeatsForever: false, endLabel: copy.endNode };
  }

  function addInterrupt(registry, key, item) {
    if (registry.seen[key]) return;
    registry.seen[key] = true;
    registry.items.push(item);
  }

  function extractNode(block, copy, interrupts, stats) {
    var type = block.type;

    // 1. Button with hardware interrupt (IRQ -> flag = 1 -> checked inside loop)
    if (type === 'botao_se_apertado') {
      var btnShort = getButtonShort(block, copy);
      var flagName = getFlagName(btnShort, copy);
      addInterrupt(interrupts, 'btn_' + btnShort, {
        flagName: flagName,
        trigger: format1(copy.irqButtonTrigger, btnShort),
        action: format1(copy.irqButtonAction, flagName)
      });
      stats.decisions += 1;

      var inner = walkChain(block.getInputTargetBlock('DO'), copy, interrupts, stats);
      var yesNodes = [{ kind: 'action', blockType: 'flag_reset', label: format1(copy.btnFlagReset, flagName) }]
        .concat(inner);

      return {
        kind: 'decision',
        blockType: type,
        isIrq: true,
        flagName: flagName,
        question: format1(copy.btnQuestionIrq, flagName),
        yesLabel: copy.yesLabel,
        noLabel: copy.noLabel,
        yesNodes: yesNodes,
        noNodes: []
      };
    }

    // 2. Button polled continuously inside loop (while held / released)
    if (type === 'botao_enquanto_apertado') {
      var holdShort = getButtonShort(block, copy);
      stats.decisions += 1;
      return {
        kind: 'decision',
        blockType: type,
        isIrq: false,
        question: format1(copy.btnQuestionHold, holdShort),
        yesLabel: copy.yesLabel,
        noLabel: copy.releasedLabel,
        yesNodes: walkChain(block.getInputTargetBlock('DO'), copy, interrupts, stats),
        noNodes: walkChain(block.getInputTargetBlock('ELSE'), copy, interrupts, stats)
      };
    }

    // 3. External alligator-clip contact trigger
    if (type === 'external_contact_when_closed') {
      var dig = typeof block.getFieldValue === 'function' ? block.getFieldValue('DIG') : '1';
      stats.decisions += 1;
      return {
        kind: 'decision',
        blockType: type,
        isIrq: false,
        question: format1(copy.contactQuestion, dig),
        yesLabel: copy.yesLabel,
        noLabel: copy.noLabel,
        yesNodes: walkChain(block.getInputTargetBlock('DO'), copy, interrupts, stats),
        noNodes: []
      };
    }

    // 4. Generic conditionals (If / If-Else)
    if (type === 'controls_if' || type === 'controls_ifelse') {
      var condText = describeCondition(block.getInputTargetBlock('IF0'), copy);
      stats.decisions += 1;
      return {
        kind: 'decision',
        blockType: type,
        isIrq: false,
        question: format1(copy.ifQuestion, condText),
        yesLabel: copy.yesLabel,
        noLabel: copy.noLabel,
        yesNodes: walkChain(block.getInputTargetBlock('DO0'), copy, interrupts, stats),
        noNodes: type === 'controls_ifelse'
          ? walkChain(block.getInputTargetBlock('ELSE'), copy, interrupts, stats)
          : []
      };
    }

    // 5. Repetition containers
    if (type === 'controls_repeat_simple' || type === 'controls_repeat_ext') {
      var times = typeof block.getFieldValue === 'function' ? block.getFieldValue('TIMES') : null;
      if (!times && typeof block.getInputTargetBlock === 'function') {
        var timesBlock = block.getInputTargetBlock('TIMES');
        if (timesBlock && typeof timesBlock.toString === 'function') {
          times = cleanLabel(timesBlock.toString(20));
        }
      }
      stats.repeats += 1;
      return {
        kind: 'repeat',
        blockType: type,
        label: format1(copy.repeatTimes, times || 'N'),
        bodyNodes: walkChain(block.getInputTargetBlock('DO'), copy, interrupts, stats)
      };
    }

    if (type === 'controls_repeat_forever') {
      stats.repeats += 1;
      return {
        kind: 'repeat',
        blockType: type,
        label: copy.repeatForever,
        bodyNodes: walkChain(block.getInputTargetBlock('DO'), copy, interrupts, stats)
      };
    }

    if (type === 'controls_whileUntil') {
      var mode = typeof block.getFieldValue === 'function' ? block.getFieldValue('MODE') : 'WHILE';
      var whileCond = describeCondition(block.getInputTargetBlock('BOOL'), copy);
      stats.repeats += 1;
      return {
        kind: 'repeat',
        blockType: type,
        label: format1(mode === 'UNTIL' ? copy.repeatUntil : copy.repeatWhile, whileCond),
        bodyNodes: walkChain(block.getInputTargetBlock('DO'), copy, interrupts, stats)
      };
    }

    // Special IRQ-registering action blocks
    if (type === 'robo_setas_iniciar') {
      addInterrupt(interrupts, 'robot_stop_b', {
        trigger: copy.irqRobotTrigger,
        action: copy.irqRobotAction
      });
    } else if (type === 'display_mostrar_estado_botao' &&
        typeof block.getFieldValue === 'function' &&
        block.getFieldValue('MOSTRAR_CONTAGEM') === 'TRUE') {
      var cntBtn = getButtonShort(block, copy);
      addInterrupt(interrupts, 'display_btn_count_' + cntBtn, {
        trigger: format1(copy.irqDisplayButtonsTrigger, cntBtn),
        action: copy.irqDisplayButtonsAction
      });
    }

    // 6. Standard action block
    stats.actions += 1;
    var actionNode = {
      kind: 'action',
      blockType: type,
      label: describeBlockText(block, copy)
    };

    var nested = typeof block.getInputTargetBlock === 'function'
      ? (block.getInputTargetBlock('DO') || block.getInputTargetBlock('STACK') || block.getInputTargetBlock('EACH_STEP'))
      : null;
    if (nested) {
      actionNode.children = walkChain(nested, copy, interrupts, stats);
    }
    return actionNode;
  }

  function walkChain(firstBlock, copy, interrupts, stats, setupExtras, isTopLevel) {
    var nodes = [];
    var current = firstBlock;
    while (current) {
      if (isEnabledBlock(current)) {
        // Setup-only blocks run once in SETUP, not inside LOOP.
        if (current.type === 'external_contact_prepare') {
          // Already represented in SETUP via setupPeripherals
        } else if (isTopLevel && current.type === 'variables_guardar') {
          if (setupExtras) setupExtras.push(describeBlockText(current, copy));
        } else {
          nodes.push(extractNode(current, copy, interrupts, stats));
        }
      }
      current = typeof current.getNextBlock === 'function' ? current.getNextBlock() : null;
    }
    return nodes;
  }

  function extractConciseSetup(explained, interrupts, copy) {
    var setupCode = '';
    if (explained && Array.isArray(explained.cards)) {
      for (var i = 0; i < explained.cards.length; i++) {
        if (explained.cards[i].id === 'setup') {
          setupCode = explained.cards[i].code || '';
          break;
        }
      }
    }

    var items = [];
    var hasButtonsIrq = false;
    var hasRobot = false;
    for (var j = 0; j < copy.setupPeripherals.length; j++) {
      var rule = copy.setupPeripherals[j];
      if (rule.key === 'buttons' && hasButtonsIrq) continue;
      if (rule.key === 'mpu6050' && hasRobot) continue;
      if (rule.re.test(setupCode)) {
        if (rule.key === 'buttons_irq') hasButtonsIrq = true;
        if (rule.key === 'robot') hasRobot = true;
        items.push(rule.label);
      }
    }

    // Add concise flag initialization line if button IRQs exist
    var flagNames = [];
    for (var k = 0; k < interrupts.items.length; k++) {
      if (interrupts.items[k].flagName) {
        flagNames.push(interrupts.items[k].flagName + ' = 0');
      }
    }
    if (flagNames.length) {
      items.push(flagNames.join(', '));
    }

    // Detect user-created variables cleanly from workspace if available
    if (!items.length) {
      items.push(copy.setupDefault);
    }
    return items;
  }

  function buildFromWorkspace(workspace, lang) {
    lang = resolveLang(lang);
    var copy = COPY[lang];
    var boardLabel = (global.BitdogLabConfig && global.BitdogLabConfig.BOARD_NAME) || 'BitDogLab';
    var targetWorkspace = workspace || (Code && Code.workspace) || null;

    if (!targetWorkspace || (typeof targetWorkspace.getAllBlocks === 'function' &&
        targetWorkspace.getAllBlocks(false).length === 0)) {
      return {
        lang: lang,
        boardLabel: boardLabel,
        isEmpty: true,
        blocked: false,
        message: copy.emptyMessage,
        setup: null,
        interrupts: null,
        loop: null,
        stats: { blocks: 0, decisions: 0, repeats: 0, actions: 0, interrupts: 0 }
      };
    }

    var explained = (global.CodeExplainer && typeof global.CodeExplainer.explainWorkspace === 'function')
      ? global.CodeExplainer.explainWorkspace(targetWorkspace, lang)
      : null;

    if (explained && explained.blocked) {
      return {
        lang: lang,
        boardLabel: explained.boardLabel || boardLabel,
        isEmpty: false,
        blocked: true,
        message: explained.message || copy.blockedMessage,
        summary: explained.summary || '',
        issues: explained.issues || [],
        setup: null,
        interrupts: null,
        loop: null,
        stats: { blocks: 0, decisions: 0, repeats: 0, actions: 0, interrupts: 0 }
      };
    }

    var interrupts = { seen: {}, items: [] };
    var stats = {
      blocks: typeof targetWorkspace.getAllBlocks === 'function' ? targetWorkspace.getAllBlocks(false).length : 0,
      decisions: 0,
      repeats: 0,
      actions: 0,
      interrupts: 0
    };

    var topBlocks = typeof targetWorkspace.getTopBlocks === 'function'
      ? targetWorkspace.getTopBlocks(true)
      : [];
    var flowNodes = [];
    var setupVarInits = [];

    for (var i = 0; i < topBlocks.length; i++) {
      var top = topBlocks[i];
      if (!isEnabledBlock(top) || top.outputConnection) continue;
      var chainNodes = walkChain(top, copy, interrupts, stats, setupVarInits, true);
      for (var j = 0; j < chainNodes.length; j++) {
        flowNodes.push(chainNodes[j]);
      }
    }

    stats.interrupts = interrupts.items.length;
    var loopMode = (explained && explained.loopMode) || 'while_true';
    var loopMeta = getLoopMeta(loopMode, copy);

    var setupItems = extractConciseSetup(explained, interrupts, copy);
    if (setupVarInits.length) {
      for (var v = 0; v < setupVarInits.length; v++) {
        setupItems.push(setupVarInits[v]);
      }
    } else if (typeof targetWorkspace.getAllVariables === 'function') {
      var userVars = targetWorkspace.getAllVariables()
        .map(function(vb) { return vb && vb.name ? String(vb.name) : ''; })
        .filter(Boolean);
      if (userVars.length) {
        setupItems.push(copy.setupVarsPrefix + userVars.join(', '));
      }
    }

    return {
      lang: lang,
      boardLabel: (explained && explained.boardLabel) || boardLabel,
      isEmpty: false,
      blocked: false,
      loopMode: loopMode,
      startNode: copy.startNode,
      setup: {
        title: copy.setupTitle,
        items: setupItems
      },
      interrupts: {
        hasInterrupts: interrupts.items.length > 0,
        title: copy.irqTitle,
        linkLabel: loopMode === 'sequential_robot' ? copy.irqLinkRobot : copy.irqLinkLoop,
        items: interrupts.items
      },
      loop: {
        mode: loopMode,
        title: loopMeta.title,
        repeatsForever: loopMeta.repeatsForever,
        pauseLabel: loopMeta.pauseLabel || null,
        returnLabel: loopMeta.returnLabel || null,
        endLabel: loopMeta.endLabel || null,
        nodes: flowNodes
      },
      stats: stats
    };
  }

  var api = {
    buildFromWorkspace: buildFromWorkspace
  };

  global.LogicFlow = api;
  Code.LogicFlow = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
