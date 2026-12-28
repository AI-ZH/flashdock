'use strict';

/**
 * FlashDock Direct pairing codec (UMD: Node require + browser window.FDDirect).
 *
 * Exchanges WebRTC session parameters as a compact binary "pairing token"
 * (printed as a QR code on one phone, scanned by the other). No signaling
 * server is involved: the token carries everything needed to rebuild a
 * minimal data-channel-only SDP:
 *
 *   "FD1." + base64url(payload)
 *   payload = type(1) setup(1) ufrag(1+n) pwd(1+n) fingerprint(32) count(1)
 *             candidate*  (each: kindFlags(1) host(...) port(2 BE))
 *
 *   kindFlags: bits 0-1 host encoding
 *                0 = IPv4 (4 raw bytes)
 *                1 = hostname (len byte + utf8)
 *                2 = IPv6 (16 raw bytes)
 *                3 = mDNS uuid "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx.local" (16 raw bytes)
 *              bit 2: 0 = host candidate, 1 = server-reflexive (srflx) candidate
 */

const PREFIX = 'FD1.';
const MAX_CANDIDATES = 12;
const TYPES = ['offer', 'answer'];
const SETUPS = ['actpass', 'active', 'passive'];

// ---------- base64url ----------

function bytesToB64url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  let b64;
  if (typeof Buffer !== 'undefined') b64 = Buffer.from(bin, 'binary').toString('base64');
  else b64 = btoa(bin);
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function b64urlToBytes(str) {
  if (!/^[A-Za-z0-9_-]+$/.test(str)) throw new Error('bad token alphabet');
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  let bin;
  if (typeof Buffer !== 'undefined') bin = Buffer.from(b64, 'base64').toString('binary');
  else bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function utf8Encode(str) {
  if (typeof Buffer !== 'undefined') return Array.from(Buffer.from(str, 'utf8'));
  return Array.from(new TextEncoder().encode(str));
}

function utf8Decode(bytes) {
  if (typeof Buffer !== 'undefined') return Buffer.from(bytes).toString('utf8');
  return new TextDecoder().decode(new Uint8Array(bytes));
}

// ---------- helpers ----------

function hexToBytes(hex) {
  const clean = hex.replace(/[^0-9a-fA-F]/g, '');
  if (clean.length !== 64) throw new Error('bad fingerprint');
  const out = new Uint8Array(32);
  for (let i = 0; i < 32; i++) out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function bytesToFingerprint(bytes) {
  const parts = [];
  for (let i = 0; i < bytes.length; i++) parts.push((bytes[i] < 16 ? '0' : '') + bytes[i].toString(16).toUpperCase());
  return parts.join(':');
}

function parseIPv4(host) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (!m) return null;
  const out = [];
  for (let i = 1; i <= 4; i++) {
    const n = Number(m[i]);
    if (n > 255) return null;
    out.push(n);
  }
  return out;
}

function parseIPv6(host) {
  if (!host.includes(':')) return null;
  const halves = host.split('::');
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(':') : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const missing = 8 - head.length - tail.length;
  if (halves.length === 1 && missing !== 0) return null;
  if (missing < 0) return null;
  const parts = head.concat(new Array(halves.length === 2 ? missing : 0).fill('0'), tail);
  const out = [];
  for (const p of parts) {
    if (!/^[0-9a-fA-F]{1,4}$/.test(p)) return null;
    const n = parseInt(p, 16);
    out.push(n >> 8, n & 0xff);
  }
  return out.length === 16 ? out : null;
}

const MDNS_UUID = /^([0-9a-fA-F]{8})-([0-9a-fA-F]{4})-([0-9a-fA-F]{4})-([0-9a-fA-F]{4})-([0-9a-fA-F]{12})\.local$/;

function uuidToBytes(host) {
  const m = MDNS_UUID.exec(host);
  if (!m) return null;
  const hex = m.slice(1).join('');
  const out = [];
  for (let i = 0; i < 32; i += 2) out.push(parseInt(hex.slice(i, i + 2), 16));
  return out;
}

function bytesToMdnsHost(bytes) {
  const hex = Array.from(bytes, (b) => (b < 16 ? '0' : '') + b.toString(16)).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}.local`;
}

function formatIPv6(bytes) {
  const groups = [];
  for (let i = 0; i < 16; i += 2) groups.push(((bytes[i] << 8) | bytes[i + 1]).toString(16));
  // compress longest run of zeros
  let bestStart = -1;
  let bestLen = 0;
  for (let i = 0; i < 8; ) {
    let j = i;
    while (j < 8 && groups[j] === '0') j++;
    if (j - i > bestLen && j - i > 1) {
      bestStart = i;
      bestLen = j - i;
    }
    i = j > i ? j : i + 1;
  }
  if (bestStart === -1) return groups.join(':');
  return groups.slice(0, bestStart).join(':') + '::' + groups.slice(bestStart + bestLen).join(':');
}

// ---------- SDP parsing ----------

/**
 * Extract the fields we need from a local SDP blob.
 * @param {string} sdp
 * @param {'offer'|'answer'} type
 */
function parseSdp(sdp, type) {
  if (!sdp || !TYPES.includes(type)) throw new Error('bad sdp type');
  const lines = String(sdp).split(/\r?\n/);
  let ufrag = '';
  let pwd = '';
  let fingerprint = null;
  let setup = type === 'offer' ? 'actpass' : 'active';
  const seen = new Set();
  const candidates = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith('a=ice-ufrag:')) ufrag = line.slice('a=ice-ufrag:'.length).trim();
    else if (line.startsWith('a=ice-pwd:')) pwd = line.slice('a=ice-pwd:'.length).trim();
    else if (line.startsWith('a=fingerprint:')) {
      const m = /^a=fingerprint:sha-256\s+(.+)$/i.exec(line);
      if (m) fingerprint = hexToBytes(m[1]);
    } else if (line.startsWith('a=setup:')) {
      const v = line.slice('a=setup:'.length).trim().toLowerCase();
      if (SETUPS.includes(v)) setup = v;
    } else if (line.startsWith('a=candidate:')) {
      const m = /^a=candidate:\S+\s+(\d+)\s+(\S+)\s+(\d+)\s+(\S+)\s+(\d+)\s+typ\s+(\S+)/i.exec(line);
      if (!m) continue;
      const component = Number(m[1]);
      const proto = m[2].toLowerCase();
      const host = m[4];
      const port = Number(m[5]);
      const typ = m[6].toLowerCase();
      if (component !== 1 || proto !== 'udp') continue;
      if (typ !== 'host' && typ !== 'srflx') continue;
      const key = `${typ}|${host}|${port}`;
      if (seen.has(key)) continue;
      if (!(port > 0 && port < 65536)) continue;
      if (parseIPv4(host) || parseIPv6(host) || host.length <= 120) {
        seen.add(key);
        candidates.push({ host, port, typ });
      }
    }
  }
  if (!ufrag || ufrag.length > 255 || !pwd || pwd.length > 255 || !fingerprint || !candidates.length) {
    throw new Error('incomplete sdp');
  }
  // Prefer local host candidates first (LAN direct), then srflx; keep stable order.
  candidates.sort((a, b) => (a.typ === b.typ ? 0 : a.typ === 'host' ? -1 : 1));
  return { type, setup, ufrag, pwd, fingerprint, candidates: candidates.slice(0, MAX_CANDIDATES) };
}

// ---------- token encoding ----------

function encodeToken(info) {
  const bytes = [];
  bytes.push(info.type === 'answer' ? 1 : 0);
  bytes.push(Math.max(0, SETUPS.indexOf(info.setup)));
  const ufrag = utf8Encode(info.ufrag);
  bytes.push(ufrag.length, ...ufrag);
  const pwd = utf8Encode(info.pwd);
  bytes.push(pwd.length, ...pwd);
  if (!info.fingerprint || info.fingerprint.length !== 32) throw new Error('bad fingerprint');
  bytes.push(...info.fingerprint);
  const cands = (info.candidates || []).slice(0, MAX_CANDIDATES);
  bytes.push(cands.length);
  for (const c of cands) {
    let flags = c.typ === 'srflx' ? 4 : 0;
    let body;
    const v4 = parseIPv4(c.host);
    const v6 = v4 ? null : parseIPv6(c.host);
    const uuid = v4 || v6 ? null : uuidToBytes(c.host);
    if (v4) {
      body = v4;
    } else if (uuid) {
      flags |= 3;
      body = uuid;
    } else if (v6) {
      flags |= 2;
      body = v6;
    } else {
      const hostBytes = utf8Encode(c.host);
      if (hostBytes.length > 120) continue;
      flags |= 1;
      body = [hostBytes.length, ...hostBytes];
    }
    const port = Number(c.port);
    if (!(port > 0 && port < 65536)) continue;
    bytes.push(flags, ...body, port >> 8, port & 0xff);
  }
  return PREFIX + bytesToB64url(bytes);
}

/**
 * @param {string} token
 * @returns {{type:'offer'|'answer', setup:string, ufrag:string, pwd:string, fingerprint:Uint8Array, candidates:{host:string,port:number,typ:string}[]}}
 */
function decodeToken(token) {
  let str = String(token || '').trim();
  // tolerate QR payloads that wrap the token in a URL or whitespace
  const idx = str.indexOf(PREFIX);
  if (idx === -1) throw new Error('not a FlashDock pairing code');
  str = str.slice(idx);
  const end = str.search(/[^A-Za-z0-9_.-]/);
  if (end !== -1) str = str.slice(0, end);
  const body = str.slice(PREFIX.length).replace(/\.+$/, '');
  const bytes = b64urlToBytes(body);
  let p = 0;
  const need = (n) => {
    if (p + n > bytes.length) throw new Error('truncated pairing code');
  };
  need(2);
  const type = bytes[p++] === 1 ? 'answer' : 'offer';
  const setupIdx = bytes[p++];
  const setup = SETUPS[setupIdx];
  if (!setup) throw new Error('bad setup');
  need(1);
  const ufragLen = bytes[p++];
  need(ufragLen);
  const ufrag = utf8Decode(bytes.slice(p, p + ufragLen));
  p += ufragLen;
  need(1);
  const pwdLen = bytes[p++];
  need(pwdLen);
  const pwd = utf8Decode(bytes.slice(p, p + pwdLen));
  p += pwdLen;
  need(32);
  const fingerprint = bytes.slice(p, p + 32);
  p += 32;
  need(1);
  const count = bytes[p++];
  const candidates = [];
  for (let i = 0; i < count; i++) {
    need(1);
    const flags = bytes[p++];
    const kind = flags & 3;
    const typ = flags & 4 ? 'srflx' : 'host';
    let host;
    if (kind === 0) {
      need(4);
      host = Array.from(bytes.slice(p, p + 4)).join('.');
      p += 4;
    } else if (kind === 1) {
      need(1);
      const len = bytes[p++];
      need(len);
      host = utf8Decode(bytes.slice(p, p + len));
      p += len;
    } else if (kind === 2) {
      need(16);
      host = formatIPv6(bytes.slice(p, p + 16));
      p += 16;
    } else {
      need(16);
      host = bytesToMdnsHost(bytes.slice(p, p + 16));
      p += 16;
    }
    need(2);
    const port = (bytes[p] << 8) | bytes[p + 1];
    p += 2;
    if (!host || !(port > 0 && port < 65536)) throw new Error('bad candidate');
    candidates.push({ host, port, typ });
  }
  if (!ufrag || !pwd || !candidates.length) throw new Error('incomplete pairing code');
  return { type, setup, ufrag, pwd, fingerprint, candidates };
}

// ---------- minimal SDP rebuild ----------

function buildSdp(info) {
  const fp = bytesToFingerprint(info.fingerprint);
  const lines = [
    'v=0',
    'o=- 4611731400430051336 2 IN IP4 127.0.0.1',
    's=-',
    't=0 0',
    'a=group:BUNDLE 0',
    'a=extmap-allow-mixed',
    'a=msid-semantic: WMS',
    'm=application 9 UDP/DTLS/SCTP webrtc-datachannel',
    'c=IN IP4 0.0.0.0',
    `a=ice-ufrag:${info.ufrag}`,
    `a=ice-pwd:${info.pwd}`,
    'a=ice-options:trickle',
    `a=fingerprint:sha-256 ${fp}`,
    `a=setup:${info.setup}`,
    'a=mid:0',
    'a=sctp-port:5000',
    'a=max-message-size:262144',
  ];
  let idx = 0;
  for (const c of info.candidates) {
    idx++;
    const host = parseIPv6(c.host) ? `[${c.host}]` : c.host;
    const isV6 = !!parseIPv6(c.host);
    const prio = c.typ === 'srflx' ? 1686055935 - idx : 2122260223 - idx;
    // mDNS hostnames cannot be parsed by older candidate parsers as IP; keep as-is.
    const addr = c.host;
    const line = `a=candidate:${idx} 1 udp ${prio} ${addr} ${c.port} typ ${c.typ}`;
    if (c.typ === 'srflx') lines.push(`${line} raddr 0.0.0.0 rport 0 generation 0`);
    else lines.push(`${line} generation 0`);
    void host;
    void isV6;
  }
  lines.push('a=end-of-candidates');
  return lines.join('\r\n') + '\r\n';
}

const FDDirect = { PREFIX, parseSdp, encodeToken, decodeToken, buildSdp };

if (typeof module !== 'undefined' && module.exports) module.exports = FDDirect;
if (typeof window !== 'undefined') window.FDDirect = FDDirect;