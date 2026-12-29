#!/usr/bin/env node
'use strict';

// Assembles the static site published to GitHub Pages (phone-to-phone direct
// transfer — no computer or server needed). Output: pages-dist/ (git-ignored).

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const out = path.join(root, 'pages-dist');
const pub = path.join(root, 'public');
const src = path.join(root, 'src');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

function copy(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

copy(path.join(root, 'pages-src', 'home.html'), path.join(out, 'index.html'));
for (const f of ['direct.html', 'direct.css', 'direct.js', 'jsQR.js', 'favicon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-192.png', 'icon-maskable-512.png']) {
  copy(path.join(pub, f), path.join(out, f));
}
// PWA: manifest + service worker for the GitHub Pages site
for (const f of ['manifest.webmanifest', 'sw.js']) {
  copy(path.join(root, 'pages-src', f), path.join(out, f));
}
copy(path.join(src, 'qr.js'), path.join(out, 'qr.js'));
copy(path.join(src, 'direct-codec.js'), path.join(out, 'direct-codec.js'));
copy(path.join(root, 'LICENSE'), path.join(out, 'LICENSE.txt'));

copy(path.join(root, 'THIRD-PARTY.md'), path.join(out, 'THIRD-PARTY.txt'));
fs.writeFileSync(path.join(out, '.nojekyll'), '');

const files = fs.readdirSync(out).sort();
console.log(`pages-dist ready: ${files.length} files (${files.join(', ')})`);