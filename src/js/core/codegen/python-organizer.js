'use strict';

var Code = window.Code || (window.Code = {});
var CodeGeneratorManager = window.CodeGeneratorManager || (window.CodeGeneratorManager = {});

CodeGeneratorManager.getOledCompatSetupCode = function() {
  return [
    '# OLED compatibility helpers',
    'if not hasattr(oled, "fill_rect"):',
    '  def _oled_hline(x, y, w, c):',
    '    for _x in range(x, x + max(0, w)):',
    '      oled.pixel(_x, y, c)',
    '  def _oled_vline(x, y, h, c):',
    '    for _y in range(y, y + max(0, h)):',
    '      oled.pixel(x, _y, c)',
    '  def _oled_fill_rect(x, y, w, h, c):',
    '    for _yy in range(y, y + max(0, h)):',
    '      for _xx in range(x, x + max(0, w)):',
    '        oled.pixel(_xx, _yy, c)',
    '  def _oled_rect(x, y, w, h, c):',
    '    if w <= 0 or h <= 0:',
    '      return',
    '    _oled_hline(x, y, w, c)',
    '    _oled_hline(x, y + h - 1, w, c)',
    '    _oled_vline(x, y, h, c)',
    '    _oled_vline(x + w - 1, y, h, c)',
    '  def _oled_line(x0, y0, x1, y1, c):',
    '    dx = abs(x1 - x0)',
    '    sx = 1 if x0 < x1 else -1',
    '    dy = -abs(y1 - y0)',
    '    sy = 1 if y0 < y1 else -1',
    '    err = dx + dy',
    '    while True:',
    '      oled.pixel(x0, y0, c)',
    '      if x0 == x1 and y0 == y1:',
    '        break',
    '      e2 = err * 2',
    '      if e2 >= dy:',
    '        err += dy',
    '        x0 += sx',
    '      if e2 <= dx:',
    '        err += dx',
    '        y0 += sy',
    '  oled.hline = _oled_hline',
    '  oled.vline = _oled_vline',
    '  oled.fill_rect = _oled_fill_rect',
    '  oled.rect = _oled_rect',
    '  oled.line = _oled_line'
  ].join('\n') + '\n';
};
CodeGeneratorManager.isSequentialRobotMission = function(workspace) {
  if (!workspace || !workspace.getAllBlocks) return false;
  var blocks = workspace.getAllBlocks(false).filter(function(block) {
    return block && !(block.isEnabled && !block.isEnabled()) && !block.disabled &&
      !(block.getInheritedDisabled && block.getInheritedDisabled());
  });
  var missionActions = [
    'robo_setas_iniciar', 'robo_setas_frente', 'robo_setas_esquerda', 'robo_setas_direita',
    'robo_setas_voltar', 'robo_setas_finalizar', 'robo_frente',
    'robo_tras', 'robo_girar', 'robo_parar'
  ];
  var hasMissionAction = blocks.some(function(block) {
    return missionActions.indexOf(block.type) !== -1;
  });
  var hasContinuousControl = blocks.some(function(block) {
    return block.type === 'robo_joystick' || block.type === 'botao_se_apertado' ||
      block.type === 'botao_enquanto_apertado';
  });
  return hasMissionAction && !hasContinuousControl;
};

// Protect the preparation and every subsequent action, including custom loops.
// Button B exits the mission; Ctrl+C and errors still propagate to the REPL.
CodeGeneratorManager.protectRobotArrowMission = function(code) {
  var start = /^_robo_iniciar_setas\([^\n]*\)\n/m.exec(code);
  if (!start) return code;
  var mission = code.slice(start.index).trimEnd();
  return code.slice(0, start.index) + 'try:\n' +
    mission.split('\n').map(function(line) { return line ? '  ' + line : ''; }).join('\n') +
    '\nexcept _RoboMissaoCancelada:\n' +
    '  print("Missao cancelada pelo botao B. Execute novamente para tentar outro percurso.")\n' +
    'finally:\n' +
    '  _robo_encerrar_setas()\n';
};

CodeGeneratorManager.isLibraryConstLine = function(line) {
  if (!line || line.startsWith(' ') || line.startsWith('\t')) return false;
  var trimmed = line.trim();
  if (!trimmed) return false;
  if (line.indexOf(' = const(') !== -1 || line.indexOf('=const(') !== -1) {
    return true;
  }
  return /^(AHT20_ADDR|MPU6050_|INA226_ADDR|CONFIG_REG|SHUNT_VOLTAGE_REG|BUS_VOLTAGE_REG|BMP280_ADDR)\b/.test(trimmed);
};

CodeGeneratorManager.organizeStructured = function(rawCode, workspace) {
  if (!rawCode || rawCode.trim() === '') {
    return {
      imports: [],
      libraries: [],
      setup: [],
      loop: [],
      importsCode: '',
      librariesCode: '',
      setupCode: '',
      loopCode: '',
      loopMode: 'none',
      hasStaticConfig: false,
      fullCode: ''
    };
  }

  var hasButtonBlocks = rawCode.indexOf('flag_botao_') !== -1 ||
                        rawCode.indexOf('.irq(trigger=') !== -1 ||
                        rawCode.indexOf('.value()') !== -1;
  var hasSoundStopBlock = rawCode.indexOf('_buzzer_mudo = True') !== -1;
  rawCode = rawCode.replace(
    /([ \t]*)# SOUND_BLOCK_START\n([\s\S]*?)[ \t]*# SOUND_BLOCK_END[ \t]*\n?/g,
    function(match, leadingIndent, content) {
      if (!hasButtonBlocks && !hasSoundStopBlock) {
        return content;
      }
      var indented = content.replace(/^(.+)$/gm, '  $1');
      return leadingIndent + 'if not _buzzer_mudo:\n' + indented;
    }
  );

  var lines = rawCode.split('\n');
  var imports = [];
  var uniqueImports = [];
  var seenImports = {};
  var setup = [];
  var libraryLines = [];
  var setupOnlyLines = [];
  var actionCode = [];
  var loopCodeLines = [];
  var setupCodeLines = [];
  var inLoopBlock = false;
  var inSetupBlock = false;
  var inFunctionDef = false;

  for (var i = 0; i < lines.length; i++) {
    var line = lines[i];
    var trimmedLine = line.trim();

    if (!trimmedLine) continue;
    if (trimmedLine.startsWith('[') && trimmedLine.endsWith(']')) continue;
    if (/^\d+$/.test(trimmedLine)) continue;

    if (trimmedLine === BitdogLabConfig.MARKERS.SETUP_START) {
      inSetupBlock = true;
      continue;
    }
    if (trimmedLine === BitdogLabConfig.MARKERS.SETUP_END) {
      inSetupBlock = false;
      continue;
    }
    if (inSetupBlock) {
      setupCodeLines.push(line);
      continue;
    }

    if (trimmedLine === BitdogLabConfig.MARKERS.LOOP_START) {
      inLoopBlock = true;
      continue;
    }
    if (trimmedLine === BitdogLabConfig.MARKERS.LOOP_END) {
      inLoopBlock = false;
      continue;
    }
    if (inLoopBlock) {
      loopCodeLines.push(line);
      continue;
    }

    if (trimmedLine.startsWith('def ') || trimmedLine.startsWith('class ')) {
      inFunctionDef = true;
      setup.push(line);
      libraryLines.push(line);
      continue;
    }

    if (inFunctionDef) {
      if (line.startsWith(' ') || line.startsWith('\t')) {
        setup.push(line);
        libraryLines.push(line);
        continue;
      }
      inFunctionDef = false;
    }

    var isTopLevelVariableDeclaration = line === trimmedLine &&
      /^[A-Za-z_][A-Za-z0-9_]*\s*=\s*None$/.test(trimmedLine);

    if (trimmedLine.startsWith('import ') || trimmedLine.startsWith('from ')) {
      imports.push(line);
      if (!seenImports[trimmedLine]) {
        seenImports[trimmedLine] = true;
        uniqueImports.push(trimmedLine);
      }
    } else if (isTopLevelVariableDeclaration) {
      // Blockly declara variáveis usadas como `nome = None`. Essa declaração
      // pertence ao setup; se entrar no loop, apaga o valor em toda iteração.
      setup.push(line);
      setupOnlyLines.push(line);
    } else if (BitdogLabConfig.SETUP_PATTERNS.isSetupLine(line)) {
      setup.push(line);
      if (CodeGeneratorManager.isLibraryConstLine(line)) {
        libraryLines.push(line);
      } else {
        setupOnlyLines.push(line);
      }
    } else if (trimmedLine.startsWith('#')) {
      setup.push(line);
      if (trimmedLine !== '# OLED compatibility helpers' && trimmedLine !== '# Fonte 3x5') {
        setupOnlyLines.push(line);
      }
    } else {
      actionCode.push(line);
    }
  }

  var processedAction = [];
  var inOledGroup = false;
  var groupHasContent = false;
  var hadPreviousShow = false;
  var lastContextIndent = '';

  for (var k = 0; k < actionCode.length; k++) {
    var aLine = actionCode[k];
    var aTrimmed = aLine.trim();
    var isOledCmd = aTrimmed.startsWith('oled.') && aTrimmed !== 'oled.show()';
    var isOledShow = aTrimmed === 'oled.show()';
    var isClearOnly = aTrimmed === 'oled.fill(0)';
    var isBreaker = false;

    if (aTrimmed.indexOf('time.sleep') !== -1) isBreaker = true;
    if (aTrimmed.startsWith('if ') || aTrimmed.startsWith('for ') ||
        aTrimmed.startsWith('while ') || aTrimmed.startsWith('elif ') ||
        aTrimmed === 'else:') isBreaker = true;

    if (isOledShow) {
      inOledGroup = false;
      groupHasContent = false;
      hadPreviousShow = true;
      processedAction.push(aLine);
    } else if (isBreaker && inOledGroup) {
      var breakerIndent = aLine.match(/^(\s*)/)[1];
      var isElseLike = aTrimmed === 'else:' || aTrimmed.startsWith('elif ');
      var showIndent = isElseLike
        ? lastContextIndent
        : (breakerIndent.length <= lastContextIndent.length ? breakerIndent : lastContextIndent);
      var shouldInject = groupHasContent || !hadPreviousShow;

      if (shouldInject) {
        processedAction.push(showIndent + 'oled.show()');
        hadPreviousShow = true;
      }

      inOledGroup = false;
      groupHasContent = false;
      if (isElseLike) {
        hadPreviousShow = false;
      }
      processedAction.push(aLine);
    } else if (isOledCmd) {
      var oledIndent = aLine.match(/^(\s*)/)[1];
      if (inOledGroup && groupHasContent && isClearOnly) {
        processedAction.push(lastContextIndent + 'oled.show()');
        hadPreviousShow = true;
        inOledGroup = false;
        groupHasContent = false;
      }
      if (!inOledGroup) {
        lastContextIndent = oledIndent;
        groupHasContent = false;
      }
      inOledGroup = true;
      if (!isClearOnly) {
        groupHasContent = true;
      }
      processedAction.push(aLine);
    } else {
      if (inOledGroup && aTrimmed !== '') {
        var tIndent = aLine.match(/^(\s*)/)[1];
        if (tIndent.length < lastContextIndent.length) {
          lastContextIndent = tIndent;
        }
      }
      processedAction.push(aLine);
    }
  }

  if (inOledGroup && (groupHasContent || !hadPreviousShow)) {
    processedAction.push(lastContextIndent + 'oled.show()');
  }

  actionCode = processedAction;
  var finalCode = '';

  if (imports.length > 0) {
    finalCode += imports.join('\n') + '\n';
  }
  if (finalCode.indexOf('import time') === -1) {
    finalCode += 'import time\n';
    if (!seenImports['import time']) {
      seenImports['import time'] = true;
      uniqueImports.push('import time');
    }
  }
  finalCode += '\n';

  var dedentedSetup = [];
  var ledInitCode = '';
  var hasOledCompat = false;

  if (setup.length > 0 || setupCodeLines.length > 0) {
    finalCode += '# Bloco de Setup\n';
    if (setup.length > 0) {
      finalCode += setup.join('\n') + '\n';
    }
    if (setupCodeLines.length > 0) {
      var nonEmpty = setupCodeLines.filter(function(l) { return l.trim(); });
      var minIndent = nonEmpty.reduce(function(min, l) {
        return Math.min(min, l.match(/^(\s*)/)[1].length);
      }, Infinity);
      if (minIndent === Infinity) minIndent = 0;
      dedentedSetup = setupCodeLines.map(function(l) { return l.substring(minIndent); });
      finalCode += dedentedSetup.join('\n') + '\n';
    }
    if (rawCode.indexOf('SSD1306_I2C(') !== -1) {
      hasOledCompat = true;
      finalCode += CodeGeneratorManager.getOledCompatSetupCode();
    }
    ledInitCode = BitdogLabConfig.LED_INIT.generateInitCode(rawCode);
    finalCode += ledInitCode;
    finalCode += '\n';
  }

  var structuredLibraries = libraryLines.slice();
  if (hasOledCompat) {
    var compatLines = CodeGeneratorManager.getOledCompatSetupCode().trimEnd().split('\n');
    structuredLibraries = structuredLibraries.concat(compatLines);
  }

  var structuredSetup = setupOnlyLines.concat(dedentedSetup);
  if (ledInitCode && ledInitCode.trim()) {
    structuredSetup = structuredSetup.concat(
      ledInitCode.trim().split('\n').filter(function(l) { return l.trim(); })
    );
  }

  hasButtonBlocks = rawCode.indexOf('flag_botao_') !== -1 ||
                    rawCode.indexOf('.irq(trigger=') !== -1 ||
                    rawCode.indexOf('.value()') !== -1;

  var structuredLoop = [];
  var loopMode = 'none';
  var hasStaticConfig = rawCode.indexOf(BitdogLabConfig.MARKERS.STATIC_CONFIG) !== -1;

  function translateSection(text) {
    if (!text) return '';
    return Code.translateGeneratedCode ? Code.translateGeneratedCode(text) : text;
  }

  if (loopCodeLines.length > 0) {
    finalCode += '# Loop de Sons\n';
    finalCode += loopCodeLines.join('\n') + '\n';
    finalCode = CodeGeneratorManager.protectRobotArrowMission(finalCode);
    structuredLoop = loopCodeLines.slice();
    loopMode = 'custom_loop';

    return {
      imports: uniqueImports,
      libraries: structuredLibraries,
      setup: structuredSetup,
      loop: structuredLoop,
      importsCode: translateSection(uniqueImports.join('\n')),
      librariesCode: translateSection(structuredLibraries.join('\n')),
      setupCode: translateSection(structuredSetup.join('\n')),
      loopCode: translateSection(structuredLoop.join('\n')),
      loopMode: loopMode,
      hasStaticConfig: hasStaticConfig,
      fullCode: finalCode
    };
  }

  if (hasStaticConfig && actionCode.length === 0) {
    finalCode += '# Configuração estática concluída - LEDs fixos\n';
    loopMode = 'static_config';
  } else if (actionCode.length > 0) {
    var hasRepeatXTimes = actionCode.some(function(line) {
      return line.indexOf('for _rep in range(') !== -1 || line.indexOf('for _inner_rep in range(') !== -1;
    });
    var isSequentialRobot = CodeGeneratorManager.isSequentialRobotMission(workspace);

    if (isSequentialRobot || (hasRepeatXTimes && !hasButtonBlocks)) {
      for (var j = 0; j < actionCode.length; j++) {
        finalCode += actionCode[j] + '\n';
      }
      structuredLoop = actionCode.slice();
      loopMode = isSequentialRobot ? 'sequential_robot' : 'finite_repeat';
    } else {
      var delayCode = BitdogLabConfig.LOOP.getDelayCode();
      finalCode += '# Loop Principal\n';
      finalCode += 'while True:\n';
      structuredLoop.push('while True:');
      for (var m = 0; m < actionCode.length; m++) {
        finalCode += '  ' + actionCode[m] + '\n';
        structuredLoop.push('  ' + actionCode[m]);
      }
      finalCode += delayCode;
      if (delayCode && delayCode.trim()) {
        structuredLoop.push(delayCode.replace(/\n$/, ''));
      }
      loopMode = 'while_true';
    }
  }

  finalCode = CodeGeneratorManager.protectRobotArrowMission(finalCode);
  if (Code.translateGeneratedCode) {
    finalCode = Code.translateGeneratedCode(finalCode);
  }

  return {
    imports: uniqueImports,
    libraries: structuredLibraries,
    setup: structuredSetup,
    loop: structuredLoop,
    importsCode: translateSection(uniqueImports.join('\n')),
    librariesCode: translateSection(structuredLibraries.join('\n')),
    setupCode: translateSection(structuredSetup.join('\n')),
    loopCode: translateSection(structuredLoop.join('\n')),
    loopMode: loopMode,
    hasStaticConfig: hasStaticConfig,
    fullCode: finalCode
  };
};

CodeGeneratorManager.wrapWithInfiniteLoop = function(rawCode, workspace) {
  return CodeGeneratorManager.organizeStructured(rawCode, workspace).fullCode;
};
