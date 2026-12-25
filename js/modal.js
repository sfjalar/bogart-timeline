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
  var lastEventRenderKey = '';
  var lastAboutOpen = false;
  var initialized = false;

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
    if (NS.Store) NS.Store.setState({ selectedEventId: null });
  }

  function closeAboutModal() {
    if (NS.Store) NS.Store.setState({ aboutOpen: false });
  }

  function renderEventModal(state) {
    if (!eventModalEl) return;
    var evId = state.selectedEventId;
    if (!evId) {
      eventModalEl.hidden = true;
      lastEventId = null;
      lastEventRenderKey = '';
      return;
    }

    var allEvents = (NS.DATA && NS.DATA.events) || [];
    var filtered = NS.Store ? NS.Store.getFilteredEvents() : allEvents;
    var pool = filtered.length ? filtered : allEvents;

    var poolKey = evId + '::' + pool.map(function (e) { return e.id; }).join('|');
    if (poolKey === lastEventRenderKey && !eventModalEl.hidden) {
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
      eventModalEl.hidden = true;
      lastEventId = null;
      return;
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
      '" role="dialog" aria-modal="true" aria-labelledby="event-modal-title">' +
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
      '  <div class="modal-body">' +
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

    eventModalEl.hidden = false;

    var wasClosed = lastEventId === null;
    var closeBtn = eventModalEl.querySelector('[data-close-event]');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeEventModal);
      if (wasClosed) {
        closeBtn.focus();
      }
    }

    eventModalEl.querySelectorAll('[data-step]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var delta = Number(btn.getAttribute('data-step'));
        if (NS.Store && typeof NS.Store.stepEvent === 'function') {
          NS.Store.stepEvent(delta);
        }
      });
    });

    lastEventId = evId;
    lastEventRenderKey = poolKey;
  }

  function renderAboutModal(state) {
    if (!aboutModalEl) return;
    if (!state.aboutOpen) {
      aboutModalEl.hidden = true;
      lastAboutOpen = false;
      return;
    }
    if (lastAboutOpen && !aboutModalEl.hidden) {
      return;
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
      '<div class="modal-card is-about" role="dialog" aria-modal="true" aria-labelledby="about-modal-title">' +
      '  <div class="modal-topbar">' +
      '    <div class="modal-topbar-left">' +
      '      <span class="modal-cat-pill">UPPLÝSINGAR</span>' +
      '    </div>' +
      '    <div class="modal-topbar-date">1899–1957</div>' +
      '    <div class="modal-topbar-right">' +
      '      <button type="button" class="modal-close-btn" data-close-about aria-label="Loka glugga">×</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="modal-body">' +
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

    aboutModalEl.hidden = false;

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

    if (!lastAboutOpen) {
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
    }
    if (aboutModalEl) {
      aboutModalEl.addEventListener('click', function (ev) {
        if (ev.target === aboutModalEl) closeAboutModal();
      });
    }

    if (NS.Store && typeof NS.Store.subscribe === 'function') {
      NS.Store.subscribe(render, [
        'selectedEventId',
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
