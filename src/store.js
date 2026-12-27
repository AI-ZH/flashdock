'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const HISTORY_LIMIT = 300;
const MAX_TEXT_LENGTH = 200_000;

const WIN_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

function randomId() {
  return crypto.randomBytes(6).toString('base64url').replace(/[-_]/g, 'x').slice(0, 8);
}

/**
 * Make an untrusted relative path safe to write under the save directory.
 * Keeps sub-folders (for folder uploads), strips traversal and illegal chars.
 */
function sanitizeRelPath(input) {
  const raw = String(input || '').replace(/\\/g, '/');
  const parts = [];
  for (let seg of raw.split('/')) {
    seg = seg.replace(/[\u0000-\u001f\u007f]/g, '').replace(/[<>:"|?*]/g, '_').trim();
    seg = seg.replace(/[. ]+$/g, '');
    if (!seg || seg === '.' || seg === '..') continue;
    if (WIN_RESERVED.test(seg)) seg = '_' + seg;
    if (seg.length > 100) {
      const ext = path.extname(seg).slice(0, 20);
      seg = seg.slice(0, 100 - ext.length) + ext;
    }
    parts.push(seg);
  }
  if (!parts.length) return '未命名文件';
  let rel = parts.join('/');
  if (rel.length > 220) {
    const base = parts[parts.length - 1];
    rel = base.length > 180 ? base.slice(-180) : base;
  }
  return rel;
}

function UNIQUE_SAFE(rel) {
  // Ensure no path segment is '..' after processing (defense in depth)
  const norm = path.posix.normalize(rel);
  if (norm.startsWith('..') || path.posix.isAbsolute(norm)) return '未命名文件';
  return norm;
}

class Store {
  constructor(options = {}) {
    this.dataDir = options.dataDir || path.join(os.homedir(), '.flashdock');
    this.saveDir = options.saveDir || path.join(os.homedir(), 'Downloads', 'FlashDock');
    this.dbPath = path.join(this.dataDir, 'db.json');
    this.items = [];
    this._load();
  }

  _load() {
    try {
      const raw = fs.readFileSync(this.dbPath, 'utf8');
      const db = JSON.parse(raw);
      if (db && Array.isArray(db.items)) {
        this.items = db.items.filter((it) => it && it.id && (it.type === 'text' || it.type === 'file'));
      }
    } catch {
      this.items = [];
    }
  }

  _persist() {
    try {
      fs.mkdirSync(this.dataDir, { recursive: true });
      const tmp = this.dbPath + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify({ version: 1, items: this.items }));
      fs.renameSync(tmp, this.dbPath);
    } catch (err) {
      // Persisting history must never break a transfer.
      console.error('[flashdock] failed to persist history:', err.message);
    }
  }

  ensureSaveDir() {
    fs.mkdirSync(this.saveDir, { recursive: true });
  }

  list() {
    return this.items;
  }

  get(id) {
    return this.items.find((it) => it.id === id) || null;
  }

  _prune() {
    if (this.items.length > HISTORY_LIMIT) {
      this.items.splice(HISTORY_LIMIT); // files stay on disk, only feed entries age out
    }
  }

  addText(text, meta = {}) {
    if (typeof text !== 'string') throw new Error('text must be a string');
    const value = text.replace(/\r\n/g, '\n');
    if (!value.trim()) throw new Error('empty text');
    if (value.length > MAX_TEXT_LENGTH) throw new Error('text too long');
    const item = {
      id: randomId(),
      type: 'text',
      text: value,
      from: meta.from === 'pc' ? 'pc' : 'phone',
      device: String(meta.device || '').slice(0, 60),
      senderId: String(meta.senderId || '').slice(0, 40),
      createdAt: Date.now(),
    };
    this.items.unshift(item);
    this._prune();
    this._persist();
    return item;
  }

  /**
   * Reserve a unique path under saveDir for an incoming file.
   * Returns { relPath, absPath, item } — the caller writes bytes then calls commitFile().
   */
  prepareFile(name, meta = {}) {
    this.ensureSaveDir();
    const safe = UNIQUE_SAFE(sanitizeRelPath(name));
    const dir = path.posix.dirname(safe);
    const base = path.posix.basename(safe);
    const ext = path.posix.extname(base);
    const stem = ext ? base.slice(0, -ext.length) : base;
    let relPath = safe;
    let attempt = 0;
    const root = path.resolve(this.saveDir);
    while (true) {
      const abs = path.resolve(root, relPath);
      if (abs !== root && !abs.startsWith(root + path.sep)) {
        // Should be unreachable after sanitisation; fail closed.
        throw new Error('invalid path');
      }
      if (!fs.existsSync(abs)) break;
      attempt++;
      const candidate = dir === '.' ? `${stem} (${attempt})${ext}` : `${dir}/${stem} (${attempt})${ext}`;
      relPath = candidate;
      if (attempt > 5000) {
        relPath = dir === '.' ? `${stem} (${Date.now()})${ext}` : `${dir}/${stem} (${Date.now()})${ext}`;
        break;
      }
    }
    const absPath = path.resolve(root, relPath);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    const item = {
      id: randomId(),
      type: 'file',
      name: base,
      relPath,
      size: 0,
      mime: String(meta.mime || 'application/octet-stream').slice(0, 120),
      from: meta.from === 'pc' ? 'pc' : 'phone',
      device: String(meta.device || '').slice(0, 60),
      senderId: String(meta.senderId || '').slice(0, 40),
      createdAt: Date.now(),
    };
    return { relPath, absPath, item };
  }

  commitFile(item, size, mime) {
    item.size = size;
    if (mime) item.mime = String(mime).slice(0, 120);
    item.createdAt = Date.now();
    this.items.unshift(item);
    this._prune();
    this._persist();
    return item;
  }

  absPath(item) {
    if (!item || item.type !== 'file' || !item.relPath) return null;
    return path.resolve(this.saveDir, item.relPath);
  }

  remove(id) {
    const idx = this.items.findIndex((it) => it.id === id);
    if (idx === -1) return null;
    const [item] = this.items.splice(idx, 1);
    if (item.type === 'file') {
      const abs = this.absPath(item);
      if (abs && abs.startsWith(path.resolve(this.saveDir) + path.sep)) {
        try {
          fs.unlinkSync(abs);
          // clean up empty sub-folders created by folder uploads
          let dir = path.dirname(abs);
          const root = path.resolve(this.saveDir);
          while (dir.startsWith(root + path.sep)) {
            try {
              if (fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);
              else break;
            } catch {
              break;
            }
            dir = path.dirname(dir);
          }
        } catch {
          /* file may already be gone */
        }
      }
    }
    this._persist();
    return item;
  }

  clear() {
    this.items = [];
    this._persist();
  }

  stats() {
    let text = 0;
    let files = 0;
    for (const it of this.items) it.type === 'text' ? text++ : files++;
    return { text, files };
  }
}

module.exports = { Store, sanitizeRelPath, randomId, MAX_TEXT_LENGTH, HISTORY_LIMIT };