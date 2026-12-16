#!/usr/bin/env node
// Fast, dependency-free integrity checks for the captured tree and local app.

import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const live = path.join(root, 'research/live/site');
const app = path.join(root, 'app');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(root, p));
const sha256 = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

const manifest = JSON.parse(read('research/asset-manifest.json'));
const assets = JSON.parse(read('research/asset-paths.json')).assets;
assert.equal(manifest.total, assets.length);
assert.equal(manifest.assets.length, assets.length - manifest.failures.length);
assert.deepEqual(
  manifest.failures.map((f) => f.path).sort(),
  ['fonts/font1.otf', 'fonts/font2.otf', 'images/daily.gif', 'images/point.png'],
);
console.log(`PASS asset inventory: ${assets.length} referenced, ${manifest.assets.length} present, 4 known upstream 404s`);

// Every captured asset that exists must be byte-identical in the app copy.
for (const asset of manifest.assets) {
  const liveFile = path.join(live, asset.path);
  const appFile = path.join(app, asset.path);
  assert.ok(fs.existsSync(liveFile), `live snapshot missing ${asset.path}`);
  assert.ok(fs.existsSync(appFile), `local app missing ${asset.path}`);
  assert.equal(sha256(liveFile), asset.sha256, `capture hash mismatch: ${asset.path}`);
  assert.equal(sha256(appFile), asset.sha256, `app asset differs from capture: ${asset.path}`);
}
console.log('PASS all 343 captured assets are byte-identical in research/live/site and app');

// Song catalog, chart shape, and note data.
const songCtx = { window: {}, console: { log() {} } };
vm.createContext(songCtx);
vm.runInContext(fs.readFileSync(path.join(live, 'songs.js'), 'utf8'), songCtx);
const songs = songCtx.window.SONGS;
assert.equal(songs.length, 94);
assert.equal(new Set(songs.map((s) => s.id)).size, 94);
let totalNotes = 0;
let totalHolds = 0;
let maxNotes = 0;
for (const song of songs) {
  for (const field of ['audio', 'chart', 'cover']) {
    assert.ok(song[field], `${song.id} missing ${field}`);
    assert.ok(exists(`app/${song[field]}`), `${song.id} ${field} not found: ${song[field]}`);
  }
  const chartCtx = { window: {} };
  vm.createContext(chartCtx);
  vm.runInContext(fs.readFileSync(path.join(app, song.chart), 'utf8'), chartCtx);
  const chart = chartCtx.window.CHART_DATA;
  assert.ok(Array.isArray(chart) && chart.length > 0, `invalid chart: ${song.chart}`);
  for (const n of chart) {
    assert.ok(Number.isFinite(n.time), `bad time in ${song.chart}`);
    assert.ok(Number.isInteger(n.lane) && n.lane >= 0 && n.lane <= 3, `bad lane in ${song.chart}`);
    if (n.duration !== undefined) assert.ok(Number.isFinite(n.duration), `bad duration in ${song.chart}`);
  }
  totalNotes += chart.length;
  totalHolds += chart.filter((n) => n.duration > 0).length;
  maxNotes = Math.max(maxNotes, chart.length);
}
assert.equal(totalNotes, 59081);
assert.equal(totalHolds, 22509);
assert.equal(maxNotes, 889);
console.log(`PASS 94 songs / 94 valid charts / 59,081 notes / 22,509 hold notes / 94 audio files`);

// Syntax-check every JavaScript file brought into the local app.
let jsFiles = 0;
for (const file of fs.readdirSync(app).filter((f) => f.endsWith('.js'))) {
  new vm.Script(fs.readFileSync(path.join(app, file), 'utf8'), { filename: file });
  jsFiles++;
}
for (const file of fs.readdirSync(path.join(app, 'charts')).filter((f) => f.endsWith('.js'))) {
  new vm.Script(fs.readFileSync(path.join(app, 'charts', file), 'utf8'), { filename: file });
}
console.log(`PASS JavaScript syntax: ${jsFiles} root scripts + 94 chart scripts`);

// Local-safety patches.
const html = read('app/game.html');
const lb = read('app/leaderboard.js');
const css = read('app/style.css');
assert.ok(!html.includes('cloud.umami.is'));
assert.ok(!lb.includes('gpbffmigrfacgwdjcqhj.supabase.co'));
assert.ok(!lb.includes('sb_publishable_'));
assert.match(lb, /YOUR_LOCAL_SUPABASE_URL/);
assert.match(lb, /YOUR_LOCAL_SUPABASE_KEY/);
assert.match(css, /@import url\('fonts\/google\.css'\)/);
assert.ok(!css.includes('GameFont1'));
assert.ok(!css.includes('GameFont2'));
assert.ok(!fs.readFileSync(path.join(app, 'game.js'), 'utf8').includes("images/point.png"));
assert.ok(!fs.readFileSync(path.join(app, 'daily.js'), 'utf8').includes('images/daily.gif'));
assert.deepEqual(read('app/game.html'), read('app/index.html'));

const googleCss = read('app/fonts/google.css');
const fontUrls = [...googleCss.matchAll(/url\('([^']+)'\)/g)].map((m) => m[1]);
assert.ok(fontUrls.length >= 8);
for (const url of fontUrls) assert.ok(exists(`app/fonts/${url}`), `missing self-hosted font: ${url}`);
console.log('PASS local safety: analytics removed, production Supabase disabled, fonts self-hosted, 404 UI fallbacks inlined');

// REA evidence produced against the immutable live snapshot.
const evidence = read('research/rea-analysis.json').trim().split('\n').map((line) => JSON.parse(line));
const final = evidence[evidence.length - 1];
assert.equal(final.operation, 'analyze_javascript_application');
assert.equal(final.normalized_result.statistics.parsed_javascript_files, 111);
assert.equal(final.normalized_result.statistics.parse_failures, 0);
assert.ok(final.normalized_result.semantic_graph.nodes.length > 40000);
console.log(`PASS REA evidence ${final.evidence_id.slice(0, 20)}…: 111 parsed JS files, 0 parse failures, ${final.normalized_result.semantic_graph.nodes.length} semantic nodes`);

console.log('STATIC VERIFICATION PASSED');
