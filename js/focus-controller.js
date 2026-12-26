/* ==========================================================================
   Humphrey Bogart (1899–1957) — Shared Overlay Focus & Escape Controller
   Owned by: views-ui
   ========================================================================== */
(function () {
  'use strict';

  var NS = (window.BogartTimeline = window.BogartTimeline || {});

  var FOCUSABLE_SELECTOR = [
    'a[href]',
    'area[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(', ');

  var overlays = {};
  var escapeListenerBound = false;

  function isElementFocusable(el) {
    if (!el || typeof el.focus !== 'function') return false;
    if (el === document.body || el === document.documentElement) return false;
    if ('isConnected' in el && !el.isConnected) return false;
    if (el.disabled) return false;
    if (el.hidden) return false;
    if (typeof el.closest === 'function' && el.closest('[hidden]')) return false;
    if (typeof el.getClientRects === 'function' && el.getClientRects().length === 0) {
      return false;
    }
    if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
      try {
        var style = window.getComputedStyle(el);
        if (style && (style.display === 'none' || style.visibility === 'hidden')) {
          return false;
        }
      } catch (_) {
        // Ignore computed style errors in non-browser test environments
      }
    }
    return true;
  }

  function focusElement(el) {
    if (!el || typeof el.focus !== 'function') return false;
    try {
      el.focus({ preventScroll: true });
    } catch (_) {
      try {
        el.focus();
      } catch (__) {
        return false;
      }
    }
    if (typeof document !== 'undefined' && 'activeElement' in document) {
      return document.activeElement === el;
    }
    return true;
  }

  function focusFirst(container, preferredSelector) {
    if (!container || typeof container.querySelector !== 'function') return false;
    if (preferredSelector) {
      var preferred = typeof preferredSelector === 'string'
        ? container.querySelector(preferredSelector)
        : preferredSelector;
      if (preferred && isElementFocusable(preferred) && focusElement(preferred)) {
        return true;
      }
    }
    var candidates = container.querySelectorAll(FOCUSABLE_SELECTOR);
    for (var i = 0; i < candidates.length; i++) {
      if (isElementFocusable(candidates[i]) && focusElement(candidates[i])) {
        return true;
      }
    }
    return false;
  }

  function isOverlayOpen(entry) {
    if (!entry) return false;
    if (typeof entry.isOpen === 'function') {
      return !!entry.isOpen();
    }
    var el = entry.element;
    if (!el) return false;
    if (entry.isModal) {
      return !!el.open;
    }
    return !el.hidden;
  }

  function getFocusableElements(container) {
    if (!container || typeof container.querySelectorAll !== 'function') return [];
    var candidates = container.querySelectorAll(FOCUSABLE_SELECTOR);
    var out = [];
    for (var i = 0; i < candidates.length; i++) {
      if (isElementFocusable(candidates[i])) {
        out.push(candidates[i]);
      }
    }
    return out;
  }

  function getTopOpenOverlay(modalOnly) {
    var topEntry = null;
    var ids = Object.keys(overlays);
    for (var i = 0; i < ids.length; i++) {
      var entry = overlays[ids[i]];
      if (modalOnly && !entry.isModal) continue;
      if (!isOverlayOpen(entry)) continue;
      if (!topEntry || entry.priority > topEntry.priority) {
        topEntry = entry;
      }
    }
    return topEntry;
  }

  function handleEscape(ev) {
    if (!ev || ev.key !== 'Escape') return false;

    var topEntry = getTopOpenOverlay(false);
    if (!topEntry) return false;
    if (typeof ev.preventDefault === 'function') {
      ev.preventDefault();
    }
    if (typeof topEntry.onClose === 'function') {
      topEntry.onClose();
    }
    return true;
  }

  function handleModalTab(ev) {
    if (!ev || ev.key !== 'Tab') return false;
    var topModal = getTopOpenOverlay(true);
    if (!topModal || !topModal.element) return false;

    var focusables = getFocusableElements(topModal.element);
    if (!focusables.length) {
      if (typeof ev.preventDefault === 'function') ev.preventDefault();
      return true;
    }

    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    var active = typeof document !== 'undefined' ? document.activeElement : null;

    if (!active || !topModal.element.contains(active)) {
      if (typeof ev.preventDefault === 'function') ev.preventDefault();
      focusElement(ev.shiftKey ? last : first);
      return true;
    }

    if (ev.shiftKey && active === first) {
      if (typeof ev.preventDefault === 'function') ev.preventDefault();
      focusElement(last);
      return true;
    }

    if (!ev.shiftKey && active === last) {
      if (typeof ev.preventDefault === 'function') ev.preventDefault();
      focusElement(first);
      return true;
    }

    return false;
  }

  function handleDocumentKeydown(ev) {
    if (!ev) return;
    if (ev.key === 'Escape') {
      handleEscape(ev);
    } else if (ev.key === 'Tab') {
      handleModalTab(ev);
    }
  }

  function bindGlobalEscape() {
    if (escapeListenerBound || typeof document === 'undefined' || typeof document.addEventListener !== 'function') {
      return;
    }
    document.addEventListener('keydown', handleDocumentKeydown);
    escapeListenerBound = true;
  }

  function register(id, config) {
    if (!id || !config) return;
    bindGlobalEscape();

    var prev = overlays[id];
    var entry = {
      id: id,
      element: config.element || null,
      isModal: !!config.isModal,
      priority: typeof config.priority === 'number' ? config.priority : (config.isModal ? 20 : 10),
      isOpen: typeof config.isOpen === 'function' ? config.isOpen : null,
      getFallbackTarget: typeof config.getFallbackTarget === 'function' ? config.getFallbackTarget : null,
      onClose: typeof config.onClose === 'function' ? config.onClose : null,
      triggerEl: prev ? prev.triggerEl : null,
      cancelBoundEl: prev ? prev.cancelBoundEl : null
    };

    if (
      entry.isModal &&
      entry.element &&
      typeof entry.element.addEventListener === 'function' &&
      entry.cancelBoundEl !== entry.element
    ) {
      entry.element.addEventListener('cancel', function (ev) {
        if (typeof ev.preventDefault === 'function') {
          ev.preventDefault();
        }
        var current = overlays[id];
        if (current && isOverlayOpen(current) && typeof current.onClose === 'function') {
          current.onClose();
        }
      });
      entry.cancelBoundEl = entry.element;
    }

    overlays[id] = entry;
  }

  function onOpen(id, explicitTrigger) {
    var entry = overlays[id];
    if (!entry) return;

    var candidate = explicitTrigger || (typeof document !== 'undefined' ? document.activeElement : null);
    if (
      candidate &&
      candidate !== document.body &&
      candidate !== document.documentElement &&
      !(entry.element && typeof entry.element.contains === 'function' && entry.element.contains(candidate))
    ) {
      entry.triggerEl = candidate;
    } else if (!explicitTrigger) {
      entry.triggerEl = null;
    }
  }

  function onClose(id, options) {
    var entry = overlays[id];
    if (!entry) return false;

    var trigger = entry.triggerEl;
    entry.triggerEl = null;

    if (options && options.skipRestore) {
      return false;
    }

    if (trigger && isElementFocusable(trigger) && focusElement(trigger)) {
      return true;
    }

    var fallback = entry.getFallbackTarget ? entry.getFallbackTarget() : null;
    if (fallback && isElementFocusable(fallback) && focusElement(fallback)) {
      return true;
    }

    return false;
  }

  function isAnyModalOpen() {
    var ids = Object.keys(overlays);
    for (var i = 0; i < ids.length; i++) {
      var entry = overlays[ids[i]];
      if (entry && entry.isModal && isOverlayOpen(entry)) {
        return true;
      }
    }
    return false;
  }

  function reset() {
    overlays = {};
  }

  NS.FocusController = {
    register: register,
    onOpen: onOpen,
    onClose: onClose,
    focusElement: focusElement,
    focusFirst: focusFirst,
    isAnyModalOpen: isAnyModalOpen,
    handleEscape: handleEscape,
    _reset: reset
  };
})();
