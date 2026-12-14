// Interactive modal controller for the didactic logic-flow diagram
// (Setup -> Interrupt IRQ -> Loop).
'use strict';

(function(global) {
  var Code = global.Code || (global.Code = {});

  var UI_COPY = {
    'pt-br': {
      triggerLabel: 'Entender o fluxo',
      modalTitle: 'Como seu programa funciona (Fluxo)',
      openCodeButton: '🔍 Ver código MicroPython',
      showNotes: 'Mostrar explicações',
      hideNotes: 'Ocultar explicações',
      irqLinkLabel: '⚡ envia aviso para o LOOP',
      irqRobotLinkLabel: '⚡ vigia durante toda a missão',
      emptyTitle: 'Ainda não há blocos montados',
      blockedTitle: 'Quase lá! Falta ajustar um bloco',
      backToBlocks: 'Voltar para os Blocos',
      closeLabel: 'Fechar fluxo do programa'
    },
    en: {
      triggerLabel: 'Understand the flow',
      modalTitle: 'How your program runs (Flow)',
      openCodeButton: '🔍 View MicroPython code',
      showNotes: 'Show explanations',
      hideNotes: 'Hide explanations',
      irqLinkLabel: '⚡ sends flag to LOOP',
      irqRobotLinkLabel: '⚡ watches throughout the mission',
      emptyTitle: 'No blocks in the workspace yet',
      blockedTitle: 'Almost there! One block needs attention',
      backToBlocks: 'Back to Blocks',
      closeLabel: 'Close program flow'
    }
  };

  var state = {
    notesVisible: true,
    lastData: null,
    lastFocused: null
  };

  function currentLang() {
    var raw = String((Code && Code.LANG) || document.documentElement.lang || 'pt-br').toLowerCase();
    return raw.indexOf('en') === 0 ? 'en' : 'pt-br';
  }

  function uiText() {
    return UI_COPY[currentLang()];
  }

  function createDownArrowSvg(className) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    if (className) svg.setAttribute('class', className);
    svg.setAttribute('viewBox', '0 0 24 28');
    svg.setAttribute('aria-hidden', 'true');

    var line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', '12');
    line.setAttribute('x2', '12');
    line.setAttribute('y1', '2');
    line.setAttribute('y2', '22');
    line.setAttribute('stroke', 'currentColor');
    line.setAttribute('stroke-width', '2.2');
    line.setAttribute('stroke-linecap', 'round');

    var head = document.createElementNS(ns, 'path');
    head.setAttribute('d', 'M7 17 L12 24 L17 17');
    head.setAttribute('fill', 'none');
    head.setAttribute('stroke', 'currentColor');
    head.setAttribute('stroke-width', '2.2');
    head.setAttribute('stroke-linecap', 'round');
    head.setAttribute('stroke-linejoin', 'round');

    svg.appendChild(line);
    svg.appendChild(head);
    return svg;
  }

  function createStageConnector(labelText) {
    var wrap = document.createElement('div');
    wrap.className = 'lf-connector';
    if (labelText) {
      var label = document.createElement('span');
      label.className = 'lf-connector-label';
      label.textContent = labelText;
      wrap.appendChild(label);
    }
    wrap.appendChild(createDownArrowSvg('lf-connector-svg'));
    return wrap;
  }

  function createStepConnector() {
    var wrap = document.createElement('div');
    wrap.className = 'lf-step-connector';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.appendChild(createDownArrowSvg(''));
    return wrap;
  }

  function createStageShell(stageClass, iconText, titleText, badgeText, summaryText) {
    var section = document.createElement('section');
    section.className = 'lf-stage ' + stageClass;

    var header = document.createElement('header');
    header.className = 'lf-stage-header';

    var heading = document.createElement('div');
    heading.className = 'lf-stage-heading';

    var icon = document.createElement('span');
    icon.className = 'lf-stage-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = iconText;

    var title = document.createElement('h3');
    title.className = 'lf-stage-title';
    title.textContent = titleText;

    heading.appendChild(icon);
    heading.appendChild(title);
    header.appendChild(heading);

    if (badgeText) {
      var badge = document.createElement('span');
      badge.className = 'lf-stage-badge';
      badge.textContent = badgeText;
      header.appendChild(badge);
    }

    var body = document.createElement('div');
    body.className = 'lf-stage-body';

    if (summaryText) {
      var summary = document.createElement('p');
      summary.className = 'lf-stage-summary';
      summary.textContent = summaryText;
      body.appendChild(summary);
    }

    section.appendChild(header);
    section.appendChild(body);
    return { section: section, body: body };
  }

  function renderSetupStage(setupData) {
    var shell = createStageShell(
      'lf-stage-setup',
      '🔌',
      setupData.title,
      setupData.badge,
      setupData.summary
    );

    var list = document.createElement('ul');
    list.className = 'lf-setup-list';

    (setupData.items || []).forEach(function(itemText) {
      var li = document.createElement('li');
      li.className = 'lf-setup-item';

      var check = document.createElement('span');
      check.className = 'lf-setup-check';
      check.setAttribute('aria-hidden', 'true');
      check.textContent = '✓';

      var text = document.createElement('span');
      text.textContent = itemText;

      li.appendChild(check);
      li.appendChild(text);
      list.appendChild(li);
    });

    shell.body.appendChild(list);
    return shell.section;
  }

  function renderInterruptStage(irqData) {
    var shell = createStageShell(
      'lf-stage-irq',
      '⚡',
      irqData.title,
      irqData.badge,
      irqData.summary
    );

    var list = document.createElement('div');
    list.className = 'lf-irq-list';

    (irqData.items || []).forEach(function(item) {
      var row = document.createElement('div');
      row.className = 'lf-irq-row';
      if (item.colour) row.style.borderLeftColor = item.colour;

      var main = document.createElement('div');
      main.className = 'lf-irq-main';

      var trigger = document.createElement('span');
      trigger.className = 'lf-irq-trigger';
      trigger.textContent = item.trigger;

      var arrow = document.createElement('span');
      arrow.className = 'lf-irq-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '→';

      var action = document.createElement('span');
      action.className = 'lf-irq-action';
      action.textContent = item.action;

      main.appendChild(trigger);
      main.appendChild(arrow);
      main.appendChild(action);
      row.appendChild(main);

      if (item.note) {
        var note = document.createElement('div');
        note.className = 'lf-irq-note';
        note.textContent = item.note;
        row.appendChild(note);
      }

      list.appendChild(row);
    });

    shell.body.appendChild(list);
    return shell.section;
  }

  function renderNode(node, loopData) {
    if (node.kind === 'decision') {
      var box = document.createElement('div');
      box.className = 'lf-decision';
      if (node.colour) box.style.borderColor = node.colour;

      var header = document.createElement('div');
      header.className = 'lf-decision-header';

      var diamond = document.createElement('span');
      diamond.className = 'lf-decision-diamond';
      if (node.colour) diamond.style.backgroundColor = node.colour;
      var qMark = document.createElement('span');
      qMark.textContent = node.isIrq ? '⚡' : '?';
      diamond.appendChild(qMark);

      var question = document.createElement('span');
      question.className = 'lf-decision-question';
      question.textContent = node.question;

      header.appendChild(diamond);
      header.appendChild(question);
      box.appendChild(header);

      var branches = document.createElement('div');
      branches.className = 'lf-branches';

      // YES branch
      var yesBranch = document.createElement('div');
      yesBranch.className = 'lf-branch lf-branch-yes';

      var yesBadge = document.createElement('span');
      yesBadge.className = 'lf-branch-badge';
      yesBadge.textContent = node.yesLabel;
      yesBranch.appendChild(yesBadge);

      if (node.flagResetNote) {
        var resetPill = document.createElement('div');
        resetPill.className = 'lf-flag-reset';
        resetPill.textContent = '↺ ' + node.flagResetNote;
        yesBranch.appendChild(resetPill);
      }

      if (node.yesNodes && node.yesNodes.length) {
        yesBranch.appendChild(renderChain(node.yesNodes, loopData));
      } else {
        var emptyYes = document.createElement('div');
        emptyYes.className = 'lf-branch-empty';
        emptyYes.textContent = loopData.emptyAction;
        yesBranch.appendChild(emptyYes);
      }

      // NO branch
      var noBranch = document.createElement('div');
      noBranch.className = 'lf-branch lf-branch-no';

      var noBadge = document.createElement('span');
      noBadge.className = 'lf-branch-badge';
      noBadge.textContent = node.noLabel;
      noBranch.appendChild(noBadge);

      if (node.noNodes && node.noNodes.length) {
        noBranch.appendChild(renderChain(node.noNodes, loopData));
      } else {
        var cont = document.createElement('div');
        cont.className = 'lf-branch-empty';
        cont.textContent = '→ ' + loopData.continueBranch;
        noBranch.appendChild(cont);
      }

      branches.appendChild(yesBranch);
      branches.appendChild(noBranch);
      box.appendChild(branches);
      return box;
    }

    if (node.kind === 'repeat') {
      var rep = document.createElement('div');
      rep.className = 'lf-repeat';
      if (node.colour) rep.style.borderColor = node.colour;

      var repHeader = document.createElement('div');
      repHeader.className = 'lf-repeat-header';
      repHeader.textContent = '🔁 ' + node.label;
      rep.appendChild(repHeader);

      var repBody = document.createElement('div');
      repBody.className = 'lf-repeat-body';
      if (node.bodyNodes && node.bodyNodes.length) {
        repBody.appendChild(renderChain(node.bodyNodes, loopData));
      } else {
        var emptyRep = document.createElement('div');
        emptyRep.className = 'lf-branch-empty';
        emptyRep.textContent = loopData.emptyAction;
        repBody.appendChild(emptyRep);
      }
      rep.appendChild(repBody);
      return rep;
    }

    var action = document.createElement('div');
    action.className = 'lf-action';
    if (node.colour) action.style.borderLeftColor = node.colour;

    var label = document.createElement('div');
    label.className = 'lf-action-label';
    label.textContent = node.label;
    action.appendChild(label);

    if (node.children && node.children.length) {
      var nested = document.createElement('div');
      nested.className = 'lf-action-children';
      nested.appendChild(renderChain(node.children, loopData));
      action.appendChild(nested);
    }
    return action;
  }

  function renderChain(nodes, loopData) {
    var chain = document.createElement('div');
    chain.className = 'lf-chain';
    for (var i = 0; i < nodes.length; i++) {
      if (i > 0) chain.appendChild(createStepConnector());
      chain.appendChild(renderNode(nodes[i], loopData));
    }
    return chain;
  }

  function renderLoopStage(loopData) {
    var isSequential = !loopData.repeatsForever;
    var icon = loopData.mode === 'sequential_robot' ? '🤖' : (isSequential ? '▶️' : '🔁');
    var shell = createStageShell(
      'lf-stage-loop' + (isSequential ? ' is-sequential' : ''),
      icon,
      loopData.title,
      loopData.badge,
      loopData.summary
    );

    if (loopData.nodes && loopData.nodes.length) {
      shell.body.appendChild(renderChain(loopData.nodes, loopData));
    } else {
      var empty = document.createElement('div');
      empty.className = 'lf-branch-empty';
      empty.textContent = loopData.emptyAction;
      shell.body.appendChild(empty);
    }

    var footer = document.createElement('div');
    footer.className = 'lf-loop-footer ' + (loopData.repeatsForever ? 'is-repeat' : 'is-finish');
    footer.textContent = (loopData.repeatsForever ? '↺ ' : '🏁 ') + loopData.repeatFooter;
    shell.body.appendChild(footer);

    return shell.section;
  }

  function renderStateScreen(icon, titleText, bodyText) {
    var copy = uiText();
    var box = document.createElement('div');
    box.className = 'code-explainer-state';

    var iconEl = document.createElement('div');
    iconEl.className = 'code-explainer-state-icon';
    iconEl.setAttribute('aria-hidden', 'true');
    iconEl.textContent = icon;

    var h3 = document.createElement('h3');
    h3.textContent = titleText;

    var p = document.createElement('p');
    p.textContent = bodyText;

    var backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'code-explainer-back-blocks';
    backBtn.textContent = copy.backToBlocks;
    backBtn.addEventListener('click', function() {
      closeModal();
      if (typeof Code.handleLink === 'function') {
        Code.handleLink('blocks', 1);
      }
    });

    box.appendChild(iconEl);
    box.appendChild(h3);
    box.appendChild(p);
    box.appendChild(backBtn);
    return box;
  }

  function updateHeaderCopy() {
    var copy = uiText();
    var trigger = document.getElementById('openLogicFlowButton');
    var modalTitle = document.getElementById('logicFlowTitle');
    var badge = document.getElementById('logicFlowBoardBadge');
    var openCodeBtn = document.getElementById('logicFlowOpenCode');
    var toggleBtn = document.getElementById('toggleLogicFlowNotes');
    var closeBtn = document.getElementById('closeLogicFlowModal');

    if (trigger) {
      var labelSpan = trigger.querySelector('.logic-flow-trigger-text');
      if (labelSpan) labelSpan.textContent = copy.triggerLabel;
    }
    if (modalTitle) modalTitle.textContent = copy.modalTitle;
    if (badge) {
      var version = (global.BitdogLabConfig && global.BitdogLabConfig.VERSION)
        ? String(global.BitdogLabConfig.VERSION).toUpperCase()
        : 'V7';
      badge.textContent = (state.lastData && state.lastData.boardLabel) || ('BitDogLab ' + version);
    }
    if (openCodeBtn) {
      openCodeBtn.textContent = copy.openCodeButton;
    }
    if (toggleBtn) {
      toggleBtn.textContent = state.notesVisible ? copy.hideNotes : copy.showNotes;
      toggleBtn.setAttribute('aria-pressed', String(state.notesVisible));
    }
    if (closeBtn) {
      closeBtn.setAttribute('aria-label', copy.closeLabel);
    }
  }

  function renderBody() {
    var body = document.getElementById('logicFlowBody');
    if (!body) return;

    var copy = uiText();
    var data = state.lastData;
    body.textContent = '';
    updateHeaderCopy();

    if (!data || data.isEmpty) {
      body.appendChild(renderStateScreen('🧩', copy.emptyTitle, (data && data.message) || ''));
      return;
    }

    if (data.blocked) {
      var detail = data.summary ? (data.message + '\n\n' + data.summary) : data.message;
      body.appendChild(renderStateScreen('⚠️', copy.blockedTitle, detail));
      return;
    }

    var flow = document.createElement('div');
    flow.className = 'lf-flow' + (state.notesVisible ? '' : ' is-notes-hidden');

    if (data.setup) {
      flow.appendChild(renderSetupStage(data.setup));
    }

    if (data.interrupts && data.interrupts.hasInterrupts) {
      flow.appendChild(createStageConnector(''));
      flow.appendChild(renderInterruptStage(data.interrupts));
      var linkLabel = data.loopMode === 'sequential_robot'
        ? copy.irqRobotLinkLabel
        : copy.irqLinkLabel;
      flow.appendChild(createStageConnector(linkLabel));
    } else if (data.setup && data.loop) {
      flow.appendChild(createStageConnector(''));
    }

    if (data.loop) {
      flow.appendChild(renderLoopStage(data.loop));
    }

    body.appendChild(flow);
  }

  function openModal() {
    var modal = document.getElementById('logicFlowModal');
    if (!modal || !global.LogicFlow) return;

    state.lastFocused = document.activeElement;
    state.lastData = global.LogicFlow.buildFromWorkspace(Code.workspace, currentLang());

    renderBody();
    modal.hidden = false;

    var closeBtn = document.getElementById('closeLogicFlowModal');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    var modal = document.getElementById('logicFlowModal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
      state.lastFocused.focus();
    }
    state.lastFocused = null;
  }

  function init() {
    var trigger = document.getElementById('openLogicFlowButton');
    var modal = document.getElementById('logicFlowModal');
    var closeBtn = document.getElementById('closeLogicFlowModal');
    var toggleNotes = document.getElementById('toggleLogicFlowNotes');
    var openCodeBtn = document.getElementById('logicFlowOpenCode');

    if (!trigger || !modal) return;

    updateHeaderCopy();

    trigger.addEventListener('click', function() {
      openModal();
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
    }

    if (toggleNotes) {
      toggleNotes.addEventListener('click', function() {
        state.notesVisible = !state.notesVisible;
        updateHeaderCopy();
        var flow = modal.querySelector('.lf-flow');
        if (flow) flow.classList.toggle('is-notes-hidden', !state.notesVisible);
      });
    }

    if (openCodeBtn) {
      openCodeBtn.addEventListener('click', function() {
        closeModal();
        if (global.CodeExplainerPanel && typeof global.CodeExplainerPanel.open === 'function') {
          global.CodeExplainerPanel.open();
        }
      });
    }

    modal.addEventListener('click', function(event) {
      if (event.target === modal) closeModal();
    });

    document.addEventListener('keydown', function(event) {
      if (event.key === 'Escape' && !modal.hidden) {
        closeModal();
      }
    });
  }

  global.LogicFlowPanel = {
    open: openModal,
    close: closeModal,
    refreshCopy: function() {
      updateHeaderCopy();
      var modal = document.getElementById('logicFlowModal');
      if (modal && !modal.hidden && global.LogicFlow) {
        state.lastData = global.LogicFlow.buildFromWorkspace(Code.workspace, currentLang());
        renderBody();
      }
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
