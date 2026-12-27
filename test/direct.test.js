'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const codec = require('../src/direct-codec');
const qr = require('../src/qr');

const SAMPLE_OFFER = [
  'v=0',
  'o=- 4611731400430051336 2 IN IP4 127.0.0.1',
  's=-',
  't=0 0',
  'a=group:BUNDLE 0',
  'a=extmap-allow-mixed',
  'a=msid-semantic: WMS',
  'm=application 54321 UDP/DTLS/SCTP webrtc-datachannel',
  'c=IN IP4 192.168.1.23',
  'a=candidate:3253358097 1 udp 2122260223 192.168.1.23 54321 typ host generation 0 ufrag abcd network-id 1 network-cost 10',
  'a=candidate:2504440269 1 udp 1686052607 180.184.102.131 52884 typ srflx raddr 192.168.1.23 rport 54321 generation 0 network-cost 999',
  'a=candidate:3818506045 1 udp 2122194687 5f8e2a1c-1b2d-4f3e-9a0b-123456789abc.local 54322 typ host generation 0 network-id 2',
  'a=candidate:111 1 tcp 1518280447 192.168.1.23 9 typ host tcptype active generation 0',
  'a=candidate:222 1 udp 41885439 203.0.113.9 3478 typ relay raddr 1.2.3.4 rport 5 generation 0',
  'a=end-of-candidates',
  'a=ice-ufrag:abcd',
  'a=ice-pwd:0123456789abcdef0123456789abcdef',
  'a=ice-options:trickle',
  'a=fingerprint:sha-256 A1:B2:C3:D4:E5:F6:07:18:29:3A:4B:5C:6D:7E:8F:90:A1:B2:C3:D4:E5:F6:07:18:29:3A:4B:5C:6D:7E:8F:90',
  'a=setup:actpass',
  'a=mid:0',
  'a=sctp-port:5000',
  'a=max-message-size:262144',
  '',
].join('\r\n');

test('pairing token round-trips SDP parameters and stays compact', () => {
  const info = codec.parseSdp(SAMPLE_OFFER, 'offer');
  assert.equal(info.ufrag, 'abcd');
  assert.equal(info.pwd, '0123456789abcdef0123456789abcdef');
  assert.equal(info.candidates.length, 3, 'tcp and relay candidates are dropped');
  assert.deepEqual(info.candidates.map((c) => c.typ), ['host', 'host', 'srflx']);
  const token = codec.encodeToken(info);
  assert.ok(token.startsWith('FD1.'));
  assert.ok(token.length < 220, `token should fit an easy QR (${token.length} chars)`);
  const back = codec.decodeToken(token);
  assert.equal(back.type, 'offer');
  assert.equal(back.setup, 'actpass');
  assert.equal(back.ufrag, 'abcd');
  assert.equal(back.pwd, info.pwd);
  assert.equal(bytesToHex(back.fingerprint), bytesToHex(info.fingerprint));
  assert.deepEqual(back.candidates, info.candidates);
});

test('rebuilt SDP keeps the essential data-channel attributes and is accepted by the QR encoder', () => {
  const info = codec.parseSdp(SAMPLE_OFFER, 'offer');
  const token = codec.encodeToken(codec.decodeToken(codec.encodeToken(info)));
  const sdp = codec.buildSdp(codec.decodeToken(token));
  assert.match(sdp, /m=application \d+ UDP\/DTLS\/SCTP webrtc-datachannel/);
  assert.match(sdp, /a=ice-ufrag:abcd\r\n/);
  assert.match(sdp, /a=fingerprint:sha-256 A1:B2:C3:D4:E5:F6:07:18:29:3A:4B:5C:6D:7E:8F:90:A1:B2:C3:D4:E5:F6:07:18:29:3A:4B:5C:6D:7E:8F:90/);
  assert.match(sdp, /a=setup:actpass/);
  assert.match(sdp, /a=sctp-port:5000/);
  assert.match(sdp, /a=candidate:\d+ 1 udp \d+ 192\.168\.1\.23 54321 typ host/);
  assert.match(sdp, /typ srflx raddr 0\.0\.0\.0 rport 0/);
  assert.match(sdp, /5f8e2a1c-1b2d-4f3e-9a0b-123456789abc\.local 54322 typ host/);
  assert.match(sdp, /a=end-of-candidates/);
  const enc = qr.encode(token, { ecc: 'L' });
  assert.ok(enc.version <= 15, `token ${token.length} chars uses QR v${enc.version}`);
});

test('decoder accepts wrapped or noisy scanned text and rejects junk', () => {
  const token = codec.encodeToken(codec.parseSdp(SAMPLE_OFFER, 'offer'));
  assert.equal(codec.decodeToken(`  ${token}\n`).ufrag, 'abcd');
  assert.equal(codec.decodeToken(`https://example.com/x#${token}`).ufrag, 'abcd');
  assert.throws(() => codec.decodeToken('https://github.com/AI-ZH/flashdock'), /not a FlashDock pairing code/);
  assert.throws(() => codec.decodeToken('FD1.AAAA'), /truncated|incomplete|bad/);
  assert.throws(() => codec.parseSdp('v=0\r\n', 'offer'), /incomplete/);
});

test('answer tokens mark direction and setup', () => {
  const info = codec.parseSdp(SAMPLE_OFFER.replace('a=setup:actpass', 'a=setup:active'), 'answer');
  const back = codec.decodeToken(codec.encodeToken(info));
  assert.equal(back.type, 'answer');
  assert.equal(back.setup, 'active');
});

function bytesToHex(arr) {
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}
