#!/usr/bin/env node
// Download the root-relative assets discovered by build-asset-list.mjs.
// Existing non-empty files are retained unless --force is supplied.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const root = path.resolve(option('--root', 'research/live/site'));
const listPath = path.resolve(option('--list', 'research/asset-paths.json'));
const outPath = path.resolve(option('--out', 'research/asset-manifest.json'));
const origin = option('--origin', 'https://jeketi-rhythm.web.id');
const concurrency = Math.max(1, Number(option('--concurrency', '6')));
const force = flag('--force');
const timeoutMs = Number(option('--timeout-ms', '120000'));
const paths = JSON.parse(fs.readFileSync(listPath, 'utf8')).assets;

const previous = fs.existsSync(outPath)
  ? new Map(JSON.parse(fs.readFileSync(outPath, 'utf8')).assets?.map((a) => [a.path, a]) || [])
  : new Map();
const results = new Map();
const failures = [];

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const isText = (p) => /\.(js|css|html)$/i.test(p);

function saveManifest() {
  const sorted = [...results.values()].sort((a, b) => a.path.localeCompare(b.path));
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(
    outPath,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        origin,
        root,
        total: paths.length,
        complete: results.size === paths.length,
        assetBytes: sorted.reduce((n, a) => n + (a.bytes || 0), 0),
        failureCount: failures.length,
        failures,
        assets: sorted,
      },
      null,
      2,
    ) + '\n',
  );
}

async function fetchOne(rel) {
  const target = path.resolve(root, rel);
  const expectedPrefix = root + path.sep;
  if (!target.startsWith(expectedPrefix)) throw new Error(`Unsafe path: ${rel}`);
  const existing = fs.existsSync(target) && fs.statSync(target).size > 0 && !force;
  if (existing) {
    const buf = fs.readFileSync(target);
    return {
      path: rel,
      status: 200,
      bytes: buf.length,
      sha256: sha256(buf),
      contentType: previous.get(rel)?.contentType || null,
      source: 'existing',
    };
  }

  const url = new URL(rel, origin.endsWith('/') ? origin : origin + '/').href;
  let lastError;
  for (let attempt = 1; attempt <= 4; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        redirect: 'follow',
        signal: controller.signal,
        headers: { Accept: '*/*' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const type = res.headers.get('content-type') || '';
      if (!type || /text\/html/i.test(type)) {
        throw new Error(`Unexpected content-type: ${type || '(empty)'}`);
      }
      const buf = Buffer.from(await res.arrayBuffer());
      if (!buf.length) throw new Error('Empty response body');
      fs.mkdirSync(path.dirname(target), { recursive: true });
      const tmp = `${target}.partial-${process.pid}`;
      fs.writeFileSync(tmp, buf);
      fs.renameSync(tmp, target);
      return {
        path: rel,
        status: res.status,
        bytes: buf.length,
        sha256: sha256(buf),
        contentType: type,
        etag: res.headers.get('etag'),
        lastModified: res.headers.get('last-modified'),
        finalUrl: res.url,
        source: 'network',
        fetchedAt: new Date().toISOString(),
      };
    } catch (err) {
      lastError = err;
      if (attempt < 4) await sleep(800 * attempt);
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError || new Error('Download failed');
}

let next = 0;
let done = 0;
async function worker() {
  for (;;) {
    const index = next++;
    if (index >= paths.length) return;
    const rel = paths[index];
    try {
      const result = await fetchOne(rel);
      results.set(rel, result);
      done++;
      if (result.source === 'network' || done % 10 === 0 || done === paths.length) {
        console.log(`[${done}/${paths.length}] ${result.source === 'network' ? 'fetched' : 'kept'} ${rel} (${result.bytes} B)`);
      }
    } catch (err) {
      failures.push({ path: rel, error: String(err?.message || err) });
      console.error(`[FAIL] ${rel}: ${err?.message || err}`);
    }
    if (done % 5 === 0 || done === paths.length) saveManifest();
  }
}

console.log(`Downloading ${paths.length - (force ? 0 : [...paths].filter((p) => fs.existsSync(path.join(root, p))).length)} missing files from ${origin} to ${root}`);
await Promise.all(Array.from({ length: concurrency }, () => worker()));
saveManifest();

const bytes = [...results.values()].reduce((n, a) => n + a.bytes, 0);
console.log(`Done: ${results.size}/${paths.length} present, ${(bytes / 1048576).toFixed(1)} MiB total, ${failures.length} failed.`);
if (failures.length) {
  for (const f of failures) console.error(`  ${f.path}: ${f.error}`);
  process.exitCode = 1;
}
