/* ==========================================================================
   Humphrey Bogart (1899–1957) — ChronoFlo Event Detail & About Modals
   Owned by: views-ui
   ========================================================================== */
(function () {
  'use strict';

  var NS = (window.BogartTimeline = window.BogartTimeline || {});

  var eventModalEl = null;
  var aboutModalEl = null;
  var lastEventId = null;
  var lastWorldEventId = null;
  var lastEventRenderKey = '';
  var lastAboutOpen = false;
  var initialized = false;

  function isDialogOpen(el) {
    return !!(el && (el.open || (typeof el.hasAttribute === 'function' && el.hasAttribute('open'))));
  }

  function openDialog(el) {
    if (!el || isDialogOpen(el)) return;
    if (typeof el.showModal === 'function') {
      el.showModal();
    } else if (typeof el.setAttribute === 'function') {
      el.setAttribute('open', '');
    }
  }

  function closeDialog(el) {
    if (!el || !isDialogOpen(el)) return;
    if (typeof el.close === 'function') {
      el.close();
    } else if (typeof el.removeAttribute === 'function') {
      el.removeAttribute('open');
    }
  }

  function getModalFallbackTarget() {
    var stage = document.getElementById('timeline-stage');
    if (stage && !stage.hidden) return stage;
    var alt = document.getElementById('alt-view-container');
    if (alt && !alt.hidden && typeof alt.querySelector === 'function') {
      var firstFocusable = alt.querySelector('button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (firstFocusable) return firstFocusable;
    }
    return document.getElementById('hdr-about-btn') || stage;
  }

  function getPreservedEventFocusSelector() {
    if (!eventModalEl || !isDialogOpen(eventModalEl)) return '[data-close-event]';
    var active = document.activeElement;
    if (!active || !eventModalEl.contains(active)) return '[data-close-event]';
    if (active.hasAttribute('data-step')) {
      return '[data-step="' + active.getAttribute('data-step') + '"]';
    }
    if (active.hasAttribute('data-world-step')) {
      return '[data-world-step="' + active.getAttribute('data-world-step') + '"]';
    }
    if (active.hasAttribute('data-close-event')) {
      return '[data-close-event]';
    }
    return '[data-close-event]';
  }

  function restoreEventModalFocus(preferredSelector) {
    if (!eventModalEl) return;
    if (NS.FocusController && typeof NS.FocusController.focusFirst === 'function') {
      if (preferredSelector && NS.FocusController.focusFirst(eventModalEl, preferredSelector)) {
        return;
      }
      if (NS.FocusController.focusFirst(eventModalEl, '[data-close-event]')) {
        return;
      }
    }
    var target = (preferredSelector && eventModalEl.querySelector(preferredSelector)) ||
      eventModalEl.querySelector('[data-close-event]');
    if (target && !target.disabled && typeof target.focus === 'function') {
      target.focus();
    }
  }

  function hideEventModal() {
    var wasOpen = isDialogOpen(eventModalEl) || lastEventId !== null || lastWorldEventId !== null;
    closeDialog(eventModalEl);
    lastEventId = null;
    lastWorldEventId = null;
    lastEventRenderKey = '';
    if (wasOpen && NS.FocusController && typeof NS.FocusController.onClose === 'function') {
      NS.FocusController.onClose('event-modal');
    }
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

  function formatParagraphs(text) {
    if (!text) return '';
    return String(text)
      .split(/\n\s*\n/)
      .map(function (p) { return p.trim(); })
      .filter(Boolean)
      .map(function (p) { return '<p>' + esc(p) + '</p>'; })
      .join('');
  }

  function buildMetaGrid(ev) {
    var items = [];
    if (ev.role) {
      items.push({ label: 'Hlutverk', value: ev.role, wide: false });
    }
    if (ev.director) {
      items.push({ label: 'Leikstjóri', value: ev.director, wide: false });
    }
    if (ev.studio) {
      items.push({ label: 'Kvikmyndaver', value: ev.studio, wide: false });
    }
    if (ev.inColor) {
      items.push({ label: 'Litur', value: ev.colorProcess || 'Í lit', wide: false });
    }
    if (Array.isArray(ev.costars) && ev.costars.length > 0) {
      items.push({ label: 'Meðleikarar', value: ev.costars.join(', '), wide: true });
    }
    if (!items.length) return '';

    return (
      '<div class="modal-meta-grid">' +
      items.map(function (it) {
        return (
          '<div class="modal-meta-item' + (it.wide ? ' is-wide' : '') + '">' +
          '<span class="modal-meta-label">' + esc(it.label) + '</span>' +
          '<span class="modal-meta-value">' + esc(it.value) + '</span>' +
          '</div>'
        );
      }).join('') +
      '</div>'
    );
  }

  function closeEventModal() {
    if (NS.Store) NS.Store.setState({ selectedEventId: null, selectedWorldEventId: null });
  }

  function closeAboutModal() {
    if (NS.Store) NS.Store.setState({ aboutOpen: false });
  }

  function renderWorldEventModal(worldId) {
    var worldEvents = (NS.DATA && Array.isArray(NS.DATA.worldEvents)) ? NS.DATA.worldEvents : [];
    var idx = -1;
    for (var i = 0; i < worldEvents.length; i++) {
      if (worldEvents[i].id === worldId) { idx = i; break; }
    }
    var we = idx >= 0 ? worldEvents[idx] : null;
    if (!we) {
      hideEventModal();
      return;
    }

    var poolKey = 'world::' + worldId + '::' + worldEvents.length;
    if (poolKey === lastEventRenderKey && isDialogOpen(eventModalEl)) {
      return;
    }

    var wasClosed = !isDialogOpen(eventModalEl);
    var preservedFocusSelector = wasClosed ? '[data-close-event]' : getPreservedEventFocusSelector();
    if (wasClosed && NS.FocusController && typeof NS.FocusController.onOpen === 'function') {
      NS.FocusController.onOpen('event-modal');
    }

    var prevWe = worldEvents.length > 1 ? worldEvents[(idx - 1 + worldEvents.length) % worldEvents.length] : null;
    var nextWe = worldEvents.length > 1 ? worldEvents[(idx + 1) % worldEvents.length] : null;

    var crestSvg =
      '<svg class="world-monograph-crest" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">' +
      '<circle cx="60" cy="60" r="46" opacity="0.55"/>' +
      '<circle cx="60" cy="60" r="34" stroke-dasharray="3 4" opacity="0.45"/>' +
      '<ellipse cx="60" cy="60" rx="22" ry="46" opacity="0.45"/>' +
      '<line x1="14" y1="60" x2="106" y2="60" opacity="0.4"/>' +
      '<line x1="20" y1="42" x2="100" y2="42" opacity="0.28"/>' +
      '<line x1="20" y1="78" x2="100" y2="78" opacity="0.28"/>' +
      '<polygon points="60,8 64,14 60,20 56,14" fill="currentColor" opacity="0.8"/>' +
      '</svg>';

    eventModalEl.innerHTML =
      '<div class="modal-card is-world-event">' +
      '  <div class="modal-topbar">' +
      '    <div class="modal-topbar-left">' +
      '      <span class="modal-cat-pill is-world">🌐 HEIMSVIÐBURÐUR</span>' +
      '    </div>' +
      '    <div class="modal-topbar-date">' + esc(we.dateLabel || String(we.year)) + '</div>' +
      '    <div class="modal-topbar-right">' +
      '      <button type="button" class="modal-close-btn" data-close-event aria-label="Loka glugga">×</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="modal-body" tabindex="0" role="region" aria-label="Upplýsingar um heimsviðburð">' +
      '    <div class="modal-split modal-split-world">' +
      '      <div class="modal-media-col">' +
      '        <div class="world-monograph">' +
      crestSvg +
      '          <div class="world-monograph-era">' + esc(we.eraTag || 'Söguleg tímamót') + '</div>' +
      '          <div class="world-monograph-year">' + esc(we.year) + '</div>' +
      '          <div class="world-monograph-rule" aria-hidden="true"></div>' +
      '          <div class="world-monograph-date">' + esc(we.dateLabel || '') + '</div>' +
      '        </div>' +
      '      </div>' +
      '      <div class="modal-content-col">' +
      (we.eraTag ? '<div class="modal-badges"><span class="badge-chip badge-world">◆ ' + esc(we.eraTag) + '</span></div>' : '') +
      '        <h2 class="modal-title" id="event-modal-title">' + esc(we.title) + '</h2>' +
      (we.summary ? '<p class="modal-subtitle">' + esc(we.summary) + '</p>' : '') +
      '        <div class="modal-description">' + formatParagraphs(we.description || '') + '</div>' +
      (we.bogartConnection
        ? '<div class="world-connection-box">' +
          '  <div class="world-connection-label">Samhengi við Humphrey Bogart</div>' +
          '  <p class="world-connection-text">' + esc(we.bogartConnection) + '</p>' +
          '</div>'
        : '') +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="modal-navbar">' +
      '    <button type="button" class="modal-nav-btn is-prev" data-world-step="-1"' + (!prevWe ? ' disabled' : '') + ' aria-label="Fyrri heimsviðburður">' +
      '      <span class="modal-nav-title">' + esc(prevWe ? prevWe.shortTitle || prevWe.title : '') + '</span>' +
      '      <span class="modal-nav-arrow" aria-hidden="true">◀</span>' +
      '    </button>' +
      '    <span class="modal-nav-counter">' + (idx + 1) + ' af ' + worldEvents.length + ' heimsviðburðum</span>' +
      '    <button type="button" class="modal-nav-btn is-next" data-world-step="1"' + (!nextWe ? ' disabled' : '') + ' aria-label="Næsti heimsviðburður">' +
      '      <span class="modal-nav-arrow" aria-hidden="true">▶</span>' +
      '      <span class="modal-nav-title">' + esc(nextWe ? nextWe.shortTitle || nextWe.title : '') + '</span>' +
      '    </button>' +
      '  </div>' +
      '</div>';

    openDialog(eventModalEl);

    var closeBtn = eventModalEl.querySelector('[data-close-event]');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeEventModal);
    }

    eventModalEl.querySelectorAll('[data-world-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var delta = Number(btn.getAttribute('data-world-step'));
        if (NS.Store && typeof NS.Store.stepWorldEvent === 'function') {
          NS.Store.stepWorldEvent(delta);
        }
      });
    });

    restoreEventModalFocus(preservedFocusSelector);

    lastEventId = null;
    lastWorldEventId = worldId;
    lastEventRenderKey = poolKey;
  }

  function renderEventModal(state) {
    if (!eventModalEl) return;
    var evId = state.selectedEventId;
    var worldId = state.selectedWorldEventId;

    if (worldId && !evId) {
      renderWorldEventModal(worldId);
      return;
    }

    if (!evId) {
      hideEventModal();
      return;
    }

    lastWorldEventId = null;

    var allEvents = (NS.DATA && NS.DATA.events) || [];
    var filtered = NS.Store ? NS.Store.getFilteredEvents() : allEvents;
    var pool = filtered.length ? filtered : allEvents;

    var poolKey = 'ev::' + evId + '::' + pool.map(function (e) { return e.id; }).join('|');
    if (poolKey === lastEventRenderKey && isDialogOpen(eventModalEl)) {
      return;
    }

    var idx = -1;
    for (var i = 0; i < pool.length; i++) {
      if (pool[i].id === evId) { idx = i; break; }
    }
    var ev = idx >= 0 ? pool[idx] : null;
    if (!ev) {
      for (var j = 0; j < allEvents.length; j++) {
        if (allEvents[j].id === evId) { ev = allEvents[j]; break; }
      }
      pool = allEvents;
      idx = allEvents.indexOf(ev);
    }

    if (!ev) {
      hideEventModal();
      return;
    }

    var wasClosed = !isDialogOpen(eventModalEl);
    var preservedFocusSelector = wasClosed ? '[data-close-event]' : getPreservedEventFocusSelector();
    if (wasClosed && NS.FocusController && typeof NS.FocusController.onOpen === 'function') {
      NS.FocusController.onOpen('event-modal');
    }

    var cat = getCategory(ev.category);
    var prevEv = pool.length > 1 ? pool[(idx - 1 + pool.length) % pool.length] : null;
    var nextEv = pool.length > 1 ? pool[(idx + 1) % pool.length] : null;

    var mediaHtml = '';
    if (NS.Artwork && typeof NS.Artwork.getModalMediaHtml === 'function') {
      mediaHtml = NS.Artwork.getModalMediaHtml(ev);
    } else if (NS.Artwork && typeof NS.Artwork.getCardImageHtml === 'function') {
      mediaHtml = NS.Artwork.getCardImageHtml(ev, { modal: true });
    }

    var badges = [];
    if (ev.signatureRole) {
      badges.push('<span class="badge-chip badge-signature">★ Lykilhlutverk</span>');
    }
    if (ev.oscarWinner) {
      badges.push('<span class="badge-chip badge-oscar-win">🏆 Óskarsverðlaun – Besti leikari</span>');
    } else if (ev.oscarNominee) {
      badges.push('<span class="badge-chip badge-oscar-nom">★ Óskarsverðlaunatilnefning</span>');
    }
    if (ev.inColor) {
      badges.push('<span class="badge-chip badge-color">Í LIT</span>');
    }

    var highlightsHtml = '';
    if (Array.isArray(ev.highlights) && ev.highlights.length > 0) {
      highlightsHtml =
        '<div class="modal-highlights-title">Helstu atriði</div>' +
        '<ul class="modal-highlights">' +
        ev.highlights.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') +
        '</ul>';
    }

    var catStyle = ev.signatureRole
      ? ''
      : ' style="background:' + esc(cat.color || '#3d1d3b') + ';color:#1d1420"';

    eventModalEl.innerHTML =
      '<div class="modal-card' +
      (ev.signatureRole ? ' is-signature' : '') +
      (ev.inColor ? ' is-color-film' : '') +
      '">' +
      '  <div class="modal-topbar">' +
      '    <div class="modal-topbar-left">' +
      '      <span class="modal-cat-pill' + (ev.signatureRole ? ' is-signature' : '') + '"' + catStyle + '>' +
      (ev.signatureRole ? '★ ' : '') + esc(cat.shortLabel || cat.label) +
      '      </span>' +
      '    </div>' +
      '    <div class="modal-topbar-date">' + esc(ev.dateLabel || String(ev.year)) + '</div>' +
      '    <div class="modal-topbar-right">' +
      '      <button type="button" class="modal-close-btn" data-close-event aria-label="Loka glugga">×</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="modal-body" tabindex="0" role="region" aria-label="Nánari upplýsingar um viðburð">' +
      '    <div class="modal-split">' +
      '      <div class="modal-media-col">' +
      '        <div class="modal-media-frame">' + mediaHtml + '</div>' +
      '      </div>' +
      '      <div class="modal-content-col">' +
      (badges.length ? '<div class="modal-badges">' + badges.join('') + '</div>' : '') +
      '        <h2 class="modal-title" id="event-modal-title">' + esc(ev.title) + '</h2>' +
      (ev.subtitle ? '<p class="modal-subtitle">' + esc(ev.subtitle) + '</p>' : '') +
      buildMetaGrid(ev) +
      '        <div class="modal-description">' + formatParagraphs(ev.description || ev.summary) + '</div>' +
      (ev.quote ? '<blockquote class="modal-quote">' + esc(ev.quote) + '</blockquote>' : '') +
      highlightsHtml +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="modal-navbar">' +
      '    <button type="button" class="modal-nav-btn is-prev" data-step="-1"' + (!prevEv ? ' disabled' : '') + ' aria-label="Fyrri viðburður">' +
      '      <span class="modal-nav-title">' + esc(prevEv ? prevEv.title : '') + '</span>' +
      '      <span class="modal-nav-arrow" aria-hidden="true">◀</span>' +
      '    </button>' +
      '    <span class="modal-nav-counter">' + (idx + 1) + ' af ' + pool.length + ' viðburðum</span>' +
      '    <button type="button" class="modal-nav-btn is-next" data-step="1"' + (!nextEv ? ' disabled' : '') + ' aria-label="Næsti viðburður">' +
      '      <span class="modal-nav-arrow" aria-hidden="true">▶</span>' +
      '      <span class="modal-nav-title">' + esc(nextEv ? nextEv.title : '') + '</span>' +
      '    </button>' +
      '  </div>' +
      '</div>';

    openDialog(eventModalEl);

    var closeBtn = eventModalEl.querySelector('[data-close-event]');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeEventModal);
    }

    eventModalEl.querySelectorAll('[data-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var delta = Number(btn.getAttribute('data-step'));
        if (NS.Store && typeof NS.Store.stepEvent === 'function') {
          NS.Store.stepEvent(delta);
        }
      });
    });

    restoreEventModalFocus(preservedFocusSelector);

    lastEventId = evId;
    lastEventRenderKey = poolKey;
  }

  function renderAboutModal(state) {
    if (!aboutModalEl) return;
    if (!state.aboutOpen) {
      var wasOpen = isDialogOpen(aboutModalEl) || lastAboutOpen;
      closeDialog(aboutModalEl);
      lastAboutOpen = false;
      if (wasOpen && NS.FocusController && typeof NS.FocusController.onClose === 'function') {
        NS.FocusController.onClose('about-modal');
      }
      return;
    }
    if (lastAboutOpen && isDialogOpen(aboutModalEl)) {
      return;
    }

    if (NS.FocusController && typeof NS.FocusController.onOpen === 'function') {
      NS.FocusController.onOpen('about-modal');
    }

    var meta = (NS.DATA && NS.DATA.meta) || {};
    var events = (NS.DATA && NS.DATA.events) || [];
    var sigRoles = events.filter(function (ev) { return !!ev.signatureRole; });

    var chipsHtml = sigRoles.map(function (ev) {
      return (
        '<button type="button" class="about-sig-chip" data-jump-event="' + esc(ev.id) + '">' +
        '<span aria-hidden="true">★</span>' +
        '<span>' + esc(ev.title) + ' (' + esc(ev.year) + ')</span>' +
        '</button>'
      );
    }).join('');

    aboutModalEl.innerHTML =
      '<div class="modal-card is-about">' +
      '  <div class="modal-topbar">' +
      '    <div class="modal-topbar-left">' +
      '      <span class="modal-cat-pill">UPPLÝSINGAR</span>' +
      '    </div>' +
      '    <div class="modal-topbar-date">1899–1957</div>' +
      '    <div class="modal-topbar-right">' +
      '      <button type="button" class="modal-close-btn" data-close-about aria-label="Loka glugga">×</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="modal-body" tabindex="0" role="region" aria-label="Um þessa tímalínu">' +
      '    <h2 class="modal-title" id="about-modal-title">' + esc(meta.aboutTitle || 'Um þessa tímalínu') + '</h2>' +
      '    <div class="modal-description" style="margin-top:12px">' + formatParagraphs(meta.aboutText || '') + '</div>' +
      (meta.quote ? '<blockquote class="modal-quote">' + esc(meta.quote) + '</blockquote>' : '') +
      (chipsHtml
        ? '<div class="modal-highlights-title" style="margin-top:20px">6 lykilhlutverk — smelltu til að stökkva beint</div>' +
          '<div class="about-sig-chips">' + chipsHtml + '</div>'
        : '') +
      '    <div class="about-shortcuts">' +
      '      <div class="modal-highlights-title" style="margin:0 0 8px">Flýtilyklar</div>' +
      '      <div class="about-shortcuts-grid">' +
      '        <div class="about-shortcut-row"><span class="about-kbd">←</span><span class="about-kbd">→</span><span>Færa tímalínu / fletta</span></div>' +
      '        <div class="about-shortcut-row"><span class="about-kbd">/</span><span>Opna leit</span></div>' +
      '        <div class="about-shortcut-row"><span class="about-kbd">1–4</span><span>Skipta um sýn</span></div>' +
      '        <div class="about-shortcut-row"><span class="about-kbd">Esc</span><span>Loka glugga</span></div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="about-footer">' +
      '    <button type="button" class="about-continue-btn" data-close-about>Halda áfram</button>' +
      '  </div>' +
      '</div>';

    openDialog(aboutModalEl);

    aboutModalEl.querySelectorAll('[data-close-about]').forEach(function (btn) {
      btn.addEventListener('click', closeAboutModal);
    });

    aboutModalEl.querySelectorAll('[data-jump-event]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var id = chip.getAttribute('data-jump-event');
        if (!NS.Store || !id) return;
        NS.Store.setState({ aboutOpen: false });
        NS.Store.focusOnEvent(id, true);
      });
    });

    if (NS.FocusController && typeof NS.FocusController.focusFirst === 'function') {
      NS.FocusController.focusFirst(aboutModalEl, '.about-continue-btn');
    } else {
      var cont = aboutModalEl.querySelector('.about-continue-btn');
      if (cont) cont.focus();
    }
    lastAboutOpen = true;
  }

  function render(snapshot) {
    if (!NS.Store) return;
    var state = (snapshot && typeof snapshot === 'object') ? snapshot : NS.Store.getState();
    renderEventModal(state);
    renderAboutModal(state);
  }

  function init() {
    if (initialized) {
      render();
      return;
    }
    eventModalEl = document.getElementById('event-modal');
    aboutModalEl = document.getElementById('about-modal');

    if (eventModalEl) {
      eventModalEl.addEventListener('click', function (ev) {
        if (ev.target === eventModalEl) closeEventModal();
      });
      if (NS.FocusController && typeof NS.FocusController.register === 'function') {
        NS.FocusController.register('event-modal', {
          element: eventModalEl,
          isModal: true,
          priority: 30,
          isOpen: function () {
            if (isDialogOpen(eventModalEl)) return true;
            var st = NS.Store && NS.Store.getState();
            return !!(st && (st.selectedEventId !== null || st.selectedWorldEventId !== null));
          },
          getFallbackTarget: getModalFallbackTarget,
          onClose: closeEventModal
        });
      }
    }
    if (aboutModalEl) {
      aboutModalEl.addEventListener('click', function (ev) {
        if (ev.target === aboutModalEl) closeAboutModal();
      });
      if (NS.FocusController && typeof NS.FocusController.register === 'function') {
        NS.FocusController.register('about-modal', {
          element: aboutModalEl,
          isModal: true,
          priority: 20,
          isOpen: function () {
            if (isDialogOpen(aboutModalEl)) return true;
            var st = NS.Store && NS.Store.getState();
            return !!(st && st.aboutOpen);
          },
          getFallbackTarget: getModalFallbackTarget,
          onClose: closeAboutModal
        });
      }
    }

    if (NS.Store && typeof NS.Store.subscribe === 'function') {
      NS.Store.subscribe(render, [
        'selectedEventId',
        'selectedWorldEventId',
        'aboutOpen',
        'activeCategories',
        'onlySignatureRoles',
        'searchQuery'
      ]);
    }
    initialized = true;
    render();
  }

  NS.Modal = {
    init: init,
    render: render
  };
})();
