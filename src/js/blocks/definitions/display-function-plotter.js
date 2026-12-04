// Visualizador de funcoes matematicas: bloco autonomo (sem encaixes).
// O aluno escolhe a funcao e os parametros na propria placa, pelos botoes
// e pelo joystick. No bloco ficam apenas o tipo de display e o passo.
'use strict';

(function() {
  function isEnglish() {
    return String((window.Code && Code.LANG) || 'pt-br').indexOf('en') === 0;
  }

  Blockly.Blocks.display_visualizador_funcoes = {
    init: function() {
      var en = isEnglish();
      this.appendDummyInput()
        .appendField(en ? '📈 Math function plotter' : '📈 Visualizador de funções matemáticas');
      this.appendDummyInput()
        .appendField(en ? 'display type' : 'tipo de display')
        .appendField(new Blockly.FieldDropdown(en
          ? [['small OLED', 'SMALL'], ['large SH1107', 'LARGE']]
          : [['pequeno OLED', 'SMALL'], ['grande SH1107', 'LARGE']]), 'DISPLAY_TYPE');
      this.appendDummyInput()
        .appendField(en ? 'adjustment step' : 'passo de ajuste')
        .appendField(new Blockly.FieldDropdown([
          ['0.5', '0.5'], ['0.1', '0.1'], ['1', '1']
        ]), 'PASSO');
      // Sem previousStatement/nextStatement: nenhum outro bloco pode encaixar.
      this.setColour('#16a085');
      this.setTooltip(en
        ? 'Standalone program: choose the function and its parameters on the board with the joystick and buttons. Use this block alone.'
        : 'Programa completo: escolha a função e os parâmetros na placa com o joystick e os botões. Use este bloco sozinho.');
      this.setHelpUrl('');
    }
  };

  function hasActiveFunctionPlotter(workspace) {
    if (!workspace || !workspace.getAllBlocks) return false;
    var blocks = workspace.getAllBlocks(false);
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i];
      if (!b || b.isInFlyout || b.type !== 'display_visualizador_funcoes') continue;
      if (b.disabled || (b.isEnabled && !b.isEnabled())) continue;
      return true;
    }
    return false;
  }

  var WorkspaceManager = window.WorkspaceManager || (window.WorkspaceManager = {});
  WorkspaceManager.updateFunctionPlotterNotice = function(workspace) {
    var container = document.getElementById('functionPlotterWorkspaceNotice');
    var card = document.getElementById('functionPlotterNotice');
    if (!container || !card) return;

    var ws = workspace || (window.Code && Code.workspace) || null;
    var visible = hasActiveFunctionPlotter(ws);
    container.hidden = !visible;
    if (!visible) return;

    var version = (window.BitdogLabConfig && BitdogLabConfig.VERSION === 'v6') ? 'v6' : 'v7';
    card.setAttribute('data-board-version', version);
    if (window.Code && Code.t) {
      var titleKey = version === 'v6' ? 'functionPlotterNoticeTitleV6' : 'functionPlotterNoticeTitleV7';
      card.setAttribute('aria-label', Code.t(titleKey));
    }
  };
})();
