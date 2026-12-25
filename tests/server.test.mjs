import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { createStaticServer } from '../server.mjs';

const __filename = fileURLToPath(import.meta.url);
const ROOT_DIR = path.resolve(path.dirname(__filename), '..');

function startServer(options = {}) {
  return new Promise((resolve, reject) => {
    const server = createStaticServer(options);
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, port });
    });
  });
}

function closeServer(server) {
  return new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
    if (typeof server.closeAllConnections === 'function') {
      server.closeAllConnections();
    }
  });
}

function requestRaw(port, { method = 'GET', reqPath = '/', headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        host: '127.0.0.1',
        port,
        method,
        path: reqPath,
        headers
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks)
          });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

test('serves text assets with Brotli compression when br is accepted', async (t) => {
  const { server, port } = await startServer();
  t.after(() => closeServer(server));

  const diskBytes = fs.readFileSync(path.join(ROOT_DIR, 'js/data.js'));
  const res = await requestRaw(port, {
    reqPath: '/js/data.js',
    headers: { 'Accept-Encoding': 'gzip, deflate, br' }
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.headers['content-type'], 'application/javascript; charset=utf-8');
  assert.equal(res.headers['content-encoding'], 'br');
  assert.equal(res.headers['vary'], 'Accept-Encoding');
  assert.equal(res.headers['cache-control'], 'no-cache');
  assert.equal(res.headers['content-length'], undefined);
  assert.match(res.headers['etag'], /^W\/"[0-9a-f]+-[0-9a-f]+"$/);
  assert.ok(res.headers['last-modified']);

  const decompressed = zlib.brotliDecompressSync(res.body);
  assert.deepEqual(decompressed, diskBytes);
  assert.ok(res.body.length < diskBytes.length, 'Brotli payload should be smaller than raw file');
});

test('serves text assets with gzip compression when br is not accepted or q=0', async (t) => {
  const { server, port } = await startServer();
  t.after(() => closeServer(server));

  const diskBytes = fs.readFileSync(path.join(ROOT_DIR, 'index.html'));

  for (const acceptEncoding of ['gzip, deflate', 'br;q=0, gzip;q=1']) {
    const res = await requestRaw(port, {
      reqPath: '/',
      headers: { 'Accept-Encoding': acceptEncoding }
    });

    assert.equal(res.statusCode, 200);
    assert.equal(res.headers['content-type'], 'text/html; charset=utf-8');
    assert.equal(res.headers['content-encoding'], 'gzip');
    assert.equal(res.headers['vary'], 'Accept-Encoding');
    assert.equal(res.headers['content-length'], undefined);

    const decompressed = zlib.gunzipSync(res.body);
    assert.deepEqual(decompressed, diskBytes);
    assert.ok(res.body.length < diskBytes.length, 'gzip payload should be smaller than raw file');
  }
});

test('serves uncompressed text assets with Content-Length when identity or no Accept-Encoding is sent', async (t) => {
  const { server, port } = await startServer();
  t.after(() => closeServer(server));

  const diskBytes = fs.readFileSync(path.join(ROOT_DIR, 'css/stage.css'));
  const res = await requestRaw(port, {
    reqPath: '/css/stage.css',
    headers: { 'Accept-Encoding': 'identity' }
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.headers['content-type'], 'text/css; charset=utf-8');
  assert.equal(res.headers['content-encoding'], undefined);
  assert.equal(res.headers['vary'], 'Accept-Encoding');
  assert.equal(res.headers['content-length'], String(diskBytes.length));
  assert.deepEqual(res.body, diskBytes);
});

test('streams binary image files uncompressed without Content-Encoding or Vary', async (t) => {
  const { server, port } = await startServer();
  t.after(() => closeServer(server));

  const webpPath = path.join(ROOT_DIR, 'assets/images/backdrop-noir.webp');
  const webpBytes = fs.readFileSync(webpPath);

  const webpRes = await requestRaw(port, {
    reqPath: '/assets/images/backdrop-noir.webp',
    headers: { 'Accept-Encoding': 'br, gzip' }
  });

  assert.equal(webpRes.statusCode, 200);
  assert.equal(webpRes.headers['content-type'], 'image/webp');
  assert.equal(webpRes.headers['cache-control'], 'public, max-age=3600');
  assert.equal(webpRes.headers['content-encoding'], undefined);
  assert.equal(webpRes.headers['vary'], undefined);
  assert.equal(webpRes.headers['content-length'], String(webpBytes.length));
  assert.match(webpRes.headers['etag'], /^W\/"[0-9a-f]+-[0-9a-f]+"$/);
  assert.deepEqual(webpRes.body, webpBytes);

  // Also verify .png files are streamed uncompressed using a temporary root fixture
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bogart-server-png-'));
  t.after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));

  const pngDir = path.join(tmpDir, 'assets', 'images');
  fs.mkdirSync(pngDir, { recursive: true });
  const pngPayload = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x01, 0x02, 0x03]);
  fs.writeFileSync(path.join(pngDir, 'sample.png'), pngPayload);

  const fixture = await startServer({ rootDir: tmpDir });
  t.after(() => closeServer(fixture.server));

  const pngRes = await requestRaw(fixture.port, {
    reqPath: '/assets/images/sample.png',
    headers: { 'Accept-Encoding': 'br, gzip' }
  });

  assert.equal(pngRes.statusCode, 200);
  assert.equal(pngRes.headers['content-type'], 'image/png');
  assert.equal(pngRes.headers['cache-control'], 'public, max-age=3600');
  assert.equal(pngRes.headers['content-encoding'], undefined);
  assert.equal(pngRes.headers['vary'], undefined);
  assert.equal(pngRes.headers['content-length'], String(pngPayload.length));
  assert.deepEqual(pngRes.body, pngPayload);
});

test('supports 304 Not Modified revalidation with If-None-Match and If-Modified-Since', async (t) => {
  const { server, port } = await startServer();
  t.after(() => closeServer(server));

  const initial = await requestRaw(port, {
    reqPath: '/js/data.js',
    headers: { 'Accept-Encoding': 'br' }
  });
  assert.equal(initial.statusCode, 200);
  const etag = initial.headers['etag'];
  const lastModified = initial.headers['last-modified'];
  assert.ok(etag);
  assert.ok(lastModified);

  // Exact weak ETag match -> 304
  const etag304 = await requestRaw(port, {
    reqPath: '/js/data.js',
    headers: { 'If-None-Match': etag }
  });
  assert.equal(etag304.statusCode, 304);
  assert.equal(etag304.body.length, 0);
  assert.equal(etag304.headers['etag'], etag);
  assert.equal(etag304.headers['last-modified'], lastModified);
  assert.equal(etag304.headers['cache-control'], 'no-cache');
  assert.equal(etag304.headers['vary'], 'Accept-Encoding');

  // Comma-separated list and wildcard -> 304
  const list304 = await requestRaw(port, {
    reqPath: '/js/data.js',
    headers: { 'If-None-Match': `"other", ${etag}` }
  });
  assert.equal(list304.statusCode, 304);

  const wildcard304 = await requestRaw(port, {
    reqPath: '/js/data.js',
    headers: { 'If-None-Match': '*' }
  });
  assert.equal(wildcard304.statusCode, 304);

  // If-None-Match mismatch takes precedence over matching If-Modified-Since -> 200
  const mismatch200 = await requestRaw(port, {
    reqPath: '/js/data.js',
    headers: {
      'If-None-Match': 'W/"stale-etag"',
      'If-Modified-Since': lastModified
    }
  });
  assert.equal(mismatch200.statusCode, 200);
  assert.ok(mismatch200.body.length > 0);

  // If-Modified-Since exact match -> 304
  const ims304 = await requestRaw(port, {
    reqPath: '/js/data.js',
    headers: { 'If-Modified-Since': lastModified }
  });
  assert.equal(ims304.statusCode, 304);
  assert.equal(ims304.body.length, 0);

  // If-Modified-Since older date -> 200
  const ims200 = await requestRaw(port, {
    reqPath: '/js/data.js',
    headers: { 'If-Modified-Since': 'Wed, 01 Jan 2020 00:00:00 GMT' }
  });
  assert.equal(ims200.statusCode, 200);
  assert.ok(ims200.body.length > 0);
});

test('handles HEAD requests with headers and empty body without streaming file contents', async (t) => {
  const { server, port } = await startServer();
  t.after(() => closeServer(server));

  const headText = await requestRaw(port, {
    method: 'HEAD',
    reqPath: '/js/data.js',
    headers: { 'Accept-Encoding': 'br' }
  });
  assert.equal(headText.statusCode, 200);
  assert.equal(headText.body.length, 0);
  assert.equal(headText.headers['content-type'], 'application/javascript; charset=utf-8');
  assert.equal(headText.headers['content-encoding'], 'br');
  assert.equal(headText.headers['vary'], 'Accept-Encoding');
  assert.equal(headText.headers['content-length'], undefined);
  assert.ok(headText.headers['etag']);
  assert.ok(headText.headers['last-modified']);

  const webpSize = fs.statSync(path.join(ROOT_DIR, 'assets/images/backdrop-noir.webp')).size;
  const headBin = await requestRaw(port, {
    method: 'HEAD',
    reqPath: '/assets/images/backdrop-noir.webp',
    headers: { 'Accept-Encoding': 'br, gzip' }
  });
  assert.equal(headBin.statusCode, 200);
  assert.equal(headBin.body.length, 0);
  assert.equal(headBin.headers['content-type'], 'image/webp');
  assert.equal(headBin.headers['content-encoding'], undefined);
  assert.equal(headBin.headers['content-length'], String(webpSize));

  const head304 = await requestRaw(port, {
    method: 'HEAD',
    reqPath: '/js/data.js',
    headers: { 'If-None-Match': headText.headers['etag'] }
  });
  assert.equal(head304.statusCode, 304);
  assert.equal(head304.body.length, 0);
});

test('re-stats directory index.html and returns 404 when directory has no index.html', async (t) => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bogart-server-dir-'));
  t.after(() => fs.rmSync(tmpDir, { recursive: true, force: true }));

  const subDir = path.join(tmpDir, 'assets', 'gallery');
  const emptyDir = path.join(tmpDir, 'assets', 'empty');
  fs.mkdirSync(subDir, { recursive: true });
  fs.mkdirSync(emptyDir, { recursive: true });

  const htmlContent = '<!doctype html><html><body>Gallery</body></html>';
  const indexPath = path.join(subDir, 'index.html');
  fs.writeFileSync(indexPath, htmlContent);
  const indexStats = fs.statSync(indexPath);

  const { server, port } = await startServer({ rootDir: tmpDir });
  t.after(() => closeServer(server));

  const dirRes = await requestRaw(port, {
    reqPath: '/assets/gallery',
    headers: { 'Accept-Encoding': 'identity' }
  });
  assert.equal(dirRes.statusCode, 200);
  assert.equal(dirRes.headers['content-type'], 'text/html; charset=utf-8');
  assert.equal(dirRes.headers['content-length'], String(indexStats.size));
  assert.equal(dirRes.headers['last-modified'], indexStats.mtime.toUTCString());
  assert.equal(dirRes.body.toString('utf8'), htmlContent);

  const emptyRes = await requestRaw(port, { reqPath: '/assets/empty' });
  assert.equal(emptyRes.statusCode, 404);
});

test('returns 400, 403, 404, and 405 for invalid, forbidden, missing, and unsupported requests', async (t) => {
  const { server, port } = await startServer();
  t.after(() => closeServer(server));

  // 400 Bad Request: malformed URI encoding and null byte
  const badEncoding = await requestRaw(port, { reqPath: '/%E0%A4%A' });
  assert.equal(badEncoding.statusCode, 400);

  const nullByte = await requestRaw(port, { reqPath: '/index.html%00' });
  assert.equal(nullByte.statusCode, 400);

  // 403 Forbidden: dotfiles and percent-encoded traversal attempts
  const dotFile = await requestRaw(port, { reqPath: '/.git/config' });
  assert.equal(dotFile.statusCode, 403);

  const traversal = await requestRaw(port, { reqPath: '/js/..%2f..%2fetc/passwd' });
  assert.equal(traversal.statusCode, 403);

  // 404 Not Found: non-existent asset and non-public root file
  const missing = await requestRaw(port, { reqPath: '/js/nonexistent.js' });
  assert.equal(missing.statusCode, 404);

  const privateFile = await requestRaw(port, { reqPath: '/server.mjs' });
  assert.equal(privateFile.statusCode, 404);

  // 405 Method Not Allowed
  const postRes = await requestRaw(port, { method: 'POST', reqPath: '/index.html' });
  assert.equal(postRes.statusCode, 405);
});
