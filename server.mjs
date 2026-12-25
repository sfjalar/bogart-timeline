import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { pipeline } from 'node:stream';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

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

const COMPRESSIBLE_EXTENSIONS = new Set([
  '.html',
  '.css',
  '.js',
  '.mjs',
  '.json',
  '.svg'
]);

function sendText(res, statusCode, message) {
  res.writeHead(statusCode, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(message);
}

function buildWeakEtag(stats) {
  return `W/"${stats.size.toString(16)}-${Math.trunc(stats.mtimeMs).toString(16)}"`;
}

function stripWeakPrefix(tag) {
  return tag.startsWith('W/') ? tag.slice(2) : tag;
}

function matchesIfNoneMatch(headerValue, etag) {
  const trimmed = headerValue.trim();
  if (trimmed === '*') {
    return true;
  }

  const target = stripWeakPrefix(etag);
  const candidates = trimmed.split(',');
  for (const rawCandidate of candidates) {
    const candidate = rawCandidate.trim();
    if (!candidate) continue;
    if (candidate === '*' || stripWeakPrefix(candidate) === target) {
      return true;
    }
  }
  return false;
}

function isNotModified(req, etag, lastModified) {
  const ifNoneMatch = req.headers['if-none-match'];
  if (typeof ifNoneMatch === 'string' && ifNoneMatch.trim().length > 0) {
    return matchesIfNoneMatch(ifNoneMatch, etag);
  }

  const ifModifiedSince = req.headers['if-modified-since'];
  if (typeof ifModifiedSince === 'string' && ifModifiedSince.trim().length > 0) {
    const sinceMs = Date.parse(ifModifiedSince);
    const resourceMs = Date.parse(lastModified);
    if (!Number.isNaN(sinceMs) && !Number.isNaN(resourceMs)) {
      return resourceMs <= sinceMs;
    }
  }

  return false;
}

function selectEncoding(acceptEncodingHeader) {
  if (typeof acceptEncodingHeader !== 'string' || acceptEncodingHeader.trim().length === 0) {
    return null;
  }

  let brQ = 0;
  let gzipQ = 0;

  for (const part of acceptEncodingHeader.split(',')) {
    const segments = part.trim().split(';');
    const coding = segments[0].trim().toLowerCase();
    if (coding !== 'br' && coding !== 'gzip') {
      continue;
    }

    let q = 1;
    for (let i = 1; i < segments.length; i++) {
      const param = segments[i].trim().toLowerCase();
      if (param.startsWith('q=')) {
        const parsed = Number.parseFloat(param.slice(2));
        if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 1) {
          q = parsed;
        } else {
          q = 0;
        }
      }
    }

    if (coding === 'br' && q > brQ) {
      brQ = q;
    } else if (coding === 'gzip' && q > gzipQ) {
      gzipQ = q;
    }
  }

  if (brQ === 0 && gzipQ === 0) {
    return null;
  }
  return brQ >= gzipQ ? 'br' : 'gzip';
}

function serveFile(req, res, method, filePath, fileStats) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const cacheControl =
    ext === '.webp' || ext === '.png' || ext === '.svg' || ext === '.woff2'
      ? 'public, max-age=3600'
      : 'no-cache';
  const isCompressible = COMPRESSIBLE_EXTENSIONS.has(ext);
  const etag = buildWeakEtag(fileStats);
  const lastModified = fileStats.mtime.toUTCString();

  if (isNotModified(req, etag, lastModified)) {
    const notModifiedHeaders = {
      'Cache-Control': cacheControl,
      ETag: etag,
      'Last-Modified': lastModified
    };
    if (isCompressible) {
      notModifiedHeaders.Vary = 'Accept-Encoding';
    }
    res.writeHead(304, notModifiedHeaders);
    res.end();
    return;
  }

  const encoding = isCompressible ? selectEncoding(req.headers['accept-encoding']) : null;
  const headers = {
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
    ETag: etag,
    'Last-Modified': lastModified
  };

  if (isCompressible) {
    headers.Vary = 'Accept-Encoding';
  }

  if (encoding) {
    headers['Content-Encoding'] = encoding;
  } else {
    headers['Content-Length'] = String(fileStats.size);
  }

  if (method === 'HEAD') {
    res.writeHead(200, headers);
    res.end();
    return;
  }

  const fileStream = fs.createReadStream(filePath);
  let compressor = null;
  let started = false;

  res.once('close', () => {
    if (!res.writableEnded) {
      fileStream.destroy();
      if (compressor) {
        compressor.destroy();
      }
    }
  });

  fileStream.once('error', (err) => {
    if (started) return;
    if (!res.headersSent) {
      if (err && (err.code === 'ENOENT' || err.code === 'EISDIR')) {
        sendText(res, 404, 'Not Found');
      } else {
        sendText(res, 500, 'Internal Server Error');
      }
    } else if (!res.destroyed) {
      res.destroy();
    }
  });

  fileStream.once('open', () => {
    started = true;
    if (res.destroyed) {
      fileStream.destroy();
      return;
    }

    res.writeHead(200, headers);

    const streams = [fileStream];
    if (encoding === 'br') {
      compressor = zlib.createBrotliCompress();
      streams.push(compressor);
    } else if (encoding === 'gzip') {
      compressor = zlib.createGzip();
      streams.push(compressor);
    }
    streams.push(res);

    pipeline(streams, (pipeErr) => {
      if (pipeErr) {
        fileStream.destroy();
        if (compressor) {
          compressor.destroy();
        }
        if (!res.headersSent) {
          sendText(res, 500, 'Internal Server Error');
        } else if (!res.destroyed) {
          res.destroy();
        }
      }
    });
  });
}

export function createStaticServer({ rootDir = ROOT_DIR, host = HOST, port = PORT } = {}) {
  const resolvedRoot = path.resolve(rootDir);
  const normalizedRoot = resolvedRoot.endsWith(path.sep) ? resolvedRoot : `${resolvedRoot}${path.sep}`;

  return http.createServer((req, res) => {
    const method = req.method || 'GET';
    if (method !== 'GET' && method !== 'HEAD') {
      sendText(res, 405, 'Method Not Allowed');
      return;
    }

    let reqPath = '/';
    try {
      const url = new URL(req.url || '/', `http://${host}:${port}`);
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
    const resolvedPath = path.resolve(resolvedRoot, relativePath);

    if (resolvedPath !== resolvedRoot && !resolvedPath.startsWith(normalizedRoot)) {
      sendText(res, 403, 'Forbidden');
      return;
    }

    const resolvedRelative = path.relative(resolvedRoot, resolvedPath);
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

      if (stats.isDirectory()) {
        const indexPath = path.join(resolvedPath, 'index.html');
        if (!indexPath.startsWith(normalizedRoot)) {
          sendText(res, 403, 'Forbidden');
          return;
        }

        fs.stat(indexPath, (indexStatErr, indexStats) => {
          if (indexStatErr || !indexStats.isFile()) {
            sendText(res, 404, 'Not Found');
            return;
          }
          serveFile(req, res, method, indexPath, indexStats);
        });
        return;
      }

      if (!stats.isFile()) {
        sendText(res, 404, 'Not Found');
        return;
      }

      serveFile(req, res, method, resolvedPath, stats);
    });
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const server = createStaticServer();
  server.listen(PORT, HOST, () => {
    console.log(`Humphrey Bogart tímalína keyrir á http://${HOST}:${PORT}`);
  });
}
