import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function createFakeElement(tag, id, opts = {}) {
  const listeners = new Map();
  const el = {
    tagName: tag.toUpperCase(),
    id,
    open: false,
    hidden: !!opts.hidden,
    disabled: !!opts.disabled,
    isConnected: opts.isConnected !== false,
    _doc: opts.doc || null,
    focus() {
      if (this._doc && !this.disabled && !this.hidden && this.isConnected) {
        this._doc.activeElement = this;
      }
    },
    closest() {
      return this.hidden ? this : null;
    },
    getClientRects() {
      return this.hidden || !this.isConnected ? [] : [{ width: 100, height: 40 }];
    },
    contains(other) {
      return other === this;
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatchEvent(ev) {
      const fns = listeners.get(ev.type) || [];
      for (const fn of fns) fn(ev);
    }
  };
  return el;
}

function loadFocusController() {
  const code = fs.readFileSync(path.join(ROOT_DIR, 'js/focus-controller.js'), 'utf8');
  const docListeners = new Map();
  const body = { tagName: 'BODY' };
  const docEl = { tagName: 'HTML' };
  const document = {
    body,
    documentElement: docEl,
    activeElement: body,
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    },
    dispatchEvent(ev) {
      const fns = docListeners.get(ev.type) || [];
      for (const fn of fns) fn(ev);
    }
  };

  const sandbox = {
    window: null,
    document,
    console
  };
  sandbox.window = sandbox;
  vm.runInNewContext(code, sandbox, { filename: 'js/focus-controller.js' });
  return {
    FocusController: sandbox.BogartTimeline.FocusController,
    document
  };
}

test('index.html uses native <dialog> elements for #event-modal and #about-modal and loads focus-controller.js', () => {
  const html = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  assert.match(html, /<dialog\s+id="event-modal"\s+aria-labelledby="event-modal-title"><\/dialog>/);
  assert.match(html, /<dialog\s+id="about-modal"\s+aria-labelledby="about-modal-title"><\/dialog>/);
  assert.doesNotMatch(html, /<div\s+id="event-modal"/);
  assert.doesNotMatch(html, /<div\s+id="about-modal"/);
  assert.match(html, /<script\s+src="js\/focus-controller\.js"\s+defer><\/script>/);
  assert.ok(
    html.indexOf('js/focus-controller.js') < html.indexOf('js/controls.js') &&
    html.indexOf('js/focus-controller.js') < html.indexOf('js/modal.js'),
    'focus-controller.js must load before controls.js and modal.js'
  );
});

test('js/modal.js removes duplicate nested role="dialog" and adds focusable region attributes to .modal-body', () => {
  const modalSrc = fs.readFileSync(path.join(ROOT_DIR, 'js/modal.js'), 'utf8');
  assert.doesNotMatch(modalSrc, /role="dialog"/, 'modal.js must not emit nested role="dialog"');
  assert.doesNotMatch(modalSrc, /aria-modal="true"/, 'modal.js must not emit nested aria-modal="true"');

  const bodyMatches = modalSrc.match(/class="modal-body"[^>]*>/g) || [];
  assert.equal(bodyMatches.length, 3, 'Expected 3 .modal-body containers (event, world-event, about)');
  for (const tag of bodyMatches) {
    assert.match(tag, /tabindex="0"/);
    assert.match(tag, /role="region"/);
    assert.match(tag, /aria-label="[^"]+"/);
  }
});

test('css/modal-controls.css migrates frosted-glass rules to dialog[open] / ::backdrop and styles .modal-body:focus-visible', () => {
  const css = fs.readFileSync(path.join(ROOT_DIR, 'css/modal-controls.css'), 'utf8');
  assert.match(css, /#event-modal\[open\],\s*#about-modal\[open\]/);
  assert.match(css, /#event-modal::backdrop,\s*#about-modal::backdrop/);
  assert.match(css, /body\.is-color-era #event-modal::backdrop,\s*body\.is-color-era #about-modal::backdrop/);
  assert.match(css, /\.modal-body:focus-visible\s*\{/);
});

test('FocusController captures trigger, restores focus on close, and falls back when trigger is detached', () => {
  const { FocusController, document } = loadFocusController();

  const dialog = createFakeElement('dialog', 'event-modal', { doc: document });
  const triggerBtn = createFakeElement('button', 'card-1', { doc: document });
  const fallbackStage = createFakeElement('main', 'timeline-stage', { doc: document });

  let closedCount = 0;
  FocusController.register('event-modal', {
    element: dialog,
    isModal: true,
    priority: 30,
    getFallbackTarget: () => fallbackStage,
    onClose: () => {
      closedCount += 1;
      dialog.open = false;
    }
  });

  // Trigger focused before opening
  triggerBtn.focus();
  assert.equal(document.activeElement, triggerBtn);

  FocusController.onOpen('event-modal');
  dialog.open = true;
  document.activeElement = dialog;
  assert.equal(FocusController.isAnyModalOpen(), true);

  // Native cancel event prevents default and calls onClose
  let defaultPrevented = false;
  dialog.dispatchEvent({
    type: 'cancel',
    preventDefault() { defaultPrevented = true; }
  });
  assert.equal(defaultPrevented, true);
  assert.equal(closedCount, 1);

  // Closing restores focus to triggerBtn
  FocusController.onClose('event-modal');
  assert.equal(document.activeElement, triggerBtn);

  // Re-open, then detach triggerBtn -> closing falls back to fallbackStage
  FocusController.onOpen('event-modal');
  dialog.open = true;
  triggerBtn.isConnected = false;
  dialog.open = false;
  FocusController.onClose('event-modal');
  assert.equal(document.activeElement, fallbackStage);
});

test('FocusController Escape closes highest-priority open overlay first', () => {
  const { FocusController, document } = loadFocusController();

  const eventDialog = createFakeElement('dialog', 'event-modal', { doc: document });
  const aboutDialog = createFakeElement('dialog', 'about-modal', { doc: document });
  const popover = createFakeElement('div', 'utility-popover', { doc: document, hidden: true });
  const closed = [];

  FocusController.register('utility-popover', {
    element: popover,
    isModal: false,
    priority: 10,
    onClose: () => {
      popover.hidden = true;
      closed.push('utility-popover');
    }
  });
  FocusController.register('about-modal', {
    element: aboutDialog,
    isModal: true,
    priority: 20,
    onClose: () => {
      aboutDialog.open = false;
      closed.push('about-modal');
    }
  });
  FocusController.register('event-modal', {
    element: eventDialog,
    isModal: true,
    priority: 30,
    onClose: () => {
      eventDialog.open = false;
      closed.push('event-modal');
    }
  });

  popover.hidden = false;
  aboutDialog.open = true;
  eventDialog.open = true;

  document.dispatchEvent({ type: 'keydown', key: 'Escape', preventDefault() {} });
  document.dispatchEvent({ type: 'keydown', key: 'Escape', preventDefault() {} });
  document.dispatchEvent({ type: 'keydown', key: 'Escape', preventDefault() {} });

  assert.deepEqual(closed, ['event-modal', 'about-modal', 'utility-popover']);
});
