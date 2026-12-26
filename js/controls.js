/* ==========================================================================
   Humphrey Bogart (1899–1957) — Header & ChronoFlo Utility Popover
   Owned by: views-ui
   ========================================================================== */
(function () {
  'use strict';

  var NS = (window.BogartTimeline = window.BogartTimeline || {});

  var ERA_JUMPS = [
    { label: 'Upphaf 1899', year: 1899.9 },
    { label: 'Broadway 1920', year: 1920.5 },
    { label: 'Warner Bros. 1936', year: 1936.3 },
    { label: 'Casablanca 1942', year: 1942.9 },
    { label: 'African Queen 1951', year: 1951.9 }
  ];

  var VIEW_MODES = [
    {
      id: 'timeline',
      label: 'Tímalína (1)',
      svg:
        '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">' +
        '<line x1="2" y1="10" x2="18" y2="10"/>' +
        '<rect x="3" y="4" width="4.5" height="4" rx="1"/>' +
        '<rect x="8" y="12" width="5" height="4" rx="1"/>' +
        '<rect x="13" y="4.5" width="4.5" height="3.5" rx="1"/>' +
        '</svg>'
    },
    {
      id: 'pinboard',
      label: 'Korktafla (2)',
      svg:
        '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">' +
        '<rect x="2.5" y="2.5" width="6.5" height="8" rx="1.2"/>' +
        '<rect x="11" y="2.5" width="6.5" height="5" rx="1.2"/>' +
        '<rect x="2.5" y="12.5" width="6.5" height="5" rx="1.2"/>' +
        '<rect x="11" y="9.5" width="6.5" height="8" rx="1.2"/>' +
        '</svg>'
    },
    {
      id: 'list',
      label: 'Listi (3)',
      svg:
        '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">' +
        '<rect x="2.5" y="3.5" width="3.5" height="3" rx="0.6"/>' +
        '<line x1="8" y1="5" x2="17.5" y2="5"/>' +
        '<rect x="2.5" y="8.5" width="3.5" height="3" rx="0.6"/>' +
        '<line x1="8" y1="10" x2="17.5" y2="10"/>' +
        '<rect x="2.5" y="13.5" width="3.5" height="3" rx="0.6"/>' +
        '<line x1="8" y1="15" x2="17.5" y2="15"/>' +
        '</svg>'
    },
    {
      id: 'presentation',
      label: 'Kynning (4)',
      svg:
        '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">' +
        '<path d="M2.5 7V3.5H6"/>' +
        '<path d="M14 3.5H17.5V7"/>' +
        '<path d="M17.5 13V16.5H14"/>' +
        '<path d="M6 16.5H2.5V13"/>' +
        '<polygon points="8,7 13.5,10 8,13" fill="currentColor" stroke="none"/>' +
        '</svg>'
    }
  ];

  var headerEl = null;
  var launcherEl = null;
  var popoverEl = null;
  var searchInputEl = null;
  var lastSearchKey = '';
  var lastUtilityOpen = false;
  var initialized = false;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getStore() {
    return NS.Store;
  }

  function getData() {
    return NS.DATA || { meta: {}, categories: [], events: [] };
  }

  function jumpToYear(year) {
    var store = getStore();
    if (!store) return;
    var state = store.getState();
    if (state.viewMode !== 'timeline') {
      store.setState({ viewMode: 'timeline', focusYear: year });
    } else if (NS.TimelineStage && typeof NS.TimelineStage.focusYearSmooth === 'function') {
      NS.TimelineStage.focusYearSmooth(year);
    } else {
      store.setState({ focusYear: year });
    }
  }

  function buildHeader() {
    if (!headerEl) return;
    var meta = getData().meta || {};
    var viewButtonsHtml = VIEW_MODES.map(function (v) {
      return (
        '<button type="button" class="hdr-view-btn" data-view-mode="' +
        esc(v.id) +
        '" title="' +
        esc(v.label) +
        '" aria-label="' +
        esc(v.label) +
        '" aria-pressed="false">' +
        v.svg +
        '</button>'
      );
    }).join('');

    headerEl.innerHTML =
      '<button type="button" class="hdr-brand" id="hdr-brand-reset" title="Fara aftur á Casablanca (1942)">' +
      '<span class="hdr-title">' + esc(meta.title || 'Humphrey Bogart') + '</span>' +
      '<span class="hdr-subtitle">' + esc(meta.subtitle || 'Ævi og kvikmyndaferill (1899–1957)') + '</span>' +
      '</button>' +
      '<div class="hdr-actions">' +
      '<button type="button" class="hdr-pill-btn is-signature" id="hdr-sig-toggle" aria-pressed="false" title="Sýna aðeins 6 lykilhlutverk">' +
      '<span aria-hidden="true">★</span>' +
      '<span>Aðeins lykilhlutverk</span>' +
      '</button>' +
      '<button type="button" class="hdr-pill-btn is-world is-active" id="hdr-world-toggle" aria-pressed="true" title="Sýna eða fela heimsviðburði (1903–1955)">' +
      '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">' +
      '<circle cx="8" cy="8" r="6"/>' +
      '<ellipse cx="8" cy="8" rx="2.7" ry="6"/>' +
      '<line x1="2.2" y1="6" x2="13.8" y2="6"/>' +
      '<line x1="2.2" y1="10" x2="13.8" y2="10"/>' +
      '</svg>' +
      '<span>Heimsviðburðir</span>' +
      '</button>' +
      '<span class="hdr-divider" aria-hidden="true"></span>' +
      '<div class="hdr-view-group" role="group" aria-label="Skipta um sýn">' +
      viewButtonsHtml +
      '</div>' +
      '<span class="hdr-divider" aria-hidden="true"></span>' +
      '<button type="button" class="hdr-pill-btn is-about" id="hdr-about-btn">' +
      'Um tímalínuna' +
      '</button>' +
      '</div>';

    var brandBtn = headerEl.querySelector('#hdr-brand-reset');
    if (brandBtn) {
      brandBtn.addEventListener('click', function () {
        var metaNow = getData().meta || {};
        jumpToYear(typeof metaNow.defaultFocusYear === 'number' ? metaNow.defaultFocusYear : 1942.0);
      });
    }

    var sigBtn = headerEl.querySelector('#hdr-sig-toggle');
    if (sigBtn) {
      sigBtn.addEventListener('click', function () {
        var store = getStore();
        if (!store) return;
        var st = store.getState();
        store.setState({ onlySignatureRoles: !st.onlySignatureRoles });
      });
    }

    var worldBtn = headerEl.querySelector('#hdr-world-toggle');
    if (worldBtn) {
      worldBtn.addEventListener('click', function () {
        var store = getStore();
        if (!store) return;
        var st = store.getState();
        store.setState({ showWorldEvents: st.showWorldEvents === false });
      });
    }

    var aboutBtn = headerEl.querySelector('#hdr-about-btn');
    if (aboutBtn) {
      aboutBtn.addEventListener('click', function () {
        var store = getStore();
        if (!store) return;
        store.setState({ aboutOpen: true, utilityOpen: false });
      });
    }

    headerEl.querySelectorAll('[data-view-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-view-mode');
        var store = getStore();
        if (!store || !mode) return;
        store.setState({ viewMode: mode });
      });
    });
  }

  function buildLauncher() {
    if (!launcherEl) return;
    launcherEl.setAttribute('aria-label', 'Opna leit, síur og aðdrátt');
    launcherEl.setAttribute('title', 'Leit, síur og aðdráttur (/)');
    launcherEl.setAttribute('aria-expanded', 'false');
    launcherEl.setAttribute('aria-controls', 'utility-popover');
    launcherEl.innerHTML =
      '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true">' +
      '<circle cx="9" cy="9" r="5.5"/>' +
      '<line x1="13.2" y1="13.2" x2="17.2" y2="17.2"/>' +
      '</svg>';

    launcherEl.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var store = getStore();
      if (!store) return;
      var st = store.getState();
      store.setState({ utilityOpen: !st.utilityOpen });
    });
  }

  function buildPopover() {
    if (!popoverEl) return;
    popoverEl.setAttribute('role', 'dialog');
    popoverEl.setAttribute('aria-label', 'Stillingar, leit og flokkar');

    var eraChipsHtml = ERA_JUMPS.map(function (ej) {
      return (
        '<button type="button" class="util-chip" data-jump-year="' +
        esc(ej.year) +
        '">' +
        esc(ej.label) +
        '</button>'
      );
    }).join('');

    var categories = getData().categories || [];
    var allEvents = getData().events || [];
    var catCounts = {};
    var sigCount = 0;
    allEvents.forEach(function (ev) {
      catCounts[ev.category] = (catCounts[ev.category] || 0) + 1;
      if (ev.signatureRole) sigCount += 1;
    });

    var catRowsHtml = categories.map(function (cat) {
      return (
        '<label class="util-cat-row">' +
        '<input type="checkbox" data-cat-id="' + esc(cat.id) + '" checked>' +
        '<span class="util-cat-swatch" style="background:' + esc(cat.color) + '"></span>' +
        '<span class="util-cat-name">' + esc(cat.label) + '</span>' +
        '<span class="util-cat-count">' + esc(catCounts[cat.id] || 0) + '</span>' +
        '</label>'
      );
    }).join('');

    popoverEl.innerHTML =
      '<div class="util-tabs" role="tablist">' +
      '<button type="button" class="util-tab-btn" role="tab" data-util-tab="zoom" aria-selected="true">Aðdráttur</button>' +
      '<button type="button" class="util-tab-btn" role="tab" data-util-tab="search" aria-selected="false">Leit</button>' +
      '<button type="button" class="util-tab-btn" role="tab" data-util-tab="categories" aria-selected="false">Flokkar</button>' +
      '</div>' +
      '<div class="util-body">' +
      '  <div class="util-panel" data-util-panel="zoom" role="tabpanel">' +
      '    <div class="util-slider-row">' +
      '      <div class="util-slider-head"><strong>Tímakvarði</strong><span class="util-slider-val" id="val-ppy">260 px/ár</span></div>' +
      '      <input type="range" class="util-range" id="range-ppy" min="40" max="460" step="5" value="260">' +
      '    </div>' +
      '    <div class="util-slider-row">' +
      '      <div class="util-slider-head"><strong>Fínstilling</strong><span class="util-slider-val" id="val-fine">1,00×</span></div>' +
      '      <input type="range" class="util-range" id="range-fine" min="0.6" max="1.8" step="0.05" value="1.0">' +
      '    </div>' +
      '    <div class="util-slider-row">' +
      '      <div class="util-slider-head"><strong>Spjaldstærð</strong><span class="util-slider-val" id="val-panel">1,00×</span></div>' +
      '      <input type="range" class="util-range" id="range-panel" min="0.72" max="1.32" step="0.02" value="1.0">' +
      '    </div>' +
      '    <div class="util-btn-row">' +
      '      <button type="button" class="util-btn" id="btn-reset-view" style="flex:1">Endurstilla sýn</button>' +
      '    </div>' +
      '    <div class="util-section-label">Stökkva í tímabil</div>' +
      '    <div class="util-era-chips">' + eraChipsHtml + '</div>' +
      '  </div>' +
      '  <div class="util-panel" data-util-panel="search" role="tabpanel" hidden>' +
      '    <form class="util-search-form" id="util-search-form">' +
      '      <input type="search" class="util-search-input" id="util-search-input" placeholder="Leita eftir mynd, hlutverki, leikstjóra..." autocomplete="off">' +
      '      <div class="util-search-btns">' +
      '        <button type="submit" class="util-btn util-btn-primary">Leita</button>' +
      '        <button type="button" class="util-btn" id="util-search-clear">Hreinsa</button>' +
      '      </div>' +
      '    </form>' +
      '    <div class="util-search-count" id="util-search-count"></div>' +
      '    <ul class="util-search-results" id="util-search-results"></ul>' +
      '  </div>' +
      '  <div class="util-panel" data-util-panel="categories" role="tabpanel" hidden>' +
      '    <div class="util-cat-head">' +
      '      <span style="font-size:12px;font-weight:700;color:#2b2330">Flokkar viðburða</span>' +
      '      <button type="button" class="util-btn" id="util-cats-all" style="padding:4px 9px;font-size:11px">Sýna alla</button>' +
      '    </div>' +
      '    <div class="util-cat-list">' + catRowsHtml + '</div>' +
      '    <label class="util-cat-row util-sig-toggle">' +
      '      <input type="checkbox" id="util-sig-checkbox">' +
      '      <span class="util-cat-name">★ Aðeins lykilhlutverk</span>' +
      '      <span class="util-cat-count">' + esc(sigCount) + '</span>' +
      '    </label>' +
      '  </div>' +
      '</div>';

    popoverEl.addEventListener('click', function (ev) {
      ev.stopPropagation();
    });

    // Tabs
    popoverEl.querySelectorAll('[data-util-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tab = btn.getAttribute('data-util-tab');
        var store = getStore();
        if (!store || !tab) return;
        store.setState({ utilityTab: tab });
        if (tab === 'search' && searchInputEl) {
          setTimeout(function () {
            searchInputEl.focus();
            searchInputEl.select();
          }, 0);
        }
      });
    });

    // Zoom sliders
    var rPpy = popoverEl.querySelector('#range-ppy');
    var rFine = popoverEl.querySelector('#range-fine');
    var rPanel = popoverEl.querySelector('#range-panel');

    if (rPpy) {
      rPpy.addEventListener('input', function () {
        getStore().setState({ pixelsPerYear: Number(rPpy.value) });
      });
    }
    if (rFine) {
      rFine.addEventListener('input', function () {
        getStore().setState({ fineZoom: Number(rFine.value) });
      });
    }
    if (rPanel) {
      rPanel.addEventListener('input', function () {
        getStore().setState({ panelScale: Number(rPanel.value) });
      });
    }

    var resetViewBtn = popoverEl.querySelector('#btn-reset-view');
    if (resetViewBtn) {
      resetViewBtn.addEventListener('click', function () {
        var metaNow = getData().meta || {};
        getStore().setState({
          pixelsPerYear: 260,
          fineZoom: 1.0,
          panelScale: 1.0
        });
        jumpToYear(typeof metaNow.defaultFocusYear === 'number' ? metaNow.defaultFocusYear : 1942.0);
      });
    }

    popoverEl.querySelectorAll('[data-jump-year]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var yr = Number(chip.getAttribute('data-jump-year'));
        if (!isNaN(yr)) jumpToYear(yr);
      });
    });

    // Search form
    searchInputEl = popoverEl.querySelector('#util-search-input');
    var searchForm = popoverEl.querySelector('#util-search-form');
    var clearBtn = popoverEl.querySelector('#util-search-clear');

    if (searchInputEl) {
      searchInputEl.addEventListener('input', function () {
        getStore().setState({ searchQuery: searchInputEl.value });
      });
    }
    if (searchForm) {
      searchForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (searchInputEl) {
          getStore().setState({ searchQuery: searchInputEl.value });
        }
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (searchInputEl) {
          searchInputEl.value = '';
          searchInputEl.focus();
        }
        getStore().setState({ searchQuery: '' });
      });
    }

    // Categories
    var showAllBtn = popoverEl.querySelector('#util-cats-all');
    if (showAllBtn) {
      showAllBtn.addEventListener('click', function () {
        var allIds = (getData().categories || []).map(function (c) { return c.id; });
        getStore().setState({
          activeCategories: new Set(allIds),
          onlySignatureRoles: false
        });
      });
    }

    popoverEl.querySelectorAll('[data-cat-id]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var store = getStore();
        var catId = cb.getAttribute('data-cat-id');
        if (!store || !catId) return;
        var st = store.getState();
        var next = new Set(st.activeCategories || []);
        if (cb.checked) next.add(catId);
        else next.delete(catId);
        store.setState({ activeCategories: next });
      });
    });

    var sigCb = popoverEl.querySelector('#util-sig-checkbox');
    if (sigCb) {
      sigCb.addEventListener('change', function () {
        getStore().setState({ onlySignatureRoles: sigCb.checked });
      });
    }

    // Close popover when clicking outside
    document.addEventListener('click', function (ev) {
      var store = getStore();
      if (!store) return;
      var st = store.getState();
      if (!st.utilityOpen) return;
      if (popoverEl.contains(ev.target) || (launcherEl && launcherEl.contains(ev.target))) {
        return;
      }
      store.setState({ utilityOpen: false });
    });
  }

  function renderSearchResults(filtered, total) {
    var countEl = popoverEl.querySelector('#util-search-count');
    var listEl = popoverEl.querySelector('#util-search-results');
    if (countEl) {
      countEl.textContent = 'Sýni ' + filtered.length + ' af ' + total + ' viðburðum';
    }
    if (!listEl) return;

    if (!filtered.length) {
      listEl.innerHTML = '<li class="util-empty">Engir viðburðir fundust fyrir þessa leit.</li>';
      return;
    }

    listEl.innerHTML = filtered.map(function (ev, idx) {
      var metaParts = [ev.dateLabel || String(ev.year)];
      if (ev.role) metaParts.push(ev.role);
      else if (ev.director) metaParts.push(ev.director);
      return (
        '<li class="util-result-item">' +
        '<button type="button" class="util-result-btn" data-result-id="' + esc(ev.id) + '">' +
        '<span class="util-result-num">' + (idx + 1) + '.</span>' +
        '<span class="util-result-main">' +
        '<span class="util-result-title">' +
        (ev.signatureRole ? '<span class="util-result-star" aria-label="Lykilhlutverk">★</span>' : '') +
        (ev.oscarWinner ? '<span aria-label="Óskarsverðlaun">🏆</span>' : '') +
        esc(ev.title) +
        '</span>' +
        '<span class="util-result-meta">' + esc(metaParts.join(' · ')) + '</span>' +
        '</span>' +
        '</button>' +
        '</li>'
      );
    }).join('');

    listEl.querySelectorAll('[data-result-id]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-result-id');
        var store = getStore();
        if (!store || !id) return;
        store.setState({ utilityOpen: false });
        store.focusOnEvent(id, true);
      });
    });
  }

  function formatComma(num) {
    return Number(num).toFixed(2).replace('.', ',');
  }

  function render(snapshot) {
    var store = getStore();
    if (!store) return;
    var state = (snapshot && typeof snapshot === 'object') ? snapshot : store.getState();

    // Header sync
    if (headerEl) {
      var sigBtn = headerEl.querySelector('#hdr-sig-toggle');
      if (sigBtn) {
        sigBtn.classList.toggle('is-active', !!state.onlySignatureRoles);
        sigBtn.setAttribute('aria-pressed', state.onlySignatureRoles ? 'true' : 'false');
      }
      var worldBtn = headerEl.querySelector('#hdr-world-toggle');
      if (worldBtn) {
        var showWorld = state.showWorldEvents !== false;
        worldBtn.classList.toggle('is-active', showWorld);
        worldBtn.setAttribute('aria-pressed', showWorld ? 'true' : 'false');
      }
      headerEl.querySelectorAll('[data-view-mode]').forEach(function (btn) {
        var active = btn.getAttribute('data-view-mode') === state.viewMode;
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    // Launcher sync
    if (launcherEl) {
      launcherEl.setAttribute('aria-expanded', state.utilityOpen ? 'true' : 'false');
    }

    // Popover sync
    if (popoverEl) {
      var isOpen = !!state.utilityOpen;
      var openedNow = isOpen && !lastUtilityOpen;
      var closedNow = !isOpen && lastUtilityOpen;

      if (openedNow && NS.FocusController && typeof NS.FocusController.onOpen === 'function') {
        NS.FocusController.onOpen('utility-popover', launcherEl);
      }

      popoverEl.hidden = !isOpen;
      var tab = state.utilityTab || 'zoom';
      popoverEl.querySelectorAll('[data-util-tab]').forEach(function (btn) {
        btn.setAttribute('aria-selected', btn.getAttribute('data-util-tab') === tab ? 'true' : 'false');
      });
      popoverEl.querySelectorAll('[data-util-panel]').forEach(function (panel) {
        panel.hidden = panel.getAttribute('data-util-panel') !== tab;
      });

      if (openedNow) {
        if (tab === 'search' && searchInputEl) {
          if (NS.FocusController && typeof NS.FocusController.focusElement === 'function') {
            NS.FocusController.focusElement(searchInputEl);
          } else {
            searchInputEl.focus();
          }
          if (typeof searchInputEl.select === 'function') {
            searchInputEl.select();
          }
        } else {
          var activeTabSelector = '[data-util-tab="' + tab + '"]';
          if (NS.FocusController && typeof NS.FocusController.focusFirst === 'function') {
            NS.FocusController.focusFirst(popoverEl, activeTabSelector);
          } else {
            var activeTabBtn = popoverEl.querySelector(activeTabSelector);
            if (activeTabBtn) activeTabBtn.focus();
          }
        }
      } else if (closedNow) {
        var modalOpening =
          state.selectedEventId !== null ||
          state.selectedWorldEventId !== null ||
          !!state.aboutOpen;
        if (NS.FocusController && typeof NS.FocusController.onClose === 'function') {
          NS.FocusController.onClose('utility-popover', { skipRestore: modalOpening });
        } else if (!modalOpening && launcherEl) {
          launcherEl.focus();
        }
      }
      lastUtilityOpen = isOpen;

      // Zoom sliders
      var rPpy = popoverEl.querySelector('#range-ppy');
      var vPpy = popoverEl.querySelector('#val-ppy');
      if (rPpy && document.activeElement !== rPpy) rPpy.value = String(state.pixelsPerYear);
      if (vPpy) vPpy.textContent = Math.round(state.pixelsPerYear) + ' px/ár';

      var rFine = popoverEl.querySelector('#range-fine');
      var vFine = popoverEl.querySelector('#val-fine');
      if (rFine && document.activeElement !== rFine) rFine.value = String(state.fineZoom);
      if (vFine) vFine.textContent = formatComma(state.fineZoom) + '×';

      var rPanel = popoverEl.querySelector('#range-panel');
      var vPanel = popoverEl.querySelector('#val-panel');
      if (rPanel && document.activeElement !== rPanel) rPanel.value = String(state.panelScale);
      if (vPanel) vPanel.textContent = formatComma(state.panelScale) + '×';

      // Search input & results (never clobber active typing focus or churn during panning)
      if (searchInputEl && document.activeElement !== searchInputEl && searchInputEl.value !== (state.searchQuery || '')) {
        searchInputEl.value = state.searchQuery || '';
      }
      if (state.utilityOpen && tab === 'search') {
        var filtered = store.getFilteredEvents();
        var total = (getData().events || []).length;
        var searchKey = total + '::' + filtered.map(function (e) { return e.id; }).join('|');
        if (searchKey !== lastSearchKey) {
          lastSearchKey = searchKey;
          renderSearchResults(filtered, total);
        }
      }

      // Categories
      var activeCats = state.activeCategories || new Set();
      popoverEl.querySelectorAll('[data-cat-id]').forEach(function (cb) {
        var cid = cb.getAttribute('data-cat-id');
        cb.checked = activeCats.has(cid);
      });
      var sigCb = popoverEl.querySelector('#util-sig-checkbox');
      if (sigCb) sigCb.checked = !!state.onlySignatureRoles;
    }
  }

  function focusSearchInput() {
    if (!searchInputEl) return;
    setTimeout(function () {
      searchInputEl.focus();
      searchInputEl.select();
    }, 20);
  }

  function init() {
    if (initialized) {
      render();
      return;
    }
    headerEl = document.getElementById('app-header');
    launcherEl = document.getElementById('utility-launcher');
    popoverEl = document.getElementById('utility-popover');

    buildHeader();
    buildLauncher();
    buildPopover();

    if (popoverEl && NS.FocusController && typeof NS.FocusController.register === 'function') {
      NS.FocusController.register('utility-popover', {
        element: popoverEl,
        isModal: false,
        priority: 10,
        isOpen: function () {
          var s = getStore();
          return !!(s && s.getState().utilityOpen);
        },
        getFallbackTarget: function () {
          return launcherEl;
        },
        onClose: function () {
          var s = getStore();
          if (s) s.setState({ utilityOpen: false });
        }
      });
    }

    var store = getStore();
    if (store && typeof store.subscribe === 'function') {
      store.subscribe(render, [
        'viewMode',
        'pixelsPerYear',
        'fineZoom',
        'panelScale',
        'activeCategories',
        'onlySignatureRoles',
        'searchQuery',
        'utilityOpen',
        'utilityTab',
        'showWorldEvents'
      ]);
    }
    initialized = true;
    render();
  }

  NS.Controls = {
    init: init,
    render: render,
    focusSearchInput: focusSearchInput
  };
})();
