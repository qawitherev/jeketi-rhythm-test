#!/usr/bin/env node
// Capture the Google Fonts stylesheet imported by the game and self-host its
// Latin / Latin Extended WOFF2 files so the local build works offline.

import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve('research/dependencies/google-fonts');
const rawCssPath = path.join(outDir, 'google-fonts-raw.css');
const localCssPath = path.join(outDir, 'local.css');
const fontDir = path.join(outDir, 'files');
const fontUrl =
  'https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=M+PLUS+Rounded+1c:wght@800;900&family=Fredoka:wght@600;700&display=swap';

fs.mkdirSync(fontDir, { recursive: true });

let rawCss;
if (fs.existsSync(rawCssPath) && fs.statSync(rawCssPath).size > 0) {
  rawCss = fs.readFileSync(rawCssPath, 'utf8');
} else {
  const res = await fetch(fontUrl, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
    },
  });
  if (!res.ok) throw new Error(`Google Fonts stylesheet: HTTP ${res.status}`);
  rawCss = await res.text();
  fs.writeFileSync(rawCssPath, rawCss);
}

const blocks = rawCss.matchAll(/\/\*\s*([^*]+?)\s*\*\/\s*(@font-face\s*\{[\s\S]*?\})/g);
const kept = [];
for (const match of blocks) {
  const subset = match[1].trim();
  if (subset !== 'latin' && subset !== 'latin-ext') continue;
  kept.push({ subset, text: match[2] });
}
if (!kept.length) throw new Error('No Latin font faces found in Google Fonts stylesheet');

const downloads = new Map();
let num = 0;
for (const entry of kept) {
  entry.text = entry.text.replace(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g, (_, url) => {
    const filename = new URL(url).pathname.split('/').pop();
    downloads.set(filename, url);
    return `url('google/${filename}')`;
  });
  num++;
}

for (const [filename, url] of downloads) {
  const target = path.join(fontDir, filename);
  if (fs.existsSync(target) && fs.statSync(target).size > 0) continue;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Font ${filename}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (!buf.length) throw new Error(`Font ${filename}: empty body`);
  fs.writeFileSync(target, buf);
  console.log(`downloaded ${filename} (${buf.length} B)`);
}

const header =
  '/* Local copy of the Latin / Latin Extended faces from the Google Fonts stylesheet imported by style.css. */\n' +
  '/* Original stylesheet: research/dependencies/google-fonts/google-fonts-raw.css */\n\n';
fs.writeFileSync(localCssPath, header + kept.map((entry) => entry.text).join('\n\n') + '\n');
console.log(`Wrote ${kept.length} @font-face blocks and ${downloads.size} font files to ${outDir}`);
