// Didactic logic-flow extractor: turns workspace blocks + code structure into
// a simple Setup -> Interrupt (IRQ) -> Loop flowchart model.
'use strict';

(function(global) {
  var Code = global.Code || (global.Code = {});

  var COPY = {
    'pt-br': {
      setupTitle: 'SETUP',
      setupBadge: 'Executa 1 vez ao ligar',
      setupSummary: 'Prepara os pinos, sensores e variáveis antes do programa começar.',
      setupDefault: 'Inicializa a placa BitDogLab com os recursos necessários.',
      irqTitle: 'INTERRUPÇÃO (IRQ)',
      irqBadge: 'Acontece na hora',
      irqSummary: 'O hardware avisa o programa instantaneamente quando o evento ocorre, sem travar o loop.',
      irqButtonTrigger: 'Botão %1 pressionado',
      irqButtonAction: 'Ativa aviso = 1 (flag)',
      irqButtonNote: 'Filtro de 200 ms contra cliques repetidos',
      irqRobotTrigger: 'Botão B pressionado durante a missão',
      irqRobotAction: 'Cancela a missão na hora e para os motores',
      irqRobotNote: 'Interrupção de segurança imediata (hard IRQ)',
      irqDisplayButtonsTrigger: 'Botões A, B, C ou Joystick',
      irqDisplayButtonsAction: 'Registram cada clique instantaneamente',
      irqDisplayButtonsNote: 'Monitoramento automático por interrupção',
      loopWhileTitle: 'LOOP PRINCIPAL',
      loopWhileBadge: 'Repete sem parar',
      loopWhileSummary: 'Verifica condições e executa as ações em ciclo contínuo enquanto a placa estiver ligada.',
      loopWhileFooter: 'Volta ao início do LOOP (pausa de 50 ms)',
      loopFiniteTitle: 'SEQUÊNCIA COM REPETIÇÃO',
      loopFiniteBadge: 'Roda e termina',
      loopFiniteSummary: 'Executa a repetição definida e encerra automaticamente ao concluir todas as voltas.',
      loopFiniteFooter: 'Fim do programa',
      loopRobotTitle: 'SEQUÊNCIA DO ROBÔ',
      loopRobotBadge: 'Passo a passo',
      loopRobotSummary: 'Executa cada comando do percurso na ordem montada, da largada até a chegada.',
      loopRobotFooter: 'Fim da missão (motores parados)',
      loopCustomTitle: 'LOOP DE EXECUÇÃO',
      loopCustomBadge: 'Controle próprio',
      loopCustomSummary: 'Executa o ciclo contínuo gerado pelos blocos de música ou animação.',
      loopCustomFooter: 'Ciclo contínuo ativo',
      loopStaticTitle: 'CONFIGURAÇÃO FIXA',
      loopStaticBadge: 'Mantém o estado',
      loopStaticSummary: 'Aplica a configuração uma vez na inicialização e mantém o estado na placa.',
      loopStaticFooter: 'Estado mantido na placa',
      loopNoneTitle: 'FLUXO DE EXECUÇÃO',
      loopNoneBadge: 'Etapas do programa',
      loopNoneSummary: 'Mostra a ordem em que a placa executa os blocos montados.',
      loopNoneFooter: 'Fim do fluxo',
      btnQuestionIrq: 'Aviso do Botão %1 == 1?',
      btnFlagReset: 'Zera o aviso (= 0)',
      btnQuestionHold: 'Botão %1 está segurado?',
      contactQuestion: 'Houve contato na conexão %1?',
      ifQuestion: '%1?',
      ifDefaultCondition: 'Condição é verdadeira',
      yesFlag: 'Sim (1)',
      noFlag: 'Não (0)',
      yesLabel: 'Sim',
      noLabel: 'Não',
      releasedLabel: 'Solto',
      continueBranch: 'Segue adiante',
      repeatTimes: 'Repetir %1 vezes',
      repeatForever: 'Repetir para sempre',
      repeatWhile: 'Enquanto %1',
      repeatUntil: 'Até %1',
      emptyAction: 'Nenhuma ação interna',
      emptyMessage: 'Monte alguns blocos na aba Blocos para gerar o fluxo de funcionamento.',
      blockedMessage: 'Corrija o aviso nos blocos antes de visualizar o fluxo completo.',
      buttonNames: {
        A: 'A (Vermelho)',
        B: 'B (Azul)',
        C: 'C (Verde)',
        JOYSTICK: 'Joystick'
      },
      colourNames: {
        '#ef4444': 'vermelho',
        '#facc15': 'amarelo',
        '#22c55e': 'verde',
        '#3b82f6': 'azul'
      },
      robotArrows: {
        robo_setas_iniciar: '🚩 Preparar robô e aguardar Botão A',
        robo_setas_frente: '⬆️ Avançar 1 casa para cima',
        robo_setas_direita: '➡️ Ir 1 casa para a direita',
        robo_setas_esquerda: '⬅️ Ir 1 casa para a esquerda',
        robo_setas_voltar: '⬇️ Ir 1 casa para baixo',
        robo_setas_finalizar: '🏁 Parar robô e finalizar missão',
        robo_setas_rosto_feliz: '😊 Mostrar rosto feliz',
        robo_setas_rosto_triste: '😢 Mostrar rosto triste',
        robo_setas_coracao: '❤️ Mostrar coração',
        robo_setas_led_aceso: '💡 Acender LED',
        robo_setas_led_piscando: '✨ Piscar LED',
        robo_setas_bipe: '🔔 Tocar bipe',
        robo_setas_sucesso: '🏆 Tocar som de vitória'
      }
    },
    en: {
      setupTitle: 'SETUP',
      setupBadge: 'Runs once on boot',
      setupSummary: 'Prepares pins, sensors, and variables before the program begins.',
      setupDefault: 'Initializes the BitDogLab board with the required peripherals.',
      irqTitle: 'INTERRUPT (IRQ)',
      irqBadge: 'Triggers immediately',
      irqSummary: 'Hardware notifies the program as soon as the event happens, without stalling the loop.',
      irqButtonTrigger: 'Button %1 pressed',
      irqButtonAction: 'Sets flag = 1',
      irqButtonNote: '200 ms debounce filter against double triggers',
      irqRobotTrigger: 'Button B pressed during mission',
      irqRobotAction: 'Cancels mission immediately and stops motors',
      irqRobotNote: 'Immediate safety interrupt (hard IRQ)',
      irqDisplayButtonsTrigger: 'Buttons A, B, C, or Joystick',
      irqDisplayButtonsAction: 'Record each press immediately',
      irqDisplayButtonsNote: 'Automatic interrupt monitoring',
      loopWhileTitle: 'MAIN LOOP',
      loopWhileBadge: 'Repeats forever',
      loopWhileSummary: 'Checks conditions and runs actions continuously while the board is powered.',
      loopWhileFooter: 'Returns to top of LOOP (50 ms pause)',
      loopFiniteTitle: 'FINITE SEQUENCE',
      loopFiniteBadge: 'Runs and finishes',
      loopFiniteSummary: 'Runs the configured repetition and stops automatically after the last round.',
      loopFiniteFooter: 'End of program',
      loopRobotTitle: 'ROBOT SEQUENCE',
      loopRobotBadge: 'Step by step',
      loopRobotSummary: 'Executes each path command in order from start to finish.',
      loopRobotFooter: 'Mission finished (motors stopped)',
      loopCustomTitle: 'EXECUTION LOOP',
      loopCustomBadge: 'Self-managed cycle',
      loopCustomSummary: 'Runs the continuous loop generated by sound or animation blocks.',
      loopCustomFooter: 'Continuous cycle active',
      loopStaticTitle: 'STATIC SETUP',
      loopStaticBadge: 'Holds state',
      loopStaticSummary: 'Applies the configuration once at startup and keeps the board state.',
      loopStaticFooter: 'State held on board',
      loopNoneTitle: 'EXECUTION FLOW',
      loopNoneBadge: 'Program steps',
      loopNoneSummary: 'Shows the order in which the board executes your blocks.',
      loopNoneFooter: 'End of flow',
      btnQuestionIrq: 'Button %1 flag == 1?',
      btnFlagReset: 'Resets flag (= 0)',
      btnQuestionHold: 'Is Button %1 held?',
      contactQuestion: 'Is contact closed on %1?',
      ifQuestion: '%1?',
      ifDefaultCondition: 'Condition is true',
      yesFlag: 'Yes (1)',
      noFlag: 'No (0)',
      yesLabel: 'Yes',
      noLabel: 'No',
      releasedLabel: 'Released',
      continueBranch: 'Continue',
      repeatTimes: 'Repeat %1 times',
      repeatForever: 'Repeat forever',
      repeatWhile: 'While %1',
      repeatUntil: 'Until %1',
      emptyAction: 'No inner actions',
      emptyMessage: 'Add some blocks in the Blocks tab to generate the execution flow.',
      blockedMessage: 'Fix the block warning before viewing the full execution flow.',
      buttonNames: {
        A: 'A (Red)',
        B: 'B (Blue)',
        C: 'C (Green)',
        JOYSTICK: 'Joystick'
      },
      colourNames: {
        '#ef4444': 'red',
        '#facc15': 'yellow',
        '#22c55e': 'green',
        '#3b82f6': 'blue'
      },
      robotArrows: {
        robo_setas_iniciar: '🚩 Prepare robot and wait for Button A',
        robo_setas_frente: '⬆️ Move 1 cell up',
        robo_setas_direita: '➡️ Move 1 cell right',
        robo_setas_esquerda: '⬅️ Move 1 cell left',
        robo_setas_voltar: '⬇️ Move 1 cell down',
        robo_setas_finalizar: '🏁 Stop robot and finish mission',
        robo_setas_rosto_feliz: '😊 Show happy face',
        robo_setas_rosto_triste: '😢 Show sad face',
        robo_setas_coracao: '❤️ Show heart',
        robo_setas_led_aceso: '💡 Turn LED on',
        robo_setas_led_piscando: '✨ Blink LED',
        robo_setas_bipe: '🔔 Play beep',
        robo_setas_sucesso: '🏆 Play victory sound'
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

  function resolveBlockColour(block) {
    if (!block || typeof block.getColour !== 'function') return '#4f46e5';
    var colour = block.getColour();
    if (typeof colour === 'string' && colour.charAt(0) === '#') {
      return colour.toLowerCase() === '#ffffff' ? '#6d28d9' : colour;
    }
    var hue = Number(colour);
    if (!isNaN(hue)) {
      return 'hsl(' + Math.round(hue) + ', 58%, 45%)';
    }
    return '#4f46e5';
  }

  function cleanLabel(text) {
    return String(text || '')
      .replace(/\s*\btipo de display\b\s+(pequeno\s+OLED|grande\s+SH1107)/gi, '')
      .replace(/\s*\bdisplay type\b\s+(small\s+OLED|large\s+SH1107)/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function describeBlockText(block, copy) {
    if (!block) return '';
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

    var raw = '';
    if (typeof block.toString === 'function') {
      raw = block.toString(96);
    }
    raw = cleanLabel(raw);
    return raw || block.type;
  }

  function describeCondition(condBlock, copy) {
    if (!condBlock) return copy.ifDefaultCondition;
    var text = cleanLabel(typeof condBlock.toString === 'function' ? condBlock.toString(72) : condBlock.type);
    text = text.replace(/\?+$/, '').trim();
    return text || copy.ifDefaultCondition;
  }

  function getButtonLabel(block, copy) {
    var code = typeof block.getFieldValue === 'function' ? block.getFieldValue('BOTAO') : '';
    return copy.buttonNames[code] || code || 'A';
  }

  function getLoopMeta(loopMode, copy) {
    if (loopMode === 'finite_repeat') {
      return {
        title: copy.loopFiniteTitle,
        badge: copy.loopFiniteBadge,
        summary: copy.loopFiniteSummary,
        repeatsForever: false,
        repeatFooter: copy.loopFiniteFooter
      };
    }
    if (loopMode === 'sequential_robot') {
      return {
        title: copy.loopRobotTitle,
        badge: copy.loopRobotBadge,
        summary: copy.loopRobotSummary,
        repeatsForever: false,
        repeatFooter: copy.loopRobotFooter
      };
    }
    if (loopMode === 'custom_loop') {
      return {
        title: copy.loopCustomTitle,
        badge: copy.loopCustomBadge,
        summary: copy.loopCustomSummary,
        repeatsForever: true,
        repeatFooter: copy.loopCustomFooter
      };
    }
    if (loopMode === 'static_config') {
      return {
        title: copy.loopStaticTitle,
        badge: copy.loopStaticBadge,
        summary: copy.loopStaticSummary,
        repeatsForever: false,
        repeatFooter: copy.loopStaticFooter
      };
    }
    if (loopMode === 'while_true') {
      return {
        title: copy.loopWhileTitle,
        badge: copy.loopWhileBadge,
        summary: copy.loopWhileSummary,
        repeatsForever: true,
        repeatFooter: copy.loopWhileFooter
      };
    }
    return {
      title: copy.loopNoneTitle,
      badge: copy.loopNoneBadge,
      summary: copy.loopNoneSummary,
      repeatsForever: false,
      repeatFooter: copy.loopNoneFooter
    };
  }

  function addInterrupt(registry, key, item) {
    if (registry.seen[key]) return;
    registry.seen[key] = true;
    registry.items.push(item);
  }

  function extractNode(block, copy, interrupts, stats) {
    var type = block.type;
    var colour = resolveBlockColour(block);

    // 1. Button with hardware interrupt (IRQ -> flag = 1 -> checked inside loop)
    if (type === 'botao_se_apertado') {
      var btnCode = typeof block.getFieldValue === 'function' ? block.getFieldValue('BOTAO') : 'A';
      var btnName = getButtonLabel(block, copy);
      addInterrupt(interrupts, 'btn_' + btnCode, {
        trigger: format1(copy.irqButtonTrigger, btnName),
        action: copy.irqButtonAction,
        note: copy.irqButtonNote,
        colour: colour
      });
      stats.decisions += 1;
      var doNodes = walkChain(block.getInputTargetBlock('DO'), copy, interrupts, stats);
      return {
        kind: 'decision',
        blockType: type,
        colour: colour,
        isIrq: true,
        question: format1(copy.btnQuestionIrq, btnName),
        flagResetNote: copy.btnFlagReset,
        yesLabel: copy.yesFlag,
        noLabel: copy.noFlag,
        yesNodes: doNodes,
        noNodes: []
      };
    }

    // 2. Button polled continuously inside loop (while held / released)
    if (type === 'botao_enquanto_apertado') {
      var holdBtnName = getButtonLabel(block, copy);
      stats.decisions += 1;
      return {
        kind: 'decision',
        blockType: type,
        colour: colour,
        isIrq: false,
        question: format1(copy.btnQuestionHold, holdBtnName),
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
        colour: colour,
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
        colour: colour,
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
        colour: colour,
        label: format1(copy.repeatTimes, times || 'N'),
        bodyNodes: walkChain(block.getInputTargetBlock('DO'), copy, interrupts, stats)
      };
    }

    if (type === 'controls_repeat_forever') {
      stats.repeats += 1;
      return {
        kind: 'repeat',
        blockType: type,
        colour: colour,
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
        colour: colour,
        label: format1(mode === 'UNTIL' ? copy.repeatUntil : copy.repeatWhile, whileCond),
        bodyNodes: walkChain(block.getInputTargetBlock('DO'), copy, interrupts, stats)
      };
    }

    // Special IRQ-registering action blocks (robot safety stop & button OLED monitor)
    if (type === 'robo_setas_iniciar') {
      addInterrupt(interrupts, 'robot_stop_b', {
        trigger: copy.irqRobotTrigger,
        action: copy.irqRobotAction,
        note: copy.irqRobotNote,
        colour: '#dc2626'
      });
    } else if (type === 'display_mostrar_status_botoes') {
      addInterrupt(interrupts, 'display_buttons_irq', {
        trigger: copy.irqDisplayButtonsTrigger,
        action: copy.irqDisplayButtonsAction,
        note: copy.irqDisplayButtonsNote,
        colour: '#ee5a24'
      });
    }

    // 6. Standard action block (with optional nested statement stack if any)
    stats.actions += 1;
    var actionNode = {
      kind: 'action',
      blockType: type,
      colour: colour,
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

  function walkChain(firstBlock, copy, interrupts, stats) {
    var nodes = [];
    var current = firstBlock;
    while (current) {
      if (isEnabledBlock(current)) {
        nodes.push(extractNode(current, copy, interrupts, stats));
      }
      current = typeof current.getNextBlock === 'function' ? current.getNextBlock() : null;
    }
    return nodes;
  }

  function extractSetupItems(explained, copy) {
    if (!explained || !Array.isArray(explained.cards)) {
      return [copy.setupDefault];
    }
    for (var i = 0; i < explained.cards.length; i++) {
      if (explained.cards[i].id === 'setup') {
        var bullets = explained.cards[i].bullets || [];
        return bullets.length ? bullets.slice() : [copy.setupDefault];
      }
    }
    return [copy.setupDefault];
  }

  function buildFromWorkspace(workspace, lang) {
    lang = resolveLang(lang);
    var copy = COPY[lang];
    var targetWorkspace = workspace || (Code && Code.workspace) || null;
    var boardLabel = (global.BitdogLabConfig && global.BitdogLabConfig.BOARD_NAME) || 'BitDogLab';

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

    for (var i = 0; i < topBlocks.length; i++) {
      var top = topBlocks[i];
      if (!isEnabledBlock(top)) continue;
      // Ignore orphan expression/value blocks that do not execute as statements.
      if (top.outputConnection) continue;
      var chainNodes = walkChain(top, copy, interrupts, stats);
      for (var j = 0; j < chainNodes.length; j++) {
        flowNodes.push(chainNodes[j]);
      }
    }

    stats.interrupts = interrupts.items.length;
    var loopMode = (explained && explained.loopMode) || 'while_true';
    var loopMeta = getLoopMeta(loopMode, copy);

    return {
      lang: lang,
      boardLabel: (explained && explained.boardLabel) || boardLabel,
      isEmpty: false,
      blocked: false,
      loopMode: loopMode,
      setup: {
        title: copy.setupTitle,
        badge: copy.setupBadge,
        summary: copy.setupSummary,
        items: extractSetupItems(explained, copy)
      },
      interrupts: {
        hasInterrupts: interrupts.items.length > 0,
        title: copy.irqTitle,
        badge: copy.irqBadge,
        summary: copy.irqSummary,
        items: interrupts.items
      },
      loop: {
        mode: loopMode,
        title: loopMeta.title,
        badge: loopMeta.badge,
        summary: loopMeta.summary,
        repeatsForever: loopMeta.repeatsForever,
        repeatFooter: loopMeta.repeatFooter,
        emptyAction: copy.emptyAction,
        continueBranch: copy.continueBranch,
        nodes: flowNodes
      },
      stats: stats
    };
  }

  var api = {
    buildFromWorkspace: buildFromWorkspace,
    resolveBlockColour: resolveBlockColour
  };

  global.LogicFlow = api;
  Code.LogicFlow = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
