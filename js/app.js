/* ==========================================================================
   Humphrey Bogart (1899–1957) — App Bootstrapper & Global Shortcuts
   Owned by: views-ui
   ========================================================================== */
(function () {
  'use strict';

  var NS = (window.BogartTimeline = window.BogartTimeline || {});

  function syncViewVisibility(state) {
    var stageEl = document.getElementById('timeline-stage');
    var scrubberEl = document.getElementById('scrubber');
    var altEl = document.getElementById('alt-view-container');
    var isTimeline = !state || state.viewMode === 'timeline';

    if (stageEl) stageEl.hidden = !isTimeline;
    if (scrubberEl) scrubberEl.hidden = !isTimeline;
    if (altEl) altEl.hidden = isTimeline;

    document.body.classList.toggle('is-alt-view', !isTimeline);
    document.body.setAttribute('data-view-mode', state && state.viewMode ? state.viewMode : 'timeline');

    if (isTimeline) {
      document.documentElement.style.removeProperty('--color-era-progress');
      if (NS.TimelineStage && typeof NS.TimelineStage.render === 'function') {
        requestAnimationFrame(function () {
          NS.TimelineStage.render();
        });
      }
    }
  }

  function isEditableTarget(target) {
    if (!target) return false;
    var tag = target.tagName ? target.tagName.toUpperCase() : '';
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
  }

  function bindGlobalShortcuts() {
    document.addEventListener('keydown', function (ev) {
      var store = NS.Store;
      if (!store) return;
      var state = store.getState();

      // Escape is coordinated centrally by NS.FocusController when available
      if (ev.key === 'Escape') {
        if (NS.FocusController && typeof NS.FocusController.handleEscape === 'function') {
          return;
        }
        if (state.selectedEventId !== null || state.selectedWorldEventId !== null) {
          ev.preventDefault();
          store.setState({ selectedEventId: null, selectedWorldEventId: null });
        } else if (state.aboutOpen) {
          ev.preventDefault();
          store.setState({ aboutOpen: false });
        } else if (state.utilityOpen) {
          ev.preventDefault();
          store.setState({ utilityOpen: false });
        }
        return;
      }

      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (isEditableTarget(ev.target)) return;

      var modalOpen =
        state.selectedEventId !== null ||
        state.selectedWorldEventId !== null ||
        !!state.aboutOpen ||
        (NS.FocusController && typeof NS.FocusController.isAnyModalOpen === 'function' && NS.FocusController.isAnyModalOpen());

      // '/' opens search tab in ChronoFlo popover (blocked while a modal is open)
      if (ev.key === '/') {
        if (modalOpen) return;
        ev.preventDefault();
        store.setState({ utilityOpen: true, utilityTab: 'search' });
        if (NS.Controls && typeof NS.Controls.focusSearchInput === 'function') {
          NS.Controls.focusSearchInput();
        }
        return;
      }

      // 1-4 switch ChronoFlo view modes (blocked while a modal is open)
      var modeMap = {
        '1': 'timeline',
        '2': 'pinboard',
        '3': 'list',
        '4': 'presentation'
      };
      if (modeMap[ev.key]) {
        if (modalOpen) return;
        ev.preventDefault();
        store.setState({ viewMode: modeMap[ev.key] });
        return;
      }

      // ArrowLeft / ArrowRight navigation
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
        var delta = ev.key === 'ArrowRight' ? 1 : -1;

        if (state.selectedEventId !== null) {
          ev.preventDefault();
          store.stepEvent(delta);
          return;
        }
        if (state.selectedWorldEventId !== null && typeof store.stepWorldEvent === 'function') {
          ev.preventDefault();
          store.stepWorldEvent(delta);
          return;
        }
        if (state.aboutOpen) return;

        if (state.viewMode === 'presentation') {
          var filtered = store.getFilteredEvents();
          if (!filtered.length) return;
          ev.preventDefault();
          var cur = Number(state.presentationIndex) || 0;
          var next = (cur + delta + filtered.length) % filtered.length;
          store.setState({
            presentationIndex: next,
            focusYear: filtered[next].decimalYear
          });
          return;
        }

        if (state.viewMode === 'timeline') {
          ev.preventDefault();
          var meta = (NS.DATA && NS.DATA.meta) || {};
          var minY = typeof meta.startYear === 'number' ? meta.startYear : 1899;
          var maxY = typeof meta.endYear === 'number' ? meta.endYear : 1957;
          var scale = Math.max(0.4, (Number(state.pixelsPerYear) || 260) * (Number(state.fineZoom) || 1) / 135);
          var stepYears = 1.6 / scale;
          var targetYear = Math.min(maxY, Math.max(minY, (Number(state.focusYear) || 1942) + delta * stepYears));
          if (NS.TimelineStage && typeof NS.TimelineStage.focusYearSmooth === 'function') {
            NS.TimelineStage.focusYearSmooth(targetYear);
          } else {
            store.setState({ focusYear: targetYear });
          }
        }
      }
    });
  }

  function bootstrap() {
    if (NS.Store && typeof NS.Store.init === 'function') {
      NS.Store.init();
    }

    var canvasEl = document.getElementById('stage-canvas');
    var stageEl = document.getElementById('timeline-stage');
    if (NS.CanvasLayer && typeof NS.CanvasLayer.init === 'function' && canvasEl && stageEl) {
      NS.CanvasLayer.init(canvasEl, stageEl);
    }

    if (NS.TimelineStage && typeof NS.TimelineStage.init === 'function') {
      NS.TimelineStage.init();
    }

    if (NS.AltViews && typeof NS.AltViews.init === 'function') {
      NS.AltViews.init();
    }

    if (NS.Controls && typeof NS.Controls.init === 'function') {
      NS.Controls.init();
    }

    if (NS.Modal && typeof NS.Modal.init === 'function') {
      NS.Modal.init();
    }

    var lastViewMode = null;
    if (NS.Store && typeof NS.Store.subscribe === 'function') {
      NS.Store.subscribe(function (state) {
        var nextMode = state ? state.viewMode : 'timeline';
        if (nextMode !== lastViewMode) {
          lastViewMode = nextMode;
          syncViewVisibility(state);
        }
      }, ['viewMode']);
      var initial = NS.Store.getState();
      lastViewMode = initial ? initial.viewMode : 'timeline';
      syncViewVisibility(initial);
    } else {
      syncViewVisibility({ viewMode: 'timeline' });
    }

    bindGlobalShortcuts();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
