'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { Store, sanitizeRelPath } = require('../src/store');

function tmpDir(tag) {
  return fs.mkdtempSync(path.join(os.tmpdir(), `flashdock-${tag}-`));
}

test('sanitizeRelPath strips traversal, illegal characters and reserved names', () => {
  assert.equal(sanitizeRelPath('../../etc/passwd'), 'etc/passwd');
  assert.equal(sanitizeRelPath('/abs/path/file.txt'), 'abs/path/file.txt');
  assert.equal(sanitizeRelPath('..\\..\\win.txt'), 'win.txt');
  assert.equal(sanitizeRelPath('a<b>:c?.txt'), 'a_b__c_.txt');
  assert.equal(sanitizeRelPath('CON.txt'), '_CON.txt');
  assert.equal(sanitizeRelPath('folder/sub/照片 2024.JPG'), 'folder/sub/照片 2024.JPG');
  assert.equal(sanitizeRelPath('...'), '未命名文件');
  assert.equal(sanitizeRelPath(''), '未命名文件');
  assert.equal(sanitizeRelPath('bad\u0000name.txt'), 'badname.txt');
  assert.ok(sanitizeRelPath('x'.repeat(300) + '.txt').length <= 220);
  // Every sanitized path stays relative
  for (const evil of ['..', '../..', '....//....//x', 'a/../../b', 'C:\\Windows\\x']) {
    const out = sanitizeRelPath(evil);
    assert.ok(!path.posix.normalize(out).startsWith('..'), `${evil} -> ${out}`);
    assert.ok(!path.isAbsolute(out));
  }
});

test('Store dedupes file names, commits metadata and removes files on delete', () => {
  const dir = tmpDir('store');
  const store = new Store({ dataDir: path.join(dir, 'data'), saveDir: path.join(dir, 'save') });
  const a = store.prepareFile('报告.pdf', { mime: 'application/pdf', from: 'phone', device: 'iPhone' });
  fs.writeFileSync(a.absPath, 'v1');
  store.commitFile(a.item, 2);
  const b = store.prepareFile('报告.pdf', { mime: 'application/pdf', from: 'phone', device: 'iPhone' });
  assert.equal(b.relPath, '报告 (1).pdf');
  fs.writeFileSync(b.absPath, 'v2');
  store.commitFile(b.item, 2);
  assert.equal(fs.readFileSync(path.join(store.saveDir, '报告.pdf'), 'utf8'), 'v1');
  assert.equal(fs.readFileSync(path.join(store.saveDir, '报告 (1).pdf'), 'utf8'), 'v2');

  // folder uploads keep their sub-directory
  const c = store.prepareFile('相册/2024/a.jpg', { mime: 'image/jpeg' });
  fs.mkdirSync(path.dirname(c.absPath), { recursive: true });
  fs.writeFileSync(c.absPath, 'img');
  store.commitFile(c.item, 3);
  assert.equal(c.item.relPath, '相册/2024/a.jpg');

  // delete removes the file and cleans the empty folder
  store.remove(c.item.id);
  assert.equal(fs.existsSync(c.absPath), false);
  assert.equal(fs.existsSync(path.dirname(c.absPath)), false);

  // clear keeps files on disk
  store.clear();
  assert.equal(store.list().length, 0);
  assert.equal(fs.existsSync(path.join(store.saveDir, '报告.pdf')), true);

  // persistence round-trip
  const reloaded = new Store({ dataDir: path.join(dir, 'data'), saveDir: path.join(store.saveDir) });
  assert.equal(reloaded.list().length, 0);
});

test('Store.addText validates and normalises text', () => {
  const dir = tmpDir('text');
  const store = new Store({ dataDir: path.join(dir, 'data'), saveDir: path.join(dir, 'save') });
  const item = store.addText('line1\r\nline2', { from: 'pc', device: 'Mac' });
  assert.equal(item.text, 'line1\nline2');
  assert.equal(item.type, 'text');
  assert.throws(() => store.addText('   '), /empty/);
  assert.throws(() => store.addText('x'.repeat(200001)), /too long/);
  assert.equal(store.list()[0].id, item.id);
});