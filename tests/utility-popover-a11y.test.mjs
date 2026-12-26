import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const controlsSrc = fs.readFileSync(path.join(ROOT_DIR, 'js/controls.js'), 'utf8');
const modalControlsCss = fs.readFileSync(path.join(ROOT_DIR, 'css/modal-controls.css'), 'utf8');

test('utility popover zoom sliders and search input have explicit <label for> bindings', () => {
  assert.match(controlsSrc, /<label\s+for="range-ppy">Tímakvarði<\/label>/);
  assert.match(controlsSrc, /<label\s+for="range-fine">Fínstilling<\/label>/);
  assert.match(controlsSrc, /<label\s+for="range-panel">Spjaldstærð<\/label>/);
  assert.doesNotMatch(controlsSrc, /class="util-slider-head"><strong>/);

  assert.match(
    controlsSrc,
    /<label[^>]*for="util-search-input"[^>]*>[^<]+<\/label>/,
    'Expected a visible <label for="util-search-input"> inside #util-search-form'
  );
});

test('utility popover tablist and tabpanels implement complete WAI-ARIA wiring and roving tabindex', () => {
  assert.match(controlsSrc, /<div class="util-tabs" role="tablist" aria-label="[^"]+">/);

  const tabs = [
    { key: 'zoom', tabId: 'util-tab-zoom', panelId: 'util-panel-zoom', selected: 'true', tabindex: '0' },
    { key: 'search', tabId: 'util-tab-search', panelId: 'util-panel-search', selected: 'false', tabindex: '-1' },
    { key: 'categories', tabId: 'util-tab-categories', panelId: 'util-panel-categories', selected: 'false', tabindex: '-1' }
  ];

  for (const t of tabs) {
    const tabPattern = new RegExp(
      `id="${t.tabId}"[^>]*role="tab"[^>]*data-util-tab="${t.key}"[^>]*aria-controls="${t.panelId}"[^>]*aria-selected="${t.selected}"[^>]*tabindex="${t.tabindex}"`
    );
    assert.match(controlsSrc, tabPattern, `Expected tab ${t.tabId} to have matching ARIA attributes and initial tabindex`);

    const panelPattern = new RegExp(
      `id="${t.panelId}"[^>]*data-util-panel="${t.key}"[^>]*role="tabpanel"[^>]*aria-labelledby="${t.tabId}"`
    );
    assert.match(controlsSrc, panelPattern, `Expected tabpanel ${t.panelId} to reference ${t.tabId} via aria-labelledby`);
  }

  assert.match(
    controlsSrc,
    /btn\.setAttribute\('tabindex',\s*isSelected \? '0' : '-1'\)/,
    'Expected render() to keep roving tabindex synchronized with aria-selected'
  );
});

test('utility popover tablist handles ArrowRight, ArrowLeft, Home, End and stops propagation', () => {
  assert.match(controlsSrc, /tabListEl\.addEventListener\('keydown'/);
  assert.match(controlsSrc, /ev\.key === 'ArrowRight'/);
  assert.match(controlsSrc, /ev\.key === 'ArrowLeft'/);
  assert.match(controlsSrc, /ev\.key === 'Home'/);
  assert.match(controlsSrc, /ev\.key === 'End'/);
  assert.match(controlsSrc, /ev\.preventDefault\(\)/);
  assert.match(controlsSrc, /ev\.stopPropagation\(\)/);
});

test('modal-controls.css styles .util-slider-head label instead of strong and styles .util-search-label', () => {
  assert.match(modalControlsCss, /\.util-slider-head\s+label\s*\{/);
  assert.doesNotMatch(modalControlsCss, /\.util-slider-head\s+strong\s*\{/);
  assert.match(modalControlsCss, /\.util-search-label\s*\{/);
});
