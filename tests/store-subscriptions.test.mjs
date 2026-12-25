import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function loadStore(options = {}) {
  const dataCode = fs.readFileSync(path.join(ROOT_DIR, 'js/data.js'), 'utf8');
  const stateCode = fs.readFileSync(path.join(ROOT_DIR, 'js/state.js'), 'utf8');

  const sandbox = {
    console,
    Set,
    Array,
    Number,
    Boolean,
    String,
    Math,
    isNaN,
    window: null
  };
  sandbox.window = sandbox;
  const ctx = vm.createContext(sandbox);

  vm.runInContext(dataCode, ctx, { filename: 'js/data.js' });

  let eventsReads = 0;
  if (options.trackEventsReads) {
    const rawEvents = sandbox.BogartTimeline.DATA.events;
    Object.defineProperty(sandbox.BogartTimeline.DATA, 'events', {
      configurable: true,
      get() {
        eventsReads += 1;
        return rawEvents;
      }
    });
  }

  vm.runInContext(stateCode, ctx, { filename: 'js/state.js' });

  return {
    window: sandbox,
    Store: sandbox.BogartTimeline.Store,
    DATA: sandbox.BogartTimeline.DATA,
    getEventsReads: () => eventsReads,
    resetEventsReads: () => { eventsReads = 0; }
  };
}

test('Store preserves exact public API surface', () => {
  const { Store } = loadStore();
  assert.deepEqual(
    Object.keys(Store).sort(),
    ['focusOnEvent', 'getFilteredEvents', 'getState', 'openWorldEvent', 'resetFilters', 'setState', 'stepEvent', 'stepWorldEvent', 'subscribe']
  );
});

test('Updating focusYear does not invoke subscribers without focusYear and does not run clampPresentationIndex', () => {
  const { Store, getEventsReads, resetEventsReads } = loadStore({ trackEventsReads: true });
  resetEventsReads();

  let controlsCalls = 0;
  let modalCalls = 0;
  let altViewsCalls = 0;
  let appCalls = 0;
  let stageCalls = 0;

  Store.subscribe(() => { controlsCalls += 1; }, [
    'viewMode', 'pixelsPerYear', 'fineZoom', 'panelScale',
    'activeCategories', 'onlySignatureRoles', 'searchQuery',
    'utilityOpen', 'utilityTab', 'showWorldEvents'
  ]);
  Store.subscribe(() => { modalCalls += 1; }, [
    'selectedEventId', 'selectedWorldEventId', 'aboutOpen', 'activeCategories', 'onlySignatureRoles', 'searchQuery'
  ]);
  Store.subscribe(() => { altViewsCalls += 1; }, [
    'viewMode', 'activeCategories', 'onlySignatureRoles', 'searchQuery', 'presentationIndex', 'showWorldEvents'
  ]);
  Store.subscribe(() => { appCalls += 1; }, ['viewMode']);
  Store.subscribe((snapshot) => {
    stageCalls += 1;
    assert.equal(typeof snapshot.focusYear, 'number');
  }, [
    'viewMode', 'focusYear', 'pixelsPerYear', 'fineZoom', 'panelScale',
    'activeCategories', 'onlySignatureRoles', 'searchQuery', 'selectedEventId', 'selectedWorldEventId', 'showWorldEvents'
  ]);

  for (let i = 1; i <= 30; i++) {
    Store.setState({ focusYear: 1930 + i * 0.5 });
  }

  assert.equal(stageCalls, 30);
  assert.equal(controlsCalls, 0);
  assert.equal(modalCalls, 0);
  assert.equal(altViewsCalls, 0);
  assert.equal(appCalls, 0);
  assert.equal(getEventsReads(), 0, 'clampPresentationIndex / getFilteredEvents should not run on focusYear updates');
});

test('Store.subscribe(fn) without keys stays backward-compatible and receives all updates', () => {
  const { Store } = loadStore();
  const seen = [];
  const unsubscribe = Store.subscribe((st) => {
    seen.push({ focusYear: st.focusYear, viewMode: st.viewMode });
  });

  Store.setState({ focusYear: 1945.5 });
  Store.setState({ viewMode: 'list' });
  unsubscribe();
  Store.setState({ viewMode: 'pinboard' });

  assert.equal(seen.length, 2);
  assert.equal(seen[0].focusYear, 1945.5);
  assert.equal(seen[1].viewMode, 'list');
});

test('Store.setState clamps presentationIndex only on filter or presentationIndex changes', () => {
  const { Store, getEventsReads, resetEventsReads } = loadStore({ trackEventsReads: true });

  const allCount = Store.getFilteredEvents().length;
  assert.ok(allCount > 10);

  Store.setState({ presentationIndex: allCount - 1 });
  assert.equal(Store.getState().presentationIndex, allCount - 1);

  resetEventsReads();
  Store.setState({ utilityOpen: true });
  assert.equal(getEventsReads(), 0);

  let presNotified = 0;
  Store.subscribe(() => { presNotified += 1; }, ['presentationIndex']);

  Store.setState({ onlySignatureRoles: true });
  const sigCount = Store.getFilteredEvents().length;
  assert.ok(sigCount < allCount);
  assert.equal(Store.getState().presentationIndex, sigCount - 1);
  assert.equal(presNotified, 1, 'clamped presentationIndex should notify presentationIndex subscribers');
});

test('Store.focusOnEvent routes post-filter presentationIndex update through key-tracked notification', () => {
  const { Store, DATA } = loadStore();
  const nonSigEvent = DATA.events.find((ev, i) => i > 0 && !ev.signatureRole);
  assert.ok(nonSigEvent, 'Expected at least one non-signature event at index > 0 in dataset');

  Store.setState({ onlySignatureRoles: true });

  let viewModeCalls = 0;
  let presCalls = 0;
  let utilityTabCalls = 0;

  Store.subscribe(() => { viewModeCalls += 1; }, ['viewMode']);
  Store.subscribe(() => { presCalls += 1; }, ['presentationIndex']);
  Store.subscribe(() => { utilityTabCalls += 1; }, ['utilityTab']);

  Store.focusOnEvent(nonSigEvent.id, true);

  assert.equal(viewModeCalls, 0);
  assert.equal(utilityTabCalls, 0);
  assert.ok(presCalls >= 1);
  assert.equal(Store.getState().selectedEventId, nonSigEvent.id);
  const filtered = Store.getFilteredEvents();
  const idx = filtered.findIndex((ev) => ev.id === nonSigEvent.id);
  assert.equal(Store.getState().presentationIndex, idx);
});

test('Store.notify skips cloneState when no subscriber matches changed keys', () => {
  const { Store } = loadStore();

  // Only watch viewMode; updating focusYear should match zero listeners
  let called = 0;
  Store.subscribe(() => { called += 1; }, ['viewMode']);

  // Track Set constructor calls (cloneState allocates `new Set(state.activeCategories)`)
  // Instead, verify via Set.prototype / spy on a fresh store where we count Set allocations
  const originalSet = globalThis.Set;
  let vmSetAllocations = 0;
  const dataCode = fs.readFileSync(path.join(ROOT_DIR, 'js/data.js'), 'utf8');
  const stateCode = fs.readFileSync(path.join(ROOT_DIR, 'js/state.js'), 'utf8');
  let counting = false;
  function TrackedSet(...args) {
    if (counting) vmSetAllocations += 1;
    return new originalSet(...args);
  }
  TrackedSet.prototype = originalSet.prototype;

  const sandbox = {
    console,
    Set: TrackedSet,
    Array,
    Number,
    Boolean,
    String,
    Math,
    isNaN,
    window: null
  };
  sandbox.window = sandbox;
  const ctx = vm.createContext(sandbox);
  vm.runInContext(dataCode, ctx);
  vm.runInContext(stateCode, ctx);

  const trackedStore = sandbox.BogartTimeline.Store;
  trackedStore.subscribe(() => { called += 1; }, ['viewMode']);

  counting = true;
  trackedStore.setState({ focusYear: 1948.25 });
  counting = false;

  assert.equal(called, 0);
  // Only 1 Set allocation is expected (changedKeys in setState); cloneState would add a 2nd Set(state.activeCategories)
  assert.equal(vmSetAllocations, 1, 'cloneState should be skipped when no listener matches');
});

test('World events state keys notify matching subscribers and maintain mutual exclusion with selectedEventId', () => {
  const { Store, DATA } = loadStore();
  assert.ok(Array.isArray(DATA.worldEvents) && DATA.worldEvents.length > 0);

  let worldToggleCalls = 0;
  let worldSelectCalls = 0;
  let eventSelectCalls = 0;
  let unrelatedCalls = 0;

  Store.subscribe(() => { worldToggleCalls += 1; }, ['showWorldEvents']);
  Store.subscribe(() => { worldSelectCalls += 1; }, ['selectedWorldEventId']);
  Store.subscribe(() => { eventSelectCalls += 1; }, ['selectedEventId']);
  Store.subscribe(() => { unrelatedCalls += 1; }, ['viewMode']);

  Store.setState({ showWorldEvents: false });
  assert.equal(worldToggleCalls, 1);
  assert.equal(worldSelectCalls, 0);
  assert.equal(eventSelectCalls, 0);
  assert.equal(unrelatedCalls, 0);

  const firstWorldId = DATA.worldEvents[0].id;
  const firstEventId = DATA.events[0].id;

  Store.setState({ selectedWorldEventId: firstWorldId });
  assert.equal(worldSelectCalls, 1);
  assert.equal(eventSelectCalls, 0);

  // Selecting a Bogart event clears selectedWorldEventId and notifies both keys
  Store.setState({ selectedEventId: firstEventId });
  assert.equal(Store.getState().selectedEventId, firstEventId);
  assert.equal(Store.getState().selectedWorldEventId, null);
  assert.equal(eventSelectCalls, 1);
  assert.equal(worldSelectCalls, 2);

  // Selecting a world event clears selectedEventId and notifies both keys
  Store.setState({ selectedWorldEventId: firstWorldId });
  assert.equal(Store.getState().selectedWorldEventId, firstWorldId);
  assert.equal(Store.getState().selectedEventId, null);
  assert.equal(worldSelectCalls, 3);
  assert.equal(eventSelectCalls, 2);
  assert.equal(unrelatedCalls, 0);
});
