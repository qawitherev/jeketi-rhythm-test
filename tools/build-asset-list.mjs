#!/usr/bin/env node
// Build a complete, root-relative asset list from the captured game code.
// This is a read-only analysis step: it does not fetch anything.

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(process.argv[2] || 'research/live/site');
const out = path.resolve(process.argv[3] || 'research/asset-paths.json');
const codeFiles = fs
  .readdirSync(root)
  .filter((name) => /\.(?:js|css|html)$/.test(name) && name !== 'sw.js');

const assets = new Set();
const add = (value) => {
  if (!value || typeof value !== 'string') return;
  value = value.trim().replace(/\\\//g, '/').replace(/^\.\//, '').replace(/^\/+/, '');
  value = value.split(/[?#]/)[0];
  if (!/^(?:images|music|charts|fonts|audio|assets)\//.test(value)) return;
  if (/[\s{}]|\$\{/.test(value)) return;
  assets.add(value);
};
const addRoot = (value) => {
  if (!value || typeof value !== 'string') return;
  value = value.trim().replace(/^\.\//, '').replace(/^\/+/, '').split(/[?#]/)[0];
  if (/^[A-Za-z0-9_.-]+\.(?:png|ico|svg|webmanifest)$/.test(value)) assets.add(value);
};

// 1) Quoted static paths embedded in JS strings, HTML, templates, or CSS.
const ext = '(?:ogg|mp3|m4a|wav|aac|opus|flac|webp|png|jpe?g|gif|svg|ico|otf|ttf|woff2?|mp4|webm)';
const pathInQuotes = new RegExp(
  `['"\`](?:\\.\\/)?((?:images|music|charts|fonts|audio|assets)\\/[^'"\`\\r\\n]+?\\.${ext})['"\`]`,
  'g',
);
for (const name of codeFiles) {
  const text = fs.readFileSync(path.join(root, name), 'utf8');
  for (const match of text.matchAll(pathInQuotes)) add(match[1]);
}

// 2) Song catalog: use the site's own JavaScript rather than guessing fields.
const sandbox = { window: {}, console: { log() {} } };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(root, 'songs.js'), 'utf8'), sandbox);
const songs = sandbox.window.SONGS;
if (!Array.isArray(songs)) throw new Error('songs.js did not define window.SONGS');
for (const song of songs) {
  add(song.audio);
  add(song.chart);
  add(song.cover);
  add(song.previewAudio);
}

// 3) Cards whose paths are assembled at runtime from member names.
const cardsSource = fs.readFileSync(path.join(root, 'cards.js'), 'utf8');
const teams = [...cardsSource.matchAll(/members:\s*\[([^\]]+)\]/g)];
for (const [, list] of teams) {
  for (const item of list.matchAll(/['"]([^'"]+)['"]/g)) {
    const id = item[1].toLowerCase();
    add(`images/cards/${id === 'feni' ? 'feni_v2' : id}.webp`);
  }
}

// 4) The shop creates trainee card paths from a literal name list.
const shopSource = fs.readFileSync(path.join(root, 'shop.js'), 'utf8');
const traineeMatch = /\[([^\]]+)\]\.forEach\(id\s*=>\s*\{[\s\S]*?images\/cards\//.exec(shopSource);
if (traineeMatch) {
  for (const item of traineeMatch[1].matchAll(/['"]([^'"]+)['"]/g)) add(`images/cards/${item[1]}.webp`);
}
// 5) Guest portrait paths are static and already captured above; ensure backs.
for (const [, guest] of shopSource.matchAll(/['"]([^'"]+)['"]/g)) {
  if (/^images\/cards\/[^/]+\.webp$/.test(guest)) add(guest);
}

// 6) The offline downloader's UI and starter-pack lists include assets that
// are referenced only at runtime by name.
const downloader = fs.readFileSync(path.join(root, 'downloader.js'), 'utf8');
const uiMatch = /const UI_IMAGES = \[([^\]]+)\]/s.exec(downloader);
if (uiMatch) for (const item of uiMatch[1].matchAll(/['"]([^'"]+)['"]/g)) add(`images/${item[1]}`);
const downloaderCards = /const CARDS = \[([^\]]+)\]/s.exec(downloader);
if (downloaderCards) {
  for (const item of downloaderCards[1].matchAll(/['"]([^'"]+)['"]/g)) {
    add(`images/cards/${item[1]}.webp`);
  }
}

// 7) Icons named in the web app manifest and inline HTML.
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
for (const icon of manifest.icons || []) addRoot(icon.src);
for (const match of fs.readFileSync(path.join(root, 'game.html'), 'utf8').matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (/^[A-Za-z0-9_.-]+\.(?:png|ico|svg|webmanifest)$/.test(match[1])) addRoot(match[1]);
  else add(match[1]);
}

const list = [...assets].sort();
const groups = {};
for (const p of list) {
  const group = p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : '.';
  (groups[group] ||= []).push(p);
}

fs.writeFileSync(
  out,
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      sourceRoot: root,
      counts: Object.fromEntries(Object.entries(groups).map(([k, v]) => [k, v.length])),
      assets: list,
    },
    null,
    2,
  ) + '\n',
);

console.log(`Wrote ${list.length} asset paths to ${out}`);
for (const [group, paths] of Object.entries(groups)) console.log(`  ${String(paths.length).padStart(3)}  ${group}/`);
