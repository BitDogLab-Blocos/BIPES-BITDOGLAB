// Didactic code summarizer, lightweight Python highlighter, and explainer.
'use strict';

(function(global) {
  var Code = global.Code || (global.Code = {});

  var COPY = {
    'pt-br': {
      importsTitle: 'Importações',
      importsSubtitle: 'Ferramentas prontas do MicroPython que o programa carrega para usar.',
      importsEmpty: 'Nenhuma importação necessária.',
      librariesTitle: 'Bibliotecas',
      librariesTitleNamed: 'Biblioteca %1',
      librariesExcerptSuffix: ' (trecho)',
      librariesSubtitle: 'Código de apoio incluído automaticamente para você não precisar instalar arquivos na placa.',
      librariesEmpty: 'Este programa não precisou de biblioteca extra: usa apenas comandos nativos da placa.',
      setupTitle: 'Setup',
      setupSubtitle: 'Prepara os pinos, sensores e variáveis uma única vez quando a placa liga.',
      setupEmpty: 'Nenhuma configuração inicial separada foi necessária.',
      loopTitles: {
        while_true: 'Loop principal',
        finite_repeat: 'Execução (repetição finita)',
        sequential_robot: 'Sequência da missão',
        custom_loop: 'Loop de controle contínuo',
        static_config: 'Configuração fixa',
        none: 'Sem loop contínuo'
      },
      loopSubtitles: {
        while_true: 'Repete os comandos do programa sem parar enquanto a placa estiver ligada.',
        finite_repeat: 'Executa os comandos o número exato de vezes escolhido e depois encerra.',
        sequential_robot: 'Executa cada passo do robô uma única vez, na ordem, e para ao final.',
        custom_loop: 'O próprio bloco controla o laço contínuo e garante a parada segura.',
        static_config: 'Configura o estado fixo uma única vez, sem precisar repetir.',
        none: 'Este programa roda apenas a etapa de Setup uma única vez e termina.'
      },
      loopEmpty: 'Nenhuma ação contínua: o programa conclui logo após o Setup.',
      courtesyDelay: 'Pausa de cortesia de %1 ms no fim de cada volta para não sobrecarregar a placa.',
      fallbackImport: 'Carrega recursos prontos do módulo %1.',
      fallbackLibrary: 'Inclui rotinas de apoio (%1) geradas automaticamente para os blocos.',
      fallbackSetup: 'Prepara os componentes e estados iniciais antes do programa começar.',
      fallbackLoop: 'Executa as instruções geradas pelos blocos montados no workspace.',
      userVars: 'Cria e inicializa as variáveis do programa: %1.',
      moreConstants: '# ... (%1 constantes internas do driver omitidas no resumo)',
      emptyWorkspace: 'Monte pelo menos um bloco na área de trabalho para explorar o código MicroPython.',
      blockedWorkspace: 'Corrija os avisos nos blocos antes de visualizar o código explicado.'
    },
    en: {
      importsTitle: 'Imports',
      importsSubtitle: 'Built-in MicroPython tools loaded by the program.',
      importsEmpty: 'No imports required.',
      librariesTitle: 'Libraries',
      librariesTitleNamed: '%1 Library',
      librariesExcerptSuffix: ' (excerpt)',
      librariesSubtitle: 'Helper code embedded automatically so you do not have to upload extra files to the board.',
      librariesEmpty: 'This program did not need any extra library: it uses native board commands only.',
      setupTitle: 'Setup',
      setupSubtitle: 'Prepares pins, sensors, and variables once when the board starts.',
      setupEmpty: 'No separate initial setup was required.',
      loopTitles: {
        while_true: 'Main loop',
        finite_repeat: 'Execution (finite repeat)',
        sequential_robot: 'Mission sequence',
        custom_loop: 'Continuous control loop',
        static_config: 'Static setup',
        none: 'No continuous loop'
      },
      loopSubtitles: {
        while_true: 'Repeats your program commands continuously while the board stays powered on.',
        finite_repeat: 'Runs the commands the exact number of times you chose and then stops.',
        sequential_robot: 'Runs each robot step once in order and stops at the end.',
        custom_loop: 'The block manages its own continuous loop and safe shutdown.',
        static_config: 'Sets a static state once with no loop required.',
        none: 'This program only runs the Setup section once and finishes.'
      },
      loopEmpty: 'No continuous action: the program finishes right after Setup.',
      courtesyDelay: 'Short %1 ms pause at the end of each cycle to keep the board responsive.',
      fallbackImport: 'Loads built-in resources from module %1.',
      fallbackLibrary: 'Includes automatic helper routines (%1) required by your blocks.',
      fallbackSetup: 'Prepares components and initial state before the main actions start.',
      fallbackLoop: 'Runs the instructions generated from the blocks in your workspace.',
      userVars: 'Creates and initializes program variables: %1.',
      moreConstants: '# ... (%1 internal driver constants hidden in summary)',
      emptyWorkspace: 'Add at least one block to the workspace to explore the MicroPython code.',
      blockedWorkspace: 'Fix the block warnings before inspecting the explained code.'
    }
  };

  var IMPORT_EXPLANATIONS = {
    Pin: {
      'pt-br': 'Pin: controla os pinos digitais da placa (botões, LEDs e sensores).',
      en: 'Pin: controls digital pins on the board (buttons, LEDs, and sensors).'
    },
    PWM: {
      'pt-br': 'PWM: varia a intensidade de brilho dos LEDs, o som do buzzer e o ângulo de servos.',
      en: 'PWM: adjusts LED brightness, buzzer tones, and servo angles.'
    },
    I2C: {
      'pt-br': 'I2C: canal de comunicação usado pela tela OLED e por sensores digitais.',
      en: 'I2C: communication bus used by the OLED display and digital sensors.'
    },
    SoftI2C: {
      'pt-br': 'SoftI2C: barramento I2C por software para compartilhar sensores com a tela.',
      en: 'SoftI2C: software I2C bus used to share sensors with the display.'
    },
    ADC: {
      'pt-br': 'ADC: converte sinais analógicos em números (joystick, microfone e sensor de luz).',
      en: 'ADC: converts analog signals into numbers (joystick, microphone, and light sensor).'
    },
    RTC: {
      'pt-br': 'RTC: relógio interno usado para registrar data e hora nos dados salvos.',
      en: 'RTC: internal clock used to timestamp saved data.'
    },
    disable_irq: {
      'pt-br': 'disable_irq / enable_irq: protege trechos críticos de parada de emergência do robô.',
      en: 'disable_irq / enable_irq: protects critical emergency-stop checks on the robot.'
    },
    const: {
      'pt-br': 'const: cria constantes compactas usadas pelos drivers para economizar memória.',
      en: 'const: creates compact constants used by drivers to save memory.'
    },
    time: {
      'pt-br': 'time: permite fazer pausas (sleep) e medir o tempo de execução.',
      en: 'time: lets the program pause (sleep) and measure elapsed time.'
    },
    utime: {
      'pt-br': 'utime: mede tempos em milissegundos para animações temporizadas.',
      en: 'utime: measures millisecond intervals for timed animations.'
    },
    framebuf: {
      'pt-br': 'framebuf: desenha textos, linhas e figuras na memória da tela OLED.',
      en: 'framebuf: draws text, lines, and shapes in the OLED screen buffer.'
    },
    neopixel: {
      'pt-br': 'neopixel: controla individualmente os 25 LEDs coloridos da matriz 5×5.',
      en: 'neopixel: individually controls the 25 color LEDs of the 5×5 matrix.'
    },
    math: {
      'pt-br': 'math: disponibiliza funções matemáticas (raiz, trigonometria, arredondamento).',
      en: 'math: provides math functions (square root, trigonometry, rounding).'
    },
    random: {
      'pt-br': 'random: sorteia números aleatórios para jogos e animações.',
      en: 'random: generates random numbers for games and animations.'
    },
    urandom: {
      'pt-br': 'urandom: gera valores aleatórios para efeitos luminosos.',
      en: 'urandom: generates random values for lighting effects.'
    },
    binascii: {
      'pt-br': 'binascii: decodifica imagens compactadas exibidas na tela OLED.',
      en: 'binascii: decodes compact images shown on the OLED display.'
    }
  };

  var LIBRARY_EXPLANATIONS = [
    {
      match: /\bclass\s+SSD1306\b/,
      name: 'SSD1306',
      'pt-br': 'Driver SSD1306: traduz comandos de texto e desenho para a tela OLED pequena (128×64).',
      en: 'SSD1306 driver: translates text and drawing commands for the small OLED screen (128×64).'
    },
    {
      match: /\bclass\s+SH1107\b/,
      name: 'SH1107',
      'pt-br': 'Driver SH1107: controla a tela OLED grande (128×128) via I2C.',
      en: 'SH1107 driver: drives the large OLED display (128×128) over I2C.'
    },
    {
      match: /\bclass\s+AHT20\b/,
      name: 'AHT20',
      'pt-br': 'Driver AHT20: faz a leitura de temperatura e umidade do sensor da Estufa.',
      en: 'AHT20 driver: reads temperature and humidity from the Greenhouse sensor.'
    },
    {
      match: /\bclass\s+DHT11\b/,
      name: 'DHT11',
      'pt-br': 'Driver DHT11: lê os pulsos digitais de temperatura e umidade do sensor externo.',
      en: 'DHT11 driver: reads digital temperature and humidity pulses from the external sensor.'
    },
    {
      match: /\bclass\s+MPU6050\b/,
      name: 'MPU6050',
      'pt-br': 'Driver MPU6050: mede inclinação, aceleração e rotação (giroscópio).',
      en: 'MPU6050 driver: measures tilt, acceleration, and rotation (gyroscope).'
    },
    {
      match: /\bclass\s+INA226\b/,
      name: 'INA226',
      'pt-br': 'Driver INA226: mede tensão e corrente da bateria do robô.',
      en: 'INA226 driver: monitors battery voltage and current on the robot.'
    },
    {
      match: /\bclass\s+SensorUltrassonico\b/,
      name: 'HC-SR04 I2C',
      'pt-br': 'Driver HC-SR04 I2C: mede a distância até objetos em centímetros.',
      en: 'HC-SR04 I2C driver: measures distance to objects in centimeters.'
    },
    {
      match: /\bclass\s+BMP280\b/,
      name: 'BMP280',
      'pt-br': 'Driver BMP280: mede temperatura e pressão atmosférica.',
      en: 'BMP280 driver: measures temperature and atmospheric pressure.'
    },
    {
      match: /\bdef\s+_robo_/,
      name: 'Robô',
      'pt-br': 'Funções do robô: controlam motores, giros com giroscópio, diagnóstico e parada pelo botão B.',
      en: 'Robot helpers: control motors, gyroscope turns, startup checks, and emergency stop on button B.'
    },
    {
      match: /\bdef\s+_feedback_/,
      name: 'Feedback',
      'pt-br': 'Funções de expressão: exibem emojis, LEDs e sons canceláveis pelo botão B.',
      en: 'Feedback helpers: display emojis, LEDs, and sounds cancellable by button B.'
    },
    {
      match: /\bdef\s+_plot_grafico\b|\bdef\s+_ultrassonico_grafico\b/,
      name: 'Gráficos',
      'pt-br': 'Rotinas de gráfico: armazenam medições recentes e desenham curvas na tela OLED.',
      en: 'Graphing routines: buffer recent measurements and plot charts on the OLED display.'
    },
    {
      match: /\bdef\s+_bipes_save_csv_step\b/,
      name: 'CSV',
      'pt-br': 'Gravador CSV: registra medições em arquivo na memória da placa nos intervalos definidos.',
      en: 'CSV logger: writes measurements to a file on board storage at the chosen interval.'
    },
    {
      match: /\bdef\s+_servo_/,
      name: 'Servo',
      'pt-br': 'Funções de servo: convertem ângulos (0°–180°) em pulsos PWM seguros.',
      en: 'Servo helpers: convert angles (0°–180°) into safe PWM pulses.'
    },
    {
      match: /\bdef\s+_contact_/,
      name: 'Contatos',
      'pt-br': 'Funções de contatos: leem toques com filtro de estabilidade (debounce).',
      en: 'Contact helpers: read external touch contacts with debounce filtering.'
    },
    {
      match: /\bdef\s+callback_/,
      name: 'Botões',
      'pt-br': 'Callbacks de botão: registram apertos instantaneamente via interrupção (IRQ).',
      en: 'Button callbacks: capture button presses immediately through interrupts (IRQ).'
    },
    {
      match: /\bdef\s+_oled_mostrar_imagem\b/,
      name: 'Imagem OLED',
      'pt-br': 'Renderizador de imagem: desenha os pixels da imagem escolhida na tela OLED.',
      en: 'Image renderer: draws the pixels of the chosen image on the OLED screen.'
    }
  ];

  var SETUP_RULES = [
    {
      match: /\bled_vermelho\s*=\s*PWM\(/,
      'pt-br': 'Configura os pinos PWM do LED RGB integrado e inicia com os canais apagados.',
      en: 'Configures the built-in RGB LED PWM pins and starts with all channels off.'
    },
    {
      match: /\bexternal_led_\d+\s*=\s*PWM\(/,
      'pt-br': 'Configura as conexões do LED RGB da placa externa em estado inicial desligado.',
      en: 'Configures the external board RGB LED connections starting turned off.'
    },
    {
      match: /\bnp\s*=\s*neopixel\.NeoPixel\(/,
      'pt-br': 'Inicializa a matriz de 25 LEDs coloridos (5×5) e o mapa de posições.',
      en: 'Initializes the 25-LED color matrix (5×5) and its coordinate map.'
    },
    {
      match: /\bbuzzer\s*=\s*PWM\(/,
      'pt-br': 'Configura o pino PWM do buzzer para reprodução de notas e efeitos sonoros.',
      en: 'Configures the buzzer PWM pin to play musical notes and sound effects.'
    },
    {
      match: /\boled\s*=\s*(?:SSD1306_I2C|SSD1306_I2C_PAGED|SH1107_I2C)\(/,
      'pt-br': 'Inicializa o barramento I2C e conecta o objeto da tela OLED.',
      en: 'Initializes the I2C bus and connects the OLED display object.'
    },
    {
      match: /\bbotao_(?:esquerda|direita|centro|joystick)\s*=\s*Pin\(|\.irq\(trigger=/,
      'pt-br': 'Configura os botões da placa como entradas com resistor pull-up (e interrupções quando usadas).',
      en: 'Configures board buttons as pull-up inputs (and interrupts when used).'
    },
    {
      match: /\bjoy_x\s*=\s*ADC\(|\b_servo_joy_x\s*=\s*ADC\(|\b_robo_joy_x\s*=\s*ADC\(/,
      'pt-br': 'Prepara as entradas analógicas X e Y do joystick.',
      en: 'Prepares the analog X and Y joystick inputs.'
    },
    {
      match: /\badc_mic\s*=\s*ADC\(/,
      'pt-br': 'Configura o canal analógico do microfone integrado.',
      en: 'Configures the built-in microphone analog channel.'
    },
    {
      match: /\b_contact_pin_numbers\s*=/,
      'pt-br': 'Define o mapeamento dos contatos externos e o tempo de debounce.',
      en: 'Sets up the external contact pin mapping and debounce timing.'
    },
    {
      match: /\b_servo_pins\s*=/,
      'pt-br': 'Mapeia as conexões digitais disponíveis para controle de servo motor.',
      en: 'Maps the digital connections available for servo motor control.'
    },
    {
      match: /\bldr_adc\s*=\s*ADC\(/,
      'pt-br': 'Configura a entrada analógica do sensor de luminosidade (LDR).',
      en: 'Configures the analog input for the light sensor (LDR).'
    },
    {
      match: /\b_dht11_pins\s*=|\b_aht20\b|\b_aht_esq\b/,
      'pt-br': 'Prepara o sensor de temperatura e umidade e o cache de leituras.',
      en: 'Prepares the temperature and humidity sensor and its reading cache.'
    },
    {
      match: /\b_ultrassonico\b/,
      'pt-br': 'Inicializa o sensor ultrassônico I2C e faz uma leitura inicial de aquecimento.',
      en: 'Initializes the I2C ultrasonic sensor and runs a warm-up reading.'
    },
    {
      match: /\b_mpu6050\b/,
      'pt-br': 'Inicializa o sensor de movimento MPU6050 no barramento I2C.',
      en: 'Initializes the MPU6050 motion sensor on the I2C bus.'
    },
    {
      match: /\b_robo_stby\s*=\s*Pin\(/,
      'pt-br': 'Configura os pinos da ponte H dos motores e os parâmetros de velocidade/giro do robô.',
      en: 'Configures the H-bridge motor pins and robot speed/turning parameters.'
    },
    {
      match: /\b_robo_iniciar_setas\(|\b_robo_inicializar\(/,
      'pt-br': 'Executa a contagem regressiva, o diagnóstico de sensores e a calibração antes do percurso.',
      en: 'Runs the countdown, sensor diagnostics, and calibration before starting the path.'
    },
    {
      match: /\b_bipes_csv_states\s*=/,
      'pt-br': 'Inicializa o controle de tempo e estado para salvar medições em arquivo CSV.',
      en: 'Initializes timing and state tracking for saving CSV measurements.'
    }
  ];

  var LOOP_ACTION_RULES = [
    {
      match: /\bled_(?:vermelho|verde|azul)\.duty_u16\(/,
      'pt-br': 'Aciona ou ajusta a cor e o brilho do LED RGB.',
      en: 'Turns on or adjusts the RGB LED color and brightness.'
    },
    {
      match: /\bexternal_led_\d+\.duty_u16\(/,
      'pt-br': 'Aciona ou desliga o LED RGB da placa externa.',
      en: 'Turns the external board RGB LED on or off.'
    },
    {
      match: /\bnp\.write\(\)|\b_feedback_matrix\(/,
      'pt-br': 'Atualiza o desenho ou animação na matriz de LEDs 5×5.',
      en: 'Updates the pattern or animation on the 5×5 LED matrix.'
    },
    {
      match: /\boled\.text\(/,
      'pt-br': 'Escreve texto ou valores na memória da tela OLED.',
      en: 'Writes text or values into the OLED display buffer.'
    },
    {
      match: /\boled\.show\(\)/,
      'pt-br': 'Envia o conteúdo desenhado para a tela OLED ficar visível.',
      en: 'Refreshes the OLED display so drawn content becomes visible.'
    },
    {
      match: /\bbuzzer\.freq\(|\b_feedback_sound\(/,
      'pt-br': 'Toca notas ou efeitos sonoros no buzzer.',
      en: 'Plays musical notes or sound effects on the buzzer.'
    },
    {
      match: /\btime\.sleep(?:_ms)?\(/,
      'pt-br': 'Aguarda o intervalo de tempo definido antes do próximo comando.',
      en: 'Waits for the specified delay before running the next command.'
    },
    {
      match: /\bif\s+flag_botao_|\bif\s+botao_/,
      'pt-br': 'Verifica se um botão foi pressionado para executar ações condicionais.',
      en: 'Checks whether a button was pressed to run conditional actions.'
    },
    {
      match: /\b_robo_ir_para\(|\b_robo_frente\(|\b_robo_tras\(|\b_robo_girar\(/,
      'pt-br': 'Move e orienta o robô passo a passo no percurso.',
      en: 'Moves and turns the robot step by step along the path.'
    },
    {
      match: /\b_robo_controlar_joystick\(/,
      'pt-br': 'Lê o joystick continuamente e envia comandos de direção aos motores do robô.',
      en: 'Continuously reads the joystick and drives the robot motors.'
    },
    {
      match: /\b_servo_move\(/,
      'pt-br': 'Move o servo motor para o ângulo calculado.',
      en: 'Moves the servo motor to the computed angle.'
    },
    {
      match: /\b_plot_grafico\(|\b_ultrassonico_grafico\(/,
      'pt-br': 'Atualiza o gráfico em tempo real na tela OLED.',
      en: 'Updates the live chart on the OLED display.'
    },
    {
      match: /\b_bipes_save_csv_step\(/,
      'pt-br': 'Grava uma nova linha de medições no arquivo CSV quando chega o intervalo.',
      en: 'Appends a new row of readings to the CSV file at each interval.'
    },
    {
      match: /\bfor\s+_rep\s+in\s+range\(|\bfor\s+_inner_rep\s+in\s+range\(/,
      'pt-br': 'Repete os comandos internos pelo número de vezes configurado.',
      en: 'Repeats the inner commands for the configured number of iterations.'
    },
    {
      match: /\bprint\(/,
      'pt-br': 'Envia valores ou mensagens para o terminal serial.',
      en: 'Prints values or messages to the serial terminal.'
    }
  ];

  function resolveLang(lang) {
    var raw = String(lang || (Code && Code.LANG) || 'pt-br').toLowerCase();
    return raw.indexOf('en') === 0 ? 'en' : 'pt-br';
  }

  function format1(template, value) {
    return String(template || '').replace('%1', value == null ? '' : String(value));
  }

  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  var PY_KEYWORDS = new Set([
    'and', 'as', 'assert', 'break', 'class', 'continue', 'def', 'del',
    'elif', 'else', 'except', 'False', 'finally', 'for', 'from', 'global',
    'if', 'import', 'in', 'is', 'lambda', 'None', 'nonlocal', 'not', 'or',
    'pass', 'raise', 'return', 'True', 'try', 'while', 'with', 'yield'
  ]);

  function highlightPythonLine(line) {
    var result = '';
    var i = 0;
    var len = line.length;

    while (i < len) {
      var ch = line[i];

      if (ch === '#') {
        result += '<span class="ce-tok-comment">' + escapeHtml(line.slice(i)) + '</span>';
        break;
      }

      if (line.slice(i, i + 3) === '...') {
        result += '<span class="ce-tok-ellipsis">...</span>';
        i += 3;
        continue;
      }

      if ((ch === 'b' || ch === 'r' || ch === 'f') && (line[i + 1] === '"' || line[i + 1] === "'")) {
        var prefQuote = line[i + 1];
        var j = i + 2;
        while (j < len) {
          if (line[j] === '\\') { j += 2; continue; }
          if (line[j] === prefQuote) { j++; break; }
          j++;
        }
        result += '<span class="ce-tok-string">' + escapeHtml(line.slice(i, j)) + '</span>';
        i = j;
        continue;
      }

      if (ch === '"' || ch === "'") {
        var quote = ch;
        var k = i + 1;
        while (k < len) {
          if (line[k] === '\\') { k += 2; continue; }
          if (line[k] === quote) { k++; break; }
          k++;
        }
        result += '<span class="ce-tok-string">' + escapeHtml(line.slice(i, k)) + '</span>';
        i = k;
        continue;
      }

      if (/[A-Za-z_]/.test(ch)) {
        var wEnd = i + 1;
        while (wEnd < len && /[A-Za-z0-9_]/.test(line[wEnd])) wEnd++;
        var word = line.slice(i, wEnd);
        if (PY_KEYWORDS.has(word)) {
          result += '<span class="ce-tok-keyword">' + escapeHtml(word) + '</span>';
        } else {
          result += escapeHtml(word);
        }
        i = wEnd;
        continue;
      }

      if (/[0-9]/.test(ch)) {
        var nEnd = i + 1;
        if (ch === '0' && (line[nEnd] === 'x' || line[nEnd] === 'X')) {
          nEnd++;
          while (nEnd < len && /[0-9a-fA-F]/.test(line[nEnd])) nEnd++;
        } else {
          while (nEnd < len && /[0-9.]/.test(line[nEnd])) nEnd++;
        }
        result += '<span class="ce-tok-number">' + escapeHtml(line.slice(i, nEnd)) + '</span>';
        i = nEnd;
        continue;
      }

      result += escapeHtml(ch);
      i++;
    }

    return result;
  }

  function highlightPython(code) {
    if (!code) return '';
    return String(code).split('\n').map(highlightPythonLine).join('\n');
  }

  function summarizeLibraryCode(code, options) {
    options = options || {};
    var lang = resolveLang(options.lang);
    var copy = COPY[lang];
    var maxMethodsPerClass = options.maxMethodsPerClass || 5;
    var maxTopFunctions = options.maxTopFunctions || 6;

    var raw = String(code || '').trim();
    if (!raw) {
      return {
        summary: '',
        full: '',
        totalLines: 0,
        summaryLines: 0,
        isCondensed: false,
        detectedNames: []
      };
    }

    var lines = raw.split('\n');
    var totalLines = lines.length;
    var summary = [];
    var detectedNames = [];
    var omittedConstants = 0;
    var topFunctionsShown = 0;
    var topFunctionsOmitted = 0;
    var inClass = false;
    var methodsInClass = 0;
    var classMethodsOmitted = false;

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var trimmed = line.trim();
      var indent = line.match(/^(\s*)/)[1];

      if (!trimmed) continue;

      if (indent.length === 0) {
        if (inClass && classMethodsOmitted) {
          summary.push('  ...');
        }
        inClass = false;
        methodsInClass = 0;
        classMethodsOmitted = false;

        if (trimmed.startsWith('class ')) {
          inClass = true;
          var classMatch = trimmed.match(/^class\s+([A-Za-z_][A-Za-z0-9_]*)/);
          if (classMatch) detectedNames.push(classMatch[1]);
          summary.push(trimmed);
          continue;
        }

        if (trimmed.startsWith('def ')) {
          var fnMatch = trimmed.match(/^def\s+([A-Za-z_][A-Za-z0-9_]*)/);
          if (fnMatch) detectedNames.push(fnMatch[1]);
          if (topFunctionsShown < maxTopFunctions) {
            summary.push(trimmed + ' ...');
            topFunctionsShown++;
          } else {
            topFunctionsOmitted++;
          }
          continue;
        }

        if (line.indexOf('const(') !== -1 || /^[A-Z][A-Z0-9_]*\s*=/.test(trimmed)) {
          omittedConstants++;
          continue;
        }

        if (trimmed.startsWith('if not hasattr(oled,')) {
          // Compatibility block for SSD1306 helpers; already summarized if defs exist.
          continue;
        }
      } else if (inClass && indent.length <= 4 && trimmed.startsWith('def ')) {
        if (methodsInClass < maxMethodsPerClass) {
          summary.push('  ' + trimmed + ' ...');
          methodsInClass++;
        } else {
          classMethodsOmitted = true;
        }
      }
    }

    if (inClass && classMethodsOmitted) {
      summary.push('  ...');
    }
    if (topFunctionsOmitted > 0) {
      summary.push('...');
    }
    if (summary.length === 0 && omittedConstants > 0) {
      summary.push(format1(copy.moreConstants, omittedConstants));
    }

    var summaryText = summary.join('\n').trim();
    if (!summaryText) {
      summaryText = lines.slice(0, 8).join('\n') + (totalLines > 8 ? '\n...' : '');
    }

    var isCondensed = summaryText !== raw;

    return {
      summary: summaryText,
      full: raw,
      totalLines: totalLines,
      summaryLines: summaryText.split('\n').length,
      isCondensed: isCondensed,
      detectedNames: detectedNames
    };
  }

  function explainImports(importsCode, lang) {
    lang = resolveLang(lang);
    var copy = COPY[lang];
    var raw = String(importsCode || '').trim();
    if (!raw) return [copy.importsEmpty];

    var items = [];
    var seenKeys = {};

    function addKey(key, fallbackModule) {
      var normalized = key === 'enable_irq' ? 'disable_irq' : key;
      if (seenKeys[normalized]) return;
      seenKeys[normalized] = true;
      var entry = IMPORT_EXPLANATIONS[normalized];
      if (entry) {
        items.push(entry[lang]);
      } else if (fallbackModule) {
        items.push(format1(copy.fallbackImport, fallbackModule));
      }
    }

    raw.split('\n').forEach(function(line) {
      var trimmed = line.trim();
      if (!trimmed) return;

      var fromMatch = trimmed.match(/^from\s+([A-Za-z0-9_.]+)\s+import\s+(.+)$/);
      if (fromMatch) {
        var mod = fromMatch[1];
        var names = fromMatch[2].split(',');
        names.forEach(function(part) {
          var clean = part.trim().split(/\s+as\s+/)[0].trim();
          if (!clean) return;
          if (IMPORT_EXPLANATIONS[clean]) {
            addKey(clean, mod);
          } else if (IMPORT_EXPLANATIONS[mod]) {
            addKey(mod, mod);
          } else {
            addKey(mod + '.' + clean, mod);
          }
        });
        return;
      }

      var importMatch = trimmed.match(/^import\s+(.+)$/);
      if (importMatch) {
        importMatch[1].split(',').forEach(function(part) {
          var clean = part.trim().split(/\s+as\s+/)[0].trim();
          if (!clean) return;
          addKey(clean, clean);
        });
      }
    });

    return items.length > 0 ? items : [copy.importsEmpty];
  }

  function explainLibraries(librariesCode, detectedNames, lang) {
    lang = resolveLang(lang);
    var copy = COPY[lang];
    var raw = String(librariesCode || '').trim();
    if (!raw) {
      return {
        title: copy.librariesTitle,
        explanations: [copy.librariesEmpty]
      };
    }

    var explanations = [];
    var matchedDriverNames = [];

    LIBRARY_EXPLANATIONS.forEach(function(rule) {
      if (rule.match.test(raw)) {
        explanations.push(rule[lang]);
        if (rule.name) matchedDriverNames.push(rule.name);
      }
    });

    if (explanations.length === 0) {
      var label = (detectedNames && detectedNames.length)
        ? detectedNames.slice(0, 3).join(', ')
        : 'MicroPython';
      explanations.push(format1(copy.fallbackLibrary, label));
    }

    var primaryDriver = matchedDriverNames.length === 1
      ? matchedDriverNames[0]
      : (detectedNames && detectedNames.length === 1 ? detectedNames[0] : null);
    var title = primaryDriver
      ? format1(copy.librariesTitleNamed, primaryDriver)
      : copy.librariesTitle;

    return {
      title: title,
      explanations: explanations
    };
  }

  function extractUserVariables(setupCode) {
    var vars = [];
    var seen = {};
    var reservedPrefixes = [
      'led_', 'oled', 'i2c', 'np', 'buzzer', 'botao_', 'joy_', 'adc_',
      'ldr_', 'external_led_', 'LED_MATRIX', 'EMOJIS_5X5', 'NUMEROS_5X5',
      'EMOJI_NAMES', 'flag_botao_', 'last_time_', 'estado_anterior_'
    ];

    String(setupCode || '').split('\n').forEach(function(line) {
      if (line.startsWith(' ') || line.startsWith('\t')) return;
      var trimmed = line.trim();
      var match = trimmed.match(/^([A-Za-z][A-Za-z0-9_]*)\s*=\s*(.+)$/);
      if (!match) return;
      var name = match[1];
      if (name.charAt(0) === '_') return;
      for (var i = 0; i < reservedPrefixes.length; i++) {
        if (name.indexOf(reservedPrefixes[i]) === 0) return;
      }
      if (/^(Pin|PWM|I2C|SoftI2C|ADC|SSD1306_I2C|SH1107_I2C|neopixel\.|AHT20|MPU6050|INA226|DHT11|SensorUltrassonico)/.test(match[2].trim())) {
        return;
      }
      if (!seen[name]) {
        seen[name] = true;
        vars.push(name);
      }
    });

    return vars;
  }

  function explainSetup(setupCode, lang) {
    lang = resolveLang(lang);
    var copy = COPY[lang];
    var raw = String(setupCode || '').trim();
    if (!raw) return [copy.setupEmpty];

    var items = [];
    SETUP_RULES.forEach(function(rule) {
      if (rule.match.test(raw)) {
        items.push(rule[lang]);
      }
    });

    var userVars = extractUserVariables(raw);
    if (userVars.length > 0) {
      items.push(format1(copy.userVars, userVars.join(', ')));
    }

    if (items.length === 0) {
      items.push(copy.fallbackSetup);
    }

    return items;
  }

  function explainWorkspaceBlocks(workspace) {
    if (!workspace || typeof workspace.getAllBlocks !== 'function') return [];
    var items = [];
    var seen = {};
    var blocks = workspace.getAllBlocks(true);

    for (var i = 0; i < blocks.length; i++) {
      var block = blocks[i];
      if (!block || block.isInFlyout || block.disabled) continue;
      if (block.isEnabled && !block.isEnabled()) continue;
      if (block.getInheritedDisabled && block.getInheritedDisabled()) continue;
      if (block.outputConnection) continue; // Value/reporter blocks are explained with their parent action.

      var label = '';
      if (typeof block.toString === 'function') {
        label = String(block.toString(72) || '').replace(/\s+/g, ' ').trim();
      }
      if (!label && typeof block.getTooltip === 'function') {
        label = String(block.getTooltip() || '').trim();
      }
      if (!label || seen[label]) continue;
      seen[label] = true;
      items.push(label);
      if (items.length >= 6) break;
    }

    return items;
  }

  function explainLoop(loopCode, loopMode, workspace, lang) {
    lang = resolveLang(lang);
    var copy = COPY[lang];
    var mode = loopMode || 'none';
    var title = copy.loopTitles[mode] || copy.loopTitles.while_true;
    var subtitle = copy.loopSubtitles[mode] || copy.loopSubtitles.while_true;
    var raw = String(loopCode || '').trim();

    if (!raw) {
      return {
        title: title,
        subtitle: subtitle,
        explanations: [copy.loopEmpty]
      };
    }

    var items = [];
    LOOP_ACTION_RULES.forEach(function(rule) {
      if (rule.match.test(raw)) {
        items.push(rule[lang]);
      }
    });

    var delayMatch = raw.match(/time\.sleep_ms\((\d+)\)\s*#\s*(?:Pausa de cortesia|Courtesy pause)/i);
    if (delayMatch) {
      items.push(format1(copy.courtesyDelay, delayMatch[1]));
    }

    if (items.length === 0) {
      var blockSummaries = explainWorkspaceBlocks(workspace);
      if (blockSummaries.length > 0) {
        items = blockSummaries;
      } else {
        items.push(copy.fallbackLoop);
      }
    }

    return {
      title: title,
      subtitle: subtitle,
      explanations: items
    };
  }

  function explain(structured, options) {
    options = options || {};
    var lang = resolveLang(options.lang);
    var copy = COPY[lang];
    var data = structured || {};
    var workspace = options.workspace || null;
    var boardVersion = (global.BitdogLabConfig && global.BitdogLabConfig.VERSION)
      ? String(global.BitdogLabConfig.VERSION).toUpperCase()
      : 'V7';

    var importsCode = String(data.importsCode || '').trim();
    var librariesCode = String(data.librariesCode || '').trim();
    var setupCode = String(data.setupCode || '').trim();
    var loopCode = String(data.loopCode || '').trim();
    var fullCode = String(data.fullCode || '');
    var loopMode = data.loopMode || 'none';

    var isEmpty = !importsCode && !librariesCode && !setupCode && !loopCode && !fullCode.trim();

    var libSummary = summarizeLibraryCode(librariesCode, { lang: lang });
    var libMeta = explainLibraries(librariesCode, libSummary.detectedNames, lang);
    var loopMeta = explainLoop(loopCode, loopMode, workspace, lang);

    var libTitle = libMeta.title + (libSummary.isCondensed ? copy.librariesExcerptSuffix : '');

    var cards = [
      {
        id: 'imports',
        number: 1,
        tone: 'blue',
        title: copy.importsTitle,
        subtitle: copy.importsSubtitle,
        code: importsCode,
        highlightedHtml: highlightPython(importsCode),
        hasContent: Boolean(importsCode),
        emptyMessage: copy.importsEmpty,
        explanations: explainImports(importsCode, lang)
      },
      {
        id: 'libraries',
        number: 2,
        tone: 'amber',
        title: libTitle,
        baseTitle: libMeta.title,
        subtitle: copy.librariesSubtitle,
        code: libSummary.summary,
        fullCode: libSummary.full,
        highlightedHtml: highlightPython(libSummary.summary),
        fullHighlightedHtml: highlightPython(libSummary.full),
        isCondensed: libSummary.isCondensed,
        totalLines: libSummary.totalLines,
        summaryLines: libSummary.summaryLines,
        hasContent: Boolean(librariesCode),
        emptyMessage: copy.librariesEmpty,
        explanations: libMeta.explanations
      },
      {
        id: 'setup',
        number: 3,
        tone: 'green',
        title: copy.setupTitle,
        subtitle: copy.setupSubtitle,
        code: setupCode,
        highlightedHtml: highlightPython(setupCode),
        hasContent: Boolean(setupCode),
        emptyMessage: copy.setupEmpty,
        explanations: explainSetup(setupCode, lang)
      },
      {
        id: 'loop',
        number: 4,
        tone: 'red',
        title: loopMeta.title,
        subtitle: loopMeta.subtitle,
        code: loopCode,
        highlightedHtml: highlightPython(loopCode),
        hasContent: Boolean(loopCode),
        emptyMessage: copy.loopEmpty,
        explanations: loopMeta.explanations
      }
    ];

    return {
      lang: lang,
      isEmpty: isEmpty,
      blocked: false,
      boardVersion: boardVersion,
      loopMode: loopMode,
      emptyMessage: copy.emptyWorkspace,
      cards: cards,
      fullCode: fullCode
    };
  }

  function explainWorkspace(workspace, lang) {
    lang = resolveLang(lang);
    var copy = COPY[lang];
    var targetWorkspace = workspace || (Code && Code.workspace) || null;

    if (!targetWorkspace || (typeof targetWorkspace.getAllBlocks === 'function' &&
        targetWorkspace.getAllBlocks(false).length === 0)) {
      return explain(null, { lang: lang, workspace: targetWorkspace });
    }

    if (Code.BlockContractValidator && typeof Code.BlockContractValidator.getReport === 'function') {
      var report = Code.BlockContractValidator.getReport(targetWorkspace);
      if (report && !report.valid) {
        return {
          lang: lang,
          isEmpty: false,
          blocked: true,
          message: copy.blockedWorkspace,
          summary: Code.BlockContractValidator.getSummaryText
            ? Code.BlockContractValidator.getSummaryText(report, 5)
            : '',
          issues: report.issues || [],
          cards: [],
          fullCode: ''
        };
      }
    }

    var generator = global.Blockly && global.Blockly.Python;
    if (!generator || !global.CodeGeneratorManager || !global.CodeGeneratorManager.organizeStructured) {
      return explain(null, { lang: lang, workspace: targetWorkspace });
    }

    generator.buzzerDisplayConfig = null;
    generator.activeDisplayType = null;
    var allBlocks = targetWorkspace.getAllBlocks(false);
    for (var i = 0; i < allBlocks.length; i++) {
      if (allBlocks[i].type === 'display_mostrar_status_buzzer') {
        var yPositions = { '1': 8, '2': 18, '3': 28, '4': 38, '5': 48 };
        var linha = allBlocks[i].getFieldValue('LINHA');
        var mostrarFrequencia = allBlocks[i].getFieldValue('MOSTRAR_FREQUENCIA') === 'TRUE';
        var linhaFreq = allBlocks[i].getFieldValue('LINHA_FREQ');
        generator.buzzerDisplayConfig = {
          line: yPositions[linha],
          freqLine: yPositions[linhaFreq],
          showFreq: mostrarFrequencia,
          displayType: allBlocks[i].getFieldValue('DISPLAY_TYPE') || 'SMALL'
        };
        break;
      }
    }

    var rawCode = generator.workspaceToCode(targetWorkspace);
    var structured = global.CodeGeneratorManager.organizeStructured(rawCode, targetWorkspace);
    return explain(structured, { lang: lang, workspace: targetWorkspace });
  }

  var api = {
    summarizeLibraryCode: summarizeLibraryCode,
    highlightPython: highlightPython,
    explainImports: explainImports,
    explainLibraries: explainLibraries,
    explainSetup: explainSetup,
    explainLoop: explainLoop,
    explain: explain,
    explainWorkspace: explainWorkspace
  };

  global.CodeExplainer = api;
  Code.CodeExplainer = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
