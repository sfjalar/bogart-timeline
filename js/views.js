/* ==========================================================================
   Humphrey Bogart (1899–1957) — 3 Alternate ChronoFlo Views
   (Korktafla / Pinboard, Listi / List, Kynning / Presentation)
   Owned by: views-ui
   ========================================================================== */
(function () {
  'use strict';

  var NS = (window.BogartTimeline = window.BogartTimeline || {});

  var containerEl = null;
  var lastRenderKey = '';
  var scrollRafPending = false;
  var initialized = false;

  function getColorEraStart() {
    var meta = NS.DATA && NS.DATA.meta;
    return meta && typeof meta.colorEraStartDecimal === 'number'
      ? meta.colorEraStartDecimal
      : 1951.98;
  }

  function isColorEraEvent(ev) {
    if (!ev) return false;
    if (ev.inColor) return true;
    var y = typeof ev.decimalYear === 'number' ? ev.decimalYear : Number(ev.year);
    return !isNaN(y) && y >= getColorEraStart();
  }

  function setAltColorEra(inColor) {
    document.documentElement.style.setProperty('--color-era-progress', inColor ? '1' : '0');
    document.body.classList.toggle('is-color-era', !!inColor);
  }

  function syncScrollColorEra() {
    if (!containerEl || !NS.Store) return;
    var state = NS.Store.getState();
    if (state.viewMode !== 'pinboard' && state.viewMode !== 'list') return;

    var containerRect = containerEl.getBoundingClientRect();
    var marker = containerEl.querySelector('[data-event-id="african-queen-1951"]') ||
      containerEl.querySelector('[data-color-era="1"]');

    if (!marker) {
      setAltColorEra(false);
      return;
    }

    var rect = marker.getBoundingClientRect();
    var entered = rect.top <= containerRect.bottom * 0.72;
    setAltColorEra(entered);
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCategory(catId) {
    var cats = (NS.DATA && NS.DATA.categories) || [];
    for (var i = 0; i < cats.length; i++) {
      if (cats[i].id === catId) return cats[i];
    }
    return { id: catId, label: catId, shortLabel: 'VIÐBURÐUR', color: '#b084b5' };
  }

  function getCardMedia(ev, opts) {
    if (NS.Artwork && typeof NS.Artwork.getCardImageHtml === 'function') {
      return NS.Artwork.getCardImageHtml(ev, opts || {});
    }
    return '';
  }

  function buildBadges(ev, includeCategory) {
    var parts = [];
    if (ev.signatureRole) {
      parts.push('<span class="av-badge av-badge-sig">★ Lykilhlutverk</span>');
    } else if (includeCategory) {
      var cat = getCategory(ev.category);
      parts.push(
        '<span class="av-badge av-badge-cat" style="border-color:' + esc(cat.color) + '">' +
        esc(cat.shortLabel || cat.label) +
        '</span>'
      );
    }
    if (ev.oscarWinner) {
      parts.push('<span class="av-badge av-badge-oscar">🏆 Óskarsverðlaun</span>');
    } else if (ev.oscarNominee) {
      parts.push('<span class="av-badge av-badge-nom">Tilnefning</span>');
    }
    if (ev.inColor) {
      parts.push('<span class="av-badge av-badge-color">Í LIT</span>');
    }
    return parts.length ? '<div class="av-badges">' + parts.join('') + '</div>' : '';
  }

  function buildEmptyState() {
    return (
      '<div class="alt-inner">' +
      '  <div class="alt-empty">' +
      '    <h3>Engir viðburðir passa við síurnar</h3>' +
      '    <p>Prófaðu að hreinsa leitarorð eða virkja fleiri flokka til að skoða líf og feril Humphrey Bogarts.</p>' +
      '    <button type="button" class="alt-reset-btn" data-reset-filters>Sýna alla viðburði</button>' +
      '  </div>' +
      '</div>'
    );
  }

  function openEvent(id) {
    if (NS.Store && id) {
      NS.Store.focusOnEvent(id, true);
    }
  }

  function openWorldEvent(id) {
    if (NS.Store && id && typeof NS.Store.openWorldEvent === 'function') {
      NS.Store.openWorldEvent(id);
    }
  }

  function getWorldEvents(state) {
    if (state && state.showWorldEvents === false) return [];
    var list = (NS.DATA && Array.isArray(NS.DATA.worldEvents)) ? NS.DATA.worldEvents.slice() : [];
    list.sort(function (a, b) {
      return (a.decimalYear || a.year || 0) - (b.decimalYear || b.year || 0);
    });
    return list;
  }

  function mergeChronological(events, worldEvents) {
    var merged = [];
    events.forEach(function (ev) {
      merged.push({ kind: 'bogart', year: typeof ev.decimalYear === 'number' ? ev.decimalYear : Number(ev.year) || 0, item: ev });
    });
    worldEvents.forEach(function (we) {
      merged.push({ kind: 'world', year: typeof we.decimalYear === 'number' ? we.decimalYear : Number(we.year) || 0, item: we });
    });
    merged.sort(function (a, b) {
      if (a.year !== b.year) return a.year - b.year;
      return a.kind === 'world' ? -1 : 1;
    });
    return merged;
  }

  function buildWorldStripHtml(we) {
    return (
      '<button type="button" class="world-context-strip" data-world-event-id="' + esc(we.id) + '">' +
      '  <span class="wcs-glyph" aria-hidden="true">◆</span>' +
      '  <span class="wcs-year">' + esc(we.year) + '</span>' +
      '  <span class="wcs-sep" aria-hidden="true">·</span>' +
      '  <span class="wcs-title">' + esc(we.shortTitle || we.title) + '</span>' +
      (we.summary ? '<span class="wcs-summary">— ' + esc(we.summary) + '</span>' : '') +
      '  <span class="wcs-cta" aria-hidden="true">›</span>' +
      '</button>'
    );
  }

  function renderPinboard(events, worldEvents) {
    if (!events.length && !worldEvents.length) return buildEmptyState();

    var entries = mergeChronological(events, worldEvents);
    var cardsHtml = entries.map(function (entry) {
      if (entry.kind === 'world') {
        return buildWorldStripHtml(entry.item);
      }
      var ev = entry.item;
      var cat = getCategory(ev.category);
      var mediaHtml = getCardMedia(ev, { view: 'pinboard' });
      var portraitClass = ev.imageKey === 'bogart-portrait' ? ' is-portrait' : '';
      var isColorEv = isColorEraEvent(ev);
      var metaLines = [];
      if (ev.role) metaLines.push('<span><strong>Hlutverk:</strong> ' + esc(ev.role) + '</span>');
      if (ev.director) metaLines.push('<span><strong>Leikstjóri:</strong> ' + esc(ev.director) + '</span>');

      return (
        '<button type="button" class="pin-card' +
        (ev.signatureRole ? ' is-signature' : '') +
        (ev.inColor ? ' is-color-film' : '') +
        '" data-event-id="' + esc(ev.id) + '"' +
        (isColorEv ? ' data-color-era="1"' : '') + '>' +
        '  <div class="pin-header">' +
        '    <span>' + esc(ev.dateLabel || String(ev.year)) + '</span>' +
        '    <span class="pin-cat-dot" style="background:' + esc(cat.color) + '" title="' + esc(cat.label) + '"></span>' +
        '  </div>' +
        (mediaHtml ? '<div class="pin-media' + portraitClass + '">' + mediaHtml + '</div>' : '') +
        '  <div class="pin-body">' +
        buildBadges(ev, true) +
        '    <h3 class="pin-title">' + esc(ev.title) + '</h3>' +
        '    <p class="pin-summary">' + esc(ev.summary || ev.subtitle || '') + '</p>' +
        (metaLines.length ? '<div class="pin-meta">' + metaLines.join('') + '</div>' : '') +
        '  </div>' +
        '</button>'
      );
    }).join('');

    return (
      '<div class="alt-inner">' +
      '  <div class="alt-view-header">' +
      '    <div>' +
      '      <h2 class="alt-view-title">Korktafla</h2>' +
      '      <p class="alt-view-subtitle">Yfirlit yfir helstu kvikmyndir, lykilhlutverk og tímamót í tímaröð.</p>' +
      '    </div>' +
      '    <span class="alt-view-count">' + events.length + ' viðburðir</span>' +
      '  </div>' +
      '  <div class="pinboard-grid">' + cardsHtml + '</div>' +
      '</div>'
    );
  }

  function renderList(events, worldEvents) {
    if (!events.length && !worldEvents.length) return buildEmptyState();

    var entries = mergeChronological(events, worldEvents);
    var rowsHtml = entries.map(function (entry) {
      if (entry.kind === 'world') {
        return buildWorldStripHtml(entry.item);
      }
      var ev = entry.item;
      var cat = getCategory(ev.category);
      var mediaHtml = getCardMedia(ev, { view: 'list', thumb: true });
      var isColorEv = isColorEraEvent(ev);
      var metaParts = [];
      if (ev.role) metaParts.push('<span><strong>Hlutverk:</strong> ' + esc(ev.role) + '</span>');
      if (ev.director) metaParts.push('<span><strong>Leikstjóri:</strong> ' + esc(ev.director) + '</span>');
      if (ev.studio) metaParts.push('<span><strong>Kvikmyndaver:</strong> ' + esc(ev.studio) + '</span>');

      return (
        '<button type="button" class="list-row' +
        (ev.signatureRole ? ' is-signature' : '') +
        (ev.inColor ? ' is-color-film' : '') +
        '" data-event-id="' + esc(ev.id) + '"' +
        (isColorEv ? ' data-color-era="1"' : '') + '>' +
        '  <div class="list-date-strip" style="border-left-color:' + esc(cat.color) + '">' +
        '    <span class="list-date-year">' + esc(ev.year) + '</span>' +
        '    <span class="list-date-label">' + esc(ev.dateLabel || String(ev.year)) + '</span>' +
        '  </div>' +
        '  <div class="list-thumb">' + mediaHtml + '</div>' +
        '  <div class="list-content">' +
        '    <div class="list-title-line">' +
        '      <h3 class="list-title">' + esc(ev.title) + '</h3>' +
        buildBadges(ev, true) +
        '    </div>' +
        '    <p class="list-summary">' + esc(ev.summary || ev.subtitle || '') + '</p>' +
        (metaParts.length ? '<div class="list-meta">' + metaParts.join('') + '</div>' : '') +
        '  </div>' +
        '  <div class="list-chevron" aria-hidden="true">›</div>' +
        '</button>'
      );
    }).join('');

    return (
      '<div class="alt-inner">' +
      '  <div class="alt-view-header">' +
      '    <div>' +
      '      <h2 class="alt-view-title">Listi</h2>' +
      '      <p class="alt-view-subtitle">Tímaröðun á ævi og kvikmyndaferli Humphrey Bogarts.</p>' +
      '    </div>' +
      '    <span class="alt-view-count">' + events.length + ' viðburðir</span>' +
      '  </div>' +
      '  <div class="list-stack">' + rowsHtml + '</div>' +
      '</div>'
    );
  }

  function renderPresentation(events, worldEvents, state) {
    if (!events.length) return buildEmptyState();

    var idx = Number(state.presentationIndex) || 0;
    if (idx < 0) idx = 0;
    if (idx >= events.length) idx = events.length - 1;
    var active = events[idx];
    var activeIsColor = isColorEraEvent(active);
    var mediaHtml = getCardMedia(active, { view: 'presentation', eager: true });
    var bgMediaHtml = getCardMedia(active, { view: 'presentation-bg', eager: true, decorative: true });
    var portraitClass = active.imageKey === 'bogart-portrait' ? ' is-portrait' : '';

    var railEntries = events.map(function (ev, i) {
      return { kind: 'bogart', year: typeof ev.decimalYear === 'number' ? ev.decimalYear : Number(ev.year) || 0, item: ev, evIndex: i };
    });
    worldEvents.forEach(function (we) {
      railEntries.push({ kind: 'world', year: typeof we.decimalYear === 'number' ? we.decimalYear : Number(we.year) || 0, item: we });
    });
    railEntries.sort(function (a, b) {
      if (a.year !== b.year) return a.year - b.year;
      return a.kind === 'world' ? -1 : 1;
    });

    var railItemsHtml = railEntries.map(function (entry) {
      if (entry.kind === 'world') {
        var we = entry.item;
        return (
          '<button type="button" class="pres-world-divider" data-world-event-id="' + esc(we.id) + '">' +
          '  <span class="wcs-glyph" aria-hidden="true">◆</span>' +
          '  <span class="wcs-year">' + esc(we.year) + '</span>' +
          '  <span class="wcs-sep" aria-hidden="true">·</span>' +
          '  <span class="wcs-title">' + esc(we.shortTitle || we.title) + '</span>' +
          '</button>'
        );
      }
      var ev = entry.item;
      var i = entry.evIndex;
      var sideClass = i % 2 === 1 ? ' is-right' : '';
      var sigClass = ev.signatureRole ? ' is-signature' : '';
      var actClass = i === idx ? ' is-active' : '';
      var colorClass = isColorEraEvent(ev) ? ' is-color-era' : '';

      return (
        '<div class="pres-rail-item' + sideClass + sigClass + actClass + colorClass + '" data-rail-index="' + i + '">' +
        '  <button type="button" class="pres-rail-node" data-slide-jump="' + i + '" aria-label="Sýna ' + esc(ev.title) + ' (' + esc(ev.year) + ')"></button>' +
        '  <div class="pres-rail-card" data-slide-jump="' + i + '">' +
        '    <div class="pres-rail-date">' + (ev.signatureRole ? '★ ' : '') + esc(ev.dateLabel || String(ev.year)) + (ev.oscarWinner ? ' · 🏆 Óskarsverðlaun' : '') + '</div>' +
        '    <h4 class="pres-rail-title"><button type="button" class="pres-rail-jump" data-slide-jump="' + i + '">' + esc(ev.title) + '</button></h4>' +
        '    <p class="pres-rail-summary">' + esc(ev.summary || ev.subtitle || '') + '</p>' +
        '    <button type="button" class="pres-rail-open" data-event-id="' + esc(ev.id) + '" aria-label="Skoða nánar: ' + esc(ev.title) + '">Skoða nánar →</button>' +
        '  </div>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="pres-root">' +
      '  <section class="pres-hero' + (activeIsColor ? ' is-color-era' : '') + '" aria-label="Kynningargluggi">' +
      '    <div class="pres-hero-bg' + (activeIsColor ? '' : ' is-bw') + '" aria-hidden="true">' + bgMediaHtml + '</div>' +
      '    <button type="button" class="pres-arrow pres-arrow-prev" data-slide-step="-1" aria-label="Fyrri glæra">‹</button>' +
      '    <div class="pres-frame' + (active.signatureRole ? ' is-signature' : '') + '">' +
      '      <span class="pres-corner pres-corner-tl" aria-hidden="true"></span>' +
      '      <span class="pres-corner pres-corner-tr" aria-hidden="true"></span>' +
      '      <span class="pres-corner pres-corner-bl" aria-hidden="true"></span>' +
      '      <span class="pres-corner pres-corner-br" aria-hidden="true"></span>' +
      '      <div class="pres-media' + portraitClass + '">' + mediaHtml + '</div>' +
      '      <div class="pres-copy">' +
      buildBadges(active, true) +
      '        <div class="pres-date" style="margin-top:10px">' + esc(active.dateLabel || String(active.year)) + '</div>' +
      '        <h2 class="pres-title">' + esc(active.title) + '</h2>' +
      (active.subtitle ? '<p class="pres-subtitle">' + esc(active.subtitle) + '</p>' : '') +
      '        <p class="pres-summary">' + esc(active.summary || '') + '</p>' +
      '        <div class="pres-actions">' +
      '          <button type="button" class="pres-detail-btn" data-event-id="' + esc(active.id) + '">Skoða nánar</button>' +
      '          <span class="pres-counter">' + (idx + 1) + ' af ' + events.length + '</span>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '    <button type="button" class="pres-arrow pres-arrow-next" data-slide-step="1" aria-label="Næsta glæra">›</button>' +
      '  </section>' +
      '  <section class="pres-rail-section" aria-label="Lóðrétt tímalína">' +
      '    <div class="pres-rail-header">' +
      '      <h3>Lóðrétt tímalína (1899–1957)</h3>' +
      '      <p>Smelltu á hnúð eða spjald til að hoppa í kynningu — eða „Skoða nánar“ til að opna heildaryfirlit.</p>' +
      '    </div>' +
      '    <div class="pres-rail">' + railItemsHtml + '</div>' +
      '  </section>' +
      '</div>'
    );
  }

  function wireEvents(events) {
    if (!containerEl) return;

    var resetBtn = containerEl.querySelector('[data-reset-filters]');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (NS.Store && typeof NS.Store.resetFilters === 'function') {
          NS.Store.resetFilters();
        }
      });
    }

    containerEl.querySelectorAll('[data-event-id]').forEach(function (el) {
      el.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var id = el.getAttribute('data-event-id');
        openEvent(id);
      });
    });

    containerEl.querySelectorAll('[data-world-event-id]').forEach(function (el) {
      el.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var id = el.getAttribute('data-world-event-id');
        openWorldEvent(id);
      });
    });

    containerEl.querySelectorAll('[data-slide-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!NS.Store || !events.length) return;
        var delta = Number(btn.getAttribute('data-slide-step'));
        var cur = Number(NS.Store.getState().presentationIndex) || 0;
        var next = (cur + delta + events.length) % events.length;
        NS.Store.setState({
          presentationIndex: next,
          focusYear: events[next].decimalYear
        });
      });
    });

    containerEl.querySelectorAll('[data-slide-jump]').forEach(function (el) {
      var activate = function () {
        if (!NS.Store || !events.length) return;
        var targetIdx = Number(el.getAttribute('data-slide-jump'));
        if (isNaN(targetIdx) || !events[targetIdx]) return;
        NS.Store.setState({
          presentationIndex: targetIdx,
          focusYear: events[targetIdx].decimalYear
        });
        if (containerEl.scrollTo) {
          containerEl.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          containerEl.scrollTop = 0;
        }
      };

      el.addEventListener('click', function (ev) {
        if (ev.target && ev.target.closest) {
          var closestBtn = ev.target.closest('button');
          if (closestBtn && closestBtn !== el) return;
        }
        activate();
      });
    });
  }

  function render(snapshot) {
    if (!containerEl || !NS.Store) return;
    var state = (snapshot && typeof snapshot === 'object') ? snapshot : NS.Store.getState();

    if (state.viewMode === 'timeline') {
      containerEl.hidden = true;
      lastRenderKey = '';
      return;
    }

    containerEl.hidden = false;
    var events = NS.Store.getFilteredEvents();
    var worldEvents = getWorldEvents(state);
    var showWorldFlag = state.showWorldEvents !== false ? '1' : '0';
    var idsKey = events.map(function (e) { return e.id; }).join('|');
    var presIdx = state.viewMode === 'presentation' ? (Number(state.presentationIndex) || 0) : 0;
    var renderKey = state.viewMode + '::' + showWorldFlag + '::' + presIdx + '::' + idsKey;

    if (renderKey === lastRenderKey) return;
    lastRenderKey = renderKey;

    if (state.viewMode === 'pinboard') {
      containerEl.innerHTML = renderPinboard(events, worldEvents);
      wireEvents(events);
      requestAnimationFrame(syncScrollColorEra);
    } else if (state.viewMode === 'list') {
      containerEl.innerHTML = renderList(events, worldEvents);
      wireEvents(events);
      requestAnimationFrame(syncScrollColorEra);
    } else if (state.viewMode === 'presentation') {
      containerEl.innerHTML = renderPresentation(events, worldEvents, state);
      wireEvents(events);
      if (events.length) {
        var idx = Math.max(0, Math.min(events.length - 1, Number(state.presentationIndex) || 0));
        setAltColorEra(isColorEraEvent(events[idx]));
      } else {
        setAltColorEra(false);
      }
    }
  }

  function init() {
    if (initialized) {
      render();
      return;
    }
    containerEl = document.getElementById('alt-view-container');
    if (containerEl) {
      containerEl.addEventListener('scroll', function () {
        if (scrollRafPending) return;
        scrollRafPending = true;
        requestAnimationFrame(function () {
          scrollRafPending = false;
          syncScrollColorEra();
        });
      }, { passive: true });
    }
    if (NS.Store && typeof NS.Store.subscribe === 'function') {
      NS.Store.subscribe(render, [
        'viewMode',
        'activeCategories',
        'onlySignatureRoles',
        'searchQuery',
        'presentationIndex',
        'showWorldEvents'
      ]);
    }
    initialized = true;
    render();
  }

  NS.AltViews = {
    init: init,
    render: render
  };
})();
