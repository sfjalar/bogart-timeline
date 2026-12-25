#!/usr/bin/env node
/**
 * Repeatable headless-Chromium CDP network benchmark for bogart-timeline.
 * Zero external dependencies — uses Node built-ins and /usr/bin/google-chrome.
 *
 * Usage:
 *   node scripts/benchmark-images.mjs [--chrome /path/to/chrome] [--save /tmp/out.json]
 */

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const ROOT_DIR = path.resolve(path.dirname(__filename), '..');

function parseArgs(argv) {
  const opts = {
    chrome: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    save: null,
    viewportW: 1440,
    viewportH: 900
  };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--chrome' && argv[i + 1]) opts.chrome = argv[++i];
    else if (argv[i] === '--save' && argv[i + 1]) opts.save = argv[++i];
  }
  return opts;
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

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForHttp(url, timeoutMs = 10000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
    } catch {
      // retry
    }
    await sleep(100);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (event) => {
      const msg = JSON.parse(String(event.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method && this.listeners.has(msg.method)) {
        for (const fn of this.listeners.get(msg.method)) fn(msg.params);
      }
    });
  }

  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close() {
    try {
      this.ws.close();
    } catch {
      // ignore
    }
  }
}

async function runBenchmark() {
  const opts = parseArgs(process.argv.slice(2));
  const serverPort = await getFreePort();
  const cdpPort = await getFreePort();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bogart-bench-'));

  const serverProc = spawn(process.execPath, [path.join(ROOT_DIR, 'server.mjs')], {
    env: { ...process.env, PORT: String(serverPort), HOST: '127.0.0.1' },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  let chromeProc = null;
  let cdp = null;

  try {
    const baseUrl = `http://127.0.0.1:${serverPort}`;
    await waitForHttp(`${baseUrl}/index.html`);

    chromeProc = spawn(
      opts.chrome,
      [
        '--headless=new',
        '--no-sandbox',
        '--disable-gpu',
        '--disable-dev-shm-usage',
        `--remote-debugging-port=${cdpPort}`,
        `--user-data-dir=${userDataDir}`,
        `--window-size=${opts.viewportW},${opts.viewportH}`,
        'about:blank'
      ],
      { stdio: ['ignore', 'ignore', 'pipe'] }
    );

    const versionRes = await waitForHttp(`http://127.0.0.1:${cdpPort}/json/list`);
    const targets = await versionRes.json();
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    if (!pageTarget?.webSocketDebuggerUrl) {
      throw new Error('Could not find Chrome page target for CDP');
    }

    cdp = new CDPClient(pageTarget.webSocketDebuggerUrl);
    await cdp.ready;

    await cdp.send('Page.enable');
    await cdp.send('Network.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: opts.viewportW,
      height: opts.viewportH,
      deviceScaleFactor: 1,
      mobile: false
    });

    const requests = new Map();
    cdp.on('Network.requestWillBeSent', (params) => {
      requests.set(params.requestId, {
        url: params.request.url,
        type: params.type || 'Other',
        status: null,
        mimeType: null,
        encodedDataLength: 0,
        finished: false,
        failed: false
      });
    });

    cdp.on('Network.responseReceived', (params) => {
      const rec = requests.get(params.requestId);
      if (rec) {
        rec.status = params.response.status;
        rec.mimeType = params.response.mimeType;
        rec.type = params.type || rec.type;
      }
    });

    cdp.on('Network.loadingFinished', (params) => {
      const rec = requests.get(params.requestId);
      if (rec) {
        rec.encodedDataLength = params.encodedDataLength || 0;
        rec.finished = true;
      }
    });

    cdp.on('Network.loadingFailed', (params) => {
      const rec = requests.get(params.requestId);
      if (rec) {
        rec.failed = true;
        rec.errorText = params.errorText;
      }
    });

    let loadEventResolve;
    const loadEventPromise = new Promise((r) => {
      loadEventResolve = r;
    });
    cdp.on('Page.loadEventFired', () => loadEventResolve());

    const navStart = performance.now();
    await cdp.send('Page.navigate', { url: `${baseUrl}/` });
    await loadEventPromise;
    const loadMs = Math.round((performance.now() - navStart) * 100) / 100;

    // Allow any deferred layout/RAF image triggers to settle
    await sleep(800);

    const domEval = await cdp.send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const imgs = Array.from(document.querySelectorAll('img'));
        const eagerImgs = imgs.filter(i => i.getAttribute('loading') === 'eager');
        const lazyImgs = imgs.filter(i => i.getAttribute('loading') === 'lazy');
        const visibleImgs = imgs.filter(i => {
          const r = i.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && r.right > 0 && r.left < window.innerWidth;
        });
        const brokenVisible = visibleImgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src'));
        return {
          totalImgTags: imgs.length,
          eagerImgCount: eagerImgs.length,
          lazyImgCount: lazyImgs.length,
          visibleImgCount: visibleImgs.length,
          visibleImgSrcs: visibleImgs.map(i => i.getAttribute('src')),
          brokenVisible
        };
      })()`
    });

    const localRequests = Array.from(requests.values()).filter((r) => r.url.startsWith(baseUrl));
    const imageRequests = localRequests.filter(
      (r) => r.type === 'Image' || /\.(png|webp|jpe?g|gif|svg)(\?|$)/i.test(r.url)
    );

    const totalBytes = localRequests.reduce((sum, r) => sum + r.encodedDataLength, 0);
    const imageBytes = imageRequests.reduce((sum, r) => sum + r.encodedDataLength, 0);

    const result = {
      viewport: `${opts.viewportW}x${opts.viewportH}`,
      coldLoadMs: loadMs,
      totalLocalRequests: localRequests.length,
      totalLocalBytes: totalBytes,
      imageRequestCount: imageRequests.length,
      imageBytes,
      imageFiles: imageRequests.map((r) => ({
        path: new URL(r.url).pathname,
        mimeType: r.mimeType,
        bytes: r.encodedDataLength
      })),
      dom: domEval.result.value
    };

    if (opts.save) {
      fs.writeFileSync(opts.save, JSON.stringify(result, null, 2));
    }

    console.log(JSON.stringify(result, null, 2));
  } finally {
    if (cdp) cdp.close();
    if (chromeProc) chromeProc.kill('SIGTERM');
    serverProc.kill('SIGTERM');
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 3 });
    } catch {
      // ignore temp cleanup race with Chrome shutdown
    }
  }
}

runBenchmark().catch((err) => {
  console.error(err);
  process.exit(1);
});
