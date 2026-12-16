#!/usr/bin/env node
// Browser smoke test for the local reverse-engineered build.
// It starts its own server, walks a brand-new profile through onboarding,
// plays part of the first chart with a deterministic timing bot, and checks
// results, pause/resume, and the main secondary screens.

import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shotDir = path.join(root, 'artifacts/e2e');
fs.mkdirSync(shotDir, { recursive: true });

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  const globalRoot = execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim();
  const req = createRequire(path.join(globalRoot, 'playwright', 'package.json'));
  ({ chromium } = req('playwright'));
}

const freePort = () =>
  new Promise((resolve, reject) => {
    const s = net.createServer();
    s.on('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const port = s.address().port;
      s.close(() => resolve(port));
    });
  });

const port = await freePort();
const base = `http://127.0.0.1:${port}`;
let serverLog = '';
const server = spawn(process.execPath, [path.join(root, 'server.mjs'), '--port', String(port)], {
  cwd: root,
  stdio: ['ignore', 'pipe', 'pipe'],
});
server.stdout.on('data', (d) => (serverLog += d));
server.stderr.on('data', (d) => (serverLog += d));

async function waitForServer() {
  for (let i = 0; i < 80; i++) {
    try {
      const res = await fetch(`${base}/__health`);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`Server did not start.\n${serverLog}`);
}

const timer = setTimeout(() => {
  console.error('E2E hard timeout');
  try {
    server.kill('SIGTERM');
  } catch {}
  process.exit(1);
}, 240000);
timer.unref();

let browser;
let page;
let pageErrors = [];
let failedRequests = [];
let externalRequests = [];

async function shot(name) {
  await page.screenshot({ path: path.join(shotDir, name) });
}

async function clickDom(selector) {
  const n = await page.locator(selector).count();
  assert.ok(n > 0, `Missing clickable element: ${selector}`);
  await page.locator(selector).first().evaluate((el) => el.click());
}

async function dismissOnboardingPopups() {
  // After the starter pack, the new-player notice and the 4,800-point welcome
  // gift can appear in either order. Click only those two known buttons, and
  // wait for a short quiet period so a delayed popup is not missed.
  const started = Date.now();
  let quietSince = Date.now();
  while (Date.now() - started < 12000) {
    const btn = page.locator('button:visible').filter({ hasText: /^(OK|ACCEPT)$/ });
    if (await btn.count()) {
      await btn.first().click({ force: true });
      quietSince = Date.now();
      await page.waitForTimeout(300);
    } else {
      await page.waitForTimeout(200);
      if (Date.now() - started > 2000 && Date.now() - quietSince > 1600) break;
    }
  }
}

async function waitForPlaying() {
  await page.waitForFunction(() => {
    try {
      return mode === 'playing';
    } catch {
      return false;
    }
  }, null, { timeout: 40000 });
}

try {
  await waitForServer();
  browser = await chromium.launch({
    headless: true,
    args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'],
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  page = await context.newPage();

  page.on('pageerror', (err) => pageErrors.push(String(err.message || err)));
  page.on('request', (req) => {
    if (!/^https?:/i.test(req.url())) return; // blob: URLs are local Blob objects
    const u = new URL(req.url());
    if (!['127.0.0.1', 'localhost'].includes(u.hostname)) externalRequests.push(req.url());
  });
  page.on('response', (res) => {
    if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
  });

  // Full first-run path: service worker, downloader, screens, onboarding.
  await page.goto(`${base}/game?v=1.0`, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => {
    const dl = document.getElementById('dl-screen');
    return !dl && getComputedStyle(document.getElementById('main-menu-screen')).display !== 'none';
  }, null, { timeout: 60000 });
  assert.equal(await page.evaluate(() => localStorage.getItem('jeketi.pack.p1')), '1');
  const swState = await page.evaluate(() =>
    navigator.serviceWorker.ready.then((r) => ({ active: !!(r.active || navigator.serviceWorker.controller), scope: r.scope }))
  );
  assert.equal(swState.active, true, 'service worker should be active');
  await shot('01-main-menu.png');

  await page.locator('#play-btn').click();
  await page.locator('.oshi-pick .op-ok').waitFor({ state: 'visible', timeout: 15000 });
  await shot('02-oshi-picker.png');
  await page.locator('.oshi-pick .op-ok').click();
  await page.locator('.oshi-confirm .oc-yes').click();
  await page.locator('#pack-overlay').waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForTimeout(350);

  let starterShot = false;
  for (let i = 0; i < 90; i++) {
    const phase = await page.locator('#pack-overlay').getAttribute('data-phase');
    if (phase === 'done') break;
    if (['idle', 'ready', 'revealed'].includes(phase)) {
      if (phase === 'ready' && !starterShot) {
        await shot('03-starter-pack.png');
        starterShot = true;
      }
      await page.keyboard.press('Space');
      await page.waitForTimeout(180);
    } else {
      await page.waitForTimeout(300);
    }
  }
  assert.equal(await page.locator('#pack-overlay').getAttribute('data-phase'), 'done');
  await page.locator('.pk-done').click();
  await page.waitForFunction(() => !document.getElementById('pack-overlay'), null, { timeout: 10000 });
  await page.waitForTimeout(900);
  await dismissOnboardingPopups();
  assert.equal(await page.evaluate(() => localStorage.getItem('jeketi.starterClaimed')), '1');
  const pointsAfterGift = Number(await page.evaluate(() => localStorage.getItem('jeketi.points')));
  assert.ok(pointsAfterGift >= 4800, `expected onboarding gift points, got ${pointsAfterGift}`);
  await page.waitForFunction(() => getComputedStyle(document.getElementById('menu-screen')).display !== 'none', null, { timeout: 10000 });
  await shot('04-song-select.png');

  // Open the first song's confirmation + leaderboard snapshot.
  await clickDom('.song-card .card-play-btn');
  await page.locator('#confirm-play.show').waitFor({ state: 'visible', timeout: 5000 });
  assert.match(await page.locator('#confirm-play').innerText(), /Ayo Senyumlah/);
  await clickDom('#confirm-play .cp-lb');
  await page.locator('#lb-pop.show').waitFor({ state: 'visible', timeout: 5000 });
  assert.ok((await page.locator('#lb-pop .lb-row').count()) >= 10, 'leaderboard snapshot should render rows');
  await clickDom('#lb-pop');
  await page.waitForTimeout(200);
  await shot('05-confirm-play.png');
  await page.locator('#confirm-play .cp-yes').click({ force: true });

  // With the starter cards the game asks for a center card before starting.
  await page.locator('#center-pick.show').waitFor({ state: 'visible', timeout: 10000 });
  await clickDom('.sq-cell');
  await page.waitForTimeout(200);
  assert.equal(await page.locator('#center-pick.confirm').count(), 1);
  await page.locator('#center-pick .cp-yes').click({ force: true });

  // Deterministic timing bot: hit the first 14 tap notes using the real
  // keyboard listeners (D/F/J/K), dispatching exactly when getSongTime()
  // reaches each note. This validates chart loading, clock, input and judging.
  await page.evaluate(() => {
    window.__auto = { hits: 0, errors: [], done: false };
    window.__autoTimer = setInterval(() => {
      try {
        if (mode !== 'playing' || window.__auto.done) return;
        const now = getSongTime();
        for (const n of queue) {
          if (n.judged || n.holding || n._auto || n.dur > 0) continue;
          if (n.time - now <= 10 && n.time - now > -80) {
            n._auto = true;
            window.__auto.hits++;
            const code = OPT.keys[n.lane];
            document.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true, cancelable: true }));
            setTimeout(() => document.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true, cancelable: true })), 30);
            break;
          }
        }
        if (window.__auto.hits >= 14) {
          window.__auto.done = true;
          clearInterval(window.__autoTimer);
        }
      } catch (e) {
        window.__auto.errors.push(String(e));
      }
    }, 2);
  });

  await waitForPlaying();
  await page.waitForFunction(() => window.__auto && window.__auto.done, null, { timeout: 20000 });
  const played = await page.evaluate(() => ({
    mode, score, combo, maxCombo, stats, judgedCount, t: getSongTime(),
    auto: window.__auto, song: currentSong && currentSong.id, notes: queue.length,
  }));
  assert.equal(played.song, 'ayo_senyumlah');
  assert.equal(played.notes, 724);
  assert.equal(played.stats.PERFECT, 14, `expected 14 PERFECT hits, got ${JSON.stringify(played.stats)}`);
  assert.equal(played.stats.MISS, 0);
  assert.equal(played.maxCombo, 14);
  assert.ok(played.score > 0);
  assert.equal(played.auto.errors.length, 0);
  await shot('06-gameplay.png');

  // End the run just after the test phrase; this is deliberate automation, not
  // a claim that a full 4+ minute song was played to its natural end.
  await page.evaluate(() => finishSong());
  await page.locator('#results.show').waitFor({ state: 'visible', timeout: 10000 });
  await page.waitForFunction(() => document.getElementById('final-acc').textContent.trim() === '100.0%', null, { timeout: 10000 });
  await page.waitForFunction(() => document.getElementById('final-combo').textContent.trim() === '14', null, { timeout: 10000 });
  const results = await page.evaluate(() => ({
    score: document.getElementById('final-score').textContent.trim(),
    combo: document.getElementById('final-combo').textContent.trim(),
    acc: document.getElementById('final-acc').textContent.trim(),
    perfect: document.getElementById('jc-perfect').textContent.trim(),
    best: JSON.parse(localStorage.getItem('jeketi.best.ayo_senyumlah') || 'null'),
  }));
  assert.equal(results.acc, '100.0%');
  assert.equal(results.combo, '14');
  assert.equal(results.perfect, '14');
  assert.ok(results.best && results.best.score > 0 && results.best.run.stats.PERFECT === 14);
  await shot('07-results.png');

  // Play Again skips confirmation. Check pause/resume and quit from gameplay.
  await page.locator('#btn-play-again').click({ force: true });
  await waitForPlaying();
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => {
    try { return mode === 'paused'; } catch { return false; }
  }, null, { timeout: 5000 });
  assert.equal(await page.locator('#pause-overlay.show').count(), 1);
  assert.equal(await page.evaluate(() => music.paused), true);
  await page.locator('#btn-resume').click({ force: true });
  await waitForPlaying();
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => {
    try { return mode === 'paused'; } catch { return false; }
  }, null, { timeout: 5000 });
  await page.locator('#btn-quit').click({ force: true });
  await page.waitForFunction(() => getComputedStyle(document.getElementById('menu-screen')).display !== 'none', null, { timeout: 5000 });

  // Secondary screens.
  await page.locator('#option-btn').click();
  await page.locator('#option-overlay.show').waitFor({ state: 'visible', timeout: 5000 });
  await shot('08-options.png');
  await page.locator('#option-overlay .opt-done').click({ force: true });

  await page.locator('#daily-btn').click();
  await page.locator('#daily-screen').waitFor({ state: 'visible', timeout: 5000 });
  await shot('09-daily.png');
  await page.locator('#daily-screen .dy-back').click({ force: true });

  await page.locator('#my-cards-btn').click();
  await page.locator('#cards-screen').waitFor({ state: 'visible', timeout: 5000 });
  await page.locator('#cards-back-btn').click({ force: true });

  await page.locator('#shop-btn').click();
  await page.locator('.sh-shop').waitFor({ state: 'visible', timeout: 5000 });
  await shot('10-shop.png');
  await page.locator('.sh-shop .sh-back').click({ force: true });

  await page.locator('#credits-btn').click();
  await page.locator('#credits-screen.show').waitFor({ state: 'visible', timeout: 5000 });
  await page.locator('#credits-screen .cr-back').click({ force: true });

  assert.equal(pageErrors.length, 0, `page errors: ${pageErrors.join(' | ')}`);
  assert.equal(failedRequests.length, 0, `failed requests: ${failedRequests.join(' | ')}`);
  assert.equal(externalRequests.length, 0, `external requests: ${externalRequests.join(' | ')}`);

  console.log('PASS full first-run onboarding, SW cache, starter pack, oshi/center pick');
  console.log('PASS song selection, leaderboard snapshot, chart load, 14 timed PERFECT hits');
  console.log('PASS results/100.0% accuracy/best-score persistence, pause-resume-quit');
  console.log('PASS options, daily, cards, shop and credits screens');
  console.log(`PASS zero page errors, failed responses or external network requests`);
  console.log(`Screenshots: ${shotDir}`);
} catch (err) {
  console.error('E2E FAILURE:', err?.stack || err);
  console.error(`Page errors: ${pageErrors.join(' | ') || '(none)'}`);
  console.error(`Failed requests: ${failedRequests.join(' | ') || '(none)'}`);
  console.error(`External requests: ${externalRequests.join(' | ') || '(none)'}`);
  if (page) await page.screenshot({ path: path.join(shotDir, 'failure.png') }).catch(() => {});
  process.exitCode = 1;
} finally {
  clearTimeout(timer);
  await browser?.close().catch(() => {});
  server.kill('SIGTERM');
  await new Promise((resolve) => {
    server.once('exit', resolve);
    setTimeout(resolve, 1500);
  });
}
