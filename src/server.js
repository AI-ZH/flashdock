'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { pipeline } = require('stream');
const { Transform } = require('stream');
const { spawn } = require('child_process');

const { Store, randomId, MAX_TEXT_LENGTH } = require('./store');
const { getLanAddresses, platformLabel, deviceName } = require('./net');
const qr = require('./qr');
const pkg = require('../package.json');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const STATIC_FILES = new Set([
  'favicon.svg', 'app.js', 'app.css', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  // phone-to-phone direct transfer (WebRTC + QR handshake), also hosted on GitHub Pages
  'direct.html', 'direct.css', 'direct.js', 'jsQR.js', 'qr.js', 'direct-codec.js',
]);
// Static assets that live in src/ rather than public/ (shared with the browser bundle).
const ASSET_SOURCES = {
  'qr.js': path.join(__dirname, 'qr.js'),
  'direct-codec.js': path.join(__dirname, 'direct-codec.js'),
};
const STATIC_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const CSP =
  "default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'";

// Types that are safe to render inline in the browser on this origin.
const INLINE_SAFE = new Set([
  'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif', 'image/bmp',
  'video/mp4', 'video/webm', 'video/quicktime', 'video/ogg',
  'audio/mpeg', 'audio/mp4', 'audio/aac', 'audio/ogg', 'audio/wav', 'audio/webm', 'audio/flac',
  'application/pdf',
]);


// Browsers sometimes report an empty type (e.g. drag & drop from some apps).
// Infer a usable MIME from the extension so inline previews and downloads behave.
const EXT_MIME = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif', bmp: 'image/bmp',
  svg: 'image/svg+xml', heic: 'image/heic', ico: 'image/x-icon',
  mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', mkv: 'video/x-matroska', avi: 'video/x-msvideo', '3gp': 'video/3gpp',
  mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', flac: 'audio/flac', ogg: 'audio/ogg', opus: 'audio/ogg', amr: 'audio/amr',
  pdf: 'application/pdf', zip: 'application/zip', rar: 'application/vnd.rar', '7z': 'application/x-7z-compressed',
  txt: 'text/plain', md: 'text/markdown', csv: 'text/csv', html: 'text/html', htm: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json',
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  apk: 'application/vnd.android.package-archive',
};
function normalizeMime(name, mime) {
  const m = String(mime || '').toLowerCase().trim();
  if (m && m !== 'application/octet-stream') return m.slice(0, 120);
  const ext = path.extname(String(name || '')).slice(1).toLowerCase();
  return EXT_MIME[ext] || 'application/octet-stream';
}

function newToken() {
  return crypto.randomBytes(16).toString('hex');
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false;
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

function displayHome(p) {
  const home = os.homedir();
  if (home && (p === home || p.startsWith(home + path.sep))) return '~' + p.slice(home.length);
  return p;
}

function guessDevice(ua = '') {
  if (/iPhone/i.test(ua)) return 'iPhone';
  if (/iPad/i.test(ua)) return 'iPad';
  if (/Android/i.test(ua)) return 'Android 手机';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'Mac';
  if (/Windows/i.test(ua)) return 'Windows 电脑';
  if (/Linux/i.test(ua)) return 'Linux 电脑';
  return '未知设备';
}

function readBody(req, limit = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(Object.assign(new Error('payload too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

function createFlashDock(options = {}) {
  const store = new Store(options);
  const device = {
    name: (options.deviceName || deviceName()).slice(0, 60),
    platform: platformLabel(),
  };
  let token = options.token || newToken();
  let port = options.port || 4321;
  let maxSize = options.maxSize || 0;
  const onTokenChange = typeof options.onTokenChange === 'function' ? options.onTokenChange : () => {};

  // ---------- static assets (cached in memory, re-read when mtime changes) ----------
  // Compiled single-file binaries embed the public/ folder via scripts/embed-assets.js.
  let embeddedAssets = null;
  try {
    embeddedAssets = require('./embedded-assets');
  } catch {
    embeddedAssets = null;
  }
  const assetCache = new Map();
  function readAsset(rel) {
    if (embeddedAssets && embeddedAssets[rel]) return Buffer.from(embeddedAssets[rel], 'base64');
    const file = ASSET_SOURCES[rel] || path.join(PUBLIC_DIR, rel);
    try {
      const st = fs.statSync(file);
      const hit = assetCache.get(file);
      if (hit && hit.mtime === st.mtimeMs) return hit.body;
      const body = fs.readFileSync(file);
      assetCache.set(file, { mtime: st.mtimeMs, body });
      return body;
    } catch {
      return null;
    }
  }
  function serveAsset(req, res, rel, status = 200) {
    const body = readAsset(rel);
    if (!body) return false;
    const type = STATIC_TYPES[path.extname(rel).toLowerCase()] || 'application/octet-stream';
    res.writeHead(status, {
      'Content-Type': type,
      'Content-Length': body.length,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': CSP,
    });
    res.end(req.method === 'HEAD' ? undefined : body);
    return true;
  }

  // ---------- SSE clients / presence ----------
  const sseClients = new Map(); // id -> { res, role, device, cid, since }
  function presenceList() {
    return [...sseClients.values()].map((c) => ({ id: c.cid, role: c.role, device: c.device, since: c.since }));
  }
  function broadcast(event, data, { except } = {}) {
    const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    for (const [id, c] of sseClients) {
      if (id === except) continue;
      try {
        c.res.write(payload);
      } catch {
        /* client went away; close handler cleans up */
      }
    }
  }
  function broadcastPresence() {
    broadcast('presence', { clients: presenceList() });
  }

  const heartbeat = setInterval(() => {
    for (const c of sseClients.values()) {
      try {
        c.res.write(': ping\n\n');
      } catch {
        /* ignore */
      }
    }
  }, 15000);
  heartbeat.unref();

  function infoPayload() {
    const rawInterfaces = Array.isArray(options.interfaces) ? options.interfaces : getLanAddresses();
    const interfaces = rawInterfaces.map((i) => ({
      name: i.name,
      address: i.address,
      virtual: i.virtual,
      url: `http://${i.address}:${port}/j/${token}`,
    }));
    return {
      app: 'flashdock',
      version: pkg.version,
      device,
      port,
      saveDir: displayHome(store.saveDir),
      interfaces,
      clients: presenceList(),
      items: store.list(),
    };
  }

  const CID_RE = /^[A-Za-z0-9_-]{4,40}$/;

  function clientMeta(req, url) {
    const roleHdr = String(req.headers['x-fd-role'] || '');
    const role = roleHdr === 'pc' || (url && url.searchParams.get('role') === 'pc') ? 'pc' : 'phone';
    let dev = '';
    try {
      dev = decodeURIComponent(String(req.headers['x-fd-device'] || ''));
    } catch {
      dev = '';
    }
    // EventSource cannot send custom headers, so SSE passes the device in the query string.
    if (!dev && url) dev = String(url.searchParams.get('device') || '').trim();
    if (!dev) dev = guessDevice(req.headers['user-agent']);
    // Stable per-device id chosen by the browser so a phone can recognise its own
    // messages and be distinguished from another phone with the same default name.
    const rawCid = String(req.headers['x-fd-cid'] || (url && url.searchParams.get('cid')) || '').trim();
    const cid = CID_RE.test(rawCid) ? rawCid : '';
    return { role, device: dev.slice(0, 60), cid };
  }

  function authorized(req, url) {
    const h = req.headers['authorization'] || '';
    const bearer = h.startsWith('Bearer ') ? h.slice(7).trim() : '';
    const t = bearer || url.searchParams.get('t') || '';
    return safeEqual(t, token);
  }

  // ---------- API handlers ----------

  function handleEvents(req, res, url) {
    if (!authorized(req, url)) return sendJson(res, 401, { error: 'unauthorized' });
    if (sseClients.size >= 24) return sendJson(res, 429, { error: 'too many connections' });
    const meta = clientMeta(req, url);
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
      'X-Content-Type-Options': 'nosniff',
    });
    res.write('retry: 1500\n\n');
    const id = randomId();
    // The same device may reconnect (network blip, renamed device): replace its old
    // stream instead of piling up duplicate entries in the presence list.
    if (meta.cid) {
      for (const [oldId, old] of sseClients) {
        if (old.cid === meta.cid) {
          sseClients.delete(oldId);
          try { old.res.end(); } catch { /* ignore */ }
        }
      }
    }
    const client = { res, role: meta.role, device: meta.device, cid: meta.cid || id, since: Date.now() };
    sseClients.set(id, client);
    // Snapshot first, then presence (so the freshly connected device sees itself in the list)
    res.write(`event: sync\ndata: ${JSON.stringify(infoPayload())}\n\n`);
    broadcastPresence();

    const cleanup = () => {
      if (!sseClients.has(id)) return;
      sseClients.delete(id);
      broadcastPresence();
    };
    req.on('close', cleanup);
    res.on('error', cleanup);
  }

  function handleUpload(req, res, url) {
    if (!authorized(req, url)) return sendJson(res, 401, { error: 'unauthorized' });
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'method not allowed' });
    const meta = clientMeta(req, url);
    const name = url.searchParams.get('name') || '未命名文件';
    const declared = Math.max(0, Number(url.searchParams.get('size')) || 0);
    const mime = normalizeMime(name, url.searchParams.get('type'));
    const uploadId = String(req.headers['x-fd-upload'] || randomId()).slice(0, 40);
    const contentLength = Number(req.headers['content-length'] || 0);

    if (maxSize && (contentLength > maxSize || declared > maxSize)) {
      return sendJson(res, 413, { error: 'file too large' });
    }

    let prepared;
    try {
      prepared = store.prepareFile(name, { mime, from: meta.role === 'pc' ? 'pc' : 'phone', device: meta.device, senderId: meta.cid });
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'bad filename' });
    }
    const { absPath, item } = prepared;
    const out = fs.createWriteStream(absPath, { flags: 'wx' });
    let created = false;
    out.on('open', () => {
      created = true;
    });
    let received = 0;
    let lastEmit = 0;
    let finished = false;
    const baseEvent = {
      uploadId,
      name: item.name,
      relPath: item.relPath,
      size: declared,
      from: item.from,
      device: item.device,
    };
    broadcast('up', { ...baseEvent, received: 0 });

    const counter = new Transform({
      transform(chunk, enc, cb) {
        received += chunk.length;
        const now = Date.now();
        if (now - lastEmit >= 220) {
          lastEmit = now;
          broadcast('up', { ...baseEvent, received });
        }
        cb(null, chunk);
      },
    });

    const fail = (status, message) => {
      if (finished) return;
      finished = true;
      broadcast('up-end', { uploadId });
      try {
        out.destroy();
      } catch { /* noop */ }
      // Never unlink a file we did not create (EEXIST means it belongs to someone else).
      if (created) fs.unlink(absPath, () => {});
      if (!res.headersSent) sendJson(res, status, { error: message });
      else res.end();
    };

    out.on('error', (err) => fail(err && err.code === 'EEXIST' ? 409 : 500, err.message));
    req.on('aborted', () => fail(499, 'client aborted'));

    pipeline(req, counter, out, (err) => {
      if (err || finished) {
        if (err) fail(err.code === 'ERR_STREAM_PREMATURE_CLOSE' ? 499 : 500, err.message);
        return;
      }
      finished = true;
      const saved = store.commitFile(item, received, mime);
      broadcast('item', saved);
      broadcast('up-end', { uploadId });
      sendJson(res, 200, { item: saved });
    });
  }

  async function handleText(req, res, url) {
    if (!authorized(req, url)) return sendJson(res, 401, { error: 'unauthorized' });
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'method not allowed' });
    const meta = clientMeta(req, url);
    let body;
    try {
      body = JSON.parse((await readBody(req, MAX_TEXT_LENGTH * 4 + 4096)) || '{}');
    } catch (err) {
      return sendJson(res, err.status || 400, { error: err.status === 413 ? 'text too long' : 'bad request' });
    }
    try {
      const text = String(body.text == null ? '' : body.text);
      const item = store.addText(text, { from: meta.role === 'pc' ? 'pc' : 'phone', device: meta.device, senderId: meta.cid });
      broadcast('item', item);
      sendJson(res, 200, { item });
    } catch (err) {
      sendJson(res, 400, { error: err.message });
    }
  }

  function handleDownload(req, res, url, id) {
    if (!authorized(req, url)) return sendJson(res, 401, { error: 'unauthorized' });
    const item = store.get(id);
    if (!item || item.type !== 'file') return sendJson(res, 404, { error: 'not found' });
    const abs = store.absPath(item);
    let st;
    try {
      st = fs.statSync(abs);
    } catch {
      return sendJson(res, 404, { error: 'file missing' });
    }
    const inlineWanted = url.searchParams.get('inline') === '1';
    const inline = inlineWanted && INLINE_SAFE.has(item.mime);
    const asciiName = item.name.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_') || 'file';
    const disposition = `${inline ? 'inline' : 'attachment'}; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(item.name)}`;
    const headers = {
      'Content-Type': inline ? item.mime : 'application/octet-stream',
      'Content-Disposition': disposition,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    };
    if (!inline) headers['Content-Security-Policy'] = "default-src 'none'; sandbox";
    let start = 0;
    let end = st.size - 1;
    let status = 200;
    const range = req.headers.range;
    if (range && inline) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
      if (m) {
        if (m[1] === '' && m[2] !== '') {
          // suffix range: last N bytes
          const n = Number(m[2]);
          start = Math.max(0, st.size - n);
        } else {
          start = Number(m[1] || 0);
          if (m[2] !== '') end = Math.min(Number(m[2]), st.size - 1);
        }
        if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= st.size) {
          res.writeHead(416, { 'Content-Range': `bytes */${st.size}` });
          return res.end();
        }
        status = 206;
        headers['Content-Range'] = `bytes ${start}-${end}/${st.size}`;
      }
    } else if (range) {
      // Non-inline downloads: ignore Range (browsers will simply fetch the whole file)
    }
    headers['Content-Length'] = st.size === 0 ? 0 : end - start + 1;
    res.writeHead(status, headers);
    if (req.method === 'HEAD' || st.size === 0) return res.end();
    const stream = fs.createReadStream(abs, { start, end });
    stream.on('error', () => res.end());
    stream.pipe(res);
  }

  function handleReveal(req, res, url) {
    if (!authorized(req, url)) return sendJson(res, 401, { error: 'unauthorized' });
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'method not allowed' });
    readBody(req, 64 * 1024)
      .then((raw) => {
        let body = {};
        try {
          body = JSON.parse(raw || '{}');
        } catch { /* ignore */ }
        let target = store.saveDir;
        let select = false;
        if (body.id) {
          const item = store.get(String(body.id));
          const abs = item && store.absPath(item);
          if (abs && fs.existsSync(abs)) {
            target = abs;
            select = true;
          }
        }
        try {
          fs.mkdirSync(store.saveDir, { recursive: true });
        } catch { /* ignore */ }
        let cmd;
        let args;
        if (process.platform === 'darwin') {
          cmd = 'open';
          args = select ? ['-R', target] : [target];
        } else if (process.platform === 'win32') {
          cmd = 'explorer';
          args = select ? ['/select,', target] : [target];
        } else {
          cmd = 'xdg-open';
          args = [select ? path.dirname(target) : target];
        }
        try {
          const child = spawn(cmd, args, { stdio: 'ignore', detached: true });
          child.on('error', () => {});
          child.unref();
          sendJson(res, 200, { ok: true });
        } catch (err) {
          sendJson(res, 500, { ok: false, error: err.message });
        }
      })
      .catch(() => sendJson(res, 400, { error: 'bad request' }));
  }

  function rotateToken() {
    token = newToken();
    broadcast('revoked', { reason: 'rotated' });
    for (const c of sseClients.values()) {
      try {
        c.res.end();
      } catch { /* ignore */ }
    }
    sseClients.clear();
    onTokenChange(token);
    return token;
  }

  // ---------- request router ----------
  const server = http.createServer(async (req, res) => {
    let url;
    try {
      url = new URL(req.url, 'http://localhost');
    } catch {
      return sendJson(res, 400, { error: 'bad request' });
    }
    const pathname = url.pathname;
    try {
      // ----- pair links (phone scans QR) -----
      let m = /^\/j\/([a-f0-9]{32})\/?$/.exec(pathname);
      if (m) {
        if (!safeEqual(m[1], token)) {
          if (!serveAsset(req, res, 'invalid.html', 200)) sendJson(res, 404, { error: 'not found' });
          return;
        }
        if (!serveAsset(req, res, 'index.html')) sendJson(res, 500, { error: 'missing assets' });
        return;
      }

      if (pathname === '/' || pathname === '/index.html') {
        if (!serveAsset(req, res, 'index.html')) sendJson(res, 500, { error: 'missing assets' });
        return;
      }

      if (STATIC_FILES.has(pathname.slice(1))) {
        if (!serveAsset(req, res, pathname.slice(1))) sendJson(res, 404, { error: 'not found' });
        return;
      }

      // ----- API -----
      if (pathname === '/api/info' && req.method === 'GET') {
        if (!authorized(req, url)) return sendJson(res, 401, { error: 'unauthorized' });
        return sendJson(res, 200, infoPayload());
      }

      if (pathname === '/api/qr.svg' && req.method === 'GET') {
        if (!authorized(req, url)) return sendJson(res, 401, { error: 'unauthorized' });
        const u = url.searchParams.get('u') || '';
        if (!/^https?:\/\//.test(u) || Buffer.byteLength(u) > 213) {
          return sendJson(res, 400, { error: 'invalid url' });
        }
        try {
          const svg = qr.toSvg(u, { margin: 4, dark: '#0b1220', light: '#ffffff' });
          res.writeHead(200, {
            'Content-Type': 'image/svg+xml; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
          });
          return res.end(svg);
        } catch (err) {
          return sendJson(res, 400, { error: err.message });
        }
      }

      if (pathname === '/api/events' && req.method === 'GET') return handleEvents(req, res, url);
      if (pathname === '/api/upload') return handleUpload(req, res, url);
      if (pathname === '/api/text') return handleText(req, res, url);

      m = /^\/api\/download\/([A-Za-z0-9_-]{1,24})$/.exec(pathname);
      if (m && (req.method === 'GET' || req.method === 'HEAD')) return handleDownload(req, res, url, m[1]);

      m = /^\/api\/items\/([A-Za-z0-9_-]{1,24})$/.exec(pathname);
      if (m && req.method === 'DELETE') {
        if (!authorized(req, url)) return sendJson(res, 401, { error: 'unauthorized' });
        const removed = store.remove(m[1]);
        if (!removed) return sendJson(res, 404, { error: 'not found' });
        broadcast('remove', { id: removed.id });
        return sendJson(res, 200, { ok: true });
      }

      if (pathname === '/api/clear' && req.method === 'POST') {
        if (!authorized(req, url)) return sendJson(res, 401, { error: 'unauthorized' });
        store.clear();
        broadcast('clear', {});
        return sendJson(res, 200, { ok: true });
      }

      if (pathname === '/api/rotate-token' && req.method === 'POST') {
        if (!authorized(req, url)) return sendJson(res, 401, { error: 'unauthorized' });
        const t = rotateToken();
        return sendJson(res, 200, { token: t });
      }

      if (pathname === '/api/reveal' && req.method === 'POST') return handleReveal(req, res, url);

      return sendJson(res, 404, { error: 'not found' });
    } catch (err) {
      if (!res.headersSent) sendJson(res, 500, { error: 'internal error' });
      else res.end();
      if (process.env.FLASHDOCK_DEBUG) console.error(err);
    }
  });

  server.requestTimeout = 0; // large uploads may take a long time
  server.headersTimeout = 60_000;
  server.keepAliveTimeout = 65_000;

  function listen(preferredPort = port, host = '0.0.0.0') {
    return new Promise((resolve, reject) => {
      const tryPort = (p, remaining) => {
        const onError = (err) => {
          server.removeListener('listening', onListening);
          if (err.code === 'EADDRINUSE' && remaining > 0) return tryPort(p + 1, remaining - 1);
          reject(err);
        };
        const onListening = () => {
          server.removeListener('error', onError);
          port = server.address().port;
          resolve(port);
        };
        server.once('error', onError);
        server.once('listening', onListening);
        server.listen(p, host);
      };
      tryPort(preferredPort, options.portRetries == null ? 20 : options.portRetries);
    });
  }

  function close() {
    clearInterval(heartbeat);
    for (const c of sseClients.values()) {
      try {
        c.res.end();
      } catch { /* ignore */ }
    }
    sseClients.clear();
    return new Promise((resolve) => server.close(() => resolve()));
  }

  return {
    server,
    store,
    listen,
    close,
    rotateToken,
    getPort: () => port,
    getToken: () => token,
    info: infoPayload,
    broadcast,
  };
}

module.exports = { createFlashDock, newToken };