// Interactive modal controller with a pure SVG black-and-white flowchart
// layout engine (Setup -> Interrupt IRQ -> Loop, with real decision diamonds).
'use strict';

(function(global) {
  var Code = global.Code || (global.Code = {});
  var SVG_NS = 'http://www.w3.org/2000/svg';

  var UI_COPY = {
    'pt-br': {
      triggerLabel: 'Entender o fluxo',
      modalTitle: 'Fluxo de funcionamento do programa',
      openCodeButton: '🔍 Ver código MicroPython',
      checkKicker: 'Verifica',
      emptyTitle: 'Ainda não há blocos montados',
      blockedTitle: 'Quase lá! Falta ajustar um bloco',
      backToBlocks: 'Voltar para os Blocos',
      closeLabel: 'Fechar fluxo do programa'
    },
    en: {
      triggerLabel: 'Understand the flow',
      modalTitle: 'Program execution flowchart',
      openCodeButton: '🔍 View MicroPython code',
      checkKicker: 'Checks',
      emptyTitle: 'No blocks in the workspace yet',
      blockedTitle: 'Almost there! One block needs attention',
      backToBlocks: 'Back to Blocks',
      closeLabel: 'Close program flow'
    }
  };

  // Layout geometry constants (in SVG user units / px)
  var G = {
    INK: '#111827',
    MUTED_BG: '#f3f4f6',
    WHITE: '#ffffff',
    FONT_SIZE: 13,
    LINE_H: 17,
    V_GAP: 26,
    BRANCH_GAP: 46,
    BRANCH_DROP: 26,
    MERGE_GAP: 26,
    COL_GAP: 44,
    STAGE_PAD_X: 28,
    STAGE_PAD_TOP: 44,
    STAGE_PAD_BOTTOM: 24,
    LOOP_GUTTER: 78,
    LOOP_TOP_STEM: 22,
    REPEAT_GUTTER: 34,
    REPEAT_HEADER_H: 30,
    REPEAT_PAD: 18,
    TOP_ROW_GAP: 36,
    BAND_GAP: 42,
    OUTER_PAD: 24
  };

  var state = {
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

  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      var keys = Object.keys(attrs);
      for (var i = 0; i < keys.length; i++) {
        el.setAttribute(keys[i], String(attrs[keys[i]]));
      }
    }
    return el;
  }

  function wrapLines(text, maxChars, maxLines) {
    var clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [''];
    var words = clean.split(' ');
    var lines = [];
    var current = '';

    for (var i = 0; i < words.length; i++) {
      var word = words[i];
      if (!current) {
        current = word;
      } else if ((current + ' ' + word).length <= maxChars) {
        current += ' ' + word;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);

    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      var last = lines[maxLines - 1];
      lines[maxLines - 1] = last.length > maxChars - 1
        ? last.slice(0, maxChars - 1) + '…'
        : last + '…';
    }
    return lines;
  }

  function maxLineWidth(lines) {
    var maxLen = 0;
    for (var i = 0; i < lines.length; i++) {
      if (lines[i].length > maxLen) maxLen = lines[i].length;
    }
    return maxLen * 7.6;
  }

  function measureRectBox(text, minW, maxW, maxChars) {
    var lines = wrapLines(text, maxChars || 26, 3);
    var w = Math.max(minW || 132, Math.min(maxW || 236, Math.ceil(maxLineWidth(lines) + 28)));
    var h = Math.max(38, lines.length * G.LINE_H + 18);
    return { width: w, height: h, lines: lines };
  }

  function measurePillBox(text) {
    var lines = wrapLines(text, 24, 2);
    var w = Math.max(112, Math.min(210, Math.ceil(maxLineWidth(lines) + 34)));
    var h = Math.max(34, lines.length * G.LINE_H + 16);
    return { width: w, height: h, lines: lines };
  }

  function measureDiamond(text) {
    var lines = wrapLines(text, 18, 3);
    var tw = Math.max(maxLineWidth(lines), 82);
    var th = (lines.length + 1) * 17.5;
    var w = Math.max(192, Math.min(292, Math.ceil(tw * 1.85 + 52)));
    var h = Math.max(100, Math.ceil(th * 2.0 + 36));
    return { width: w, height: h, lines: lines };
  }

  // ---- Bottom-up layout measurement ----
  function measureNode(node) {
    if (node.kind === 'decision') {
      var dia = measureDiamond(node.question);
      var hasYes = node.yesNodes && node.yesNodes.length > 0;
      var hasNo = node.noNodes && node.noNodes.length > 0;

      // Two-sided decision (Sim left, Não right)
      if (hasYes && hasNo) {
        var yesM = measureChain(node.yesNodes);
        var noM = measureChain(node.noNodes);
        // Ensure branch spines sit comfortably outside the diamond left/right tips
        var minSpan = dia.width + 56;
        var baseSpan = (yesM.width - yesM.spineX) + G.COL_GAP + noM.spineX;
        var colGap = G.COL_GAP + Math.max(0, minSpan - baseSpan);
        var yesSpine = yesM.spineX;
        var noSpine = yesM.width + colGap + noM.spineX;
        var midSpine = (yesSpine + noSpine) / 2;

        // Ensure diamond fits inside [0, totalW] without clipping left or right
        var shiftX = Math.max(0, dia.width / 2 - midSpine);
        var spineX = midSpine + shiftX;
        var rightEdge = Math.max(shiftX + yesM.width + colGap + noM.width, spineX + dia.width / 2);
        var branchH = Math.max(yesM.height, noM.height);

        return {
          kind: 'decision-two',
          node: node,
          dia: dia,
          yesM: yesM,
          noM: noM,
          colGap: colGap,
          shiftX: shiftX,
          spineX: spineX,
          width: rightEdge,
          height: dia.height + G.BRANCH_DROP + branchH + G.MERGE_GAP
        };
      }

      // Single-sided decision (Não goes straight down, Sim branches right and rejoins)
      var sideNodes = hasYes ? node.yesNodes : (hasNo ? node.noNodes : []);
      var sideM = sideNodes.length ? measureChain(sideNodes) : null;
      var spine = dia.width / 2;
      if (!sideM) {
        return {
          kind: 'decision-empty',
          node: node,
          dia: dia,
          spineX: spine,
          width: dia.width,
          height: dia.height
        };
      }

      var sideX = spine + dia.width / 2 + G.BRANCH_GAP;
      var totalW = sideX + sideM.width;
      var sideTopOffset = dia.height / 2 + G.BRANCH_DROP;
      var totalH = Math.max(dia.height + 34, sideTopOffset + sideM.height + G.MERGE_GAP);

      return {
        kind: 'decision-one',
        node: node,
        dia: dia,
        sideM: sideM,
        sideIsYes: hasYes,
        sideX: sideX,
        sideTopOffset: sideTopOffset,
        spineX: spine,
        width: totalW,
        height: totalH
      };
    }

    if (node.kind === 'repeat') {
      var bodyM = node.bodyNodes && node.bodyNodes.length ? measureChain(node.bodyNodes) : null;
      var headerBox = measureRectBox(node.label, 148, 220, 24);
      var innerW = bodyM ? bodyM.width : 120;
      var innerH = bodyM ? bodyM.height : 36;
      var boxW = Math.max(headerBox.width + 24, G.REPEAT_GUTTER + innerW + G.REPEAT_PAD * 2);
      var innerLeft = G.REPEAT_GUTTER + G.REPEAT_PAD;
      var spineX = bodyM ? (innerLeft + bodyM.spineX) : (boxW / 2);
      return {
        kind: 'repeat',
        node: node,
        bodyM: bodyM,
        innerLeft: innerLeft,
        spineX: spineX,
        width: boxW,
        height: G.REPEAT_HEADER_H + G.REPEAT_PAD + innerH + G.REPEAT_PAD + 14
      };
    }

    // Standard action (optionally wrapping children inside a neat nested group)
    var box = measureRectBox(node.label, 146, 238, 26);
    if (node.children && node.children.length) {
      var childM = measureChain(node.children);
      var w = Math.max(box.width, childM.width + 28);
      var s = Math.max(box.width / 2, childM.spineX + 14);
      return {
        kind: 'action-group',
        node: node,
        box: box,
        childM: childM,
        spineX: s,
        width: Math.max(w, s + box.width / 2),
        height: box.height + 16 + childM.height + 14
      };
    }

    return {
      kind: 'action',
      node: node,
      box: box,
      spineX: box.width / 2,
      width: box.width,
      height: box.height
    };
  }

  function measureChain(nodes) {
    var items = [];
    var maxSpine = 0;
    for (var i = 0; i < nodes.length; i++) {
      var m = measureNode(nodes[i]);
      items.push(m);
      if (m.spineX > maxSpine) maxSpine = m.spineX;
    }

    var totalW = 0;
    var totalH = 0;
    for (var j = 0; j < items.length; j++) {
      var right = maxSpine - items[j].spineX + items[j].width;
      if (right > totalW) totalW = right;
      totalH += items[j].height;
      if (j > 0) totalH += G.V_GAP;
    }

    return {
      items: items,
      spineX: maxSpine,
      width: totalW,
      height: totalH
    };
  }

  // ---- SVG drawing primitives ----
  function drawCenteredText(parent, cx, cy, lines, fontSize, fontWeight) {
    var size = fontSize || G.FONT_SIZE;
    var lh = size + 4;
    var startY = cy - ((lines.length - 1) * lh) / 2;
    var t = svgEl('text', {
      x: cx,
      y: startY,
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
      'font-size': size,
      'font-weight': fontWeight || '600'
    });
    for (var i = 0; i < lines.length; i++) {
      var span = svgEl('tspan', { x: cx, y: startY + i * lh });
      span.textContent = lines[i];
      t.appendChild(span);
    }
    parent.appendChild(t);
  }

  function drawEdgeLabel(parent, cx, cy, text, fontSize) {
    var size = fontSize || 11.5;
    var w = Math.max(32, Math.ceil(text.length * (size * 0.64) + 14));
    var h = Math.ceil(size + 7);
    parent.appendChild(svgEl('rect', {
      x: cx - w / 2,
      y: cy - h / 2,
      width: w,
      height: h,
      rx: 4,
      fill: G.WHITE
    }));
    drawCenteredText(parent, cx, cy, [text], size, '700');
  }

  function drawArrowPath(parent, d, dashed) {
    var attrs = {
      d: d,
      fill: 'none',
      stroke: G.INK,
      'stroke-width': 1.7,
      'stroke-linejoin': 'round',
      'stroke-linecap': 'round',
      'marker-end': 'url(#lf-arrow)'
    };
    if (dashed) attrs['stroke-dasharray'] = '6 4';
    parent.appendChild(svgEl('path', attrs));
  }

  function drawLinePath(parent, d, dashed) {
    var attrs = {
      d: d,
      fill: 'none',
      stroke: G.INK,
      'stroke-width': 1.7,
      'stroke-linejoin': 'round',
      'stroke-linecap': 'round'
    };
    if (dashed) attrs['stroke-dasharray'] = '6 4';
    parent.appendChild(svgEl('path', attrs));
  }

  function drawRectNode(parent, x, y, box, isSubtle) {
    parent.appendChild(svgEl('rect', {
      x: x,
      y: y,
      width: box.width,
      height: box.height,
      rx: 5,
      fill: isSubtle ? '#f9fafb' : G.WHITE,
      stroke: G.INK,
      'stroke-width': 1.7
    }));
    drawCenteredText(parent, x + box.width / 2, y + box.height / 2, box.lines, G.FONT_SIZE, '600');
  }

  function drawPillNode(parent, x, y, box) {
    parent.appendChild(svgEl('rect', {
      x: x,
      y: y,
      width: box.width,
      height: box.height,
      rx: box.height / 2,
      ry: box.height / 2,
      fill: G.WHITE,
      stroke: G.INK,
      'stroke-width': 1.8
    }));
    drawCenteredText(parent, x + box.width / 2, y + box.height / 2, box.lines, G.FONT_SIZE, '700');
  }

  function drawDiamondNode(parent, cx, y, dia) {
    var cy = y + dia.height / 2;
    var hw = dia.width / 2;
    var pts = [
      cx + ',' + y,
      (cx + hw) + ',' + cy,
      cx + ',' + (y + dia.height),
      (cx - hw) + ',' + cy
    ].join(' ');
    parent.appendChild(svgEl('polygon', {
      points: pts,
      fill: G.WHITE,
      stroke: G.INK,
      'stroke-width': 1.8,
      'stroke-linejoin': 'round'
    }));

    var kicker = uiText().checkKicker;
    var kickerGap = 18;
    var bodyH = (dia.lines.length - 1) * 16.5;
    var blockHalfH = (kickerGap + bodyH) / 2;
    var kickerY = cy - blockHalfH;
    var bodyCenterY = kickerY + kickerGap + bodyH / 2;

    var kEl = svgEl('text', {
      class: 'lf-diamond-kicker',
      x: cx,
      y: kickerY,
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
      'font-size': 13,
      'font-weight': '800',
      'letter-spacing': '0.02em'
    });
    kEl.textContent = kicker;
    parent.appendChild(kEl);

    drawCenteredText(parent, cx, bodyCenterY, dia.lines, 12.5, '700');
  }

  function drawStageBox(parent, x, y, w, h, title, dashed) {
    var attrs = {
      x: x,
      y: y,
      width: w,
      height: h,
      rx: 8,
      fill: G.WHITE,
      stroke: G.INK,
      'stroke-width': 1.7
    };
    if (dashed) attrs['stroke-dasharray'] = '7 5';
    parent.appendChild(svgEl('rect', attrs));

    // Clean top title band
    parent.appendChild(svgEl('rect', {
      x: x + 1,
      y: y + 1,
      width: w - 2,
      height: 29,
      rx: 7,
      fill: G.MUTED_BG
    }));
    parent.appendChild(svgEl('line', {
      x1: x,
      y1: y + 30,
      x2: x + w,
      y2: y + 30,
      stroke: G.INK,
      'stroke-width': 1.2
    }));

    var titleEl = svgEl('text', {
      x: x + 12,
      y: y + 16,
      'dominant-baseline': 'central',
      'font-size': 11.5,
      'font-weight': '800',
      'letter-spacing': '0.04em'
    });
    titleEl.textContent = title;
    parent.appendChild(titleEl);
  }

  // ---- Recursive chain renderer ----
  function renderMeasuredNode(parent, m, originX, originY) {
    if (m.kind === 'action') {
      drawRectNode(parent, originX, originY, m.box, m.node.blockType === 'flag_reset');
      return;
    }

    if (m.kind === 'action-group') {
      var cx = originX + m.spineX;
      drawRectNode(parent, cx - m.box.width / 2, originY, m.box, false);
      var childTop = originY + m.box.height + 16;
      var childOriginX = cx - m.childM.spineX;
      drawArrowPath(parent, 'M ' + cx + ' ' + (originY + m.box.height) + ' L ' + cx + ' ' + (childTop - 2), false);
      renderMeasuredChain(parent, m.childM, childOriginX, childTop);
      return;
    }

    if (m.kind === 'decision-empty') {
      drawDiamondNode(parent, originX + m.spineX, originY, m.dia);
      return;
    }

    if (m.kind === 'decision-one') {
      var dCx = originX + m.spineX;
      var dCy = originY + m.dia.height / 2;
      drawDiamondNode(parent, dCx, originY, m.dia);

      var sideOriginX = originX + m.sideX;
      var sideSpineX = sideOriginX + m.sideM.spineX;
      var sideTopY = originY + m.sideTopOffset;
      var mergeY = originY + m.height;

      // Side branch (Sim) going right from diamond right vertex, then down into chain
      drawArrowPath(
        parent,
        'M ' + (dCx + m.dia.width / 2) + ' ' + dCy +
        ' L ' + sideSpineX + ' ' + dCy +
        ' L ' + sideSpineX + ' ' + (sideTopY - 2),
        false
      );
      drawEdgeLabel(
        parent,
        (dCx + m.dia.width / 2 + sideSpineX) / 2,
        dCy,
        m.sideIsYes ? m.node.yesLabel : m.node.noLabel
      );

      renderMeasuredChain(parent, m.sideM, sideOriginX, sideTopY);

      // Rejoin line from bottom of side chain back left into main vertical spine
      var sideBottomY = sideTopY + m.sideM.height;
      var joinY = mergeY - 8;
      drawArrowPath(
        parent,
        'M ' + sideSpineX + ' ' + sideBottomY +
        ' L ' + sideSpineX + ' ' + joinY +
        ' L ' + (dCx + 3) + ' ' + joinY,
        false
      );

      // Main downward spine (Não) going straight down from bottom vertex to mergeY
      drawLinePath(parent, 'M ' + dCx + ' ' + (originY + m.dia.height) + ' L ' + dCx + ' ' + mergeY, false);
      drawEdgeLabel(
        parent,
        dCx,
        originY + m.dia.height + 16,
        m.sideIsYes ? m.node.noLabel : m.node.yesLabel
      );
      return;
    }

    if (m.kind === 'decision-two') {
      var cx2 = originX + m.spineX;
      var cy2 = originY + m.dia.height / 2;
      drawDiamondNode(parent, cx2, originY, m.dia);

      var yesOriginX = originX + m.shiftX;
      var noOriginX = yesOriginX + m.yesM.width + (m.colGap || G.COL_GAP);
      var yesSpineX = yesOriginX + m.yesM.spineX;
      var noSpineX = noOriginX + m.noM.spineX;
      var branchTopY = originY + m.dia.height + G.BRANCH_DROP;
      var mergeY2 = originY + m.height;
      var joinY2 = mergeY2 - 8;

      // Left branch (Sim)
      var leftVertexX = cx2 - m.dia.width / 2;
      drawArrowPath(
        parent,
        'M ' + leftVertexX + ' ' + cy2 +
        ' L ' + yesSpineX + ' ' + cy2 +
        ' L ' + yesSpineX + ' ' + (branchTopY - 2),
        false
      );
      if (Math.abs(leftVertexX - yesSpineX) >= 48) {
        drawEdgeLabel(parent, (leftVertexX + yesSpineX) / 2, cy2, m.node.yesLabel);
      } else {
        drawEdgeLabel(parent, yesSpineX, (cy2 + branchTopY) / 2, m.node.yesLabel);
      }
      renderMeasuredChain(parent, m.yesM, yesOriginX, branchTopY);

      // Right branch (Não / Solto)
      var rightVertexX = cx2 + m.dia.width / 2;
      drawArrowPath(
        parent,
        'M ' + rightVertexX + ' ' + cy2 +
        ' L ' + noSpineX + ' ' + cy2 +
        ' L ' + noSpineX + ' ' + (branchTopY - 2),
        false
      );
      if (Math.abs(noSpineX - rightVertexX) >= 48) {
        drawEdgeLabel(parent, (rightVertexX + noSpineX) / 2, cy2, m.node.noLabel);
      } else {
        drawEdgeLabel(parent, noSpineX, (cy2 + branchTopY) / 2, m.node.noLabel);
      }
      renderMeasuredChain(parent, m.noM, noOriginX, branchTopY);

      // Merge both branches back to cx2
      var yesBot = branchTopY + m.yesM.height;
      var noBot = branchTopY + m.noM.height;
      drawLinePath(parent, 'M ' + yesSpineX + ' ' + yesBot + ' L ' + yesSpineX + ' ' + joinY2 + ' L ' + cx2 + ' ' + joinY2, false);
      drawLinePath(parent, 'M ' + noSpineX + ' ' + noBot + ' L ' + noSpineX + ' ' + joinY2 + ' L ' + cx2 + ' ' + joinY2, false);
      drawLinePath(parent, 'M ' + cx2 + ' ' + joinY2 + ' L ' + cx2 + ' ' + mergeY2, false);
      return;
    }

    if (m.kind === 'repeat') {
      // Dashed inner container + left return arrow
      parent.appendChild(svgEl('rect', {
        x: originX,
        y: originY,
        width: m.width,
        height: m.height,
        rx: 6,
        fill: G.WHITE,
        stroke: G.INK,
        'stroke-width': 1.5,
        'stroke-dasharray': '5 4'
      }));
      parent.appendChild(svgEl('rect', {
        x: originX + 1,
        y: originY + 1,
        width: m.width - 2,
        height: G.REPEAT_HEADER_H - 2,
        rx: 5,
        fill: G.MUTED_BG
      }));
      var repText = svgEl('text', {
        x: originX + 10,
        y: originY + G.REPEAT_HEADER_H / 2,
        'dominant-baseline': 'central',
        'font-size': 11.5,
        'font-weight': '700'
      });
      repText.textContent = m.node.label;
      parent.appendChild(repText);

      if (m.bodyM) {
        var bOriginX = originX + m.innerLeft;
        var bTopY = originY + G.REPEAT_HEADER_H + G.REPEAT_PAD;
        var bSpineX = bOriginX + m.bodyM.spineX;
        var bBotY = bTopY + m.bodyM.height;
        renderMeasuredChain(parent, m.bodyM, bOriginX, bTopY);

        var leftTrackX = originX + 14;
        var retBottomY = bBotY + 12;
        var retTopY = bTopY + 14;
        drawArrowPath(
          parent,
          'M ' + bSpineX + ' ' + bBotY +
          ' L ' + bSpineX + ' ' + retBottomY +
          ' L ' + leftTrackX + ' ' + retBottomY +
          ' L ' + leftTrackX + ' ' + retTopY +
          ' L ' + (bOriginX - 4) + ' ' + retTopY,
          true
        );
      }
    }
  }

  function renderMeasuredChain(parent, chainM, originX, originY) {
    var cursorY = originY;
    var spineX = originX + chainM.spineX;
    for (var i = 0; i < chainM.items.length; i++) {
      var item = chainM.items[i];
      var itemX = spineX - item.spineX;
      if (i > 0) {
        drawArrowPath(parent, 'M ' + spineX + ' ' + (cursorY - G.V_GAP) + ' L ' + spineX + ' ' + (cursorY - 2), false);
      }
      renderMeasuredNode(parent, item, itemX, cursorY);
      cursorY += item.height + G.V_GAP;
    }
  }

  // ---- Full diagram assembly (SETUP + optional IRQ + LOOP) ----
  function buildFlowchartSvg(data) {
    // 1. Measure SETUP container
    var setupBoxes = [];
    var setupMaxW = 190;
    var startPill = measurePillBox(data.startNode);
    setupMaxW = Math.max(setupMaxW, startPill.width);

    var setupItems = (data.setup && data.setup.items) ? data.setup.items : [];
    var setupChainH = startPill.height;
    for (var i = 0; i < setupItems.length; i++) {
      var sb = measureRectBox(setupItems[i], 160, 240, 28);
      setupBoxes.push(sb);
      if (sb.width > setupMaxW) setupMaxW = sb.width;
      setupChainH += 18 + sb.height;
    }
    var setupW = Math.max(220, setupMaxW + G.STAGE_PAD_X * 2);
    var setupH = G.STAGE_PAD_TOP + setupChainH + G.STAGE_PAD_BOTTOM;

    // 2. Measure optional INTERRUPÇÃO (IRQ) container
    var hasIrq = !!(data.interrupts && data.interrupts.hasInterrupts);
    var irqRows = [];
    var irqW = 0;
    var irqH = 0;
    if (hasIrq) {
      var maxRowW = 240;
      var rowsH = 0;
      for (var k = 0; k < data.interrupts.items.length; k++) {
        var it = data.interrupts.items[k];
        var leftB = measureRectBox(it.trigger, 130, 175, 20);
        var rightB = measureRectBox(it.action, 110, 175, 20);
        var rowH = Math.max(leftB.height, rightB.height);
        var rowW = leftB.width + 36 + rightB.width;
        if (rowW > maxRowW) maxRowW = rowW;
        irqRows.push({ left: leftB, right: rightB, h: rowH, w: rowW });
        rowsH += rowH + (k > 0 ? 14 : 0);
      }
      irqW = maxRowW + G.STAGE_PAD_X * 2;
      irqH = G.STAGE_PAD_TOP + rowsH + G.STAGE_PAD_BOTTOM;
    }

    // Align top band heights neatly when both SETUP and IRQ appear
    var topBandH = hasIrq ? Math.max(setupH, irqH) : setupH;
    var topBandW = hasIrq ? (setupW + G.TOP_ROW_GAP + irqW) : setupW;

    // 3. Measure LOOP container
    var loopNodes = (data.loop && data.loop.nodes) ? data.loop.nodes : [];
    var loopChainM = loopNodes.length ? measureChain(loopNodes) : { items: [], spineX: 80, width: 160, height: 36 };
    var endPill = null;
    if (data.loop.repeatsForever && data.loop.pauseLabel) {
      endPill = measurePillBox(data.loop.pauseLabel);
    } else if (!data.loop.repeatsForever && data.loop.endLabel) {
      endPill = measurePillBox(data.loop.endLabel);
    }

    var leftGutter = data.loop.repeatsForever ? G.LOOP_GUTTER : 0;
    var topStem = (data.loop.repeatsForever && loopNodes.length) ? G.LOOP_TOP_STEM : 0;
    var loopInnerSpine = Math.max(loopChainM.spineX, endPill ? endPill.width / 2 : 0);
    var loopInnerRight = Math.max(
      loopInnerSpine - loopChainM.spineX + loopChainM.width,
      endPill ? (loopInnerSpine + endPill.width / 2) : 0
    );
    var loopInnerH = topStem + loopChainM.height + (endPill ? (G.V_GAP + endPill.height) : 0);
    var loopW = Math.max(320, leftGutter + loopInnerRight + G.STAGE_PAD_X * 2);
    var loopH = G.STAGE_PAD_TOP + loopInnerH + G.STAGE_PAD_BOTTOM + (data.loop.repeatsForever ? 16 : 0);

    // 4. Overall SVG canvas dimensions
    var canvasW = Math.max(topBandW, loopW) + G.OUTER_PAD * 2;
    var canvasH = G.OUTER_PAD + topBandH + G.BAND_GAP + loopH + G.OUTER_PAD;

    var svg = svgEl('svg', {
      class: 'lf-svg',
      width: canvasW,
      height: canvasH,
      viewBox: '0 0 ' + canvasW + ' ' + canvasH,
      role: 'img',
      'aria-label': uiText().modalTitle
    });

    // Crisp black arrowhead definition
    var defs = svgEl('defs');
    var marker = svgEl('marker', {
      id: 'lf-arrow',
      viewBox: '0 0 10 10',
      refX: 8.5,
      refY: 5,
      markerWidth: 7,
      markerHeight: 7,
      orient: 'auto-start-reverse'
    });
    marker.appendChild(svgEl('path', { d: 'M 0 1 L 9 5 L 0 9 z', fill: G.INK }));
    defs.appendChild(marker);
    svg.appendChild(defs);

    // Pure white backdrop
    svg.appendChild(svgEl('rect', { x: 0, y: 0, width: canvasW, height: canvasH, fill: G.WHITE }));

    // Positions
    var topOriginX = (canvasW - topBandW) / 2;
    var setupX = topOriginX;
    var setupY = G.OUTER_PAD;
    var loopX = (canvasW - loopW) / 2;
    var loopY = G.OUTER_PAD + topBandH + G.BAND_GAP;

    // Draw SETUP stage
    drawStageBox(svg, setupX, setupY, setupW, topBandH, data.setup.title, false);
    var setupCenterX = setupX + setupW / 2;
    var sCursorY = setupY + G.STAGE_PAD_TOP + (topBandH - setupH) / 2;
    drawPillNode(svg, setupCenterX - startPill.width / 2, sCursorY, startPill);
    sCursorY += startPill.height;

    for (var s = 0; s < setupBoxes.length; s++) {
      drawArrowPath(svg, 'M ' + setupCenterX + ' ' + sCursorY + ' L ' + setupCenterX + ' ' + (sCursorY + 16), false);
      sCursorY += 18;
      drawRectNode(svg, setupCenterX - setupBoxes[s].width / 2, sCursorY, setupBoxes[s], false);
      sCursorY += setupBoxes[s].height;
    }

    // Draw optional IRQ stage
    var irqX = setupX + setupW + G.TOP_ROW_GAP;
    if (hasIrq) {
      drawStageBox(svg, irqX, setupY, irqW, topBandH, data.interrupts.title, true);
      var rY = setupY + G.STAGE_PAD_TOP + (topBandH - irqH) / 2;
      for (var r = 0; r < irqRows.length; r++) {
        var row = irqRows[r];
        var rStartX = irqX + (irqW - row.w) / 2;
        var midY = rY + row.h / 2;
        drawRectNode(svg, rStartX, midY - row.left.height / 2, row.left, false);
        drawArrowPath(
          svg,
          'M ' + (rStartX + row.left.width) + ' ' + midY +
          ' L ' + (rStartX + row.left.width + 34) + ' ' + midY,
          false
        );
        drawRectNode(svg, rStartX + row.left.width + 36, midY - row.right.height / 2, row.right, true);
        rY += row.h + 14;
      }
    }

    // Draw LOOP stage
    drawStageBox(svg, loopX, loopY, loopW, loopH, data.loop.title, false);

    // Center the inner flow inside LOOP (preserving left gutter for return arrow)
    var contentAreaLeft = loopX + G.STAGE_PAD_X + leftGutter;
    var contentAreaW = loopW - G.STAGE_PAD_X * 2 - leftGutter;
    var extraCenter = Math.max(0, (contentAreaW - loopInnerRight) / 2);
    var loopSpineX = contentAreaLeft + extraCenter + loopInnerSpine;
    var chainOriginX = loopSpineX - loopChainM.spineX;
    var chainTopY = loopY + G.STAGE_PAD_TOP + topStem;

    if (loopNodes.length) {
      if (topStem > 0) {
        drawArrowPath(svg, 'M ' + loopSpineX + ' ' + (loopY + 30) + ' L ' + loopSpineX + ' ' + (chainTopY - 2), false);
      }
      renderMeasuredChain(svg, loopChainM, chainOriginX, chainTopY);
    }

    var flowBottomY = chainTopY + loopChainM.height;
    if (endPill) {
      var pillTopY = flowBottomY + G.V_GAP;
      drawArrowPath(svg, 'M ' + loopSpineX + ' ' + flowBottomY + ' L ' + loopSpineX + ' ' + (pillTopY - 2), false);
      drawPillNode(svg, loopSpineX - endPill.width / 2, pillTopY, endPill);
      flowBottomY = pillTopY + endPill.height;
    }

    // Left-gutter return arrow for infinite loops (enters stem right above first node)
    if (data.loop.repeatsForever && loopNodes.length) {
      var trackX = loopX + 39;
      var bottomTurnY = flowBottomY + 14;
      var returnTargetY = chainTopY - 14;
      drawArrowPath(
        svg,
        'M ' + loopSpineX + ' ' + flowBottomY +
        ' L ' + loopSpineX + ' ' + bottomTurnY +
        ' L ' + trackX + ' ' + bottomTurnY +
        ' L ' + trackX + ' ' + returnTargetY +
        ' L ' + (loopSpineX - 3) + ' ' + returnTargetY,
        true
      );
      if (data.loop.returnLabel) {
        drawEdgeLabel(svg, trackX, (bottomTurnY + returnTargetY) / 2, data.loop.returnLabel, 13.5);
      }
    }

    // Connector: SETUP -> LOOP
    var midGapY = setupY + topBandH + G.BAND_GAP / 2;
    if (Math.abs(setupCenterX - loopSpineX) < 6) {
      drawArrowPath(svg, 'M ' + setupCenterX + ' ' + (setupY + topBandH) + ' L ' + setupCenterX + ' ' + (loopY - 2), false);
    } else {
      drawArrowPath(
        svg,
        'M ' + setupCenterX + ' ' + (setupY + topBandH) +
        ' L ' + setupCenterX + ' ' + midGapY +
        ' L ' + loopSpineX + ' ' + midGapY +
        ' L ' + loopSpineX + ' ' + (loopY - 2),
        false
      );
    }

    // Dashed connector: INTERRUPÇÃO (IRQ) -> LOOP
    if (hasIrq) {
      var irqCenterX = irqX + irqW / 2;
      var targetX = Math.min(loopX + loopW - 36, Math.max(loopX + loopW * 0.65, irqCenterX));
      drawArrowPath(
        svg,
        'M ' + irqCenterX + ' ' + (setupY + topBandH) +
        ' L ' + irqCenterX + ' ' + midGapY +
        ' L ' + targetX + ' ' + midGapY +
        ' L ' + targetX + ' ' + (loopY - 2),
        true
      );
      drawEdgeLabel(svg, irqCenterX, setupY + topBandH + 14, data.interrupts.linkLabel);
    }

    return svg;
  }

  // ---- Modal UI states & wiring ----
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

    var wrap = document.createElement('div');
    wrap.className = 'lf-canvas-wrap';
    wrap.appendChild(buildFlowchartSvg(data));
    body.appendChild(wrap);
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
    var openCodeBtn = document.getElementById('logicFlowOpenCode');

    if (!trigger || !modal) return;

    updateHeaderCopy();

    trigger.addEventListener('click', function() {
      openModal();
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeModal);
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
