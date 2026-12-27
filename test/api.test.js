'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');

const { createFlashDock } = require('../src/server');

const TOKEN = '0123456789abcdef0123456789abcdef';

function setup(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flashdock-api-'));
  let rotated = null;
  const app = createFlashDock({
    dataDir: path.join(dir, 'data'),
    saveDir: path.join(dir, 'save'),
    port: 0,
    portRetries: 0,
    token: TOKEN,
    deviceName: 'Test PC',
    interfaces: [{ name: 'en0', address: '192.168.1.10', virtual: false }],
    onTokenChange: (tk) => { rotated = tk; },
  });
  return app.listen(0, '127.0.0.1').then((port) => {
    const base = `http://127.0.0.1:${port}`;
    t.after(async () => { await app.close(); });
    return { app, base, dir, port, saveDir: path.join(dir, 'save'), getRotated: () => rotated };
  });
}

function auth(extra = {}) {
  return Object.assign({ Authorization: `Bearer ${TOKEN}` }, extra);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(fn, timeout = 3000) {
  const start = Date.now();
  for (;;) {
    const v = await fn();
    if (v) return v;
    if (Date.now() - start > timeout) throw new Error('waitFor timeout');
    await sleep(25);
  }
}

test('auth is required for every API and pair route behavior is correct', async (t) => {
  const { base, app } = await setup(t);

  for (const [method, url] of [
    ['GET', '/api/info'],
    ['GET', '/api/qr.svg?u=http://192.168.1.10:4321/j/' + TOKEN],
    ['GET', '/api/events'],
    ['POST', '/api/text'],
    ['POST', '/api/upload?name=a.txt'],
    ['POST', '/api/clear'],
    ['POST', '/api/rotate-token'],
    ['GET', '/api/download/xyz'],
    ['DELETE', '/api/items/xyz'],
  ]) {
    const res = await fetch(base + url, { method });
    assert.equal(res.status, 401, `${method} ${url} should require auth`);
  }
  // wrong token also rejected
  const wrong = await fetch(base + '/api/info', { headers: { Authorization: 'Bearer ' + 'f'.repeat(32) } });
  assert.equal(wrong.status, 401);

  // pair link with valid token serves the app shell
  const page = await fetch(`${base}/j/${TOKEN}`);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /<div id="app"/);
  assert.match(page.headers.get('content-security-policy') || '', /script-src 'self'/);

  // pair link with a stale token serves the friendly expired page
  const stale = await fetch(`${base}/j/${'0'.repeat(32)}`);
  assert.equal(stale.status, 200);
  assert.match(await stale.text(), /这个连接已经失效/);

  // info payload
  const info = await (await fetch(base + '/api/info', { headers: auth() })).json();
  assert.equal(info.device.name, 'Test PC');
  assert.equal(info.interfaces[0].url, `${base.replace('127.0.0.1', '192.168.1.10')}/j/${TOKEN}`);
  assert.equal(info.items.length, 0);

  // QR svg endpoint
  const qr = await fetch(base + '/api/qr.svg?t=' + TOKEN + '&u=' + encodeURIComponent('http://192.168.1.10:4321/j/' + TOKEN));
  assert.equal(qr.status, 200);
  assert.match(qr.headers.get('content-type'), /image\/svg\+xml/);
  assert.match(await qr.text(), /^<svg/);
  const longUrl = await fetch(base + '/api/qr.svg?t=' + TOKEN + '&u=' + encodeURIComponent('http://x/' + 'a'.repeat(220)));
  assert.equal(longUrl.status, 400);

  assert.ok(app);
});

test('file upload streams to disk, dedupes names, sanitises paths and serves downloads with ranges', async (t) => {
  const { base, saveDir } = await setup(t);

  // 1. phone uploads a jpeg with a Chinese name
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 5, 6, 7, 8]);
  const up = await fetch(`${base}/api/upload?name=${encodeURIComponent('旅行 照片.jpg')}&size=${jpeg.length}&type=image/jpeg`, {
    method: 'POST',
    headers: auth({ 'x-fd-role': 'phone', 'x-fd-device': encodeURIComponent('iPhone'), 'x-fd-upload': 'u1' }),
    body: jpeg,
  });
  assert.equal(up.status, 200);
  const { item } = await up.json();
  assert.equal(item.name, '旅行 照片.jpg');
  assert.equal(item.size, jpeg.length);
  assert.equal(item.from, 'phone');
  assert.equal(item.device, 'iPhone');
  assert.deepEqual(fs.readFileSync(path.join(saveDir, '旅行 照片.jpg')), jpeg);

  // 2. a second file with the same name does not overwrite the first
  const up2 = await fetch(`${base}/api/upload?name=${encodeURIComponent('旅行 照片.jpg')}&type=image/jpeg`, {
    method: 'POST',
    headers: auth({ 'x-fd-role': 'phone' }),
    body: Buffer.from('second'),
  });
  const { item: item2 } = await up2.json();
  assert.equal(item2.relPath, '旅行 照片 (1).jpg');
  assert.equal(fs.readFileSync(path.join(saveDir, '旅行 照片.jpg')).length, jpeg.length);

  // 3. traversal attempts stay inside the save directory
  const evil = await fetch(`${base}/api/upload?name=${encodeURIComponent('../../../../tmp/flashdock-evil.txt')}`, {
    method: 'POST',
    headers: auth(),
    body: Buffer.from('evil'),
  });
  const { item: evilItem } = await evil.json();
  assert.equal(evilItem.relPath, 'tmp/flashdock-evil.txt');
  assert.ok(!fs.existsSync('/tmp/flashdock-evil.txt'));
  assert.equal(fs.readFileSync(path.join(saveDir, 'tmp', 'flashdock-evil.txt'), 'utf8'), 'evil');

  // 4. download as attachment with UTF-8 filename
  const dl = await fetch(`${base}/api/download/${item.id}?t=${TOKEN}`);
  assert.equal(dl.status, 200);
  assert.equal(dl.headers.get('content-type'), 'application/octet-stream');
  assert.match(dl.headers.get('content-disposition'), /^attachment; filename=".*\.jpg"; filename\*=UTF-8''/);
  assert.deepEqual(Buffer.from(await dl.arrayBuffer()), jpeg);

  // 5. inline preview + Range support
  const inline = await fetch(`${base}/api/download/${item.id}?t=${TOKEN}&inline=1`, { headers: { Range: 'bytes=2-5' } });
  assert.equal(inline.status, 206);
  assert.equal(inline.headers.get('content-type'), 'image/jpeg');
  assert.equal(inline.headers.get('content-range'), `bytes 2-5/${jpeg.length}`);
  assert.deepEqual(Buffer.from(await inline.arrayBuffer()), jpeg.subarray(2, 6));
  const badRange = await fetch(`${base}/api/download/${item.id}?t=${TOKEN}&inline=1`, { headers: { Range: 'bytes=99999-' } });
  assert.equal(badRange.status, 416);

  // 6. active types (svg/html) are never served inline on this origin
  const svg = await fetch(`${base}/api/upload?name=${encodeURIComponent('x.svg')}&type=image/svg%2Bxml`, {
    method: 'POST',
    headers: auth(),
    body: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'),
  });
  const { item: svgItem } = await svg.json();
  const svgDl = await fetch(`${base}/api/download/${svgItem.id}?t=${TOKEN}&inline=1`);
  assert.equal(svgDl.headers.get('content-type'), 'application/octet-stream');
  assert.match(svgDl.headers.get('content-disposition'), /^attachment;/);
  assert.match(svgDl.headers.get('content-security-policy') || '', /sandbox/);

  // 7. empty file works
  const empty = await fetch(`${base}/api/upload?name=empty.bin`, { method: 'POST', headers: auth(), body: Buffer.alloc(0) });
  assert.equal(empty.status, 200);
  const { item: emptyItem } = await empty.json();
  assert.equal(emptyItem.size, 0);
  const emptyDl = await fetch(`${base}/api/download/${emptyItem.id}?t=${TOKEN}`);
  assert.equal(emptyDl.status, 200);
  assert.equal((await emptyDl.arrayBuffer()).byteLength, 0);
});

test('text messages: validation, broadcast and history', async (t) => {
  const { base } = await setup(t);
  const post = (text) =>
    fetch(`${base}/api/text`, {
      method: 'POST',
      headers: auth({ 'Content-Type': 'application/json', 'x-fd-role': 'pc' }),
      body: JSON.stringify({ text }),
    });

  const res = await post('你好，闪渡\n第二行');
  assert.equal(res.status, 200);
  const { item } = await res.json();
  assert.equal(item.type, 'text');
  assert.equal(item.text, '你好，闪渡\n第二行');
  assert.equal(item.from, 'pc');

  assert.equal((await post('   ')).status, 400);
  const huge = await post('x'.repeat(200001));
  assert.ok([400, 413].includes(huge.status));

  const info = await (await fetch(base + '/api/info', { headers: auth() })).json();
  assert.equal(info.items.length, 1);
  assert.equal(info.items[0].id, item.id);

  // bad JSON
  const bad = await fetch(`${base}/api/text`, { method: 'POST', headers: auth(), body: '{oops' });
  assert.equal(bad.status, 400);
});

test('SSE pushes presence, upload progress, items and removals; rotate-token revokes old links', async (t) => {
  const { base, getRotated } = await setup(t);
  const events = [];
  let sseRes;
  const ac = new AbortController();
  const ssePromise = fetch(`${base}/api/events?t=${TOKEN}&role=phone&device=iPhone`, { signal: ac.signal }).then(async (res) => {
    sseRes = res;
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type'), /text\/event-stream/);
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = '';
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let idx;
        while ((idx = buf.indexOf('\n\n')) !== -1) {
          const block = buf.slice(0, idx);
          buf = buf.slice(idx + 2);
          const ev = /^event: ([\w-]+)/m.exec(block);
          const data = /^data: (.*)$/m.exec(block);
          if (ev && data) events.push({ event: ev[1], data: JSON.parse(data[1]) });
        }
      }
    } catch { /* aborted at the end of the test */ }
  });

  await waitFor(() => events.find((e) => e.event === 'sync'));
  const presence = await waitFor(() => events.slice().reverse().find((e) => e.event === 'presence' && e.data.clients.some((c) => c.device === 'iPhone')));
  assert.ok(presence);

  // upload triggers 'up' progress and an 'item'
  const body = Buffer.alloc(64 * 1024, 7);
  const up = await fetch(`${base}/api/upload?name=clip.bin&size=${body.length}&type=application/octet-stream`, {
    method: 'POST',
    headers: auth({ 'x-fd-role': 'pc', 'x-fd-device': 'Test%20PC', 'x-fd-upload': 'up-1' }),
    body,
  });
  assert.equal(up.status, 200);
  const { item } = await up.json();
  await waitFor(() => events.find((e) => e.event === 'item' && e.data.id === item.id));
  const upEv = events.find((e) => e.event === 'up' && e.data.uploadId === 'up-1');
  assert.ok(upEv, 'expected upload progress event');
  assert.equal(upEv.data.name, 'clip.bin');
  await waitFor(() => events.find((e) => e.event === 'up-end' && e.data.uploadId === 'up-1'));

  // text triggers 'item'
  await fetch(`${base}/api/text`, {
    method: 'POST',
    headers: auth({ 'Content-Type': 'application/json', 'x-fd-role': 'pc' }),
    body: JSON.stringify({ text: 'ping' }),
  });
  await waitFor(() => events.find((e) => e.event === 'item' && e.data.type === 'text' && e.data.text === 'ping'));

  // delete triggers 'remove' and deletes the file
  const del = await fetch(`${base}/api/items/${item.id}`, { method: 'DELETE', headers: auth() });
  assert.equal(del.status, 200);
  await waitFor(() => events.find((e) => e.event === 'remove' && e.data.id === item.id));

  // clear triggers 'clear' and keeps files on disk (none left here)
  await fetch(`${base}/api/clear`, { method: 'POST', headers: auth() });
  await waitFor(() => events.find((e) => e.event === 'clear'));

  // rotate token: old token is rejected, new token works, SSE gets 'revoked'
  const rot = await fetch(`${base}/api/rotate-token`, { method: 'POST', headers: auth() });
  assert.equal(rot.status, 200);
  const { token: newToken } = await rot.json();
  assert.equal(newToken.length, 32);
  assert.notEqual(newToken, TOKEN);
  assert.equal(getRotated(), newToken);
  assert.equal((await fetch(`${base}/api/info`, { headers: auth() })).status, 401);
  assert.equal((await fetch(`${base}/api/info`, { headers: { Authorization: `Bearer ${newToken}` } })).status, 200);
  await waitFor(() => events.find((e) => e.event === 'revoked'));
  assert.ok(sseRes);

  ac.abort();
  await ssePromise.catch(() => {});
});

test('aborted uploads leave no partial file or history entry', async (t) => {
  const { base, saveDir, port } = await setup(t);
  await new Promise((resolve) => {
    const req = http.request(
      {
        host: '127.0.0.1',
        port,
        path: '/api/upload?name=partial.bin&size=100',
        method: 'POST',
        headers: auth({ 'Content-Length': '100', 'x-fd-role': 'phone', 'x-fd-device': 'iPhone' }),
      },
      (res) => { res.resume(); }
    );
    req.on('error', () => resolve());
    req.write(Buffer.alloc(10, 1)); // send only part of the declared body
    setTimeout(() => {
      req.destroy();
      resolve();
    }, 120);
  });
  await sleep(350);
  assert.equal(fs.existsSync(path.join(saveDir, 'partial.bin')), false);
  const info = await (await fetch(base + '/api/info', { headers: auth() })).json();
  assert.equal(info.items.length, 0);
});

test('oversized uploads are rejected when a max size is configured', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flashdock-max-'));
  const app = createFlashDock({
    dataDir: path.join(dir, 'data'),
    saveDir: path.join(dir, 'save'),
    port: 0,
    portRetries: 0,
    token: TOKEN,
    maxSize: 1000,
  });
  const port = await app.listen(0, '127.0.0.1');
  t.after(() => app.close());
  const res = await fetch(`http://127.0.0.1:${port}/api/upload?name=big.bin&size=5000`, {
    method: 'POST',
    headers: auth(),
    body: Buffer.alloc(5000),
  });
  assert.equal(res.status, 413);
});
function openSSE(base, query) {
  const events = [];
  const ac = new AbortController();
  const h = { events, closed: false };
  h.done = fetch(`${base}/api/events?${query}`, { signal: ac.signal }).then(async (res) => {
    h.status = res.status;
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = '';
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let idx;
        while ((idx = buf.indexOf('\n\n')) !== -1) {
          const block = buf.slice(0, idx);
          buf = buf.slice(idx + 2);
          const ev = /^event: ([\w-]+)/m.exec(block);
          const data = /^data: (.*)$/m.exec(block);
          if (ev && data) events.push({ event: ev[1], data: JSON.parse(data[1]) });
        }
      }
    } catch { /* aborted or replaced */ }
    h.closed = true;
  });
  h.close = () => ac.abort();
  return h;
}

test('phones exchange files and text in the shared room; sender identity is kept and reconnecting replaces the old presence entry', async (t) => {
  const { base, saveDir } = await setup(t);
  const A = openSSE(base, `t=${TOKEN}&role=phone&device=${encodeURIComponent('iPhone')}&cid=phone-aaaa`);
  const B = openSSE(base, `t=${TOKEN}&role=phone&device=${encodeURIComponent('Pixel 9')}&cid=phone-bbbb`);
  t.after(() => { A.close(); B.close(); });

  // both phones appear in presence with their own ids
  await waitFor(() => B.events.find((e) => e.event === 'sync'));
  await waitFor(() => {
    const p = A.events.slice().reverse().find((e) => e.event === 'presence');
    return p && p.data.clients.some((c) => c.id === 'phone-aaaa') && p.data.clients.some((c) => c.id === 'phone-bbbb');
  });

  // 1. phone A uploads a photo → phone B gets progress + item and can download the exact bytes
  const img = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
  const up = await fetch(`${base}/api/upload?name=${encodeURIComponent('合照.jpg')}&size=${img.length}&type=image/jpeg`, {
    method: 'POST',
    headers: auth({ 'x-fd-role': 'phone', 'x-fd-device': encodeURIComponent('iPhone'), 'x-fd-cid': 'phone-aaaa', 'x-fd-upload': 'from-a-1' }),
    body: img,
  });
  assert.equal(up.status, 200);
  const { item: fileItem } = await up.json();
  assert.equal(fileItem.from, 'phone');
  assert.equal(fileItem.device, 'iPhone');
  assert.equal(fileItem.senderId, 'phone-aaaa');

  const seenByB = await waitFor(() => B.events.find((e) => e.event === 'item' && e.data.id === fileItem.id));
  assert.equal(seenByB.data.senderId, 'phone-aaaa');
  assert.equal(seenByB.data.device, 'iPhone');
  assert.ok(B.events.find((e) => e.event === 'up' && e.data.uploadId === 'from-a-1'), 'B should see upload progress from A');
  await waitFor(() => B.events.find((e) => e.event === 'up-end' && e.data.uploadId === 'from-a-1'));
  assert.deepEqual(fs.readFileSync(path.join(saveDir, '合照.jpg')), img);

  const dl = await fetch(`${base}/api/download/${fileItem.id}?t=${TOKEN}`);
  assert.equal(dl.status, 200);
  assert.deepEqual(Buffer.from(await dl.arrayBuffer()), img);

  // 2. phone B sends text → A receives it with B's identity
  const txt = await fetch(`${base}/api/text`, {
    method: 'POST',
    headers: auth({ 'Content-Type': 'application/json', 'x-fd-role': 'phone', 'x-fd-device': encodeURIComponent('Pixel 9'), 'x-fd-cid': 'phone-bbbb' }),
    body: JSON.stringify({ text: '地址：中山路 88 号' }),
  });
  assert.equal(txt.status, 200);
  const { item: textItem } = await txt.json();
  assert.equal(textItem.senderId, 'phone-bbbb');
  assert.equal(textItem.device, 'Pixel 9');
  const gotByA = await waitFor(() => A.events.find((e) => e.event === 'item' && e.data.id === textItem.id));
  assert.equal(gotByA.data.text, '地址：中山路 88 号');

  // 3. invalid device ids are ignored rather than trusted
  const badCid = await fetch(`${base}/api/text`, {
    method: 'POST',
    headers: auth({ 'Content-Type': 'application/json', 'x-fd-role': 'phone', 'x-fd-cid': 'bad cid!!' }),
    body: JSON.stringify({ text: 'no id' }),
  });
  assert.equal(badCid.status, 200);
  assert.equal((await badCid.json()).item.senderId, '');

  // 4. phone A reconnects with the same id after renaming: old stream closes, presence has one entry with the new name
  const A2 = openSSE(base, `t=${TOKEN}&role=phone&device=${encodeURIComponent('小明的 iPhone')}&cid=phone-aaaa`);
  t.after(() => A2.close());
  await waitFor(() => A.closed || A2.events.find((e) => e.event === 'sync'));
  await waitFor(() => A.closed);
  await waitFor(() => {
    const p = A2.events.slice().reverse().find((e) => e.event === 'presence');
    if (!p) return false;
    const mine = p.data.clients.filter((c) => c.id === 'phone-aaaa');
    return mine.length === 1 && mine[0].device === '小明的 iPhone';
  });

  // 5. history in /api/info keeps sender ids so late joiners render senders correctly
  const info = await (await fetch(base + '/api/info', { headers: auth() })).json();
  assert.equal(info.items.find((i) => i.id === fileItem.id).senderId, 'phone-aaaa');
  assert.equal(info.items.find((i) => i.id === textItem.id).senderId, 'phone-bbbb');
  assert.ok(info.clients.some((c) => c.id === 'phone-bbbb' && c.device === 'Pixel 9'));
});
