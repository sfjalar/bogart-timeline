import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const ROOT_DIR = path.resolve(path.dirname(__filename));
const PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || '127.0.0.1';

const PUBLIC_FILES = new Set(['index.html']);
const PUBLIC_DIRS = new Set(['css', 'js', 'assets']);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

function sendText(res, statusCode, message) {
  res.writeHead(statusCode, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(message);
}

const server = http.createServer((req, res) => {
  const method = req.method || 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    sendText(res, 405, 'Method Not Allowed');
    return;
  }

  let reqPath = '/';
  try {
    const url = new URL(req.url || '/', `http://${HOST}:${PORT}`);
    reqPath = decodeURIComponent(url.pathname);
  } catch {
    sendText(res, 400, 'Bad Request');
    return;
  }

  if (reqPath.includes('\0')) {
    sendText(res, 400, 'Bad Request');
    return;
  }

  if (reqPath === '/') {
    reqPath = '/index.html';
  }

  const normalizedPath = reqPath.replace(/\\/g, '/');
  const rawSegments = normalizedPath.split('/').filter((segment) => segment.length > 0);
  if (rawSegments.some((segment) => segment.startsWith('.'))) {
    sendText(res, 403, 'Forbidden');
    return;
  }

  const relativePath = rawSegments.join('/');
  const resolvedPath = path.resolve(ROOT_DIR, relativePath);
  const normalizedRoot = ROOT_DIR.endsWith(path.sep) ? ROOT_DIR : `${ROOT_DIR}${path.sep}`;

  if (resolvedPath !== ROOT_DIR && !resolvedPath.startsWith(normalizedRoot)) {
    sendText(res, 403, 'Forbidden');
    return;
  }

  const resolvedRelative = path.relative(ROOT_DIR, resolvedPath);
  const resolvedSegments = resolvedRelative.split(path.sep).filter((segment) => segment.length > 0);
  if (resolvedSegments.some((segment) => segment.startsWith('.'))) {
    sendText(res, 403, 'Forbidden');
    return;
  }

  const isAllowedPublicAsset =
    (resolvedSegments.length === 1 && PUBLIC_FILES.has(resolvedSegments[0])) ||
    (resolvedSegments.length >= 2 && PUBLIC_DIRS.has(resolvedSegments[0]));

  if (!isAllowedPublicAsset) {
    sendText(res, 404, 'Not Found');
    return;
  }

  fs.stat(resolvedPath, (statErr, stats) => {
    if (statErr) {
      sendText(res, 404, 'Not Found');
      return;
    }

    const filePath = stats.isDirectory() ? path.join(resolvedPath, 'index.html') : resolvedPath;
    if (!filePath.startsWith(normalizedRoot)) {
      sendText(res, 403, 'Forbidden');
      return;
    }

    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        sendText(res, 404, 'Not Found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': ext === '.webp' || ext === '.png' || ext === '.svg' || ext === '.woff2'
          ? 'public, max-age=3600'
          : 'no-cache'
      });

      if (method === 'HEAD') {
        res.end();
      } else {
        res.end(data);
      }
    });
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Humphrey Bogart tímalína keyrir á http://${HOST}:${PORT}`);
});
