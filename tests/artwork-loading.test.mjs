import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import vm from 'node:vm';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const ROOT_DIR = path.resolve(path.dirname(__filename), '..');

const RASTER_KEYS = [
  'maltese-falcon',
  'casablanca',
  'big-sleep',
  'sierra-madre',
  'key-largo',
  'african-queen',
  'bogart-portrait'
];

const SVG_KEYS = [
  'film',
  'life',
  'stage',
  'award',
  'bacall',
  'oscar',
  'navy',
  'broadway',
  'high-sierra',
  'caine-mutiny',
  'sabrina',
  'harder-they-fall'
];

function loadArtworkModule() {
  const code = fs.readFileSync(path.join(ROOT_DIR, 'js/artwork.js'), 'utf8');
  const sandbox = { window: {}, document: {} };
  sandbox.window = sandbox;
  vm.runInNewContext(code, sandbox, { filename: 'js/artwork.js' });
  return sandbox.BogartTimeline.Artwork;
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
    srv.on('error', reject);
  });
}

test('assets/images contains all 8 WebP files and zero PNG files', () => {
  const dir = path.join(ROOT_DIR, 'assets/images');
  const files = fs.readdirSync(dir);
  const pngs = files.filter((f) => f.toLowerCase().endsWith('.png'));
  assert.deepEqual(pngs, [], 'No PNG files should remain in assets/images/');

  const expectedWebps = ['backdrop-noir', ...RASTER_KEYS].map((k) => `${k}.webp`);
  for (const webp of expectedWebps) {
    assert.ok(files.includes(webp), `Expected ${webp} in assets/images/`);
    const stat = fs.statSync(path.join(dir, webp));
    assert.ok(stat.size > 0, `${webp} must be non-empty`);
  }
});

test('buildImgOrSvg defaults to loading="lazy", .webp src, intrinsic width/height, and SVG fallback', () => {
  const Artwork = loadArtworkModule();

  assert.equal(Artwork.getBackdropUrl(), 'assets/images/backdrop-noir.webp');

  for (const key of RASTER_KEYS) {
    const html = Artwork.getCardImageHtml({ title: 'Test', year: 1942, imageKey: key });
    assert.match(html, new RegExp(`src="assets/images/${key}\\.webp"`), `${key} should reference .webp`);
    assert.doesNotMatch(html, /\.png/i, `${key} must not reference .png`);
    assert.match(html, /loading="lazy"/, `${key} should default to loading="lazy"`);
    assert.doesNotMatch(html, /loading="eager"/, `${key} must not default to loading="eager"`);
    assert.match(html, /width="\d+"/, `${key} should emit intrinsic width`);
    assert.match(html, /height="\d+"/, `${key} should emit intrinsic height`);
    assert.match(html, /onerror="window\.BogartTimeline\.Artwork\.handleImgError\(this,&#39;/, `${key} should wire handleImgError`);
  }

  for (const key of SVG_KEYS) {
    const html = Artwork.getCardImageHtml({ title: 'Test', year: 1942, imageKey: key });
    assert.match(html, /^<svg\b/, `SVG key ${key} should render inline SVG`);
    assert.doesNotMatch(html, /<img\b/, `SVG key ${key} must not render an <img> tag`);
  }
});

test('opts.eager === true and getModalMediaHtml emit loading="eager"', () => {
  const Artwork = loadArtworkModule();
  const eagerHtml = Artwork.getCardImageHtml(
    { title: 'Casablanca', year: 1942, imageKey: 'casablanca' },
    { eager: true }
  );
  assert.match(eagerHtml, /loading="eager"/);
  assert.match(eagerHtml, /src="assets\/images\/casablanca\.webp"/);

  const modalHtml = Artwork.getModalMediaHtml({
    title: 'Casablanca',
    year: 1942,
    imageKey: 'casablanca'
  });
  assert.match(modalHtml, /loading="eager"/);
  assert.match(modalHtml, /src="assets\/images\/casablanca\.webp"/);
});

test('js/views.js removes eager from Pinboard and List while keeping Presentation eager', () => {
  const viewsSrc = fs.readFileSync(path.join(ROOT_DIR, 'js/views.js'), 'utf8');
  assert.doesNotMatch(
    viewsSrc,
    /getCardMedia\([^)]*view:\s*'pinboard'[^)]*eager:\s*true/,
    'renderPinboard must not pass eager: true'
  );
  assert.doesNotMatch(
    viewsSrc,
    /getCardMedia\([^)]*view:\s*'list'[^)]*eager:\s*true/,
    'renderList must not pass eager: true'
  );
  assert.match(
    viewsSrc,
    /getCardMedia\([^)]*view:\s*'presentation'[^)]*eager:\s*true/,
    'renderPresentation active slide must remain eager'
  );
});

test('css/stage.css references backdrop-noir.webp and no PNG paths', () => {
  const css = fs.readFileSync(path.join(ROOT_DIR, 'css/stage.css'), 'utf8');
  assert.match(css, /url\(['"]?\.\.\/assets\/images\/backdrop-noir\.webp['"]?\)/);
  assert.doesNotMatch(css, /\.png/i);
});

test('server.mjs serves .webp with Content-Type: image/webp and Cache-Control: public, max-age=3600', async () => {
  const port = await getFreePort();
  const proc = spawn(process.execPath, [path.join(ROOT_DIR, 'server.mjs')], {
    env: { ...process.env, PORT: String(port), HOST: '127.0.0.1' },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  try {
    const url = `http://127.0.0.1:${port}/assets/images/backdrop-noir.webp`;
    let res = null;
    for (let i = 0; i < 40; i++) {
      try {
        res = await fetch(url);
        if (res.ok) break;
      } catch {
        // retry while server starts
      }
      await new Promise((r) => setTimeout(r, 100));
    }
    assert.ok(res && res.ok, 'Server should respond 200 for backdrop-noir.webp');
    assert.equal(res.headers.get('content-type'), 'image/webp');
    assert.equal(res.headers.get('cache-control'), 'public, max-age=3600');
  } finally {
    proc.kill('SIGTERM');
  }
});
