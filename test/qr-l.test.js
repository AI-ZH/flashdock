'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const qr = require('../src/qr');

const fixture = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'qr-l-reference.json'), 'utf8'));

test('ECC L matrices (versions 11–20) match the ISO 18004 reference for all 8 masks', () => {
  for (const c of fixture.cases) {
    for (let mask = 0; mask < 8; mask++) {
      const { modules, size, version } = qr.encode(c.payload, { ecc: 'L', mask });
      assert.equal(version, c.version, `payload of ${c.payload.length} bytes should pick v${c.version}`);
      assert.equal(size, version * 4 + 17);
      const actual = modules.map((row) => row.map((v) => (v ? '1' : '0')).join(''));
      assert.deepEqual(actual, c.masked[String(mask)], `v${c.version} mask ${mask} differs from reference`);
    }
  }
});

test('ECC L auto mask picks the lowest-penalty reference matrix', () => {
  const c = fixture.cases[2];
  const { modules } = qr.encode(c.payload, { ecc: 'L' });
  const actual = modules.map((row) => row.map((v) => (v ? '1' : '0')).join('')).join('\n');
  assert.ok(Object.values(c.masked).map((m) => m.join('\n')).includes(actual));
});

test('ECC L capacity spans versions 11–20 and rejects oversize payloads', () => {
  assert.equal(qr.encode('a'.repeat(321), { ecc: 'L' }).version, 11);
  assert.equal(qr.encode('a'.repeat(322), { ecc: 'L' }).version, 12);
  assert.equal(qr.encode('a'.repeat(858), { ecc: 'L' }).version, 20);
  assert.throws(() => qr.encode('a'.repeat(859), { ecc: 'L' }), /too long/);
  // default ECC stays M / v10 max
  assert.throws(() => qr.encode('a'.repeat(214)), /too long/);
});
