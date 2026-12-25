(function () {
  'use strict';

  window.BogartTimeline = window.BogartTimeline || {};

  var DEFAULT_CATEGORIES = ['signature', 'film', 'life', 'stage', 'award'];
  var MIN_PPY = 35;
  var MAX_PPY = 480;
  var MIN_FINE_ZOOM = 0.6;
  var MAX_FINE_ZOOM = 1.8;
  var MIN_PANEL_SCALE = 0.72;
  var MAX_PANEL_SCALE = 1.32;

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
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

  function getYearBounds() {
    var meta = getData().meta || {};
    var start = typeof meta.startYear === 'number' ? meta.startYear : 1899;
    var end = typeof meta.endYear === 'number' ? meta.endYear : 1957;
    return { start: start - 0.5, end: end + 0.8 };
  }

  function getDefaultFocusYear() {
    var meta = getData().meta || {};
    return typeof meta.defaultFocusYear === 'number' ? meta.defaultFocusYear : 1942.0;
  }

  var state = {
    viewMode: 'timeline',
    focusYear: getDefaultFocusYear(),
    pixelsPerYear: 260,
    fineZoom: 1.0,
    panelScale: 1.0,
    activeCategories: new Set(DEFAULT_CATEGORIES),
    onlySignatureRoles: false,
    searchQuery: '',
    selectedEventId: null,
    selectedWorldEventId: null,
    aboutOpen: false,
    utilityOpen: false,
    utilityTab: 'zoom',
    presentationIndex: 0,
    showWorldEvents: true
  };

  var listeners = [];

  function cloneState() {
    return {
      viewMode: state.viewMode,
      focusYear: state.focusYear,
      pixelsPerYear: state.pixelsPerYear,
      fineZoom: state.fineZoom,
      panelScale: state.panelScale,
      activeCategories: new Set(state.activeCategories),
      onlySignatureRoles: state.onlySignatureRoles,
      searchQuery: state.searchQuery,
      selectedEventId: state.selectedEventId,
      selectedWorldEventId: state.selectedWorldEventId,
      aboutOpen: state.aboutOpen,
      utilityOpen: state.utilityOpen,
      utilityTab: state.utilityTab,
      presentationIndex: state.presentationIndex,
      showWorldEvents: state.showWorldEvents
    };
  }

  function setsEqual(a, b) {
    if (a.size !== b.size) return false;
    var iter = a.values();
    var item = iter.next();
    while (!item.done) {
      if (!b.has(item.value)) return false;
      item = iter.next();
    }
    return true;
  }

  function hasIntersection(setA, setB) {
    var smaller = setA.size <= setB.size ? setA : setB;
    var larger = setA.size <= setB.size ? setB : setA;
    var iter = smaller.values();
    var item = iter.next();
    while (!item.done) {
      if (larger.has(item.value)) return true;
      item = iter.next();
    }
    return false;
  }

  function notify(changedKeys) {
    var matching = [];
    for (var i = 0; i < listeners.length; i++) {
      var entry = listeners[i];
      if (!entry.keys || !changedKeys || hasIntersection(entry.keys, changedKeys)) {
        matching.push(entry.fn);
      }
    }
    if (matching.length === 0) return;

    var snapshot = cloneState();
    for (var j = 0; j < matching.length; j++) {
      try {
        matching[j](snapshot);
      } catch (err) {
        if (window.console && console.error) {
          console.error('[BogartTimeline.Store] listener error:', err);
        }
      }
    }
  }

  function normalizeText(value) {
    return value == null ? '' : String(value).toLowerCase();
  }

  function eventMatchesQuery(ev, query) {
    if (!query) return true;
    var q = query.trim().toLowerCase();
    if (!q) return true;

    var parts = [
      ev.title,
      ev.subtitle,
      ev.summary,
      ev.description,
      ev.role,
      ev.director,
      ev.studio,
      ev.year,
      ev.dateLabel
    ];

    if (Array.isArray(ev.costars)) {
      parts.push(ev.costars.join(' '));
    }
    if (Array.isArray(ev.highlights)) {
      parts.push(ev.highlights.join(' '));
    }

    var haystack = normalizeText(parts.join(' '));
    return haystack.indexOf(q) !== -1;
  }

  function getFilteredEvents() {
    var events = getData().events;
    if (!Array.isArray(events)) return [];

    var cats = state.activeCategories;
    var onlySig = state.onlySignatureRoles;
    var query = state.searchQuery;
    var out = [];

    for (var i = 0; i < events.length; i++) {
      var ev = events[i];
      if (!ev) continue;
      if (cats && cats.size > 0 && !cats.has(ev.category)) continue;
      if (cats && cats.size === 0) continue;
      if (onlySig && !ev.signatureRole) continue;
      if (!eventMatchesQuery(ev, query)) continue;
      out.push(ev);
    }

    return out;
  }

  function clampPresentationIndex() {
    var filtered = getFilteredEvents();
    if (filtered.length === 0) {
      state.presentationIndex = 0;
    } else if (state.presentationIndex >= filtered.length) {
      state.presentationIndex = filtered.length - 1;
    } else if (state.presentationIndex < 0) {
      state.presentationIndex = 0;
    }
  }

  function setState(patch) {
    if (!patch || typeof patch !== 'object') return;
    var changedKeys = new Set();
    var prevPresentationIndex = state.presentationIndex;
    var bounds = getYearBounds();

    if (patch.viewMode !== undefined && patch.viewMode !== state.viewMode) {
      state.viewMode = patch.viewMode;
      changedKeys.add('viewMode');
    }

    if (patch.focusYear !== undefined && typeof patch.focusYear === 'number' && !isNaN(patch.focusYear)) {
      var nextYear = clamp(patch.focusYear, bounds.start, bounds.end);
      if (nextYear !== state.focusYear) {
        state.focusYear = nextYear;
        changedKeys.add('focusYear');
      }
    }

    if (patch.pixelsPerYear !== undefined && typeof patch.pixelsPerYear === 'number' && !isNaN(patch.pixelsPerYear)) {
      var nextPpy = clamp(patch.pixelsPerYear, MIN_PPY, MAX_PPY);
      if (nextPpy !== state.pixelsPerYear) {
        state.pixelsPerYear = nextPpy;
        changedKeys.add('pixelsPerYear');
      }
    }

    if (patch.fineZoom !== undefined && typeof patch.fineZoom === 'number' && !isNaN(patch.fineZoom)) {
      var nextZoom = clamp(patch.fineZoom, MIN_FINE_ZOOM, MAX_FINE_ZOOM);
      if (nextZoom !== state.fineZoom) {
        state.fineZoom = nextZoom;
        changedKeys.add('fineZoom');
      }
    }

    if (patch.panelScale !== undefined && typeof patch.panelScale === 'number' && !isNaN(patch.panelScale)) {
      var nextScale = clamp(patch.panelScale, MIN_PANEL_SCALE, MAX_PANEL_SCALE);
      if (nextScale !== state.panelScale) {
        state.panelScale = nextScale;
        changedKeys.add('panelScale');
      }
    }

    if (patch.activeCategories !== undefined) {
      var nextCats = patch.activeCategories instanceof Set
        ? new Set(patch.activeCategories)
        : new Set(Array.isArray(patch.activeCategories) ? patch.activeCategories : []);
      if (!setsEqual(nextCats, state.activeCategories)) {
        state.activeCategories = nextCats;
        changedKeys.add('activeCategories');
      }
    }

    if (patch.onlySignatureRoles !== undefined) {
      var nextOnlySig = Boolean(patch.onlySignatureRoles);
      if (nextOnlySig !== state.onlySignatureRoles) {
        state.onlySignatureRoles = nextOnlySig;
        changedKeys.add('onlySignatureRoles');
      }
    }

    if (patch.searchQuery !== undefined) {
      var nextQuery = String(patch.searchQuery);
      if (nextQuery !== state.searchQuery) {
        state.searchQuery = nextQuery;
        changedKeys.add('searchQuery');
      }
    }

    if (patch.selectedEventId !== undefined && patch.selectedEventId !== state.selectedEventId) {
      state.selectedEventId = patch.selectedEventId;
      changedKeys.add('selectedEventId');
      if (state.selectedEventId !== null && state.selectedWorldEventId !== null) {
        state.selectedWorldEventId = null;
        changedKeys.add('selectedWorldEventId');
      }
    }

    if (patch.selectedWorldEventId !== undefined && patch.selectedWorldEventId !== state.selectedWorldEventId) {
      state.selectedWorldEventId = patch.selectedWorldEventId;
      changedKeys.add('selectedWorldEventId');
      if (state.selectedWorldEventId !== null && state.selectedEventId !== null) {
        state.selectedEventId = null;
        changedKeys.add('selectedEventId');
      }
    }

    if (patch.showWorldEvents !== undefined) {
      var nextShowWorld = Boolean(patch.showWorldEvents);
      if (nextShowWorld !== state.showWorldEvents) {
        state.showWorldEvents = nextShowWorld;
        changedKeys.add('showWorldEvents');
      }
    }

    if (patch.aboutOpen !== undefined) {
      var nextAbout = Boolean(patch.aboutOpen);
      if (nextAbout !== state.aboutOpen) {
        state.aboutOpen = nextAbout;
        changedKeys.add('aboutOpen');
      }
    }

    if (patch.utilityOpen !== undefined) {
      var nextUtil = Boolean(patch.utilityOpen);
      if (nextUtil !== state.utilityOpen) {
        state.utilityOpen = nextUtil;
        changedKeys.add('utilityOpen');
      }
    }

    if (patch.utilityTab !== undefined && patch.utilityTab !== state.utilityTab) {
      state.utilityTab = patch.utilityTab;
      changedKeys.add('utilityTab');
    }

    if (patch.presentationIndex !== undefined && typeof patch.presentationIndex === 'number' && !isNaN(patch.presentationIndex)) {
      var nextIdx = Math.floor(patch.presentationIndex);
      if (nextIdx !== state.presentationIndex) {
        state.presentationIndex = nextIdx;
        changedKeys.add('presentationIndex');
      }
    }

    if (
      changedKeys.has('activeCategories') ||
      changedKeys.has('onlySignatureRoles') ||
      changedKeys.has('searchQuery') ||
      changedKeys.has('presentationIndex')
    ) {
      clampPresentationIndex();
      if (state.presentationIndex !== prevPresentationIndex) {
        changedKeys.add('presentationIndex');
      } else {
        changedKeys.delete('presentationIndex');
      }
    }

    if (changedKeys.size > 0) {
      notify(changedKeys);
    }
  }

  function subscribe(fn, keys) {
    if (typeof fn !== 'function') return function () {};
    var keysSet = null;
    if (keys instanceof Set) {
      keysSet = new Set(keys);
    } else if (Array.isArray(keys)) {
      keysSet = new Set(keys);
    }
    var entry = { fn: fn, keys: keysSet };
    listeners.push(entry);
    return function unsubscribe() {
      var idx = listeners.indexOf(entry);
      if (idx !== -1) listeners.splice(idx, 1);
    };
  }

  function focusOnEvent(id, openModal) {
    var shouldOpen = openModal !== false;
    var events = getData().events || [];
    var target = null;

    for (var i = 0; i < events.length; i++) {
      if (events[i].id === id) {
        target = events[i];
        break;
      }
    }
    if (!target) return;

    var patch = {
      focusYear: typeof target.decimalYear === 'number' ? target.decimalYear : target.year
    };

    var filtered = getFilteredEvents();
    var filteredIdx = -1;
    for (var j = 0; j < filtered.length; j++) {
      if (filtered[j].id === id) {
        filteredIdx = j;
        break;
      }
    }

    if (filteredIdx !== -1) {
      patch.presentationIndex = filteredIdx;
    } else if (shouldOpen) {
      // Ensure the event isn't hidden behind active category/search filters when explicitly jumped to
      var restoredCats = new Set(state.activeCategories);
      restoredCats.add(target.category);
      patch.activeCategories = restoredCats;
      if (state.onlySignatureRoles && !target.signatureRole) {
        patch.onlySignatureRoles = false;
      }
      if (state.searchQuery && !eventMatchesQuery(target, state.searchQuery)) {
        patch.searchQuery = '';
      }
    }

    if (shouldOpen) {
      patch.selectedEventId = target.id;
      patch.selectedWorldEventId = null;
      patch.aboutOpen = false;
      patch.utilityOpen = false;
    }

    setState(patch);

    if (filteredIdx === -1 && shouldOpen) {
      var updated = getFilteredEvents();
      for (var k = 0; k < updated.length; k++) {
        if (updated[k].id === id) {
          if (state.presentationIndex !== k) {
            state.presentationIndex = k;
            notify(new Set(['presentationIndex']));
          }
          break;
        }
      }
    }
  }

  function stepEvent(delta) {
    var filtered = getFilteredEvents();
    if (filtered.length === 0) return;

    var currentIdx = -1;
    if (state.selectedEventId) {
      for (var i = 0; i < filtered.length; i++) {
        if (filtered[i].id === state.selectedEventId) {
          currentIdx = i;
          break;
        }
      }
    }

    if (currentIdx === -1) {
      currentIdx = clamp(state.presentationIndex, 0, filtered.length - 1);
    }

    var step = Number(delta) || 0;
    var nextIdx = (currentIdx + step) % filtered.length;
    if (nextIdx < 0) nextIdx += filtered.length;

    var target = filtered[nextIdx];
    setState({
      selectedEventId: target.id,
      focusYear: typeof target.decimalYear === 'number' ? target.decimalYear : target.year,
      presentationIndex: nextIdx
    });
  }

  function openWorldEvent(id) {
    var worldEvents = getData().worldEvents || [];
    var target = null;
    for (var i = 0; i < worldEvents.length; i++) {
      if (worldEvents[i].id === id) {
        target = worldEvents[i];
        break;
      }
    }
    if (!target) return;

    setState({
      selectedWorldEventId: target.id,
      selectedEventId: null,
      aboutOpen: false,
      utilityOpen: false,
      focusYear: typeof target.decimalYear === 'number' ? target.decimalYear : target.year
    });
  }

  function stepWorldEvent(delta) {
    var worldEvents = getData().worldEvents || [];
    if (worldEvents.length === 0) return;

    var currentIdx = -1;
    if (state.selectedWorldEventId) {
      for (var i = 0; i < worldEvents.length; i++) {
        if (worldEvents[i].id === state.selectedWorldEventId) {
          currentIdx = i;
          break;
        }
      }
    }
    if (currentIdx === -1) currentIdx = 0;

    var step = Number(delta) || 0;
    var nextIdx = (currentIdx + step) % worldEvents.length;
    if (nextIdx < 0) nextIdx += worldEvents.length;

    var target = worldEvents[nextIdx];
    setState({
      selectedWorldEventId: target.id,
      selectedEventId: null,
      focusYear: typeof target.decimalYear === 'number' ? target.decimalYear : target.year
    });
  }

  function resetFilters() {
    setState({
      activeCategories: new Set(DEFAULT_CATEGORIES),
      onlySignatureRoles: false,
      searchQuery: ''
    });
  }

  window.BogartTimeline.Store = {
    getState: cloneState,
    setState: setState,
    subscribe: subscribe,
    getFilteredEvents: getFilteredEvents,
    focusOnEvent: focusOnEvent,
    stepEvent: stepEvent,
    openWorldEvent: openWorldEvent,
    stepWorldEvent: stepWorldEvent,
    resetFilters: resetFilters
  };
})();
