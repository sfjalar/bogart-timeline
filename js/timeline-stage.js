(function () {
  'use strict';

  window.BogartTimeline = window.BogartTimeline || {};

  var stageEl = null;
  var backdropColorEl = null;
  var canvasEl = null;
  var watermarkEl = null;
  var rulerEl = null;
  var eraLayerEl = null;
  var cardsLayerEl = null;
  var worldLayerEl = null;
  var emptyStateEl = null;
  var scrubberEl = null;
  var scrubberTicksEl = null;
  var scrubberMarkersEl = null;
  var scrubberDraggerEl = null;

  var cardNodeMap = new Map();
  var worldNodeMap = new Map();
  var lastFilteredSignature = '';
  var eraNodes = [];
  var activeEraId = null;

  // Motion & drag state
  var dragActive = false;
  var dragMoved = false;
  var dragStartX = 0;
  var dragStartYear = 1942;
  var lastPointerX = 0;
  var lastPointerTime = 0;
  var velocityYearsPerMs = 0;
  var inertiaRaf = null;
  var smoothRaf = null;
  var scrubberDragging = false;
  var scrubberDragOffsetX = 0;
  var reducedMotion = false;
  var rulerTrackEl = null;
  var rulerCenterPillEl = null;
  var rulerColorMarkerEl = null;
  var rulerYearNodes = [];
  var rulerStartYear = null;
  var rulerEndYear = null;
  var lastRulerScaleKey = '';
  var lastRulerTrackX = '';
  var lastRulerFocusDisplay = '';
  var lastMarkerKey = '';
  var lastWatermark = '';
  var lastColorSplitX = null;

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function escapeHtml(value) {
    if (value == null) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getData() {
    return window.BogartTimeline.DATA || {
      meta: { startYear: 1899, endYear: 1957, defaultFocusYear: 1942.0 },
      categories: [],
      eras: [],
      careerGraph: [],
      events: []
    };
  }

  function getCategoryInfo(categoryId) {
    var cats = getData().categories || [];
    for (var i = 0; i < cats.length; i++) {
      if (cats[i].id === categoryId) return cats[i];
    }
    return { id: categoryId, label: categoryId, shortLabel: String(categoryId || '').toUpperCase(), color: '#b084b5' };
  }

  function getMetrics(state) {
    var rect = stageEl ? stageEl.getBoundingClientRect() : { width: 1280, height: 760 };
    var w = Math.max(320, rect.width || window.innerWidth);
    var h = Math.max(360, rect.height || (window.innerHeight - 110));
    var rulerHeight = w <= 980 ? 46 : 52;
    var ppy = Math.max(22, (state.pixelsPerYear || 260) * (state.fineZoom || 1));
    var focusYear = state.focusYear || 1942;
    var centerX = w * 0.5;
    var floorH = clamp(Math.round(h * 0.145), 72, 118);
    var horizonY = Math.round(h - floorH);

    return {
      width: w,
      height: h,
      centerX: centerX,
      rulerHeight: rulerHeight,
      horizonY: horizonY,
      effectivePixelsPerYear: ppy,
      yearToX: function (year) {
        return centerX + (year - focusYear) * ppy;
      },
      xToYear: function (x) {
        return focusYear + (x - centerX) / ppy;
      },
      signatureSpots: []
    };
  }

  function stopAnimations() {
    if (inertiaRaf !== null) {
      window.cancelAnimationFrame(inertiaRaf);
      inertiaRaf = null;
    }
    if (smoothRaf !== null) {
      window.cancelAnimationFrame(smoothRaf);
      smoothRaf = null;
    }
  }

  function focusYearSmooth(targetYear) {
    var Store = window.BogartTimeline.Store;
    if (!Store) return;
    stopAnimations();

    var data = getData();
    var meta = data.meta || {};
    var clampedTarget = clamp(targetYear, (meta.startYear || 1899) - 0.5, (meta.endYear || 1957) + 0.8);

    if (reducedMotion) {
      Store.setState({ focusYear: clampedTarget });
      return;
    }

    var startYear = Store.getState().focusYear;
    var diff = clampedTarget - startYear;
    if (Math.abs(diff) < 0.01) {
      Store.setState({ focusYear: clampedTarget });
      return;
    }

    var duration = clamp(280 + Math.abs(diff) * 28, 300, 760);
    var startTime = performance.now ? performance.now() : Date.now();

    function step(now) {
      var t = clamp((now - startTime) / duration, 0, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      Store.setState({ focusYear: startYear + diff * eased });
      if (t < 1) {
        smoothRaf = window.requestAnimationFrame(step);
      } else {
        smoothRaf = null;
      }
    }

    smoothRaf = window.requestAnimationFrame(step);
  }

  function startInertia() {
    var Store = window.BogartTimeline.Store;
    if (!Store || reducedMotion || Math.abs(velocityYearsPerMs) < 0.00025) return;

    var lastTime = performance.now ? performance.now() : Date.now();
    var vel = clamp(velocityYearsPerMs, -0.045, 0.045);

    function step(now) {
      var dt = Math.min(48, Math.max(1, now - lastTime));
      lastTime = now;
      vel *= Math.pow(0.92, dt / 16.667);

      if (Math.abs(vel) < 0.0002) {
        inertiaRaf = null;
        return;
      }

      var cur = Store.getState().focusYear;
      Store.setState({ focusYear: cur + vel * dt });
      inertiaRaf = window.requestAnimationFrame(step);
    }

    inertiaRaf = window.requestAnimationFrame(step);
  }

  /* ========================================================================
     Card HTML Builders (4 authentic ChronoFlo panelStyles)
     ======================================================================== */
  function getArtworkHtml(ev, variant) {
    var Artwork = window.BogartTimeline.Artwork;
    if (Artwork && typeof Artwork.getCardImageHtml === 'function') {
      return Artwork.getCardImageHtml(ev, { variant: variant });
    }
    return '';
  }

  function getColorEraStart() {
    var meta = getData().meta || {};
    return typeof meta.colorEraStartDecimal === 'number' ? meta.colorEraStartDecimal : 1951.98;
  }

  function buildBadgesHtml(ev) {
    var parts = [];
    if (ev.signatureRole) {
      parts.push('<span class="signature-ribbon">★ LYKILHLUTVERK</span>');
    }
    if (ev.oscarWinner) {
      parts.push('<span class="badge-oscar-winner">🏆 ÓSKARSVERÐLAUN</span>');
    } else if (ev.oscarNominee) {
      parts.push('<span class="badge-oscar-nominee">Tilnefning</span>');
    }
    if (ev.inColor === true) {
      parts.push('<span class="badge-color-film">Í LIT</span>');
    }
    return parts.join('');
  }

  function buildMetaLineHtml(ev) {
    if (!ev.role && !ev.director) return '';
    var roleHtml = ev.role ? '<span class="card-meta-role">' + escapeHtml(ev.role) + '</span>' : '<span></span>';
    var dirHtml = ev.director ? '<span>' + escapeHtml(ev.director) + '</span>' : '';
    return '<div class="card-meta-line">' + roleHtml + dirHtml + '</div>';
  }

  function buildCardContentHtml(ev) {
    var cat = getCategoryInfo(ev.category);
    var catLabel = escapeHtml(cat.shortLabel || ev.category);
    var dateLabel = escapeHtml(ev.dateLabel || ev.year);
    var title = escapeHtml(ev.title);
    var subtitle = ev.subtitle ? '<p class="card-subtitle">' + escapeHtml(ev.subtitle) + '</p>' : '';
    var summary = escapeHtml(ev.summary || '');
    var badges = buildBadgesHtml(ev);
    var art = getArtworkHtml(ev, ev.panelStyle);
    var style = ev.panelStyle || 'standard';

    if (style === 'image-top') {
      return '' +
        '<div class="card-inner">' +
          '<div class="card-media-box">' +
            art +
            '<div class="image-top-badges">' +
              (badges
                ? '<div class="card-badges-row">' + badges + '</div>'
                : '<span class="card-cat-chip">' + catLabel + '</span>') +
            '</div>' +
          '</div>' +
          '<div class="image-top-body">' +
            '<div class="card-date">' + dateLabel + '</div>' +
            '<h3 class="card-title">' + title + '</h3>' +
            subtitle +
            '<div class="card-divider"></div>' +
            '<p class="card-summary">' + summary + '</p>' +
            buildMetaLineHtml(ev) +
          '</div>' +
        '</div>' +
        '<span class="card-pointer" aria-hidden="true"></span>';
    }

    if (style === 'light-header') {
      return '' +
        '<div class="card-inner">' +
          '<div class="light-header-bar">' +
            '<span class="light-header-date">' + dateLabel + '</span>' +
            '<span class="light-header-cat">' + (ev.signatureRole ? '★ LYKILHLUTVERK' : catLabel) + '</span>' +
          '</div>' +
          '<div class="light-header-body">' +
            (badges ? '<div class="card-badges-row" style="margin-bottom:6px">' + badges + '</div>' : '') +
            '<div class="light-header-media-row">' +
              (art ? '<div class="light-header-thumb card-media-box">' + art + '</div>' : '') +
              '<div class="light-header-text">' +
                '<h3 class="card-title">' + title + '</h3>' +
                subtitle +
              '</div>' +
            '</div>' +
            '<div class="card-divider"></div>' +
            '<p class="card-summary">' + summary + '</p>' +
            buildMetaLineHtml(ev) +
          '</div>' +
        '</div>' +
        '<span class="card-pointer" aria-hidden="true"></span>';
    }

    if (style === 'portrait') {
      return '' +
        '<div class="card-inner">' +
          '<div class="portrait-medallion">' + art + '</div>' +
          '<div class="portrait-cat-badge">' + (ev.signatureRole ? '★ LYKILHLUTVERK' : catLabel) + '</div>' +
          '<h3 class="card-title">' + title + '</h3>' +
          '<div class="card-date">' + dateLabel + '</div>' +
          (badges ? '<div class="card-badges-row" style="justify-content:center;margin-top:6px">' + badges + '</div>' : '') +
          '<div class="card-divider"></div>' +
          '<p class="card-summary">' + summary + '</p>' +
        '</div>' +
        '<span class="card-pointer" aria-hidden="true"></span>';
    }

    // Default: 'standard' (left vertical translucent colored ribbon)
    return '' +
      '<div class="card-inner">' +
        '<div class="standard-ribbon" aria-hidden="true">' +
          '<span class="standard-ribbon-text">' + (ev.signatureRole ? 'LYKILHLUTVERK' : catLabel) + '</span>' +
        '</div>' +
        '<div class="standard-body">' +
          (badges ? '<div class="card-badges-row" style="margin-bottom:5px">' + badges + '</div>' : '') +
          '<div class="standard-top-row">' +
            '<div class="standard-headings">' +
              '<h3 class="card-title">' + title + '</h3>' +
              '<div class="card-date">' + dateLabel + '</div>' +
            '</div>' +
            (art ? '<div class="standard-thumb card-media-box">' + art + '</div>' : '') +
          '</div>' +
          '<div class="card-divider"></div>' +
          '<p class="card-summary">' + summary + '</p>' +
          buildMetaLineHtml(ev) +
        '</div>' +
      '</div>' +
      '<span class="card-pointer" aria-hidden="true"></span>';
  }

  function createCardAnchor(ev) {
    var cat = getCategoryInfo(ev.category);
    var anchor = document.createElement('div');
    anchor.className = 'card-anchor';
    anchor.dataset.eventId = ev.id;

    var stem = document.createElement('div');
    stem.className = 'card-stem' + (ev.signatureRole ? ' is-signature-stem' : '');

    var arm = document.createElement('div');
    arm.className = 'card-stem-arm' + (ev.signatureRole ? ' is-signature-arm' : '');

    var dot = document.createElement('div');
    dot.className = 'card-stem-dot' + (ev.signatureRole ? ' is-signature-dot' : '');

    var card = document.createElement('button');
    card.type = 'button';
    var styleClass = 'panel-' + (ev.panelStyle || 'standard');
    var depthClass = 'depth-' + (ev.depth || 'midground');
    card.className = 'event-card ' + styleClass + ' ' + depthClass + (ev.signatureRole ? ' is-signature' : '');
    card.style.setProperty('--card-accent', ev.signatureRole ? '#e5b95c' : cat.color);
    card.dataset.eventId = ev.id;
    card.setAttribute('aria-label', (ev.title || '') + ', ' + (ev.dateLabel || ev.year) + (ev.signatureRole ? ' (Lykilhlutverk)' : ''));
    card.innerHTML = buildCardContentHtml(ev);

    card.addEventListener('click', function (e) {
      e.stopPropagation();
      if (dragMoved) return;
      if (window.BogartTimeline.Store) {
        window.BogartTimeline.Store.focusOnEvent(ev.id, true);
      }
    });

    anchor.appendChild(stem);
    anchor.appendChild(arm);
    anchor.appendChild(dot);
    anchor.appendChild(card);

    return {
      ev: ev,
      anchor: anchor,
      stem: stem,
      arm: arm,
      dot: dot,
      card: card,
      isVisible: null,
      needsMeasure: true,
      measuredW: ev.signatureRole ? 268 : (ev.panelStyle === 'portrait' ? 236 : 248),
      measuredH: ev.panelStyle === 'image-top' ? (ev.signatureRole ? 260 : 230) : (ev.panelStyle === 'portrait' ? 232 : 168)
    };
  }

  function invalidateCardMeasurements() {
    cardNodeMap.forEach(function (entry) {
      entry.needsMeasure = true;
    });
  }

  function syncCardPool(filteredEvents) {
    var sigParts = [];
    for (var i = 0; i < filteredEvents.length; i++) {
      sigParts.push(filteredEvents[i].id);
    }
    var sig = sigParts.join('|');
    if (sig === lastFilteredSignature) return;
    lastFilteredSignature = sig;

    var activeIds = new Set(sigParts);
    cardNodeMap.forEach(function (entry, id) {
      if (!activeIds.has(id)) {
        if (entry.anchor.parentNode) entry.anchor.parentNode.removeChild(entry.anchor);
        cardNodeMap.delete(id);
      }
    });

    var frag = document.createDocumentFragment();
    for (var j = 0; j < filteredEvents.length; j++) {
      var ev = filteredEvents[j];
      if (!cardNodeMap.has(ev.id)) {
        var entry = createCardAnchor(ev);
        cardNodeMap.set(ev.id, entry);
        frag.appendChild(entry.anchor);
      }
    }
    cardsLayerEl.appendChild(frag);
  }

  /* ========================================================================
     Era Duration Bars
     ======================================================================== */
  function initEraBars() {
    if (!eraLayerEl) return;
    eraLayerEl.innerHTML = '';
    eraNodes = [];
    var eras = getData().eras || [];

    for (var i = 0; i < eras.length; i++) {
      (function (era, idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'era-bar';
        btn.style.background = era.color || 'rgba(176, 132, 181, 0.22)';
        btn.style.borderColor = era.borderColor || 'rgba(255, 255, 255, 0.28)';
        btn.title = (era.title || '') + ' (' + (era.dateRangeLabel || '') + ')' + (era.description ? ' — ' + era.description : '');
        btn.setAttribute('aria-label', 'Hoppa á tímabil: ' + (era.title || '') + ' ' + (era.dateRangeLabel || ''));

        var content = document.createElement('span');
        content.className = 'era-bar-content';
        content.innerHTML =
          '<span class="era-bar-title">' + escapeHtml(era.title) + '</span>' +
          '<span class="era-bar-range">' + escapeHtml(era.dateRangeLabel || '') + '</span>';

        btn.appendChild(content);
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          if (dragMoved) return;
          activeEraId = era.id;
          var target = typeof era.startDecimal === 'number'
            ? era.startDecimal + Math.min(2.5, ((era.endDecimal || era.startDecimal) - era.startDecimal) * 0.25)
            : 1942;
          focusYearSmooth(target);
        });

        eraLayerEl.appendChild(btn);
        eraNodes.push({ era: era, el: btn, content: content, track: idx % 2 });
      })(eras[i], i);
    }
  }

  function layoutEraBars(metrics) {
    var compact = metrics.width <= 980;
    var topBase = compact ? 6 : 8;
    var trackStep = compact ? 26 : 29;

    for (var i = 0; i < eraNodes.length; i++) {
      var item = eraNodes[i];
      var era = item.era;
      var x1 = metrics.yearToX(era.startDecimal);
      var x2 = metrics.yearToX(era.endDecimal);
      var rawW = Math.max(0, x2 - x1);

      if (x2 < -20 || x1 > metrics.width + 20 || rawW < 18) {
        item.el.style.display = 'none';
        continue;
      }

      item.el.style.display = 'flex';
      item.el.style.left = Math.round(x1) + 'px';
      item.el.style.width = Math.round(rawW) + 'px';
      item.el.style.top = (topBase + item.track * trackStep) + 'px';
      item.el.classList.toggle('is-active', activeEraId === era.id);

      // Keep era label readable inside the visible viewport portion of the bar
      var visibleLeft = Math.max(0, -x1);
      var maxShift = Math.max(0, rawW - 150);
      var shift = clamp(visibleLeft, 0, maxShift);
      item.content.style.transform = 'translateX(' + Math.round(shift) + 'px)';
    }
  }

  /* ========================================================================
     Top Time Ruler & Watermark Year
     ======================================================================== */
  function initRuler() {
    if (!rulerEl) return;
    var data = getData();
    var meta = data.meta || {};
    var startY = (meta.startYear || 1899) - 2;
    var endY = (meta.endYear || 1957) + 2;
    var colorStart = getColorEraStart();

    rulerEl.innerHTML = '';
    rulerYearNodes = [];
    rulerStartYear = startY;
    rulerEndYear = endY;
    lastRulerScaleKey = '';
    lastRulerTrackX = '';
    lastRulerFocusDisplay = '';

    var track = document.createElement('div');
    track.className = 'ruler-track';

    var frag = document.createDocumentFragment();
    for (var y = startY; y <= endY; y++) {
      var isDecade = y % 10 === 0;
      var isMid = !isDecade && y % 5 === 0;
      var tickClass = isDecade ? 'ruler-tick-decade' : (isMid ? 'ruler-tick-mid' : 'ruler-tick-year');
      var labelClass = isDecade ? 'ruler-label-decade' : (isMid ? 'ruler-label-mid' : 'ruler-label-year');

      var tick = document.createElement('div');
      tick.className = 'ruler-tick ' + tickClass;

      var label = document.createElement('span');
      label.className = 'ruler-label ' + labelClass;
      label.textContent = String(y);

      frag.appendChild(tick);
      frag.appendChild(label);
      rulerYearNodes.push({ year: y, tick: tick, label: label });
    }

    var colorMarker = document.createElement('span');
    colorMarker.className = 'ruler-color-marker';
    colorMarker.textContent = '◆ Í LIT · ' + Math.floor(colorStart);
    frag.appendChild(colorMarker);

    track.appendChild(frag);

    var centerIndicator = document.createElement('div');
    centerIndicator.className = 'ruler-center-indicator';
    var centerPill = document.createElement('span');
    centerPill.className = 'ruler-center-pill';
    centerIndicator.appendChild(centerPill);

    rulerEl.appendChild(track);
    rulerEl.appendChild(centerIndicator);

    rulerTrackEl = track;
    rulerCenterPillEl = centerPill;
    rulerColorMarkerEl = colorMarker;
  }

  function renderRuler(state, metrics) {
    if (!rulerEl) return;
    var data = getData();
    var meta = data.meta || {};
    var startY = (meta.startYear || 1899) - 2;
    var endY = (meta.endYear || 1957) + 2;
    var colorStart = getColorEraStart();

    if (!rulerTrackEl || rulerStartYear !== startY || rulerEndYear !== endY) {
      initRuler();
    }

    var ppy = metrics.effectivePixelsPerYear;
    var scaleKey = ppy.toFixed(3) + ':' + startY + ':' + endY + ':' + colorStart.toFixed(3);
    if (scaleKey !== lastRulerScaleKey) {
      lastRulerScaleKey = scaleKey;
      rulerTrackEl.classList.toggle('is-compact-ticks', ppy < 24);
      rulerTrackEl.classList.toggle('is-show-mid-labels', ppy >= 52);
      rulerTrackEl.classList.toggle('is-show-year-labels', ppy >= 105);

      for (var i = 0; i < rulerYearNodes.length; i++) {
        var node = rulerYearNodes[i];
        var leftPx = ((node.year - startY) * ppy).toFixed(1) + 'px';
        node.tick.style.left = leftPx;
        node.label.style.left = leftPx;
      }

      if (rulerColorMarkerEl) {
        rulerColorMarkerEl.style.left = ((colorStart - startY) * ppy).toFixed(1) + 'px';
        rulerColorMarkerEl.textContent = '◆ Í LIT · ' + Math.floor(colorStart);
      }
    }

    var trackX = metrics.yearToX(startY).toFixed(1);
    if (trackX !== lastRulerTrackX) {
      lastRulerTrackX = trackX;
      rulerTrackEl.style.transform = 'translate3d(' + trackX + 'px, 0px, 0px)';
    }

    var focusDisplay = String(Math.round(state.focusYear));
    if (focusDisplay !== lastRulerFocusDisplay) {
      lastRulerFocusDisplay = focusDisplay;
      if (rulerCenterPillEl) {
        rulerCenterPillEl.textContent = focusDisplay;
      }
    }
  }

  function renderWatermark(state) {
    if (!watermarkEl) return;
    var yr = String(Math.round(state.focusYear));
    if (yr !== lastWatermark) {
      lastWatermark = yr;
      watermarkEl.textContent = yr;
    }
  }

  /* ========================================================================
     Smart 2.5D Card Layout & Anti-Overlap
     ======================================================================== */
  function layoutCards(state, metrics, filteredEvents) {
    syncCardPool(filteredEvents);

    var empty = filteredEvents.length === 0;
    if (emptyStateEl) {
      emptyStateEl.hidden = !empty;
      if (empty && !emptyStateEl.firstChild) {
        emptyStateEl.innerHTML =
          '<h2 class="empty-state-title">Engir viðburðir fundust</h2>' +
          '<p class="empty-state-text">Engar færslur passa við núverandi leit eða flokkasíur.</p>' +
          '<button type="button" class="empty-state-btn" id="stage-reset-filters">Endurstilla síur</button>';
        var btn = emptyStateEl.querySelector('#stage-reset-filters');
        if (btn) {
          btn.addEventListener('click', function () {
            if (window.BogartTimeline.Store) window.BogartTimeline.Store.resetFilters();
          });
        }
      }
    }

    var pScale = state.panelScale || 1.0;
    var compact = metrics.height <= 660 || metrics.width <= 980;
    var usableTop = metrics.rulerHeight + (compact ? 52 : 66);
    var maxBottomY = Math.min(metrics.horizonY - 12, metrics.height - 16);
    var horizonY = metrics.horizonY;
    var verticalSpan = Math.max(200, maxBottomY - usableTop);

    // 3 vertical anchor baselines (bottom of cards) spaced cleanly between era bars and horizon
    var laneBottomY = [
      maxBottomY,                                                    // lane 0 (bottom)
      maxBottomY - Math.round(verticalSpan * (compact ? 0.28 : 0.31)), // lane 1 (mid)
      maxBottomY - Math.round(verticalSpan * (compact ? 0.56 : 0.62))  // lane 2 (upper)
    ];

    var visibleCandidates = [];

    // Pass 1: visibility writes only (avoid interleaving writes and layout reads)
    for (var i = 0; i < filteredEvents.length; i++) {
      var ev = filteredEvents[i];
      var entry = cardNodeMap.get(ev.id);
      if (!entry) continue;

      var trueX = metrics.yearToX(typeof ev.decimalYear === 'number' ? ev.decimalYear : ev.year);
      var shouldBeVisible = !(trueX < -420 || trueX > metrics.width + 420);

      if (entry.isVisible !== shouldBeVisible) {
        entry.isVisible = shouldBeVisible;
        entry.anchor.style.display = shouldBeVisible ? 'block' : 'none';
      }

      if (shouldBeVisible) {
        var laneIdx = typeof ev.lane === 'number' ? clamp(Math.round(ev.lane), 0, 2) : (i % 3);
        visibleCandidates.push({
          entry: entry,
          ev: ev,
          trueX: trueX,
          laneIdx: laneIdx
        });
      }
    }

    var visibleEntries = [];

    // Pass 2: batched measurement reads only for newly visible or invalidated cards
    for (var m = 0; m < visibleCandidates.length; m++) {
      var cand = visibleCandidates[m];
      var cEntry = cand.entry;
      var cEv = cand.ev;

      if (cEntry.needsMeasure) {
        var measuredW = cEntry.card.offsetWidth;
        var measuredH = cEntry.card.offsetHeight;
        if (measuredW > 0 && measuredH > 0) {
          cEntry.measuredW = measuredW;
          cEntry.measuredH = measuredH;
          cEntry.needsMeasure = false;
        }
      }

      var rawBase = typeof cEv.scale === 'number' ? cEv.scale : (cEv.signatureRole ? 1.12 : 0.96);
      // Keep Signature cards prominently larger while preventing tall cards from colliding across lanes
      var cappedBase = cEv.signatureRole ? clamp(rawBase * 0.88, 1.02, 1.12) : clamp(rawBase * 0.94, 0.84, 0.98);
      var effScale = clamp(cappedBase * pScale * (compact ? 0.88 : 1.0), 0.66, compact ? 1.04 : 1.24);

      var cardW = cEntry.measuredW;
      var cardH = cEntry.measuredH;
      var visualW = cardW * effScale;
      var visualH = cardH * effScale;

      var minAllowedBottom = Math.min(maxBottomY, usableTop + visualH);
      var bottomY = clamp(laneBottomY[cand.laneIdx], minAllowedBottom, maxBottomY);

      visibleEntries.push({
        entry: cEntry,
        ev: cEv,
        trueX: cand.trueX,
        cardX: cand.trueX,
        bottomY: bottomY,
        topY: bottomY - visualH,
        lane: cand.laneIdx,
        scale: effScale,
        visualW: visualW,
        visualH: visualH
      });
    }

    // 2D cross-lane horizontal anti-overlap relaxation pass
    // Whenever two cards overlap vertically, push them apart horizontally so titles & art remain legible
    visibleEntries.sort(function (a, b) {
      return a.trueX !== b.trueX ? a.trueX - b.trueX : a.lane - b.lane;
    });

    var gapX = compact ? 10 : 16;
    var maxDrift = compact ? 210 : 250;
    for (var pass = 0; pass < 4; pass++) {
      for (var a = 0; a < visibleEntries.length; a++) {
        var left = visibleEntries[a];
        for (var b = a + 1; b < visibleEntries.length; b++) {
          var right = visibleEntries[b];

          // Check vertical overlap (with small margin so borders don't touch awkwardly)
          var vOverlap = Math.min(left.bottomY, right.bottomY) - Math.max(left.topY, right.topY);
          var minRequiredV = -4;
          if (vOverlap <= minRequiredV) continue;

          // Only separate cards that significantly overlap vertically (avoid scattering distant lanes unnecessarily)
          var bothSig = Boolean(left.ev.signatureRole && right.ev.signatureRole);
          var overlapThresh = bothSig ? 18 : 42;
          if (vOverlap < overlapThresh) continue;

          var minDistX = (left.visualW + right.visualW) * 0.5 + gapX;
          var dx = right.cardX - left.cardX;
          if (Math.abs(dx) >= minDistX) continue;

          var needed = minDistX - Math.abs(dx);
          var dir = dx >= 0 ? 1 : -1;
          if (dx === 0) {
            dir = (left.ev.decimalYear <= right.ev.decimalYear) ? 1 : -1;
          }

          var wLeft = 0.5;
          var wRight = 0.5;
          if (left.ev.signatureRole && !right.ev.signatureRole) {
            wLeft = 0.28;
            wRight = 0.72;
          } else if (!left.ev.signatureRole && right.ev.signatureRole) {
            wLeft = 0.72;
            wRight = 0.28;
          }

          left.cardX = clamp(left.cardX - dir * needed * wLeft, left.trueX - maxDrift, left.trueX + maxDrift);
          right.cardX = clamp(right.cardX + dir * needed * wRight, right.trueX - maxDrift, right.trueX + maxDrift);
        }
      }
    }

    var signatureSpots = [];

    for (var v = 0; v < visibleEntries.length; v++) {
      var it = visibleEntries[v];
      var e = it.entry;
      var evObj = it.ev;
      var bottomY = it.bottomY;

      var distFromCenter = Math.abs(it.cardX - metrics.centerX) / Math.max(260, metrics.width * 0.5);
      var depthFactor = clamp(1 - distFromCenter * 0.04, 0.94, 1);
      var finalScale = it.scale * depthFactor;
      var isSelected = state.selectedEventId === evObj.id;

      var z = 20;
      if (evObj.depth === 'background') z = 14;
      else if (evObj.depth === 'midground') z = 22;
      else if (evObj.depth === 'foreground') z = 32;
      if (evObj.signatureRole) z += 18;
      if (distFromCenter < 0.28) z += 4;
      if (isSelected) z += 30;

      // Subtle atmospheric fade at far viewport edges
      var edgeFade = clamp(1 - Math.max(0, Math.abs(it.cardX - metrics.centerX) - metrics.width * 0.38) / (metrics.width * 0.28), 0.25, 1);
      var baseOpacity = evObj.signatureRole ? 1 : (evObj.depth === 'background' ? 0.88 : 0.96);

      e.anchor.style.transform = 'translate3d(' + it.trueX.toFixed(1) + 'px, 0px, 0px)';
      e.anchor.style.zIndex = String(z);

      var offsetX = it.cardX - it.trueX;
      var stemTop = bottomY - 4;
      var stemHeight = Math.max(10, horizonY - stemTop);
      e.stem.style.left = offsetX.toFixed(1) + 'px';
      e.stem.style.top = stemTop.toFixed(1) + 'px';
      e.stem.style.height = stemHeight.toFixed(1) + 'px';

      if (Math.abs(offsetX) > 3) {
        e.arm.style.display = 'block';
        e.arm.style.top = horizonY.toFixed(1) + 'px';
        e.arm.style.left = Math.min(0, offsetX).toFixed(1) + 'px';
        e.arm.style.width = Math.abs(offsetX).toFixed(1) + 'px';
      } else {
        e.arm.style.display = 'none';
      }

      e.dot.style.top = horizonY.toFixed(1) + 'px';

      e.card.style.transform =
        'translate3d(' + offsetX.toFixed(1) + 'px, ' + bottomY.toFixed(1) + 'px, 0px) ' +
        'translate(-50%, -100%) ' +
        'scale(' + finalScale.toFixed(3) + ')';
      e.card.style.opacity = (baseOpacity * edgeFade).toFixed(3);
      e.card.classList.toggle('is-selected', isSelected);

      if (evObj.signatureRole) {
        signatureSpots.push({
          x: it.cardX,
          y: bottomY - it.visualH * 0.5,
          radius: Math.max(110, it.visualW * 0.58)
        });
      }
    }

    metrics.signatureSpots = signatureSpots;
  }

  /* ========================================================================
     World Events Horizon Layer ("Heimsviðburðir")
     ======================================================================== */
  function ensureWorldNodes() {
    if (!worldLayerEl) return;
    var worldEvents = getData().worldEvents || [];
    if (worldNodeMap.size === worldEvents.length && worldEvents.length > 0) return;

    worldLayerEl.innerHTML = '';
    worldNodeMap.clear();
    var colorStart = getColorEraStart();
    var frag = document.createDocumentFragment();

    for (var i = 0; i < worldEvents.length; i++) {
      (function (we) {
        var dec = typeof we.decimalYear === 'number' ? we.decimalYear : we.year;
        var anchor = document.createElement('div');
        anchor.className = 'world-event-anchor' + (dec >= colorStart ? ' is-color-era' : '');
        anchor.dataset.worldEventId = we.id;

        var line = document.createElement('div');
        line.className = 'world-event-line';

        var dot = document.createElement('div');
        dot.className = 'world-event-dot';

        var pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'world-event-pill';
        pill.dataset.worldEventId = we.id;
        pill.title = (we.dateLabel || we.year) + ' — ' + (we.title || '') + (we.summary ? ': ' + we.summary : '');
        pill.setAttribute('aria-label', 'Heimsviðburður: ' + (we.year || '') + ' ' + (we.title || ''));
        pill.innerHTML =
          '<span class="world-event-glyph" aria-hidden="true">◆</span>' +
          '<span class="world-event-year">' + escapeHtml(we.year) + '</span>' +
          '<span class="world-event-sep" aria-hidden="true">·</span>' +
          '<span class="world-event-title">' + escapeHtml(we.shortTitle || we.title) + '</span>';

        pill.addEventListener('click', function (e) {
          e.stopPropagation();
          if (dragMoved) return;
          if (window.BogartTimeline.Store && typeof window.BogartTimeline.Store.openWorldEvent === 'function') {
            window.BogartTimeline.Store.openWorldEvent(we.id);
          }
        });

        anchor.appendChild(line);
        anchor.appendChild(dot);
        anchor.appendChild(pill);
        frag.appendChild(anchor);

        worldNodeMap.set(we.id, {
          we: we,
          dec: dec,
          anchor: anchor,
          line: line,
          dot: dot,
          pill: pill,
          measuredW: 165
        });
      })(worldEvents[i]);
    }

    worldLayerEl.appendChild(frag);
  }

  function layoutWorldEvents(state, metrics) {
    if (!worldLayerEl) return;
    if (!state.showWorldEvents) {
      worldLayerEl.hidden = true;
      return;
    }

    worldLayerEl.hidden = false;
    ensureWorldNodes();

    var floorH = Math.max(40, metrics.height - metrics.horizonY);
    var twoRows = floorH >= 64;
    var rowOffsets = twoRows ? [12, 40] : [10];
    var compact = metrics.width <= 980 || metrics.height <= 660;
    if (compact && twoRows) {
      rowOffsets = [8, 33];
    }

    var pillH = compact ? 20 : 22;
    var visible = [];

    worldNodeMap.forEach(function (entry) {
      var trueX = metrics.yearToX(entry.dec);
      if (trueX < -240 || trueX > metrics.width + 240) {
        entry.anchor.style.display = 'none';
        return;
      }
      entry.anchor.style.display = 'block';
      var w = entry.pill.offsetWidth || entry.measuredW;
      entry.measuredW = w;
      visible.push({
        entry: entry,
        trueX: trueX,
        pillX: trueX,
        w: w,
        row: 0
      });
    });

    visible.sort(function (a, b) { return a.trueX - b.trueX; });

    // Greedy 2-row packing so adjacent milestones (e.g. 1917 & 1918) never collide
    var rowRightEdge = rowOffsets.map(function () { return -9999; });
    var rowGap = compact ? 8 : 12;

    for (var i = 0; i < visible.length; i++) {
      var it = visible[i];
      var idealLeft = it.trueX - it.w * 0.5;
      var chosenRow = -1;

      for (var r = 0; r < rowOffsets.length; r++) {
        if (idealLeft >= rowRightEdge[r] + rowGap) {
          chosenRow = r;
          break;
        }
      }

      if (chosenRow === -1) {
        // Pick row with earliest right edge and nudge slightly right
        var bestR = 0;
        for (var k = 1; k < rowOffsets.length; k++) {
          if (rowRightEdge[k] < rowRightEdge[bestR]) bestR = k;
        }
        chosenRow = bestR;
        var pushedLeft = rowRightEdge[chosenRow] + rowGap;
        it.pillX = Math.min(it.trueX + 120, pushedLeft + it.w * 0.5);
      }

      it.row = chosenRow;
      rowRightEdge[chosenRow] = it.pillX + it.w * 0.5;
    }

    var selectedWorldId = state.selectedWorldEventId;
    var horizonY = metrics.horizonY;

    for (var j = 0; j < visible.length; j++) {
      var v = visible[j];
      var en = v.entry;
      var pillTop = Math.min(metrics.height - pillH - 6, horizonY + rowOffsets[v.row]);
      var offsetX = v.pillX - v.trueX;
      var isSelected = selectedWorldId === en.we.id;

      en.anchor.style.transform = 'translate3d(' + v.trueX.toFixed(1) + 'px, 0px, 0px)';
      en.anchor.style.zIndex = isSelected ? '28' : String(18 + v.row);

      en.dot.style.top = horizonY.toFixed(1) + 'px';
      en.line.style.top = horizonY.toFixed(1) + 'px';
      en.line.style.height = Math.max(6, pillTop - horizonY).toFixed(1) + 'px';

      en.pill.style.transform =
        'translate3d(' + offsetX.toFixed(1) + 'px, ' + pillTop.toFixed(1) + 'px, 0px) translateX(-50%)';
      en.pill.classList.toggle('is-selected', isSelected);
    }
  }

  /* ========================================================================
     Bottom 68px ChronoFlo Mini-Map Scrubber
     ======================================================================== */
  function yearToScrubberPct(year) {
    var meta = getData().meta || {};
    var start = meta.startYear || 1899;
    var end = meta.endYear || 1957;
    return clamp(((year - start) / Math.max(1, end - start)) * 100, 0, 100);
  }

  function scrubberClientXToYear(clientX) {
    if (!scrubberEl) return 1942;
    var rect = scrubberEl.getBoundingClientRect();
    var meta = getData().meta || {};
    var start = meta.startYear || 1899;
    var end = meta.endYear || 1957;
    var pct = clamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1);
    return start + pct * (end - start);
  }

  function renderScrubberTicks() {
    if (!scrubberTicksEl) return;
    var meta = getData().meta || {};
    var start = meta.startYear || 1899;
    var end = meta.endYear || 1957;
    var parts = [];

    for (var y = start; y <= end; y++) {
      var pct = yearToScrubberPct(y);
      var isDecade = y % 10 === 0;
      var isMid = y % 5 === 0;
      var cls = isDecade ? 'scrubber-tick-decade' : (isMid ? 'scrubber-tick-mid' : 'scrubber-tick-year');
      parts.push('<div class="scrubber-tick ' + cls + '" style="left:' + pct.toFixed(3) + '%"></div>');
      if (isDecade) {
        parts.push('<span class="scrubber-decade-label" style="left:' + pct.toFixed(3) + '%">' + y + '</span>');
      }
    }

    var colorPct = yearToScrubberPct(getColorEraStart());
    if (scrubberEl) {
      scrubberEl.style.setProperty('--scrubber-color-pct', colorPct.toFixed(2) + '%');
    }
    parts.push(
      '<div class="scrubber-color-divider" style="left:' + colorPct.toFixed(3) + '%" title="Litmyndatímabilið hefst (1951)"></div>'
    );

    scrubberTicksEl.innerHTML = parts.join('');
  }

  function renderScrubberMarkers(filteredEvents, showWorldEvents) {
    if (!scrubberMarkersEl) return;
    var keyParts = [];
    for (var i = 0; i < filteredEvents.length; i++) {
      keyParts.push(filteredEvents[i].id + (filteredEvents[i].inColor ? ':c' : ''));
    }
    keyParts.push(showWorldEvents ? 'world:1' : 'world:0');
    var key = keyParts.join('|');
    if (key === lastMarkerKey) return;
    lastMarkerKey = key;

    var colorStart = getColorEraStart();
    var parts = [];
    var rowPattern = [24, 39, 53];

    for (var j = 0; j < filteredEvents.length; j++) {
      var ev = filteredEvents[j];
      var cat = getCategoryInfo(ev.category);
      var dec = typeof ev.decimalYear === 'number' ? ev.decimalYear : ev.year;
      var pct = yearToScrubberPct(dec);
      var topPct = ev.signatureRole ? 36 : rowPattern[j % 3];
      var isPreColorNonSig = !ev.signatureRole && dec < colorStart;
      var color = ev.signatureRole ? '#f2d179' : (cat.color || '#c89cd0');
      var cls = 'scrubber-star' +
        (ev.signatureRole ? ' is-signature' : '') +
        (isPreColorNonSig ? ' is-bw' : '');

      parts.push(
        '<span class="' + cls + '" style="left:' + pct.toFixed(3) + '%;top:' + topPct + '%;--marker-color:' + escapeHtml(color) + '" title="' +
          escapeHtml((ev.year || '') + ' — ' + (ev.title || '')) + '">★</span>'
      );
    }

    if (showWorldEvents) {
      var worldEvents = getData().worldEvents || [];
      for (var w = 0; w < worldEvents.length; w++) {
        var we = worldEvents[w];
        var wDec = typeof we.decimalYear === 'number' ? we.decimalYear : we.year;
        var wPct = yearToScrubberPct(wDec);
        var wCls = 'scrubber-world-dot' + (wDec >= colorStart ? ' is-color-era' : '');
        parts.push(
          '<span class="' + wCls + '" style="left:' + wPct.toFixed(3) + '%;top:82%" title="' +
            escapeHtml('Heimsviðburður: ' + (we.year || '') + ' — ' + (we.title || '')) + '">◆</span>'
        );
      }
    }

    scrubberMarkersEl.innerHTML = parts.join('');
  }

  function renderScrubberDragger(state, metrics) {
    if (!scrubberEl || !scrubberDraggerEl) return;
    var meta = getData().meta || {};
    var start = meta.startYear || 1899;
    var end = meta.endYear || 1957;
    var totalSpan = Math.max(1, end - start);
    var visibleSpan = metrics.width / Math.max(1, metrics.effectivePixelsPerYear);

    var widthPct = clamp((visibleSpan / totalSpan) * 100, 6, 100);
    var centerPct = yearToScrubberPct(state.focusYear);
    var leftPct = clamp(centerPct - widthPct * 0.5, 0, 100 - widthPct);

    scrubberDraggerEl.style.left = leftPct.toFixed(3) + '%';
    scrubberDraggerEl.style.width = widthPct.toFixed(3) + '%';
    scrubberDraggerEl.setAttribute('aria-valuemin', String(start));
    scrubberDraggerEl.setAttribute('aria-valuemax', String(end));
    scrubberDraggerEl.setAttribute('aria-valuenow', String(Math.round(state.focusYear)));
  }

  /* ========================================================================
     Pointer, Wheel & Scrubber Interactions
     ======================================================================== */
  function bindStageEvents() {
    if (!stageEl) return;

    stageEl.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target.closest && e.target.closest('#stage-empty-state')) return;

      stopAnimations();
      dragActive = true;
      dragMoved = false;
      dragStartX = e.clientX;
      lastPointerX = e.clientX;
      lastPointerTime = performance.now ? performance.now() : Date.now();
      dragStartYear = window.BogartTimeline.Store.getState().focusYear;
      velocityYearsPerMs = 0;

      // Capture only when starting on non-interactive surface or allow button clicks cleanly
      if (!e.target.closest || !e.target.closest('.event-card, .era-bar, .world-event-pill')) {
        stageEl.classList.add('is-dragging');
        if (stageEl.setPointerCapture) {
          try { stageEl.setPointerCapture(e.pointerId); } catch (_) {}
        }
      }
    });

    window.addEventListener('pointermove', function (e) {
      if (scrubberDragging) {
        var newYear = scrubberClientXToYear(e.clientX - scrubberDragOffsetX);
        window.BogartTimeline.Store.setState({ focusYear: newYear });
        return;
      }

      if (!dragActive) return;
      var dx = e.clientX - dragStartX;
      if (!dragMoved && Math.abs(dx) > 6) {
        dragMoved = true;
        stageEl.classList.add('is-dragging');
      }
      if (!dragMoved) return;

      var state = window.BogartTimeline.Store.getState();
      var ppy = Math.max(20, state.pixelsPerYear * state.fineZoom);
      var targetYear = dragStartYear - dx / ppy;

      var now = performance.now ? performance.now() : Date.now();
      var dt = Math.max(1, now - lastPointerTime);
      var instDeltaX = e.clientX - lastPointerX;
      velocityYearsPerMs = (-instDeltaX / ppy) / dt;
      lastPointerX = e.clientX;
      lastPointerTime = now;

      window.BogartTimeline.Store.setState({ focusYear: targetYear });
    });

    function endDrag(e) {
      if (scrubberDragging) {
        scrubberDragging = false;
        if (scrubberDraggerEl) scrubberDraggerEl.classList.remove('is-dragging');
      }

      if (!dragActive) return;
      dragActive = false;
      stageEl.classList.remove('is-dragging');

      if (dragMoved) {
        startInertia();
        // Reset dragMoved on next tick so click handler sees true during this event cycle
        window.setTimeout(function () { dragMoved = false; }, 0);
      }
    }

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    stageEl.addEventListener('wheel', function (e) {
      var Store = window.BogartTimeline.Store;
      if (!Store) return;
      var state = Store.getState();
      if (state.viewMode !== 'timeline') return;

      stopAnimations();
      e.preventDefault();

      if (e.ctrlKey || e.metaKey) {
        // Smooth zoom anchored near pointer position
        var metrics = getMetrics(state);
        var pointerX = e.clientX - stageEl.getBoundingClientRect().left;
        var anchorYear = metrics.xToYear(pointerX);
        var factor = e.deltaY < 0 ? 1.1 : 0.91;
        var nextPpy = clamp(state.pixelsPerYear * factor, 35, 340);
        var effPpy = nextPpy * state.fineZoom;
        var nextFocusYear = anchorYear - (pointerX - metrics.centerX) / effPpy;
        Store.setState({
          pixelsPerYear: nextPpy,
          focusYear: nextFocusYear
        });
      } else {
        var delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        var ppy = Math.max(20, state.pixelsPerYear * state.fineZoom);
        Store.setState({
          focusYear: state.focusYear + (delta / ppy) * 0.95
        });
      }
    }, { passive: false });
  }

  function bindScrubberEvents() {
    if (!scrubberEl || !scrubberDraggerEl) return;

    scrubberDraggerEl.addEventListener('pointerdown', function (e) {
      e.stopPropagation();
      stopAnimations();
      var rect = scrubberDraggerEl.getBoundingClientRect();
      var center = rect.left + rect.width * 0.5;
      scrubberDragOffsetX = e.clientX - center;
      scrubberDragging = true;
      scrubberDraggerEl.classList.add('is-dragging');
      if (scrubberDraggerEl.setPointerCapture) {
        try { scrubberDraggerEl.setPointerCapture(e.pointerId); } catch (_) {}
      }
    });

    scrubberEl.addEventListener('click', function (e) {
      if (e.target === scrubberDraggerEl || (scrubberDraggerEl.contains && scrubberDraggerEl.contains(e.target))) return;
      focusYearSmooth(scrubberClientXToYear(e.clientX));
    });

    scrubberDraggerEl.addEventListener('keydown', function (e) {
      var Store = window.BogartTimeline.Store;
      if (!Store) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        Store.setState({ focusYear: Store.getState().focusYear - 1 });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        Store.setState({ focusYear: Store.getState().focusYear + 1 });
      }
    });
  }

  /* ========================================================================
     Public Lifecycle
     ======================================================================== */
  function render(snapshot) {
    var Store = window.BogartTimeline.Store;
    if (!Store || !stageEl) return;

    var state = (snapshot && typeof snapshot === 'object') ? snapshot : Store.getState();
    if (state.viewMode !== 'timeline') {
      if (window.BogartTimeline.CanvasLayer && typeof window.BogartTimeline.CanvasLayer.stop === 'function') {
        window.BogartTimeline.CanvasLayer.stop();
      }
      return;
    }

    var filtered = Store.getFilteredEvents();
    var metrics = getMetrics(state);
    var colorStart = getColorEraStart();
    var colorSplitX = Math.round(metrics.yearToX(colorStart));

    if (backdropColorEl && colorSplitX !== lastColorSplitX) {
      lastColorSplitX = colorSplitX;
      backdropColorEl.style.setProperty('--color-split-x', colorSplitX + 'px');
    }
    document.body.classList.toggle('is-color-era', state.focusYear >= colorStart);

    renderWatermark(state);
    renderRuler(state, metrics);
    layoutEraBars(metrics);
    layoutCards(state, metrics, filtered);
    layoutWorldEvents(state, metrics);
    renderScrubberMarkers(filtered, state.showWorldEvents);
    renderScrubberDragger(state, metrics);

    if (window.BogartTimeline.CanvasLayer && typeof window.BogartTimeline.CanvasLayer.render === 'function') {
      window.BogartTimeline.CanvasLayer.render(state, metrics);
    }
  }

  function init() {
    stageEl = document.getElementById('timeline-stage');
    backdropColorEl = document.getElementById('backdrop-color');
    canvasEl = document.getElementById('stage-canvas');
    watermarkEl = document.getElementById('watermark-year');
    rulerEl = document.getElementById('time-ruler');
    eraLayerEl = document.getElementById('era-bars-layer');
    cardsLayerEl = document.getElementById('cards-layer');
    worldLayerEl = document.getElementById('world-events-layer');
    emptyStateEl = document.getElementById('stage-empty-state');
    scrubberEl = document.getElementById('scrubber');
    scrubberTicksEl = document.getElementById('scrubber-ticks');
    scrubberMarkersEl = document.getElementById('scrubber-markers');
    scrubberDraggerEl = document.getElementById('scrubber-dragger');

    if (!stageEl || !cardsLayerEl) return;

    reducedMotion = Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );

    if (window.BogartTimeline.CanvasLayer && typeof window.BogartTimeline.CanvasLayer.init === 'function') {
      window.BogartTimeline.CanvasLayer.init(canvasEl, stageEl);
    }

    initRuler();
    initEraBars();
    renderScrubberTicks();
    bindStageEvents();
    bindScrubberEvents();

    window.addEventListener('resize', function () {
      lastRulerTrackX = '';
      invalidateCardMeasurements();
      if (window.BogartTimeline.CanvasLayer && typeof window.BogartTimeline.CanvasLayer.invalidateSize === 'function') {
        window.BogartTimeline.CanvasLayer.invalidateSize();
      }
      render();
    });

    if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
      document.fonts.ready.then(function () {
        invalidateCardMeasurements();
        render();
      });
    }

    if (window.BogartTimeline.Store) {
      var prevViewMode = window.BogartTimeline.Store.getState().viewMode;
      window.BogartTimeline.Store.subscribe(function (nextState) {
        if (nextState.viewMode === 'timeline' && prevViewMode !== 'timeline') {
          lastRulerTrackX = '';
          if (window.BogartTimeline.CanvasLayer && typeof window.BogartTimeline.CanvasLayer.invalidateSize === 'function') {
            window.BogartTimeline.CanvasLayer.invalidateSize();
          }
          window.requestAnimationFrame(function () {
            render();
          });
        }
        prevViewMode = nextState.viewMode;
        render(nextState);
      }, [
        'viewMode',
        'focusYear',
        'pixelsPerYear',
        'fineZoom',
        'panelScale',
        'activeCategories',
        'onlySignatureRoles',
        'searchQuery',
        'selectedEventId',
        'selectedWorldEventId',
        'showWorldEvents',
        'aboutOpen'
      ]);
    }

    render();
  }

  window.BogartTimeline.TimelineStage = {
    init: init,
    render: render,
    focusYearSmooth: focusYearSmooth
  };
})();
