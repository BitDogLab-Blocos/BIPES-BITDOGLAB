// Interactive modal controller for the four-section didactic code explainer.
'use strict';

(function(global) {
  var Code = global.Code || (global.Code = {});

  var UI_COPY = {
    'pt-br': {
      triggerLabel: 'Entender o código',
      triggerHint: 'Veja seus blocos separados em 4 partes com explicações simples.',
      modalTitle: 'Como seus blocos viram código MicroPython',
      blocksHeading: 'Seus blocos montados',
      blocksFallback: '%1 bloco(s) na área de trabalho',
      showNotes: 'Mostrar explicações',
      hideNotes: 'Ocultar explicações',
      expandLibrary: 'Ver completo (%1 linhas)',
      collapseLibrary: 'Ver trecho',
      emptyTitle: 'Ainda não há blocos montados',
      blockedTitle: 'Quase lá! Falta ajustar um bloco',
      backToBlocks: 'Voltar para os Blocos',
      closeLabel: 'Fechar explicação do código'
    },
    en: {
      triggerLabel: 'Understand the code',
      triggerHint: 'See your blocks split into 4 parts with beginner-friendly explanations.',
      modalTitle: 'How your blocks become MicroPython code',
      blocksHeading: 'Your workspace blocks',
      blocksFallback: '%1 block(s) in the workspace',
      showNotes: 'Show explanations',
      hideNotes: 'Hide explanations',
      expandLibrary: 'Show all (%1 lines)',
      collapseLibrary: 'Show excerpt',
      emptyTitle: 'No blocks in the workspace yet',
      blockedTitle: 'Almost there! One block needs attention',
      backToBlocks: 'Back to Blocks',
      closeLabel: 'Close code explanation'
    }
  };

  var state = {
    notesVisible: true,
    libraryExpanded: false,
    lastData: null,
    lastPreview: null,
    lastFocused: null
  };

  function currentLang() {
    var raw = String((Code && Code.LANG) || document.documentElement.lang || 'pt-br').toLowerCase();
    return raw.indexOf('en') === 0 ? 'en' : 'pt-br';
  }

  function uiText() {
    return UI_COPY[currentLang()];
  }

  function format1(template, value) {
    return String(template || '').replace('%1', value == null ? '' : String(value));
  }

  function createArrowSvg(direction) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'ce-arrow-svg');
    svg.setAttribute('viewBox', '0 0 24 34');
    svg.setAttribute('aria-hidden', 'true');

    var line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', '12');
    line.setAttribute('x2', '12');
    line.setAttribute('y1', direction === 'up' ? '32' : '2');
    line.setAttribute('y2', direction === 'up' ? '7' : '27');
    line.setAttribute('stroke', 'currentColor');
    line.setAttribute('stroke-width', '2');
    line.setAttribute('stroke-linecap', 'round');

    var head = document.createElementNS(ns, 'path');
    head.setAttribute('d', direction === 'up' ? 'M7 11 L12 4 L17 11' : 'M7 23 L12 30 L17 23');
    head.setAttribute('fill', 'none');
    head.setAttribute('stroke', 'currentColor');
    head.setAttribute('stroke-width', '2');
    head.setAttribute('stroke-linecap', 'round');
    head.setAttribute('stroke-linejoin', 'round');

    svg.appendChild(line);
    svg.appendChild(head);
    return svg;
  }

  function createArrowsRow(direction) {
    var row = document.createElement('div');
    row.className = 'ce-arrows-row';
    row.setAttribute('aria-hidden', 'true');
    row.appendChild(createArrowSvg(direction));
    row.appendChild(createArrowSvg(direction));
    return row;
  }

  function renderCard(cardData) {
    var copy = uiText();
    var article = document.createElement('article');
    article.className = 'ce-card ce-card-' + cardData.tone + (cardData.hasContent ? '' : ' is-empty');
    article.setAttribute('data-card-id', cardData.id);

    var header = document.createElement('header');
    header.className = 'ce-card-header';

    var heading = document.createElement('div');
    heading.className = 'ce-card-heading';

    var num = document.createElement('span');
    num.className = 'ce-card-number';
    num.textContent = String(cardData.number);

    var title = document.createElement('h3');
    title.className = 'ce-card-title';
    title.textContent = (cardData.id === 'libraries' && state.libraryExpanded && cardData.baseTitle)
      ? cardData.baseTitle
      : cardData.title;

    heading.appendChild(num);
    heading.appendChild(title);
    header.appendChild(heading);

    var codeWrap = document.createElement('div');
    codeWrap.className = 'ce-card-code-wrap';

    var pre = document.createElement('pre');
    pre.className = 'ce-code';

    if (cardData.hasContent) {
      var codeEl = document.createElement('code');
      var useFull = cardData.id === 'libraries' && state.libraryExpanded && cardData.fullHighlightedHtml;
      codeEl.innerHTML = useFull ? cardData.fullHighlightedHtml : cardData.highlightedHtml;
      pre.appendChild(codeEl);
      codeWrap.appendChild(pre);
    } else {
      var emptyP = document.createElement('p');
      emptyP.className = 'ce-code-empty';
      emptyP.textContent = cardData.emptyMessage || '';
      codeWrap.appendChild(emptyP);
    }

    if (cardData.id === 'libraries' && cardData.isCondensed) {
      if (state.libraryExpanded) article.classList.add('is-expanded');
      var expandBtn = document.createElement('button');
      expandBtn.type = 'button';
      expandBtn.className = 'ce-expand-btn';
      expandBtn.textContent = state.libraryExpanded
        ? copy.collapseLibrary
        : format1(copy.expandLibrary, cardData.totalLines);
      expandBtn.addEventListener('click', function() {
        state.libraryExpanded = !state.libraryExpanded;
        renderBody();
      });
      header.appendChild(expandBtn);
    }

    article.appendChild(header);
    article.appendChild(codeWrap);

    var notes = document.createElement('div');
    notes.className = 'ce-card-notes';

    var subtitle = document.createElement('p');
    subtitle.className = 'ce-card-subtitle';
    subtitle.textContent = cardData.subtitle;
    notes.appendChild(subtitle);

    if (cardData.explanations && cardData.explanations.length > 0) {
      var list = document.createElement('ul');
      list.className = 'ce-notes-list';
      cardData.explanations.forEach(function(item) {
        var li = document.createElement('li');
        li.textContent = item;
        list.appendChild(li);
      });
      notes.appendChild(list);
    }

    article.appendChild(notes);
    return article;
  }

  function renderCenterStage(preview) {
    var copy = uiText();
    var stage = document.createElement('div');
    stage.className = 'ce-center-stage';

    stage.appendChild(createArrowsRow('up'));

    var frame = document.createElement('div');
    frame.className = 'ce-blocks-frame';

    var label = document.createElement('p');
    label.className = 'ce-blocks-label';
    label.textContent = copy.blocksHeading;
    frame.appendChild(label);

    var wrap = document.createElement('div');
    wrap.className = 'ce-blocks-preview-wrap';

    if (preview && preview.dataUrl) {
      var img = document.createElement('img');
      img.className = 'ce-blocks-img';
      img.src = preview.dataUrl;
      img.alt = copy.blocksHeading;
      wrap.appendChild(img);
    } else {
      var count = (Code.workspace && Code.workspace.getAllBlocks)
        ? Code.workspace.getAllBlocks(false).length
        : 0;
      var fallback = document.createElement('p');
      fallback.className = 'ce-blocks-fallback';
      fallback.textContent = format1(copy.blocksFallback, count);
      wrap.appendChild(fallback);
    }

    frame.appendChild(wrap);
    stage.appendChild(frame);
    stage.appendChild(createArrowsRow('down'));
    return stage;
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
    var trigger = document.getElementById('openCodeExplainerButton');
    var hint = document.getElementById('codeExplainerConsoleHint');
    var modalTitle = document.getElementById('codeExplainerTitle');
    var badge = document.getElementById('codeExplainerBoardBadge');
    var toggleBtn = document.getElementById('toggleCodeExplainerNotes');
    var closeBtn = document.getElementById('closeCodeExplainerModal');

    if (trigger) {
      var labelSpan = trigger.querySelector('.code-explainer-trigger-text');
      if (labelSpan) labelSpan.textContent = copy.triggerLabel;
    }
    if (hint) hint.textContent = copy.triggerHint;
    if (modalTitle) modalTitle.textContent = copy.modalTitle;
    if (badge) {
      var version = (state.lastData && state.lastData.boardVersion) ||
        (global.BitdogLabConfig && global.BitdogLabConfig.VERSION ? String(global.BitdogLabConfig.VERSION).toUpperCase() : 'V7');
      badge.textContent = 'BitDogLab ' + version;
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
    var body = document.getElementById('codeExplainerBody');
    if (!body) return;

    var copy = uiText();
    var data = state.lastData;
    body.textContent = '';
    updateHeaderCopy();

    if (!data || data.isEmpty) {
      body.appendChild(renderStateScreen('🧩', copy.emptyTitle, (data && data.emptyMessage) || ''));
      return;
    }

    if (data.blocked) {
      var detail = data.summary ? (data.message + '\n\n' + data.summary) : data.message;
      body.appendChild(renderStateScreen('⚠️', copy.blockedTitle, detail));
      return;
    }

    var cardsById = {};
    (data.cards || []).forEach(function(card) {
      cardsById[card.id] = card;
    });

    var diagram = document.createElement('div');
    diagram.className = 'ce-diagram' + (state.notesVisible ? '' : ' is-notes-hidden');

    // Row 1: ① Imports (left) + ③ Setup (right) — matches Figure 4.4 layout.
    if (cardsById.imports) diagram.appendChild(renderCard(cardsById.imports));
    if (cardsById.setup) diagram.appendChild(renderCard(cardsById.setup));

    // Row 2: Workspace blocks in the center with upward/downward arrows.
    diagram.appendChild(renderCenterStage(state.lastPreview));

    // Row 3: ② Libraries (left) + ④ Main Loop (right).
    if (cardsById.libraries) diagram.appendChild(renderCard(cardsById.libraries));
    if (cardsById.loop) diagram.appendChild(renderCard(cardsById.loop));

    body.appendChild(diagram);
  }

  async function openModal() {
    var modal = document.getElementById('codeExplainerModal');
    if (!modal || !global.CodeExplainer) return;

    state.lastFocused = document.activeElement;
    state.libraryExpanded = false;
    state.lastData = global.CodeExplainer.explainWorkspace(Code.workspace, currentLang());
    state.lastPreview = null;

    if (!state.lastData.isEmpty && !state.lastData.blocked &&
        global.WorkspaceImageExport && typeof global.WorkspaceImageExport.getPreviewDataUrl === 'function') {
      state.lastPreview = await global.WorkspaceImageExport.getPreviewDataUrl(Code.workspace, { padding: 10 });
    }

    renderBody();
    modal.hidden = false;

    var closeBtn = document.getElementById('closeCodeExplainerModal');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    var modal = document.getElementById('codeExplainerModal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
      state.lastFocused.focus();
    }
    state.lastFocused = null;
  }

  function init() {
    var trigger = document.getElementById('openCodeExplainerButton');
    var modal = document.getElementById('codeExplainerModal');
    var closeBtn = document.getElementById('closeCodeExplainerModal');
    var toggleNotes = document.getElementById('toggleCodeExplainerNotes');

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
        var diagram = modal.querySelector('.ce-diagram');
        if (diagram) diagram.classList.toggle('is-notes-hidden', !state.notesVisible);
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

  global.CodeExplainerPanel = {
    open: openModal,
    close: closeModal,
    refreshCopy: updateHeaderCopy
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
