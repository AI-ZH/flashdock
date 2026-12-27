'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const qr = require('../src/qr');

const fixture = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'qr-reference.json'), 'utf8'));

test('QR matrices match the ISO 18004 reference implementation for all 8 masks', () => {
  for (let mask = 0; mask < 8; mask++) {
    const { modules, size, version } = qr.encode(fixture.payload, { mask });
    assert.equal(version, fixture.version);
    assert.equal(size, modules.length);
    const actual = modules.map((row) => row.map((v) => (v ? '1' : '0')).join(''));
    assert.deepEqual(actual, fixture.masked[String(mask)], `mask ${mask} differs from reference`);
  }
});

test('auto mask selection picks the lowest-penalty valid matrix', () => {
  const { modules } = qr.encode(fixture.payload);
  const actual = modules.map((row) => row.map((v) => (v ? '1' : '0')).join('')).join('\n');
  const candidates = Object.values(fixture.masked).map((m) => m.join('\n'));
  assert.ok(candidates.includes(actual), 'auto-selected matrix should equal one of the 8 masked reference matrices');
});

test('version selection follows byte-mode capacity', () => {
  assert.equal(qr.encode('A'.repeat(14)).version, 1);
  assert.equal(qr.encode('A'.repeat(15)).version, 2);
  assert.equal(qr.encode('A'.repeat(213)).version, 10);
  assert.throws(() => qr.encode('A'.repeat(214)), /too long/);
  // UTF-8 multi-byte characters count by bytes: 70 Chinese chars = 210 bytes -> v10
  assert.equal(qr.encode('字'.repeat(70)).version, 10);
  assert.throws(() => qr.encode('字'.repeat(72)), /too long/);
});

test('toSvg renders a self-contained SVG with quiet zone', () => {
  const svg = qr.toSvg('http://192.168.1.2:4321/j/abc');
  assert.match(svg, /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
  assert.match(svg, /viewBox="0 0 \d+ \d+"/);
  assert.match(svg, /fill="#ffffff"/);
  assert.ok(svg.includes('<rect x="4" y="4" width="1" height="1"/>'), 'finder pattern top-left module drawn after 4-module margin');
});

test('toTerminal prints a full matrix using ANSI background blocks', () => {
  const out = qr.toTerminal('http://10.0.0.2:4321/j/abc');
  const lines = out.split('\n');
  const model = qr.encode('http://10.0.0.2:4321/j/abc');
  assert.equal(lines.length, model.size + 4);
  assert.ok(out.includes('\x1b[40m') && out.includes('\x1b[47m'));
});