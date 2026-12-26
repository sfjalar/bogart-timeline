import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const viewsJs = fs.readFileSync(path.join(root, 'js/views.js'), 'utf8');
const viewsCss = fs.readFileSync(path.join(root, 'css/views.css'), 'utf8');
const stageCss = fs.readFileSync(path.join(root, 'css/stage.css'), 'utf8');

test('js/views.js renders plain .pres-rail-card container with native button controls', () => {
  assert.doesNotMatch(
    viewsJs,
    /class="pres-rail-card"[^>]*role="button"/,
    '.pres-rail-card must not have role="button"'
  );
  assert.doesNotMatch(
    viewsJs,
    /class="pres-rail-card"[^>]*tabindex=/,
    '.pres-rail-card must not have tabindex'
  );
  assert.match(
    viewsJs,
    /<h4 class="pres-rail-title"><button type="button" class="pres-rail-jump" data-slide-jump="/,
    '.pres-rail-title must contain a native button.pres-rail-jump'
  );
  assert.match(
    viewsJs,
    /<button type="button" class="pres-rail-open" data-event-id="[^"]*" aria-label="Skoða nánar: /,
    '.pres-rail-open must be a native button with event title in aria-label'
  );
  assert.doesNotMatch(
    viewsJs,
    /getAttribute\('role'\)\s*===\s*'button'/,
    'wireEvents must not rely on a custom role="button" keydown handler'
  );
});

test('css/views.css enforces 24x24px minimum targets and offsets for rail controls', () => {
  assert.match(viewsCss, /\.pres-rail-node\s*\{[^}]*width:\s*24px;[^}]*height:\s*24px;[^}]*min-width:\s*24px;[^}]*min-height:\s*24px;/s);
  assert.match(viewsCss, /\.pres-rail-node\s*\{[^}]*right:\s*-12px;/s);
  assert.match(viewsCss, /\.pres-rail-item\.is-right\s+\.pres-rail-node\s*\{[^}]*left:\s*-12px;/s);
  assert.match(viewsCss, /\.pres-rail-jump\s*\{[^}]*min-width:\s*24px;[^}]*min-height:\s*24px;/s);
  assert.match(viewsCss, /\.pres-rail-open\s*\{[^}]*min-width:\s*24px;[^}]*min-height:\s*24px;/s);
  assert.match(viewsCss, /\.pres-rail-jump:focus-visible\s*\{/);
  assert.match(viewsCss, /\.pres-rail-open:focus-visible\s*\{/);
  assert.match(viewsCss, /@media\s*\(max-width:\s*680px\)[\s\S]*\.pres-rail-node[\s\S]*left:\s*4px;/);
});

test('css/stage.css preserves 24px minimum dimensions for .era-bar on compact viewports', () => {
  assert.match(stageCss, /\.era-bar\s*\{[^}]*height:\s*24px;[^}]*min-height:\s*24px;[^}]*min-width:\s*24px;/s);
  assert.doesNotMatch(
    stageCss,
    /@media\s*\(max-width:\s*980px\),\s*\(max-height:\s*760px\)[\s\S]*\.era-bar\s*\{\s*height:\s*20px;/,
    'compact media query must not shrink .era-bar to 20px'
  );
});
