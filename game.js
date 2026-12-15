if (window.__applyViewport) window.__applyViewport();

const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const HAS_TRANSLATE = !!(window.CSS && CSS.supports && CSS.supports('translate', '0 0'));

function mk(tag, id, parent) {
  const el = document.createElement(tag);
  if (id) el.id = id;
  (parent || document.body).appendChild(el);
  return el;
}

const game = document.getElementById('game');
const mainMenuScreen = document.getElementById('main-menu-screen');
const menuScreen = document.getElementById('menu-screen');
const songGrid = document.getElementById('song-grid');
const playBtn = document.getElementById('play-btn');
const backToMainBtn = document.getElementById('back-to-main-btn');

(function useM4aWhereOggUnsupported() {
  try {
    const a = document.createElement('audio');
    const canOgg = !!(a.canPlayType && a.canPlayType('audio/ogg; codecs="vorbis"'));
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if ((canOgg && !ios) || !Array.isArray(window.SONGS)) return;
    const swap = (u) => (typeof u === 'string' ? u.replace(/\.ogg(\?.*)?$/i, '.m4a$1') : u);
    const M4A_ONLY = null;
    window.SONGS.forEach((s) => {
      if (!s || (M4A_ONLY && M4A_ONLY.indexOf(s.id) < 0)) return;
      if (s.audio) s.audio = swap(s.audio);
      if (s.previewAudio) s.previewAudio = swap(s.previewAudio);
    });
  } catch (e) {  }
})();

const music = document.getElementById('music');
music.preload = 'auto';
music.addEventListener('error', () => {
  if (music.getAttribute('src')) console.warn('music element error, code:', music.error && music.error.code, music.error && music.error.message);
});

const SILENT_WAV = (() => {
  const n = 800, b = new Uint8Array(44 + n), v = new DataView(b.buffer);
  const text = (at, s) => { for (let i = 0; i < s.length; i++) b[at + i] = s.charCodeAt(i); };
  text(0, 'RIFF'); v.setUint32(4, 36 + n, true); text(8, 'WAVEfmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
  text(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
})();
let musicUnlocked = false;
function unlockMusic() {
  if (musicUnlocked || music.getAttribute('src')) return;
  const clear = () => {
    if (music.getAttribute('src') !== SILENT_WAV) return;
    music.pause(); music.removeAttribute('src'); music.load();
  };
  music.src = SILENT_WAV;
  const p = music.play();
  if (p && p.then) p.then(() => { musicUnlocked = true; clear(); }, clear);
}
['touchend', 'click', 'keydown'].forEach((type) => document.addEventListener(type, unlockMusic, true));
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
const scoreEl = document.getElementById('score');
const comboEl = document.getElementById('combo');
const judgementEl = document.getElementById('judgement');

const playfieldEl = document.getElementById('playfield');
const fieldBgCv = document.getElementById('field-bg');
const fieldCv = document.getElementById('field');
const bgCtx = fieldBgCv.getContext('2d');
const ctx = fieldCv.getContext('2d');
const COARSE = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
const PHONE_FX = COARSE && !(window.matchMedia && window.matchMedia('(any-pointer: fine)').matches);

const screenFlash = mk('div', 'screen-flash');
const missFlash = mk('div', 'miss-flash');
const tierGlow = mk('div', 'tier-glow');
const beatPulse = mk('div', 'beat-pulse');
const BEAT_PULSE = false;
const SCREEN_FLASH = false;
if (!BEAT_PULSE) beatPulse.style.display = 'none';
if (!SCREEN_FLASH) screenFlash.style.display = 'none';

comboEl.innerHTML = '<span class="combo-num"></span><span class="combo-label">COMBO</span>';
comboEl.className = 'off';
const comboNumEl = comboEl.querySelector('.combo-num');

const timingEl = mk('div', 'timing');

const tierBanner = mk('div', 'tier-banner');
tierBanner.innerHTML = '<div class="tb-title"></div><div class="tb-sub"></div>';
const tbTitle = tierBanner.querySelector('.tb-title');
const tbSub = tierBanner.querySelector('.tb-sub');

const countdownEl = mk('div', 'countdown');

const lifeEl = mk('div', 'life');
lifeEl.innerHTML = '<div id="life-fill"></div>';
const lifeFill = lifeEl.querySelector('#life-fill');

const status = document.createElement('div');
status.style.cssText =
  'position:fixed;bottom:8px;right:8px;color:#0f0;font-family:monospace;' +
  'font-size:10px;z-index:999;white-space:pre;background:rgba(0,0,0,0.7);' +
  'padding:4px 8px;border-radius:6px;line-height:1.4;display:none;';
document.body.appendChild(status);
function setStatus(t) { status.textContent = t; }

const pauseBtn = document.createElement('button');
pauseBtn.id = 'pause-btn';
pauseBtn.textContent = '❚❚';
pauseBtn.setAttribute('aria-label', 'Pause');
document.body.appendChild(pauseBtn);

const pauseOverlay = document.createElement('div');
pauseOverlay.id = 'pause-overlay';
pauseOverlay.innerHTML = `
  <div class="pause-card">
    <div class="tape-top"></div>
    <div class="pause-title">PAUSED</div>
    <div class="pause-buttons">
      <button id="btn-resume" class="pause-btn-text pb-resume">RESUME</button>
      <div class="pause-row">
        <button id="btn-restart" class="pause-btn-text pb-restart">RESTART</button>
        <button id="btn-quit" class="pause-btn-text pb-exit">EXIT</button>
      </div>
    </div>
  </div>
`;
document.body.appendChild(pauseOverlay);
const btnResume = document.getElementById('btn-resume');
const btnQuit = document.getElementById('btn-quit');
const btnRestart = document.getElementById('btn-restart');

const gameOver = document.createElement('div');
gameOver.id = 'game-over';
gameOver.innerHTML = `
  <div class="gameover-card">
    <div class="tape-top"></div>
    <div class="gameover-cover" id="go-cover"></div>
    <div class="gameover-song" id="go-song"></div>
    <div class="gameover-title"><img src="images/game-over.gif" class="title-img" alt="GAME OVER"></div>
    <div class="gameover-stats">
      <div class="gameover-stat">
        <div class="results-label">Score</div>
        <div class="gameover-value" id="go-score">0</div>
      </div>
      <div class="gameover-stat">
        <div class="results-label">Most Combo</div>
        <div class="gameover-value combo-value" id="go-combo">0</div>
      </div>
    </div>
    <div class="gameover-buttons">
      <button id="btn-go-play-again" class="gif-btn"><img src="images/play-again.gif" class="btn-gif" alt="Play Again"></button>
      <button id="btn-go-back" class="gif-btn"><img src="images/exit.gif" class="btn-gif" alt="Exit"></button>
    </div>
  </div>
`;
document.body.appendChild(gameOver);
const goScoreEl = document.getElementById('go-score');
const goComboEl = document.getElementById('go-combo');
const goSongEl = document.getElementById('go-song');
const goCoverEl = document.getElementById('go-cover');
const btnGoPlayAgain = document.getElementById('btn-go-play-again');
const btnGoBack = document.getElementById('btn-go-back');

const SPEED_MIN = 0, SPEED_MAX = 10, SPEED_STEP = 0.5, SPEED_DEFAULT = 4;
const SPEED_RESET_VER = 1;
const GFX_RESET_VER = 1;
const GFX_DEFAULT = true;
const SPEED_SCALE = 2;
const approachFor = (speed) => Math.round(10000 / (2 + 1.6 * speed));
let APPROACH_TIME = approachFor(SPEED_DEFAULT);
const HIT_WINDOWS = { PERFECT: 40, GREAT: 80, GOOD: 130, BAD: 200 };
const MAX_WINDOW = HIT_WINDOWS.BAD;
const DEFAULT_KEYS = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'];
const RESERVED_KEYS = ['Escape', 'Tab', 'Enter', 'ArrowLeft', 'ArrowRight'];
let KEY_TO_LANE = {};
const HOLD_GRACE = 100;
const HOLD_TICK_INTERVAL = 100;
const HOLD_TICK_POINTS = 15;
const SPAWN_LEAD = 150;

const TIER_STEPS = [48, 100, 200, 480];
const COMBO_SHOW_FROM = 10;

const JUDGE = {
  PERFECT: { name: 'PERFECT', points: 100, color: '#ffcc00', beam: '#ffcc33', kick: 0.45 },
  GREAT:   { name: 'GREAT',   points: 70,  color: '#5dbcf2', beam: '#4da8ff', kick: 0.25 },
  GOOD:    { name: 'GOOD',    points: 40,  color: '#3cb54a', beam: '#66d9a8', kick: 0.15 },
  BAD:     { name: 'BAD',     points: 0,   color: '#e6212a', beam: '#ff5252', kick: 0 },
};
const ACC_WEIGHTS = { PERFECT: 1, GREAT: 0.9, GOOD: 0.8, BAD: 0, MISS: -10 };
const GRADE_RANK = { C: 1, B: 2, A: 3, S: 4, SS: 5 };

const BASE_MAX_SCORE = 500000;
const GRADE_RULES = [
  { g: 'SS', score: 1400000, acc: 0.95, noMiss: true },
  { g: 'S',  score: 1000000, acc: 0.90 },
  { g: 'A',  score: 800000,  acc: 0.85 },
  { g: 'B',  score: 600000,  acc: 0.80 },
];

const SHAKE_SCALE = reduceMotion ? 0 : 0.5;
const SHAKE_MAX = 1.6;
const COUNTDOWN_STEP = 800;
const STORE_PREFIX = 'jeketi.best.';

let mode = 'idle';
let songStarting = false, songStartingAt = 0;
function playBusy() { return (songStarting && performance.now() - songStartingAt < 60000) || mode !== 'idle'; }
let currentSong = null;
let selectedSong = null;
let currentChart = [];

let queue = [];
let spawnIdx = 0;
let active = [];
let laneQueues = [[], [], [], []];
let laneHead = [0, 0, 0, 0];

let score = 0, combo = 0, maxCombo = 0, displayScore = 0;
let stats = { PERFECT: 0, GREAT: 0, GOOD: 0, BAD: 0, MISS: 0 };
let judgedCount = 0;
let perfectStreak = 0;
let missCount = 0;
let missLimit = 20;
const PERFECTS_PER_HEAL = 50;
let healCount = 0;
let scoreMult = 1;
let scoreNorm = 1;
let scoreExact = 0;
function addScore(points) { scoreExact += points * scoreMult * scoreNorm; score = Math.round(scoreExact); }
function perfectRunTotal() {
  let t = 0;
  for (const n of queue) t += n.dur > 0 ? 100 + Math.floor(n.dur / HOLD_TICK_INTERVAL) * HOLD_TICK_POINTS + 50 : 100;
  return t;
}

let useAudio = false, wallStart = 0, wallOffset = 0, pauseStartWall = 0;
let frozenTime = 0;
let lastPlayNow = null;
let playToken = 0;
let introShow = false;

let anchorAudio = 0, anchorPerf = 0, lastAudioRaw = -1;
let smoothT = 0, smoothPerf = 0, errSince = 0;

let countdownEnd = 0, lastCountdownNum = 0;
let audioCtx = null;
let loopRunning = false;
let lastFrameT = 0;
let lastScorePulse = 0;
let kick = 0;
let lastBeatOpacity = -1;

let songFx = null;
let frameEma = 16.7;
let qRung = 0, qLowRes = false;
const WEAK_DEVICE = COARSE && ((navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4));
let shownScoreInt = -1;
let judgeAnim = null, timingAnim = null, bannerAnim = null;
let perfectTilt = 1;
let lastPopScore = 0, lastPopCombo = 0, lastBuzz = 0;
let accFx = 0, accBeat = 0;
const NUM_FMT = new Intl.NumberFormat();
function buzz(ms) {
  if (!navigator.vibrate || !OPT.vib) return;
  const t = performance.now();
  if (t - lastBuzz < 80) return;
  lastBuzz = t;
  navigator.vibrate(ms);
}
const OPT_KEY = 'jeketi.options';
const OPT = { music: 1, sfx: 1, vib: true, gfx: GFX_DEFAULT, speed: SPEED_DEFAULT, extra: 0, offset: 0, keys: DEFAULT_KEYS.slice() };
const OFFSET_MIN = -480, OFFSET_MAX = 480, OFFSET_STEP = 5;
function clockShift() { return useAudio ? -OPT.offset : 0; }
const EXTRA_MAX = 10, EXTRA_STEP = 0.5;
function effSpeed() { return OPT.speed + (OPT.speed >= SPEED_MAX ? OPT.extra : 0); }
try {
  const o = JSON.parse(localStorage.getItem(OPT_KEY) || '{}');
  if (typeof o.music === 'number') OPT.music = Math.max(0, Math.min(1, o.music));
  if (typeof o.sfx === 'number') OPT.sfx = Math.max(0, Math.min(1, o.sfx));
  if (typeof o.vib === 'boolean') OPT.vib = o.vib;
  if (Array.isArray(o.keys) && o.keys.length === 4 && o.keys.every((k) => typeof k === 'string' && k && RESERVED_KEYS.indexOf(k) < 0) && new Set(o.keys).size === 4) OPT.keys = o.keys.slice();
  if (o.gfxReset === GFX_RESET_VER && typeof o.gfx === 'boolean') OPT.gfx = o.gfx;
  if (typeof o.offset === 'number' && isFinite(o.offset)) OPT.offset = Math.max(OFFSET_MIN, Math.min(OFFSET_MAX, Math.round(o.offset / OFFSET_STEP) * OFFSET_STEP));
  if (typeof o.extra === 'number' && isFinite(o.extra)) OPT.extra = Math.max(0, Math.min(EXTRA_MAX, Math.round(o.extra / EXTRA_STEP) * EXTRA_STEP));
  if (o.speedReset === SPEED_RESET_VER && typeof o.speed === 'number' && isFinite(o.speed)) {
    const sp = o.speedScale === SPEED_SCALE ? o.speed : (o.speed - 2) / 1.6;
    OPT.speed = Math.max(SPEED_MIN, Math.min(SPEED_MAX, Math.round(sp / SPEED_STEP) * SPEED_STEP));
  }
} catch (e) {  }
APPROACH_TIME = approachFor(effSpeed());
function rebuildKeyMap() { KEY_TO_LANE = {}; OPT.keys.forEach((code, i) => { KEY_TO_LANE[code] = i; }); }
rebuildKeyMap();
function keyLabel(code) {
  if (/^Key[A-Z]$/.test(code)) return code.slice(3);
  if (/^Digit\d$/.test(code)) return code.slice(5);
  if (/^Numpad\d$/.test(code)) return 'N' + code.slice(6);
  const names = { Space: 'SPACE', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`', ArrowUp: '\u2191', ArrowDown: '\u2193', ShiftLeft: 'L-SHIFT', ShiftRight: 'R-SHIFT', ControlLeft: 'L-CTRL', ControlRight: 'R-CTRL', AltLeft: 'L-ALT', AltRight: 'R-ALT' };
  return names[code] || code.replace(/^(Numpad|Arrow)/, '').toUpperCase();
}
function saveOpt() { try { localStorage.setItem(OPT_KEY, JSON.stringify(Object.assign({ speedScale: SPEED_SCALE, speedReset: SPEED_RESET_VER, gfxReset: GFX_RESET_VER }, OPT))); } catch (e) {  } }

const LITE_DPR = 0.75;
const FLAT_HOLD = true;
function fxLite() { return qRung >= 3; }
function fxLight() { return !OPT.gfx || qRung >= 2; }
function fxMid() { return !OPT.gfx || qRung >= 2; }

const CLOCK_SNAP_MS = 400;
const CLOCK_MAX_SLEW = 0.12;
const CLOCK_DEAD_MS = 12;
const CLOCK_SLOW_GAIN = 0.01;
const CLOCK_SLOW_SLEW = 0.02;
const CLOCK_FAST_GAIN = 0.1;
const CLOCK_BIG_MS = 60;
const CLOCK_BIG_HOLD_MS = 250;
const WARMUP_MS = 2000;
const CLOCK_EARLY_MS = 1500;
const CLOCK_EARLY_SNAP_MS = 1000;
const AMBIENT_DELAY_MS = 1200;
let playBeganAt = 0, introFrames = 0;

const DBG = /[?&]debug\b/.test(location.search);
const dbg = { snaps: 0, maxErr: 0, fast: 0, long: 0, worst: 0, last: 0 };
const dbgEl = document.createElement('div');
dbgEl.style.cssText = 'position:fixed;bottom:8px;left:8px;color:#0f0;font:10px/1.4 monospace;z-index:999;white-space:pre;background:rgba(0,0,0,0.7);padding:4px 8px;border-radius:6px;pointer-events:none;display:' + (DBG ? 'block' : 'none') + ';';
document.body.appendChild(dbgEl);
function dbgReset() { dbg.snaps = 0; dbg.maxErr = 0; dbg.fast = 0; dbg.long = 0; dbg.worst = 0; dbg.last = 0; }
function dbgTick(dt) {
  if (performance.now() - playBeganAt < 10000) { if (dt > 33) dbg.long++; if (dt > dbg.worst) dbg.worst = dt; }
  const t = performance.now();
  if (t - dbg.last < 400) return;
  dbg.last = t;
  dbgEl.textContent = 'first 10 s of the song\nclock jumps: ' + dbg.snaps + '   worst clock error: ' + Math.round(dbg.maxErr) + ' ms   fast-catch-up frames: ' + dbg.fast + '\nslow frames (>33 ms): ' + dbg.long + '   worst: ' + Math.round(dbg.worst) + ' ms\nnow, whole song: rung R' + qRung + (qLowRes ? ' (small canvas)' : '') + '   p95 frame (5 s): ' + qP95.toFixed(1) + ' ms';
}

const hitBarTimers = [null, null, null, null];
const laneFlashTimers = [null, null, null, null];
const pressedLanes = new Set();
const activeTouches = new Map();

function resetClock() {
  const raw = music.currentTime * 1000;
  lastAudioRaw = raw;
  anchorAudio = raw;
  anchorPerf = performance.now();
  smoothT = raw;
  smoothPerf = anchorPerf;
  errSince = 0;
}

function getSongTime() {
  if (mode === 'paused' || mode === 'countdown' || mode === 'resuming') return frozenTime + clockShift();
  if (!useAudio) return performance.now() - wallStart - wallOffset;

  const p = performance.now();
  const raw = music.currentTime * 1000;
  if (raw !== lastAudioRaw) {
    lastAudioRaw = raw;
    anchorAudio = raw;
    anchorPerf = p;
  }
  const est = anchorAudio + (p - anchorPerf);
  if (p !== smoothPerf) {
    const dt = p - smoothPerf;
    let t = smoothT + dt;
    const err = est - t;
    if (DBG && performance.now() - playBeganAt < 10000 && Math.abs(err) > dbg.maxErr) dbg.maxErr = Math.abs(err);
    const aerr = Math.abs(err);
    const early = playBeganAt > 0 && p - playBeganAt < CLOCK_EARLY_MS;
    if (aerr > (early ? CLOCK_EARLY_SNAP_MS : CLOCK_SNAP_MS)) { t = est; errSince = 0; if (DBG) dbg.snaps++; }
    else {
      if (aerr >= CLOCK_BIG_MS) { if (!errSince) errSince = p; } else errSince = 0;
      const k = Math.min(1, dt / 16.7);
      let corr, lim;
      if (errSince && !early && p - errSince >= CLOCK_BIG_HOLD_MS) {
        corr = err * CLOCK_FAST_GAIN * k; lim = dt * CLOCK_MAX_SLEW;
        if (DBG && p - playBeganAt < 10000) dbg.fast++;
      } else {
        const e = aerr <= CLOCK_DEAD_MS ? 0 : (err > 0 ? err - CLOCK_DEAD_MS : err + CLOCK_DEAD_MS);
        corr = e * CLOCK_SLOW_GAIN * k; lim = dt * CLOCK_SLOW_SLEW;
      }
      t += corr > lim ? lim : corr < -lim ? -lim : corr;
    }
    smoothT = t;
    smoothPerf = p;
  }
  return smoothT + clockShift();
}

function startUpdateLoop() {
  if (loopRunning) return;
  loopRunning = true;
  requestAnimationFrame(update);
}

function measureLane() { layoutField(); if (songFx && songFx.resize) songFx.resize(); }
if ('ResizeObserver' in window) new ResizeObserver(measureLane).observe(playfieldEl);
window.addEventListener('resize', measureLane);

function bestGrade(a, b) {
  const g = (GRADE_RANK[a] || 0) >= (GRADE_RANK[b] || 0) ? a : b;
  return GRADE_RANK[g] ? g : 'C';
}
// score and grade (tier) are separate bests: a run can reach a higher grade with a lower score
function loadBest(id) {
  try {
    const raw = localStorage.getItem(STORE_PREFIX + id);
    const o = raw ? JSON.parse(raw) : null;
    if (!o) return null;
    const run = o.run || {};
    o.score = Math.max(Number(o.score) || 0, Number(run.score) || 0);
    o.grade = bestGrade(o.grade, run.grade);
    o.fc = !!(o.fc || run.fc);
    o.ap = !!(o.ap || run.ap);
    if (o.run) { o.combo = run.combo; o.acc = run.acc; }
    return o;
  } catch (e) { return null; }
}
function saveBest(id, obj) {
  try { localStorage.setItem(STORE_PREFIX + id, JSON.stringify(obj)); return true; }
  catch (e) { console.warn('could not save best score', e); return false; }
}

let previewAudio = null, previewTimer = null, previewToken = 0;

function stopPreview() {
  previewToken++;
  clearInterval(previewTimer);
  previewTimer = null;
  if (previewAudio) { try { previewAudio.pause(); } catch (e) {  } }
}

function releasePreview() {
  clearTimeout(previewDelay);
  stopPreview();
  if (!previewAudio) return;
  try { previewAudio.removeAttribute('src'); previewAudio.load(); } catch (e) {  }
}

let holdPreview = false;
function setPreviewHold(v) {
  holdPreview = !!v;
  if (!v && mode === 'idle' && selectedSong && menuScreen.style.display !== 'none' && !document.getElementById('pack-overlay')) startPreview(selectedSong);
}

const previewUrlOf = (song) => song.previewAudio || song.audio;
const absUrl = (u) => new URL(u, document.baseURI).href;

function ensurePreviewAudio() {
  if (!previewAudio) { previewAudio = new Audio(); previewAudio.preload = 'auto'; }
  return previewAudio;
}

const warmedPreviews = new Set();
function warmPreview(song) {
  if (!song || !song.audio || song.preview === false) return;
  if (playBusy()) return;
  const url = previewUrlOf(song);
  if (warmedPreviews.has(url)) return;
  warmedPreviews.add(url);
  try {
    const a = ensurePreviewAudio();
    if (!a.src) a.src = url;
    if (song.previewAudio) fetch(absUrl(url)).then(r => r.arrayBuffer()).catch(() => {});
  } catch (e) {  }
}

let previewUnlocked = false;
function unlockPreview() {
  if (previewUnlocked) return;
  const song = window.SONGS && window.SONGS[0];
  if (!song || !song.audio) return;
  previewUnlocked = true;
  try {
    const a = ensurePreviewAudio();
    const tok = previewToken;
    const url = previewUrlOf(song);
    if (a.src !== absUrl(url)) a.src = url;
    a.muted = true;
    const done = () => { a.muted = false; if (tok === previewToken) { try { a.pause(); } catch (e) {  } } };
    const p = a.play();
    if (p && p.then) p.then(done, () => { a.muted = false; previewUnlocked = false; });
    else done();
  } catch (e) {  }
}

function startPreview(song) {
  stopPreview();
  if (holdPreview) return;
  if (playBusy()) return;
  if (!song || !song.audio || song.preview === false) return;
  const a = ensurePreviewAudio();
  const token = previewToken;
  const isClip = !!song.previewAudio;
  const url = previewUrlOf(song);
  const start = typeof song.previewStart === 'number' ? song.previewStart : (isClip ? 0 : 15);
  const SONG_VOL = song.volume > 0 ? Number(song.volume) : 1;
  const targetVol = () => Math.min(1, 0.8 * SONG_VOL) * OPT.music, FADE_MS = 700;
  let LEN_MS = 14000;

  a.muted = false;
  a.volume = 0;
  if (a.src !== absUrl(url)) a.src = url;

  const seekAndFade = () => {
    if (token !== previewToken) return;
    const d = a.duration;
    try {
      if (isClip) a.currentTime = start;
      else a.currentTime = (isFinite(d) && start > d - 20) ? Math.max(0, d * 0.3) : start;
    } catch (e) {  }
    if (isClip && isFinite(d)) LEN_MS = Math.min(LEN_MS, Math.max(2000, (d - start) * 1000 - 200));
    const t0 = performance.now();
    clearInterval(previewTimer);
    previewTimer = setInterval(() => {
      if (token !== previewToken) return;
      const el = performance.now() - t0;
      let v = Math.min(1, el / FADE_MS) * targetVol();
      if (el > LEN_MS - FADE_MS) v = Math.max(0, (LEN_MS - el) / FADE_MS) * targetVol();
      a.volume = Math.max(0, Math.min(1, v));
      if (el >= LEN_MS) stopPreview();
    }, 60);
  };

  if (a.readyState >= 1) seekAndFade();
  else a.addEventListener('loadedmetadata', seekAndFade, { once: true });

  const p = a.play();
  if (p && p.catch) p.catch(() => {
    const retry = () => { if (token === previewToken) { const q = a.play(); if (q && q.catch) q.catch(() => {}); } };
    window.addEventListener('pointerdown', retry, { once: true, capture: true });
  });
}

window.addEventListener('load', () => setTimeout(() => warmPreview(window.SONGS && window.SONGS[0]), 800));

function setHudVisible(visible) {
  if (!visible && window.Shop) Shop.hideHud();
  scoreEl.style.display = visible ? '' : 'none';
  lifeEl.classList.toggle('show', visible);
}

function hideTransientHud() {
  countdownEl.classList.remove('show');
  document.body.classList.remove('intro-hud', 'intro-hud-in');
  if (introLoadingEl) introLoadingEl.style.display = 'none';
  timingEl.style.opacity = 0;
  tierBanner.getAnimations().forEach(a => a.cancel());
  judgementEl.getAnimations().forEach(a => a.cancel());
}

function hideAllOverlays() {
  optionEl.classList.remove('show');
  results.classList.remove('show');
  gameOver.classList.remove('show');
  pauseOverlay.classList.remove('show');
  pauseBtn.classList.remove('show');
  setHudVisible(false);
  hideTransientHud();
  clearSongFx();
  if (window.Cards) Cards.hideScreen();
  if (window.Shop) Shop.hide();
}

function showMainMenu() {
  stopPreview();
  hideAllOverlays();
  music.pause();
  music.currentTime = 0;
  mode = 'idle';
  mainMenuScreen.style.display = '';
  menuScreen.style.display = 'none';
  game.style.display = 'none';
}

function showSongSelect() {
  stopPreview();
  hideAllOverlays();
  music.pause();
  music.currentTime = 0;
  mode = 'idle';
  mainMenuScreen.style.display = 'none';
  menuScreen.style.display = '';
  game.style.display = 'none';
  document.querySelectorAll('.song-card.selected').forEach(c => c.classList.remove('selected'));
  selectedSong = null;
  selectedCardEl = null;
  updateCardBests();
  initCarousel();
}

function showGameScreen() {
  mainMenuScreen.style.display = 'none';
  menuScreen.style.display = 'none';
  game.style.display = '';
  setHudVisible(true);
  measureLane();
}

function titleSizeClass(t) {
  t = String(t);
  const n = t.length;
  let k = n > 38 ? 3 : n > 32 ? 2 : n > 24 ? 1 : 0;
  if (n >= 28 && k < 3) {
    // long titles: pick the smallest shrink step whose word wrap fits the title box
    // (2 lines normally, 3 lines at the smallest step); catches long words like "Menggandeng"
    const words = t.split(/\s+/), scale = [1, 0.86, 0.74, 0.64];
    for (let j = k; j < 4; j++) {
      const cap = 11.5 / scale[j], maxLines = j === 3 ? 3 : 2;
      let lines = 1, cur = 0, ok = true;
      for (const w of words) {
        if (w.length > cap) { ok = false; break; }
        if (cur === 0) cur = w.length;
        else if (cur + 1 + w.length <= cap) cur += 1 + w.length;
        else { lines++; cur = w.length; }
      }
      if (ok && lines <= maxLines) { k = j; break; }
      k = j;
    }
  }
  return k ? ' tl-' + k : '';
}

function buildMenu() {
  setTimeout(() => Store.warmCovers(), 600);
  songGrid.innerHTML = '';
  const songs = Array.isArray(window.SONGS) ? window.SONGS : [];
  selectedSong = null;

  if (songs.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'menu-empty';
    empty.textContent = 'No songs available';
    songGrid.appendChild(empty);
    return;
  }

  songs.forEach((song, i) => {
    const card = document.createElement('div');
    card.className = 'song-card';
    card.dataset.songId = song.id;
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.style.setProperty('--card-delay', `${-(i * 0.4)}s`);

    const coverUrl = song.cover || '';
    const coverHtml = coverUrl
      ? `<div class="song-cover"><div class="song-cover-fallback">♪</div><img src="${escapeHtml(coverUrl)}" alt="" decoding="async" onerror="this.remove()"></div>`
      : `<div class="song-cover"><div class="song-cover-fallback">♪</div></div>`;

    const dailyBadge = (window.Daily && Daily.isFeatured(song.id)) ? '<div class="daily-badge">★ DAILY +50%</div>' : '';
    card.innerHTML = `
      ${dailyBadge}${coverHtml}
      <div class="song-info">
        <div class="song-card-title${titleSizeClass(song.title || song.id)}">${escapeHtml(song.title || song.id)}</div>
        <div class="song-card-artist">${escapeHtml(song.artist || '')}</div>
      </div>
      <button class="card-play-btn" type="button" aria-label="Play ${escapeHtml(song.title || song.id)}"><svg class="card-play-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.2v13.6a1 1 0 0 0 1.52.85l11-6.8a1 1 0 0 0 0-1.7l-11-6.8A1 1 0 0 0 8.5 5.2z" fill="currentColor"/></svg></button>
    `;

    card._song = song;
    card._idx = i;

    card.addEventListener('click', (e) => {
      if (e.target.closest('.card-play-btn')) return;
      if (card !== selectedCardEl) selectCard(card, song);
      else playUiClick();
      centerCard(card, true);
    });

    card.addEventListener('keydown', (e) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        if (e.target.closest('.card-play-btn')) return;
        e.preventDefault();
        if (card === selectedCardEl) { beginSong(song); return; }
        selectCard(card, song);
        centerCard(card, true);
      }
    });

    const playBtnInside = card.querySelector('.card-play-btn');
    playBtnInside.addEventListener('click', (e) => {
      e.stopPropagation();
      beginSong(song);
    });

    songGrid.appendChild(card);
  });

  updateCardBests();
}

function updateCardBests() {
  updateCardStamps();
  try { if (window.Shop && Shop.renderBest) Shop.renderBest(); } catch (e) { console.warn('renderBest failed', e); }
}

function updateCardStamps() {
  songGrid.querySelectorAll('.song-card').forEach(card => {
    const song = card._song;
    const cover = card.querySelector('.song-cover');
    if (!song || !cover) return;
    let tg = cover.querySelector('.song-treasure');
    const found = !!(window.Treasure && Treasure.isFound(song.id));
    if (found && !tg) {
      tg = document.createElement('div');
      tg.className = 'song-treasure';
      tg.textContent = '\u2605 ' + Treasure.text(song.id).found;
      cover.appendChild(tg);
    } else if (!found && tg) tg.remove();
    const best = loadBest(song.id);
    const g = best && best.score > 0 ? (GRADE_RANK[best.grade] ? best.grade : 'C') : null;
    let st = cover.querySelector('.song-stamp');
    if (!g) { if (st) st.remove(); return; }
    if (!st) {
      st = document.createElement('div');
      cover.appendChild(st);
    }
    st.className = 'song-stamp g-' + g;
    st.textContent = g;
  });
}

function selectCard(card, song, fast) {
  if (selectedCardEl && selectedCardEl !== card) selectedCardEl.classList.remove('selected');
  card.classList.add('selected');
  selectedSong = song;
  selectedCardEl = card;
  cancelAnimationFrame(selectRaf);
  selectRaf = requestAnimationFrame(() => {
    const t = performance.now();
    if (t - selectSoundAt > 70) { selectSoundAt = t; try { playSongSelectSound(); } catch (e) {  } }
  });
  if (window.Shop && Shop.setSong) Shop.setSong(song);
  stopPreview();
  clearTimeout(previewDelay);
  previewDelay = setTimeout(() => {
    if (selectedSong !== song) return;
    startPreview(song);
    (window.requestIdleCallback || setTimeout)(() => {
      if (selectedSong !== song) return;
      const cards = carouselCards(), i = cards.indexOf(selectedCardEl);
      [i + 1, i - 1, i + 2, i - 2].forEach(j => { const c = cards[j]; if (i >= 0 && c && c._song && c._song.previewAudio) warmPreview(c._song); });
    });
  }, fast ? 30 : 260);
  clearTimeout(storeDelay);
  storeDelay = setTimeout(() => { if (selectedSong === song) { Store.prefetchChart(song); Store.keepAudio(song); } }, 1800);
}
let selectRaf = 0, selectSoundAt = 0;
let previewDelay = 0, storeDelay = 0;

let selectedCardEl = null;
let lastPlayedId = null;
let carouselRaf = 0, carouselSettle = null, lastWheelStep = 0;

function carouselCards() {
  return Array.from(songGrid.querySelectorAll('.song-card'));
}

function cardTargetLeft(card) {
  return card.offsetLeft + card.offsetWidth / 2 - songGrid.clientWidth / 2;
}

function centerCard(card, smooth) {
  const left = Math.max(0, cardTargetLeft(card));
  songGrid.scrollTo({ left, behavior: smooth && !reduceMotion ? 'smooth' : 'auto' });
}

let focusGeo = null, focusActive = [];
let lastTickCard = null, carouselDown = false;
const invalidateFocusGeo = () => { focusGeo = null; };
if ('ResizeObserver' in window) new ResizeObserver(() => { invalidateFocusGeo(); if (songGrid.clientWidth) updateCarouselFocus(); }).observe(songGrid);
if ('MutationObserver' in window) new MutationObserver(invalidateFocusGeo).observe(songGrid, { childList: true });
function getFocusGeo() {
  if (focusGeo) return focusGeo;
  if (!songGrid.clientWidth) return null;
  const cards = carouselCards();
  focusGeo = { cards, mid: cards.map(c => c.offsetLeft + c.offsetWidth / 2), w: cards.map(c => c.offsetWidth) };
  return focusGeo;
}
function updateCarouselFocus() {
  const g = getFocusGeo();
  if (!g || !g.cards.length) return null;
  const n = g.mid.length, mid = songGrid.scrollLeft + songGrid.clientWidth / 2;
  let lo = 0, hi = n - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (g.mid[m] < mid) lo = m + 1; else hi = m; }
  if (lo > 0 && mid - g.mid[lo - 1] <= g.mid[lo] - mid) lo--;
  const next = [];
  for (let i = Math.max(0, lo - 2); i <= Math.min(n - 1, lo + 2); i++) {
    const c = g.cards[i], f = Math.max(0, 1 - Math.abs(g.mid[i] - mid) / (g.w[i] * 1.15)).toFixed(2);
    if (c._f !== f) { c._f = f; c.style.setProperty('--f', f); }
    next.push(c);
  }
  for (const c of focusActive) if (next.indexOf(c) < 0 && c._f !== '0.00') { c._f = '0.00'; c.style.setProperty('--f', '0.00'); }
  focusActive = next;
  return g.cards[lo];
}
let scrollIdle = 0, lastScrollAt = 0;
function scrollIdleCheck() {
  const rest = 240 - (performance.now() - lastScrollAt);
  if (rest > 8) { scrollIdle = setTimeout(scrollIdleCheck, rest); return; }
  scrollIdle = 0;
  document.body.classList.remove('carousel-scrolling');
}
function markScrolling() {
  lastScrollAt = performance.now();
  if (scrollIdle) return;
  document.body.classList.add('carousel-scrolling');
  scrollIdle = setTimeout(scrollIdleCheck, 240);
}

function settleCarousel() {
  if (wheelBrowsing) return;
  if (carouselDown) return;
  const near = updateCarouselFocus();
  if (near && near !== selectedCardEl && near._song) selectCard(near, near._song);
}

function stepCarousel(dir) {
  const cards = carouselCards();
  if (!cards.length) return;
  let i = cards.indexOf(selectedCardEl);
  if (i < 0) i = 0;
  const next = cards[Math.max(0, Math.min(cards.length - 1, i + dir))];
  if (next === selectedCardEl) return;
  selectCard(next, next._song);
  centerCard(next, true);
}

function initCarousel() {
  const cards = carouselCards();
  if (!cards.length) return;
  lastTickCard = null;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (menuScreen.style.display === 'none') return;
    const target = cards.find(c => c.dataset.songId === lastPlayedId) || cards[0];
    centerCard(target, false);
    updateCarouselFocus();
    selectCard(target, target._song, true);
  }));
}

let sortByTitle = false;
(function addSortButton() {
  const optBtn = document.getElementById('option-btn');
  if (!optBtn) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'sort-btn';
  btn.className = 'gif-btn';
  btn.innerHTML = '<span class="back-pill sort-pill"><span>SORT BY</span><span class="sort-word">TITLE</span></span>';
  optBtn.insertAdjacentElement('afterend', btn);
  const label = btn.querySelector('.sort-word');
  const titleOf = (c) => String((c._song && (c._song.title || c._song.id)) || '');

  btn.addEventListener('click', () => {
    sortByTitle = !sortByTitle;
    label.textContent = sortByTitle ? 'DEFAULT' : 'TITLE';
    const cards = carouselCards();
    cards.sort(sortByTitle
      ? (a, b) => titleOf(a).localeCompare(titleOf(b), undefined, { sensitivity: 'base', numeric: true }) || a._idx - b._idx
      : (a, b) => a._idx - b._idx);
    const frag = document.createDocumentFragment();
    cards.forEach(c => frag.appendChild(c));
    songGrid.appendChild(frag);
    invalidateFocusGeo();
    lastTickCard = null;
    const keep = selectedCardEl || cards[0];
    if (keep) centerCard(keep, false);
    updateCarouselFocus();
  });
})();

songGrid.addEventListener('pointerdown', markScrolling, { passive: true });
songGrid.addEventListener('scroll', () => {
  markScrolling();
  const near = updateCarouselFocus();
  if (near && near !== lastTickCard) {
    if (lastTickCard) buzz(6);
    lastTickCard = near;
  }
  clearTimeout(carouselSettle);
  carouselSettle = setTimeout(settleCarousel, 110);
}, { passive: true });

songGrid.addEventListener('touchstart', () => { carouselDown = true; }, { passive: true });
const carouselLift = () => { carouselDown = false; clearTimeout(carouselSettle); carouselSettle = setTimeout(settleCarousel, 110); };
songGrid.addEventListener('touchend', carouselLift, { passive: true });
songGrid.addEventListener('touchcancel', carouselLift, { passive: true });

const isPCBrowser = () => !(window.matchMedia && matchMedia('(pointer: coarse)').matches);
const WHEEL_SPEED = 1.4;
const WHEEL_IDLE_MS = 150;
let wheelBrowsing = false, wheelTarget = 0, wheelRaf = 0, wheelTimer = 0;

function wheelGlide() {
  wheelRaf = 0;
  const cur = songGrid.scrollLeft, diff = wheelTarget - cur;
  if (Math.abs(diff) < 0.5) { songGrid.scrollLeft = wheelTarget; return; }
  let step = diff * 0.2;
  if (Math.abs(step) < 1) step = Math.sign(diff) * Math.min(1, Math.abs(diff));
  songGrid.scrollLeft = cur + step;
  wheelRaf = requestAnimationFrame(wheelGlide);
}

function beginWheelBrowse() {
  wheelBrowsing = true;
  wheelTarget = songGrid.scrollLeft;
  songGrid.style.scrollSnapType = 'none';
  document.querySelectorAll('.song-card.selected').forEach(c => c.classList.remove('selected'));
  clearTimeout(previewDelay);
  stopPreview();
}

function finishWheelBrowse() {
  wheelTimer = 0;
  if (wheelRaf) { wheelTimer = setTimeout(finishWheelBrowse, 60); return; }
  wheelBrowsing = false;
  songGrid.style.scrollSnapType = '';
  const near = updateCarouselFocus();
  if (near && near._song) { selectCard(near, near._song); centerCard(near, true); }
}

songGrid.addEventListener('wheel', (e) => {
  let d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  if (!d) return;
  e.preventDefault();
  markScrolling();

  if (isPCBrowser()) {
    if (e.deltaMode === 1) d *= 16; else if (e.deltaMode === 2) d *= songGrid.clientWidth;
    if (!wheelBrowsing) beginWheelBrowse();
    const max = Math.max(0, songGrid.scrollWidth - songGrid.clientWidth);
    wheelTarget = Math.max(0, Math.min(max, wheelTarget + d * WHEEL_SPEED));
    if (!wheelRaf) wheelRaf = requestAnimationFrame(wheelGlide);
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(finishWheelBrowse, WHEEL_IDLE_MS);
    return;
  }

  const t = performance.now();
  if (t - lastWheelStep < 160) return;
  lastWheelStep = t;
  stepCarousel(d > 0 ? 1 : -1);
}, { passive: false });

const DRAG_START_PX = 6;
const DRAG_MOMENTUM_MS = 260;
let mouseDrag = null;
songGrid.addEventListener('dragstart', (e) => e.preventDefault());
songGrid.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('.card-play-btn')) return;
  if (wheelRaf) { cancelAnimationFrame(wheelRaf); wheelRaf = 0; }
  mouseDrag = { id: e.pointerId, x0: e.clientX, left0: songGrid.scrollLeft, on: false, samples: [[e.timeStamp, e.clientX]], max: 0, cx: e.clientX, raf: 0 };
});
songGrid.addEventListener('pointermove', (e) => {
  const d = mouseDrag;
  if (!d || e.pointerId !== d.id) return;
  if (!d.on) {
    if (Math.abs(e.clientX - d.x0) < DRAG_START_PX) return;
    d.on = true;
    d.left0 = songGrid.scrollLeft; d.x0 = e.clientX;
    d.max = Math.max(0, songGrid.scrollWidth - songGrid.clientWidth);
    clearTimeout(wheelTimer);
    if (!wheelBrowsing) beginWheelBrowse();
    try { songGrid.setPointerCapture(e.pointerId); } catch (err) {  }
    songGrid.classList.add('dragging');
    markScrolling();
  }
  d.cx = e.clientX;
  if (!d.raf) d.raf = requestAnimationFrame(() => { d.raf = 0; applyDrag(d); });
  d.samples.push([e.timeStamp, e.clientX]);
  while (d.samples.length > 2 && e.timeStamp - d.samples[0][0] > 100) d.samples.shift();
});
function applyDrag(d) {
  songGrid.scrollLeft = Math.max(0, Math.min(d.max, d.left0 - (d.cx - d.x0)));
  wheelTarget = songGrid.scrollLeft;
}
function endMouseDrag(e) {
  const d = mouseDrag;
  if (!d || e.pointerId !== d.id) return;
  mouseDrag = null;
  if (!d.on) return;
  if (d.raf) { cancelAnimationFrame(d.raf); d.raf = 0; }
  applyDrag(d);
  try { songGrid.releasePointerCapture(e.pointerId); } catch (err) {  }
  const swallow = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
  songGrid.addEventListener('click', swallow, { capture: true, once: true });
  setTimeout(() => songGrid.removeEventListener('click', swallow, true), 0);
  const a = d.samples[0], b = d.samples[d.samples.length - 1];
  const v = b[0] > a[0] && e.type === 'pointerup' ? (b[1] - a[1]) / (b[0] - a[0]) : 0;
  const max = Math.max(0, songGrid.scrollWidth - songGrid.clientWidth);
  wheelTarget = Math.max(0, Math.min(max, songGrid.scrollLeft - v * DRAG_MOMENTUM_MS));
  if (!wheelRaf) wheelRaf = requestAnimationFrame(wheelGlide);
  clearTimeout(wheelTimer);
  wheelTimer = setTimeout(finishWheelBrowse, 60);
}
songGrid.addEventListener('pointerup', endMouseDrag);
songGrid.addEventListener('pointercancel', endMouseDrag);

window.addEventListener('resize', () => {
  if (menuScreen.style.display === 'none') return;
  invalidateFocusGeo();
  if (selectedCardEl) centerCard(selectedCardEl, false);
  updateCarouselFocus();
});

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

const chartCache = new Map();
function loadChartFile(url) {
  if (chartCache.has(url)) return chartCache.get(url);
  const p = new Promise((resolve, reject) => {
    const prevData = window.CHART_DATA;
    window.CHART_DATA = undefined;

    const s = document.createElement('script');
    s.src = url + (window.GAME_VERSION ? (url.indexOf('?') < 0 ? '?' : '&') + 'v=' + encodeURIComponent(window.GAME_VERSION) : '');
    s.onload = () => {
      const data = window.CHART_DATA;
      window.CHART_DATA = prevData;
      s.remove();
      if (!Array.isArray(data)) {
        reject(new Error('Chart did not set window.CHART_DATA. Open ' + url + ' and confirm line 1 is exactly:  window.CHART_DATA = ['));
        return;
      }
      resolve(data);
    };
    s.onerror = () => {
      window.CHART_DATA = prevData;
      s.remove();
      reject(new Error('Could not load ' + url + ' — check the file exists at that path'));
    };
    document.head.appendChild(s);
  });
  chartCache.set(url, p);
  p.catch(() => chartCache.delete(url));
  return p;
}

async function loadChartFor(song) {
  if (Array.isArray(song.chart)) return song.chart;
  return loadChartFile(song.chart);
}

const Store = (() => {
  let chartQueue = Promise.resolve();
  const warmedAudio = new Set();
  function prefetchChart(song) {
    if (!song || Array.isArray(song.chart) || !song.chart || chartCache.has(song.chart)) return;
    chartQueue = chartQueue.then(() => loadChartFile(song.chart).catch(() => {}));
  }
  function keepAudio(song) {
    if (!song || !song.audio || warmedAudio.has(song.audio)) return;
    if (playBusy()) return;
    warmedAudio.add(song.audio);
    try {
      const sw = navigator.serviceWorker && navigator.serviceWorker.controller;
      if (sw) sw.postMessage({ type: 'keep-audio', url: new URL(song.audio, document.baseURI).href });
    } catch (e) {  }
  }
  const coverKeep = [];
  function releaseCovers() { coverKeep.length = 0; }
  function warmCovers() {
    if (IS_IOS || coverKeep.length) return;
    const songs = Array.isArray(window.SONGS) ? window.SONGS : [];
    const idle = window.requestIdleCallback || (fn => setTimeout(fn, 400));
    let i = 0;
    (function next() {
      if (i >= songs.length) return;
      const s = songs[i++];
      if (s && s.cover) {
        const im = new Image();
        im.decoding = 'async';
        im.src = s.cover;
        if (im.decode) im.decode().catch(() => {});
        coverKeep.push(im);
      }
      idle(next);
    })();
  }
  return { prefetchChart, keepAudio, warmCovers, releaseCovers };
})();

function beginSong(song) { askPlay(song); }
function proceedSong(song) {
  const go = () => {
    if (matchMedia('(pointer: coarse)').matches) { tryFullscreen(); tryLandscapeLock(); }
    startSong(song);
  };
  if (window.Shop && Shop.openLineup(song, go)) return;
  go();
}
const audioLoadMax = () => (IS_IOS ? 60000 : 8000);
let songBlobUrl = null, songBlobFor = '';
function freeSongBlob() {
  if (songBlobUrl) { try { URL.revokeObjectURL(songBlobUrl); } catch (e) {  } }
  songBlobUrl = null; songBlobFor = '';
}
const IS_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function audioMimeOf(url) {
  const ext = String(url || '').split(/[?#]/)[0].split('.').pop().toLowerCase();
  return ({ mp3: 'audio/mpeg', m4a: 'audio/mp4', mp4: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav',
            ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/ogg', webm: 'audio/webm', flac: 'audio/flac' })[ext] || '';
}
(function soundWarning() {
  const ua = navigator.userAgent || '';
  const inApp = /FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|WhatsApp|MicroMessenger|Snapchat|Twitter|GSA\//i.test(ua)
    || (IS_IOS && !navigator.standalone && !/Safari\//.test(ua));
  const noSW = !('serviceWorker' in navigator) || !window.caches;
  if (!IS_IOS || location.protocol === 'file:' || /[?&]nosw/.test(location.search) || !(inApp || noSW)) return;
  let shown = false;
  const show = () => {
    if (shown || !document.body) return;
    shown = true;
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;background:rgba(10,20,14,.92);color:#f3ecd8;font-family:system-ui,-apple-system,sans-serif;text-align:center;padding:24px;box-sizing:border-box';
    el.innerHTML = '<div style="max-width:560px"><div style="font-size:26px;font-weight:800;margin-bottom:10px">Sound may not work here</div>' +
      '<div style="font-size:18px;line-height:1.4;opacity:.9">This browser can\'t save the songs on your device.<br>For the best experience, open this game in <b>Safari</b> (tap the Share or \u2022\u2022\u2022 button, then "Open in Safari").</div>' +
      '<div style="margin-top:20px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap">' +
      '<button id="sw-copy" style="font:inherit;font-weight:700;font-size:18px;padding:.6em 1.2em;border-radius:99px;border:0;background:#f3ecd8;color:#1d3a2a">Copy link</button>' +
      '<button id="sw-ok" style="font:inherit;font-weight:700;font-size:18px;padding:.6em 1.2em;border-radius:99px;border:2px solid #f3ecd8;background:transparent;color:#f3ecd8">Play anyway</button></div></div>';
    document.body.appendChild(el);
    el.querySelector('#sw-ok').onclick = () => el.remove();
    el.querySelector('#sw-copy').onclick = (e) => {
      let url = location.href;
      try { if (window.parent !== window) url = window.parent.location.origin + window.parent.location.pathname.replace(/[^/]*$/, ''); } catch (err) {  }
      const b = e.currentTarget;
      const ok = () => { b.textContent = 'Copied! Paste it in Safari'; };
      try { navigator.clipboard.writeText(url).then(ok, () => { b.textContent = url; }); } catch (err) { b.textContent = url; }
    };
  };
  if (document.body) show(); else addEventListener('DOMContentLoaded', show);
})();
(function newPlayerNotice() {
  const IOS_ONLY = false;
  const KEY = 'jeketi.iosNotice';
  const MSG = '\u2022 Kalau lagu dan beat dikira tidak sesuai, atur AUDIO OFFSET di menu OPTION\n\u2022 Jangan lupa EXPORT PROGRESS untuk simpan kartu dan skor ke device';
  if (IOS_ONLY && !IS_IOS) return;
  try { if (localStorage.getItem(KEY)) return; } catch (e) {  }
  let sawStarter = false, timer = 0;
  const needsStarter = () => { try { return !!(window.Packs && Packs.needsStarter()); } catch (e) { return false; } };
  const show = () => {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;inset:0;z-index:2147483400;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.6);padding:20px;box-sizing:border-box';
    el.innerHTML = '<div style="max-width:520px;width:100%;padding:22px 24px;border-radius:18px;text-align:center;background:#1d3a2a;border:3px solid #ffcc33;box-shadow:0 8px 30px rgba(0,0,0,.6);color:#f3ecd8;font-family:var(--font-ui,Fredoka,system-ui,sans-serif)">' +
      '<div style="font-size:22px;font-weight:900;letter-spacing:2px;color:#ffcc33;margin-bottom:10px">INFO</div>' +
      '<div style="font-size:17px;line-height:1.45;white-space:pre-line;text-align:left"></div>' +
      '<button type="button" style="margin-top:18px;font:inherit;font-weight:900;font-size:18px;letter-spacing:2px;padding:.5em 2em;border-radius:99px;border:3px solid #fff3b0;background:linear-gradient(180deg,#ffd34d,#e8a400);color:#fff;cursor:pointer">OK</button></div>';
    el.querySelector('div > div:nth-child(2)').textContent = MSG;
    el.querySelector('button').onclick = () => {
      try { localStorage.setItem(KEY, '1'); } catch (e) {  }
      el.remove();
      window.jeketiNoticePending = false;
      window.dispatchEvent(new Event('jeketi:notice-closed'));
    };
    document.body.appendChild(el);
  };
  timer = setInterval(() => {
    if (needsStarter()) { sawStarter = true; window.jeketiNoticePending = true; return; }
    if (!sawStarter) return;
    const onSongSelect = menuScreen.style.display !== 'none' && mode === 'idle' && !document.getElementById('pack-overlay');
    if (!onSongSelect) return;
    clearInterval(timer);
    setTimeout(show, 600);
  }, 700);
})();

async function loadSongAudio(song) {
  if (!song || !song.audio || !window.fetch || !window.URL || !URL.createObjectURL) return null;
  if (songBlobUrl && songBlobFor === song.audio) return songBlobUrl;
  freeSongBlob();
  const ctrl = window.AbortController ? new AbortController() : null;
  const timer = setTimeout(() => { if (ctrl) ctrl.abort(); }, audioLoadMax());
  const slowTimer = setTimeout(() => { if (currentSong === song && mode !== 'playing') setStatus('Still loading ' + song.title + '… slow connection'); }, 8000);
  try {
    const r = await fetch(absUrl(song.audio), ctrl ? { signal: ctrl.signal } : undefined);
    if (!r.ok) return null;
    let blob = await r.blob();
    if (!blob || !blob.size) return null;
    const mime = audioMimeOf(song.audio);
    if (mime && blob.type !== mime) blob = new Blob([blob], { type: mime });
    songBlobUrl = URL.createObjectURL(blob); songBlobFor = song.audio;
    return songBlobUrl;
  } catch (e) { return null; }
  finally { clearTimeout(timer); clearTimeout(slowTimer); }
}

async function startSong(song) {
  songStarting = true; songStartingAt = performance.now();
  window.dispatchEvent(new Event('jeketi:busy'));
  releasePreview();
  try { Store.releaseCovers(); } catch (e) {  }
  currentSong = song;
  lastPlayedId = song.id;
  showGameScreen();
  setStatus(`Loading ${song.title}…`);
  introLoadingEl.style.display = 'block';

  try {
    const [chart, audioUrl] = await Promise.all([loadChartFor(song), loadSongAudio(song)]);
    currentChart = chart;
    music.src = audioUrl || song.audio;
    startPlayback();
    songStarting = false;
  } catch (err) {
    songStarting = false;
    setStatus('ERROR: ' + err.message);
    alert('Could not load song:\n\n' + err.message);
    currentSong = null;
    currentChart = [];
    showSongSelect();
  }
}

function animateNumber(el, target, duration = 1000, fmt) {
  const token = el._numTok = (el._numTok || 0) + 1;
  const start = performance.now();
  const format = fmt || (v => Math.round(v).toLocaleString());
  function tick() {
    if (el._numTok !== token) return;
    const t = Math.min(1, (performance.now() - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = format(target * eased);
    if (t < 1) requestAnimationFrame(tick);
  }
  el.textContent = format(0);
  tick();
}

const results = document.createElement('div');
results.id = 'results';
results.innerHTML = `
  <div class="results-card">
    <img class="results-girl" src="images/neru.png" alt="">
    <div class="tape-top"></div>
    <div class="results-layout">
      <div class="results-left">
        <div class="record-badge" id="final-record">NEW RECORD!</div>
        <div class="rl-mid">
          <div class="rl-cover-wrap">
            <div class="results-cover" id="final-cover"></div>
            <div class="grade-stamp" id="final-grade"></div>
          </div>
          <div class="results-song" id="final-song"></div>
          <div class="rl-grade-row">
            <div class="rl-center" id="final-center"></div>
            <div class="rl-points" id="final-points"></div>
          </div>
        </div>
      </div>
      <div class="results-right">
        <div class="results-title"><img src="images/finish.gif" class="title-img" alt="FINISH!"></div>
        <div class="results-banner" id="final-banner"></div>
        <div class="results-stats">
          <div class="results-stat">
            <div class="results-label">Total Score</div>
            <div class="results-value" id="final-score">0</div>
          </div>
          <div class="results-stat">
            <div class="results-label">Max Combo</div>
            <div class="results-value combo-value" id="final-combo">0</div>
          </div>
          <div class="results-stat">
            <div class="results-label">Accuracy</div>
            <div class="results-value acc-value" id="final-acc">0%</div>
          </div>
        </div>
        <div class="judge-counts">
          <div class="judge-cell jc-perfect"><div class="judge-name">Perfect</div><div class="judge-num" id="jc-perfect">0</div></div>
          <div class="judge-cell jc-great"><div class="judge-name">Great</div><div class="judge-num" id="jc-great">0</div></div>
          <div class="judge-cell jc-good"><div class="judge-name">Good</div><div class="judge-num" id="jc-good">0</div></div>
          <div class="judge-cell jc-bad"><div class="judge-name">Bad</div><div class="judge-num" id="jc-bad">0</div></div>
          <div class="judge-cell jc-miss"><div class="judge-name">Miss</div><div class="judge-num" id="jc-miss">0</div></div>
        </div>
        <div class="results-buttons">
          <button id="btn-play-again" class="gif-btn"><img src="images/play-again.gif" class="btn-gif" alt="Play Again"></button>
          <button id="btn-back" class="gif-btn"><img src="images/exit.gif" class="btn-gif" alt="Exit"></button>
        </div>
      </div>
    </div>
  </div>
`;
document.body.appendChild(results);
const finalScoreEl = document.getElementById('final-score');
const finalComboEl = document.getElementById('final-combo');
const finalAccEl = document.getElementById('final-acc');
const finalSongEl = document.getElementById('final-song');
const finalCoverEl = document.getElementById('final-cover');
const finalGradeEl = document.getElementById('final-grade');
const finalBannerEl = document.getElementById('final-banner');
const finalRecordEl = document.getElementById('final-record');
const finalCenterEl = document.getElementById('final-center');
function fillResultCenter(saved) {
  if (!finalCenterEl) return;
  finalCenterEl.textContent = '';
  try {
    if (window.Shop && Shop.fillCenter) Shop.fillCenter(finalCenterEl, saved);
  } catch (e) {  }
}
const finalPointsEl = document.getElementById('final-points');
const judgeNumEls = {
  PERFECT: document.getElementById('jc-perfect'),
  GREAT: document.getElementById('jc-great'),
  GOOD: document.getElementById('jc-good'),
  BAD: document.getElementById('jc-bad'),
  MISS: document.getElementById('jc-miss'),
};
const btnPlayAgain = document.getElementById('btn-play-again');
const btnBack = document.getElementById('btn-back');

let resultTimers = [];
function clearResultTimers() {
  resultTimers.forEach(clearTimeout);
  resultTimers = [];
}
function afterMs(ms, fn) { resultTimers.push(setTimeout(fn, ms)); }

function songLabel() {
  if (!currentSong) return '';
  return currentSong.title + (currentSong.artist ? ' — ' + currentSong.artist : '');
}

function setCoverImage(el, song) {
  if (!el) return;
  el.innerHTML = '';
  if (song && song.cover) {
    const img = document.createElement('img');
    img.src = song.cover;
    img.alt = '';
    img.onerror = () => {
      el.innerHTML = '<div class="results-cover-fallback">♪</div>';
    };
    el.appendChild(img);
  } else {
    el.innerHTML = '<div class="results-cover-fallback">♪</div>';
  }
}

function hideResults() {
  clearResultTimers();
  results.classList.remove('show');
}

function calcAccuracy() {
  if (judgedCount <= 0) return 0;
  let sum = 0;
  for (const k in ACC_WEIGHTS) sum += stats[k] * ACC_WEIGHTS[k];
  return Math.max(0, Math.min(1, sum / judgedCount));
}

function gradeFor(acc, sc) {
  for (const r of GRADE_RULES) if (acc >= r.acc && sc >= r.score && !(r.noMiss && stats.MISS > 0)) return r.g;
  return 'C';
}

const POINT_LOGO_SRC = 'images/point.png';
const POINT_LOGO_HTML = '<img class="rl-pt-logo" src="' + POINT_LOGO_SRC + '" alt="" ' +
  'onerror="this.outerHTML=\'<span class=&quot;rl-pt-logo rl-pt-coin&quot;>P</span>\'">';

function recordRun(song) {
  if (!song) return false;
  const acc = calcAccuracy();
  const grade = gradeFor(acc, score);
  const fc = stats.MISS === 0 && judgedCount > 0;
  const ap = fc && stats.BAD === 0 && stats.GREAT === 0 && stats.GOOD === 0;
  const prev = loadBest(song.id);
  const isRecord = !prev || score > prev.score;

  let rec = prev;
  if (isRecord) {
    let bonus = 0, cards = [];
    try {
      const sr = (window.Shop && Shop.getRun) ? Shop.getRun() : null;
      if (sr) {
        bonus = sr.bonus || 0;
        cards = (sr.cards || []).filter(Boolean).map(cd => ({ id: cd.id, tier: cd.tier, center: !!cd.center }));
      }
    } catch (e) { console.warn('could not read the card lineup', e); }
    rec = {
      score, combo: maxCombo, acc,
      run: {
        score, combo: maxCombo, acc, grade, fc, ap,
        stats: { PERFECT: stats.PERFECT, GREAT: stats.GREAT, GOOD: stats.GOOD, BAD: stats.BAD, MISS: stats.MISS },
        bonus, cards
      }
    };
  }
  rec.grade = bestGrade(prev && prev.grade, grade);
  rec.fc = !!((prev && prev.fc) || fc);
  rec.ap = !!((prev && prev.ap) || ap);
  if (!saveBest(song.id, rec)) audioToast('Could not save your high score (storage is full or blocked)');
  return isRecord;
}

function showResults() {
  let drop = null;
  if (treasureGot && window.Treasure && currentSong) {
    try { drop = Treasure.collect(currentSong); } catch (e) { drop = null; }
  }
  treasureGot = false; treasureNote = null;
  // save first, so closing the game during an animation cannot lose the result
  let isRecord = false;
  try { isRecord = recordRun(currentSong); } catch (e) { console.warn('saving the result failed', e); }
  if (!drop) { showResultsNow(isRecord); return; }
  mode = 'idle';
  pauseBtn.classList.remove('show');
  releaseAllInputs();
  Treasure.play(drop, () => showResultsNow(isRecord));
}

function applyResultWords(song) {
  const w = (song && song.words) || {};
  const set = (el, txt) => {
    if (!el) return;
    if (el._orig === undefined) el._orig = el.textContent;
    el.textContent = txt || el._orig;
  };
  const labels = results.querySelectorAll('.results-stat .results-label');
  set(labels[0], w.resTotal); set(labels[1], w.resCombo); set(labels[2], w.resAcc);
  const j = w.judge || {};
  [['perfect', 'PERFECT'], ['great', 'GREAT'], ['good', 'GOOD'], ['bad', 'BAD'], ['miss', 'MISS']]
    .forEach(([c, k]) => set(results.querySelector('.jc-' + c + ' .judge-name'), j[k]));
  set(finalRecordEl, w.resRecord);
}

function showResultsNow(isRecord) {
  exitHighScoreView();
  mode = 'idle';
  pauseBtn.classList.remove('show');
  setHudVisible(false);
  hideTransientHud();
  setComboHidden();
  document.body.dataset.tier = 0;
  releaseAllInputs();
  petals.clear();
  clearSongFx();
  beatPulse.style.opacity = 0;
  lastBeatOpacity = 0;

  const acc = calcAccuracy();
  const grade = gradeFor(acc, score);
  const fullCombo = stats.MISS === 0 && judgedCount > 0;
  const allPerfect = fullCombo && stats.BAD === 0 && stats.GREAT === 0 && stats.GOOD === 0;
  if (window.Leaderboard) { try { Leaderboard.onResults(currentSong, score, acc); } catch (e) {  } }

  clearResultTimers();
  if (finalSongEl) finalSongEl.textContent = currentSong ? currentSong.title : '';
  setCoverImage(finalCoverEl, currentSong);

  finalScoreEl.textContent = '0';
  finalComboEl.textContent = '0';
  finalAccEl.textContent = '0.0%';
  for (const k in judgeNumEls) judgeNumEls[k].textContent = '0';

  finalGradeEl.getAnimations().forEach(a => a.cancel());
  finalGradeEl.textContent = grade;
  finalGradeEl.className = 'grade-stamp g-' + grade;
  finalGradeEl.style.opacity = 0;
  applyResultWords(currentSong);

  finalBannerEl.getAnimations().forEach(a => a.cancel());
  finalBannerEl.textContent = '';
  finalBannerEl.className = 'results-banner';
  finalBannerEl.style.opacity = 0;

  finalRecordEl.classList.remove('show');
  finalPointsEl.innerHTML = '';
  finalPointsEl.classList.remove('show');

  results.classList.remove('show');
  void results.offsetWidth;
  if (window.Shop) Shop.fillStrips();
  fillResultCenter(null);
  results.classList.add('show');

  afterMs(400, () => {
    animateNumber(finalScoreEl, score, 1000);
    animateNumber(finalComboEl, maxCombo, 900);
    animateNumber(finalAccEl, acc * 100, 900, v => v.toFixed(1) + '%');
    for (const k in judgeNumEls) animateNumber(judgeNumEls[k], stats[k], 700);
  });

  afterMs(1450, () => {
    finalGradeEl.style.opacity = 1;
    finalGradeEl.animate([
      { transform: 'scale(3) rotate(-24deg)', opacity: 0 },
      { transform: 'scale(0.9) rotate(-6deg)', opacity: 1, offset: 0.55 },
      { transform: 'scale(1.08) rotate(-9deg)', opacity: 1, offset: 0.78 },
      { transform: 'scale(1) rotate(-8deg)', opacity: 1 },
    ], { duration: 520, easing: 'cubic-bezier(.3,.9,.4,1)', fill: 'both' });
    playStampSound(grade);
    if (grade === 'S' || grade === 'SS') triggerScreenFlash();
    shakeScreen(2);
  });

  if (allPerfect || fullCombo) {
    afterMs(1950, () => {
      finalBannerEl.textContent = allPerfect ? '★ ALL PERFECT ★' : 'FULL COMBO';
      finalBannerEl.className = 'results-banner ' + (allPerfect ? 'ap' : 'fc');
      finalBannerEl.style.opacity = 1;
      finalBannerEl.animate([
        { transform: 'scale(0.4)', opacity: 0 },
        { transform: 'scale(1.2)', opacity: 1, offset: 0.6 },
        { transform: 'scale(1)', opacity: 1 },
      ], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' });
      playComboSound(480);
    });
  }

  if (isRecord) {
    afterMs(2250, () => {
      finalRecordEl.classList.add('show');
      playRecordSound();
    });
  }

  let dailyBonus = false;
  if (window.Daily) {
    try {
      dailyBonus = !!(currentSong && Daily.isFeatured(currentSong.id));
      Daily.onRun({ songId: currentSong && currentSong.id, grade, fullCombo, allPerfect, maxCombo, perfects: stats.PERFECT, score });
    } catch (e) {  }
  }
  if (window.Points) {
    let earned = Points.earnFor(grade, fullCombo, allPerfect);
    if (dailyBonus) earned = Math.round(earned * Daily.FEATURED_MULT);
    Points.add(earned);
    finalPointsEl.innerHTML =
      '<div class="rl-pt-line">' + POINT_LOGO_HTML + '<span class="rl-pt-amt">+' + earned.toLocaleString('en-US') + '</span></div>' +
      (dailyBonus ? '<div class="rl-pt-daily">\u2605 DAILY +50%</div>' : '');
    afterMs(1450, () => finalPointsEl.classList.add('show'));
  }
}

function showGameOverScreen() {
  pauseBtn.classList.remove('show');
  setHudVisible(false);
  hideTransientHud();
  setComboHidden();
  document.body.dataset.tier = 0;
  petals.clear();
  clearSongFx();
  beatPulse.style.opacity = 0;
  lastBeatOpacity = 0;

  if (goSongEl) goSongEl.textContent = songLabel();
  setCoverImage(goCoverEl, currentSong);

  goScoreEl.textContent = '0';
  goComboEl.textContent = '0';

  gameOver.classList.remove('show');
  void gameOver.offsetWidth;
  if (window.Shop) Shop.fillStrips();
  gameOver.classList.add('show');

  clearResultTimers();
  afterMs(400, () => {
    animateNumber(goScoreEl, score, 1000);
    animateNumber(goComboEl, maxCombo, 900);
  });
}

function hideGameOverScreen() {
  gameOver.classList.remove('show');
}

function triggerGameOver() {
  mode = 'gameover';
  music.pause();
  releaseAllInputs();
  playGameOverSound();
  showGameOverScreen();
}

function refreshGfx() {
  try {
    if (FIELD.W) { buildSprites(); drawStatic(); }
  } catch (e) {  }
}

function pauseGame() {
  if (mode !== 'playing' && mode !== 'countdown') return;
  if (mode === 'playing') {
    flushHitFx();
    frozenTime = getSongTime() - clockShift();
    pauseStartWall = performance.now();
  }
  mode = 'paused';
  if (window.Shop) Shop.setCheerPaused(true);
  music.pause();
  countdownEl.classList.remove('show');
  const pw = (currentSong && currentSong.words) || {};
  btnResume.textContent = pw.resume || 'RESUME';
  btnQuit.textContent = pw.quit || 'EXIT';
  pauseOverlay.classList.add('show');
  pauseBtn.classList.remove('show');
}

function resumeGame() {
  if (mode !== 'paused') return;
  mode = 'countdown';
  refreshGfx();
  if (window.Shop) Shop.setCheerPaused(false);
  countdownEnd = performance.now() + COUNTDOWN_STEP * 3;
  lastCountdownNum = 0;
  pauseOverlay.classList.remove('show');
  pauseBtn.classList.add('show');
  countdownEl.classList.add('show');
  startUpdateLoop();
}

function tickCountdown() {
  const rem = countdownEnd - performance.now();
  if (rem <= 0) { endCountdown(); return; }
  const n = Math.ceil(rem / COUNTDOWN_STEP);
  if (n !== lastCountdownNum) {
    lastCountdownNum = n;
    countdownEl.textContent = n;
    countdownEl.animate([
      { transform: 'scale(1.7)', opacity: 0 },
      { transform: 'scale(1)', opacity: 1, offset: 0.25 },
      { transform: 'scale(0.9)', opacity: 0.85 },
    ], { duration: COUNTDOWN_STEP - 40, easing: 'ease-out' });
    playCountdownBeep(n);
  }
}

function resyncNotes(now) {
  active = [];
  spawnIdx = 0;
  while (spawnIdx < queue.length && queue[spawnIdx].time - APPROACH_TIME - SPAWN_LEAD <= now) {
    const n = queue[spawnIdx++];
    if (n.judged) continue;
    if (!n.holding && now - n.time > MAX_WINDOW) continue;
    n.el = acquireNoteEl(n);
    active.push(n);
  }
  laneHead = [0, 0, 0, 0];
}

function endCountdown() {
  mode = 'resuming';
  countdownEl.classList.remove('show');
  let done = false, played = false, seekTimer = 0, hardTimer = 0;

  const go = () => {
    if (done || mode !== 'resuming') return;
    done = true;
    clearTimeout(seekTimer); clearTimeout(hardTimer);
    music.removeEventListener('seeked', onSeeked);
    if (!useAudio) wallOffset += performance.now() - pauseStartWall;
    mode = 'playing';
    lastFrameT = 0;
    lastPlayNow = null;
    resetClock();
    if (useAudio && Math.abs(smoothT - frozenTime) > 300) {
      smoothT = frozenTime;
      anchorAudio = frozenTime;
      anchorPerf = smoothPerf = performance.now();
    }
    resyncNotes(getSongTime());
    for (let i = 0; i < active.length; i++) {
      const n = active[i];
      if (n.holding && !n.judged && !pressedLanes.has(n.lane)) breakHold(n);
    }
  };

  const startPlay = () => {
    if (played || done) return;
    played = true;
    clearTimeout(seekTimer);
    const p = music.play();
    if (p && p.then) p.then(go, go);
    else go();
  };
  function onSeeked() { music.removeEventListener('seeked', onSeeked); startPlay(); }

  hardTimer = setTimeout(go, 4000);

  if (useAudio) {
    try {
      if (Math.abs(music.currentTime * 1000 - frozenTime) > 150) {
        music.addEventListener('seeked', onSeeked);
        seekTimer = setTimeout(startPlay, 1200);
        music.currentTime = frozenTime / 1000;
        return;
      }
    } catch (e) {  }
  }
  startPlay();
}

function releaseAllInputs() {
  pressedLanes.clear();
  activeTouches.clear();
  for (let i = 0; i < 4; i++) setLanePressed(i, false);
}

function backToSongSelect() {
  playToken++;
  introShow = false;
  countdownEl.classList.remove('show');
  hideResults();
  hideGameOverScreen();
  pauseOverlay.classList.remove('show');
  document.querySelectorAll('.song-card.selected').forEach(c => c.classList.remove('selected'));
  selectedSong = null;
  music.pause();
  music.removeAttribute('src');
  try { music.load(); } catch (e) {  }
  freeSongBlob();
  mode = 'idle';
  clearNotes();
  queue = [];
  releaseAllInputs();
  resetRunState();
  scoreEl.textContent = 'Score: 0';
  setComboHidden();
  petals.clear();
  clearSongTheme();
  beatPulse.style.opacity = 0;
  lastBeatOpacity = 0;
  document.body.dataset.tier = 0;
  currentSong = null;
  currentChart = [];
  showSongSelect();
}

function tryLandscapeLock() {
  try {
    if (screen.orientation && typeof screen.orientation.lock === 'function') {
      screen.orientation.lock('landscape').catch(() => {});
    }
  } catch (e) {  }
}

async function tryFullscreen() {
  if (window.parent !== window) { try { window.parent.postMessage({ jeketi: 'fullscreen' }, '*'); } catch (e) {} return; }
  const el = document.documentElement;
  try {
    if (el.requestFullscreen) await el.requestFullscreen();
    else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
    else if (el.msRequestFullscreen) await el.msRequestFullscreen();
  } catch (e) {  }
}

const SFX_VOLUME = 1.5;
function ensureAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    try {
      const realOut = audioCtx.destination;
      const bus = audioCtx.createGain();
      bus.gain.value = SFX_VOLUME * OPT.sfx;
      audioCtx.sfxBus = bus;
      const limiter = audioCtx.createDynamicsCompressor();
      limiter.threshold.value = -6; limiter.knee.value = 6; limiter.ratio.value = 12;
      limiter.attack.value = 0.003; limiter.release.value = 0.15;
      audioCtx.rawDestination = realOut;
      bus.connect(limiter).connect(realOut);
      Object.defineProperty(audioCtx, 'destination', { value: bus, configurable: true });
    } catch (e) {  }
  }
  if (audioCtx.state !== 'running' && audioCtx.state !== 'closed') audioCtx.resume().catch(() => {});
}

const noiseCache = new Map();
function getNoiseBuffer(seconds, decay) {
  const key = seconds + '|' + decay;
  let buf = noiseCache.get(key);
  if (!buf || buf.sampleRate !== audioCtx.sampleRate) {
    const size = Math.floor(audioCtx.sampleRate * seconds);
    buf = audioCtx.createBuffer(1, size, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < size; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (size * decay));
    }
    noiseCache.set(key, buf);
  }
  return buf;
}

const HIT_VOLUME = 0;
function getHiNoiseBuffer(seconds, decay, hz) {
  const key = 'hp|' + seconds + '|' + decay + '|' + hz;
  let buf = noiseCache.get(key);
  if (buf && buf.sampleRate === audioCtx.sampleRate) return buf;
  const src = getNoiseBuffer(seconds, decay).getChannelData(0), sr = audioCtx.sampleRate;
  buf = audioCtx.createBuffer(1, src.length, sr);
  const out = buf.getChannelData(0);
  const w0 = 2 * Math.PI * hz / sr, cs = Math.cos(w0), al = Math.sin(w0) / (2 * Math.pow(10, 1 / 20));
  const a0 = 1 + al, b0 = (1 + cs) / 2 / a0, b1 = -(1 + cs) / a0, a1 = -2 * cs / a0, a2 = (1 - al) / a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < src.length; i++) {
    const x = src[i], y = b0 * x + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
    out[i] = y; x2 = x1; x1 = x; y2 = y1; y1 = y;
  }
  noiseCache.set(key, buf);
  return buf;
}

function playHitSound(judgement, comboValue) {
  if (HIT_VOLUME <= 0) return;
  ensureAudio();
  const now = audioCtx.currentTime;
  const tier = getTier(comboValue);

  if (judgement === 'BAD') {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.12);
    gain.gain.setValueAtTime(0.16 * HIT_VOLUME, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
    return;
  }

  const baseFreq = judgement === 'PERFECT' ? 2400
                 : judgement === 'GREAT'   ? 1800
                 : 1300;
  const freq = baseFreq * (1 + tier * 0.04);

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.5, now + 0.03);
  gain.gain.setValueAtTime(0.13 * HIT_VOLUME, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
  osc.connect(gain).connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.055);

  const noise = audioCtx.createBufferSource();
  noise.buffer = getHiNoiseBuffer(0.02, 0.1, 3000);
  const noiseGain = audioCtx.createGain();
  noiseGain.gain.setValueAtTime(0.06 * HIT_VOLUME, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
  noise.connect(noiseGain).connect(audioCtx.destination);
  noise.start(now);
}

function playMissSound() {
  ensureAudio();
  const now = audioCtx.currentTime;

  const osc1 = audioCtx.createOscillator();
  const gain1 = audioCtx.createGain();
  osc1.type = 'sawtooth';
  osc1.frequency.setValueAtTime(220, now);
  osc1.frequency.exponentialRampToValueAtTime(55, now + 0.45);
  gain1.gain.setValueAtTime(0.17, now);
  gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
  osc1.connect(gain1).connect(audioCtx.destination);
  osc1.start(now);
  osc1.stop(now + 0.55);

  const osc2 = audioCtx.createOscillator();
  const gain2 = audioCtx.createGain();
  osc2.type = 'square';
  osc2.frequency.setValueAtTime(180, now);
  osc2.frequency.exponentialRampToValueAtTime(45, now + 0.45);
  gain2.gain.setValueAtTime(0.09, now);
  gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
  osc2.connect(gain2).connect(audioCtx.destination);
  osc2.start(now);
  osc2.stop(now + 0.55);
}

function playGameOverSound() {
  ensureAudio();
  const now = audioCtx.currentTime;

  const seq = [440, 392, 349.23, 261.63];
  seq.forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const t = now + i * 0.38;
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.75);
  });

  const bass = audioCtx.createOscillator();
  const bassGain = audioCtx.createGain();
  bass.type = 'sine';
  bass.frequency.setValueAtTime(110, now);
  bass.frequency.exponentialRampToValueAtTime(50, now + 1.6);
  bassGain.gain.setValueAtTime(0.22, now);
  bassGain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
  bass.connect(bassGain).connect(audioCtx.destination);
  bass.start(now);
  bass.stop(now + 1.9);

  const chime = audioCtx.createOscillator();
  const chimeGain = audioCtx.createGain();
  chime.type = 'sine';
  chime.frequency.setValueAtTime(660, now + 1.5);
  chime.frequency.exponentialRampToValueAtTime(220, now + 2.5);
  chimeGain.gain.setValueAtTime(0.001, now + 1.5);
  chimeGain.gain.linearRampToValueAtTime(0.1, now + 1.55);
  chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
  chime.connect(chimeGain).connect(audioCtx.destination);
  chime.start(now + 1.5);
  chime.stop(now + 2.9);
}

function playComboSound(comboValue) {
  ensureAudio();
  const now = audioCtx.currentTime;
  const tier = getTier(comboValue);

  const comp = audioCtx.createDynamicsCompressor();
  comp.threshold.setValueAtTime(-18, now);
  comp.knee.setValueAtTime(20, now);
  comp.ratio.setValueAtTime(8, now);
  comp.attack.setValueAtTime(0.003, now);
  comp.release.setValueAtTime(0.2, now);
  comp.connect(audioCtx.destination);

  const master = audioCtx.createGain();
  master.gain.value = 1.5;
  master.connect(comp);

  const sub = audioCtx.createOscillator();
  const subGain = audioCtx.createGain();
  sub.type = 'sine';
  sub.frequency.setValueAtTime(70, now);
  sub.frequency.exponentialRampToValueAtTime(30, now + 0.7);
  subGain.gain.setValueAtTime(0.6 + tier * 0.08, now);
  subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
  sub.connect(subGain).connect(master);
  sub.start(now);
  sub.stop(now + 0.95);

  const kickOsc = audioCtx.createOscillator();
  const kickGain = audioCtx.createGain();
  kickOsc.type = 'sine';
  kickOsc.frequency.setValueAtTime(180, now);
  kickOsc.frequency.exponentialRampToValueAtTime(45, now + 0.18);
  kickGain.gain.setValueAtTime(0.55 + tier * 0.05, now);
  kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
  kickOsc.connect(kickGain).connect(master);
  kickOsc.start(now);
  kickOsc.stop(now + 0.32);

  const chords = comboValue >= 200 ? [880, 1100, 1320] :
                 comboValue >= 100 ? [880, 1100] :
                 [880, 1320];
  const chordVol = 0.26 + tier * 0.05;
  chords.forEach(freq => {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(chordVol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    osc.connect(g).connect(master);
    osc.start(now);
    osc.stop(now + 0.75);
  });

  const arp = comboValue >= 200 ? [1760, 2200, 2640] :
              comboValue >= 100 ? [1320, 1760] :
              [1320];
  arp.forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    const t = now + 0.06 + i * 0.05;
    osc.type = 'triangle';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.18, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    osc.connect(g).connect(master);
    osc.start(t);
    osc.stop(t + 0.45);
  });

  const noise = audioCtx.createBufferSource();
  noise.buffer = getNoiseBuffer(0.15, 0.2);
  const nGain = audioCtx.createGain();
  nGain.gain.setValueAtTime(0.28 + tier * 0.04, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  const nFilter = audioCtx.createBiquadFilter();
  nFilter.type = 'highpass';
  nFilter.frequency.value = 1200;
  noise.connect(nFilter).connect(nGain).connect(master);
  noise.start(now);

  if (tier >= 3) {
    for (let i = 0; i < tier - 1; i++) {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      const t = now + 0.28 + i * 0.06;
      osc.type = 'sine';
      osc.frequency.value = 3000 + i * 300;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(g).connect(master);
      osc.start(t);
      osc.stop(t + 0.3);
    }
  }
}

function playStampSound(grade) {
  ensureAudio();
  const now = audioCtx.currentTime;

  const thud = audioCtx.createOscillator();
  const thudGain = audioCtx.createGain();
  thud.type = 'sine';
  thud.frequency.setValueAtTime(170, now);
  thud.frequency.exponentialRampToValueAtTime(42, now + 0.25);
  thudGain.gain.setValueAtTime(0.5, now);
  thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
  thud.connect(thudGain).connect(audioCtx.destination);
  thud.start(now);
  thud.stop(now + 0.38);

  const noise = audioCtx.createBufferSource();
  noise.buffer = getNoiseBuffer(0.15, 0.2);
  const nGain = audioCtx.createGain();
  nGain.gain.setValueAtTime(0.18, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  const nFilter = audioCtx.createBiquadFilter();
  nFilter.type = 'lowpass';
  nFilter.frequency.value = 1800;
  noise.connect(nFilter).connect(nGain).connect(audioCtx.destination);
  noise.start(now);

  const notes = grade === 'SS' ? [784, 988, 1175, 1568, 1976]
              : grade === 'S' ? [784, 988, 1175, 1568]
              : grade === 'A' ? [659, 784, 988]
              : grade === 'B' ? [523, 659]
              : [];
  notes.forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    const t = now + 0.12 + i * 0.075;
    osc.type = 'triangle';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.55);
  });
}

function playRecordSound() {
  ensureAudio();
  const now = audioCtx.currentTime;
  [1046.5, 1318.5, 1568, 2093].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    const t = now + i * 0.07;
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.15, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    osc.connect(g).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.5);
  });
}

function playCountdownBeep(n) {
  ensureAudio();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.value = n === 1 ? 988 : 740;
  g.gain.setValueAtTime(0.001, now);
  g.gain.linearRampToValueAtTime(0.16, now + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  osc.connect(g).connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.2);
}

function playUiClick() {
  ensureAudio();
  const now = audioCtx.currentTime;

  const osc1 = audioCtx.createOscillator();
  const gain1 = audioCtx.createGain();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(1800, now);
  osc1.frequency.exponentialRampToValueAtTime(1200, now + 0.012);
  gain1.gain.setValueAtTime(0.2, now);
  gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
  osc1.connect(gain1).connect(audioCtx.destination);
  osc1.start(now);
  osc1.stop(now + 0.025);

  const osc2 = audioCtx.createOscillator();
  const gain2 = audioCtx.createGain();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(900, now + 0.01);
  osc2.frequency.exponentialRampToValueAtTime(600, now + 0.045);
  gain2.gain.setValueAtTime(0.001, now + 0.01);
  gain2.gain.linearRampToValueAtTime(0.18, now + 0.015);
  gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  osc2.connect(gain2).connect(audioCtx.destination);
  osc2.start(now + 0.01);
  osc2.stop(now + 0.06);

  const noise = audioCtx.createBufferSource();
  noise.buffer = getNoiseBuffer(0.008, 0.15);
  const nGain = audioCtx.createGain();
  nGain.gain.setValueAtTime(0.1, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.012);
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 4000;
  noise.connect(filter).connect(nGain).connect(audioCtx.destination);
  noise.start(now);
}

function playSongSelectSound() {
  ensureAudio();
  const now = audioCtx.currentTime;

  const bass = audioCtx.createOscillator();
  const bassGain = audioCtx.createGain();
  bass.type = 'sine';
  bass.frequency.setValueAtTime(150, now);
  bass.frequency.exponentialRampToValueAtTime(70, now + 0.15);
  bassGain.gain.setValueAtTime(0.2, now);
  bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
  bass.connect(bassGain).connect(audioCtx.destination);
  bass.start(now);
  bass.stop(now + 0.24);

  const whoosh = audioCtx.createOscillator();
  const whooshGain = audioCtx.createGain();
  whoosh.type = 'sawtooth';
  whoosh.frequency.setValueAtTime(180, now);
  whoosh.frequency.exponentialRampToValueAtTime(900, now + 0.1);
  whooshGain.gain.setValueAtTime(0.07, now);
  whooshGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
  const lp = audioCtx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(800, now);
  lp.frequency.exponentialRampToValueAtTime(3000, now + 0.1);
  whoosh.connect(lp).connect(whooshGain).connect(audioCtx.destination);
  whoosh.start(now);
  whoosh.stop(now + 0.13);

  const seq = [523.25, 659.25, 783.99];
  seq.forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const t = now + 0.09 + i * 0.045;
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.42);
  });
}

const S_FAR = 0.34;
const Z_FAR = 1 / S_FAR;
const FIELD = { W: 0, H: 0, dpr: 1, cx: 0, left: 0, top: 0, topY: 0, hitY: 0, yH: 0, lw: 0, recH: 0, noteW: 0, noteH: 0 };
const lanePressedState = [false, false, false, false];
const laneFlashUntil = [0, 0, 0, 0];
const laneHitUntil = [0, 0, 0, 0];
const laneHitColor = ['#ff6ba6', '#ff6ba6', '#ff6ba6', '#ff6ba6'];
const beamA = [0, 0, 0, 0];
const beamColor = ['#ff6ba6', '#ff6ba6', '#ff6ba6', '#ff6ba6'];
const beamG = [null, null, null, null], beamGC = ['', '', '', ''], beamGV = [-1, -1, -1, -1];
let layoutVer = 0;
const fxRings = [];
const fxParts = [];
const ringFree = [], partFree = [];
const fxFlares = [];
const FLARE_SPR = { perfect: null, great: null, col: null, core: null };
const fxPops = [];
const FX_COL = { perfect: '#ffcc33', great: '#4da8ff', good: '#66d9a8' };
const NOTE_COLS = [
  { top: '#ffd2e6', bot: '#ff6ba6', glow: 'rgba(255,107,166,0.9)', hi: 'rgba(255,255,255,0.85)', lo: 'rgba(140,20,70,0.5)', hex: '#ff6ba6' },
  { top: '#d2eaff', bot: '#4da8ff', glow: 'rgba(77,168,255,0.9)',  hi: 'rgba(255,255,255,0.85)', lo: 'rgba(20,70,160,0.5)', hex: '#4da8ff' },
  { top: '#fff2b0', bot: '#ffcc33', glow: 'rgba(255,204,51,0.9)',  hi: 'rgba(255,255,255,0.9)',  lo: 'rgba(160,100,0,0.5)', hex: '#ffcc33' },
  { top: '#B84A9E', bot: '#4A0A3E', glow: 'rgba(190,60,170,0.95)', hi: 'rgba(255,180,240,0.6)',  lo: 'rgba(40,0,30,0.65)',  hex: '#c040a8' },
];
const NOTE_SPR = [];
const crimsonNote = (top, bot, glow) => ({ top, bot, glow, hi: 'rgba(255,225,230,0.85)', lo: 'rgba(80,0,15,0.55)', hex: bot });
const whiteNote = (top, bot, glow) => ({ top, bot, glow, hi: 'rgba(255,255,255,0.8)', lo: 'rgba(120,135,180,0.4)', hex: bot });
const THEMES = {
  crimson: {
    hex: '#dc143c', lane: '#dc143c',
    atmo: 'radial-gradient(ellipse at 50% 38%,rgba(190,12,48,0.34) 0%,rgba(120,6,32,0.46) 45%,rgba(40,0,10,0.72) 100%)',
    pulse: 'radial-gradient(ellipse at 50% 60%,rgba(255,30,70,0.55),rgba(160,0,30,0) 70%)', flash: 'rgba(255,40,80,0.38)',
    notes: [null,
      crimsonNote('#ff8da1', '#dc143c', 'rgba(220,20,60,0.9)'),
      crimsonNote('#ff6f88', '#d10a30', 'rgba(230,15,55,0.95)'),
      crimsonNote('#ff5a78', '#b80026', 'rgba(240,10,50,0.95)')],
    fx: { perfect: '#ff5a78', great: '#dc143c', good: '#b0122f' },
    petals: ['#ff4d6d', '#dc143c', '#e8284a', '#c1122f', '#ff2a52'],
    track: ['rgba(60,0,14,0)', 'rgba(90,6,26,0.55)', 'rgba(130,10,36,0.78)'],
    edge: 'rgba(255,90,120,0.2)', rail: 'rgba(255,170,185,0.9)', railGlow: 'rgba(220,20,60,0.95)',
    padLine: 'rgba(255,190,200,0.85)', recStroke: 'rgba(220,20,60,0.75)',
    atmoOpacity: [0.55, 0.65, 0.78, 0.9, 1],
  },
  white: {
    hex: '#e9efff', lane: '#ff6ba6',
    atmo: 'radial-gradient(ellipse at 50% -8%,rgba(236,242,255,0.30) 0%,rgba(205,218,255,0.12) 42%,rgba(190,205,255,0) 75%),radial-gradient(ellipse at 50% 108%,rgba(225,234,255,0.16) 0%,rgba(225,234,255,0) 55%)',
    pulse: 'radial-gradient(ellipse at 50% 100%,rgba(232,240,255,0.26) 0%,transparent 62%)', flash: 'rgba(232,240,255,0.18)',
    notes: [null,
      whiteNote('#ffffff', '#dfe7fb', 'rgba(225,235,255,0.55)'),
      whiteNote('#ffffff', '#e6edff', 'rgba(230,238,255,0.72)'),
      whiteNote('#ffffff', '#eef3ff', 'rgba(238,244,255,0.88)')],
    fx: { perfect: '#f4f7ff', great: '#dfe7fb', good: '#c9d6f5' },
    petals: ['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff'], petalShape: 'feather',
    track: ['rgba(20,8,40,0)', 'rgba(34,12,60,0.55)', 'rgba(70,18,80,0.78)'],
    edge: 'rgba(255,170,215,0.16)', rail: 'rgba(255,196,228,0.9)', railGlow: 'rgba(255,107,166,0.9)',
    padLine: 'rgba(255,205,230,0.85)', recStroke: 'rgba(255,107,166,0.65)',
    atmoOpacity: [0.5, 0.62, 0.76, 0.9, 1],
  },
};
const popNote = (top, bot, glow, lo) => ({ top, bot, glow, hi: 'rgba(255,255,255,0.4)', lo, hex: bot });
THEMES.popfight = {
  hex: '#f59cc6', lane: '#f7c6dd',
  atmo: 'repeating-conic-gradient(from 0deg at 50% 36%,rgba(255,175,218,0.16) 0deg 8deg,rgba(255,215,238,0.07) 8deg 16deg,rgba(255,255,255,0) 16deg 24deg),' +
        'radial-gradient(ellipse at 50% 30%,rgba(130,222,222,0.62) 0%,rgba(104,196,212,0.66) 50%,rgba(122,152,208,0.74) 100%)',
  pulse: 'radial-gradient(ellipse at 50% 62%,rgba(255,175,218,0.3),rgba(255,150,205,0) 70%)', flash: 'rgba(255,195,228,0.16)',
  notes: [
    popNote('#c9f4f1', '#4fcfd0', 'rgba(80,205,208,0.65)', 'rgba(20,100,130,0.45)'),
    popNote('#fff4c8', '#f6d56e', 'rgba(246,213,110,0.6)', 'rgba(150,100,0,0.45)'),
    popNote('#ffe3d1', '#ffab8a', 'rgba(255,171,138,0.6)', 'rgba(150,70,30,0.45)'),
    popNote('#f2ecff', '#cbbff6', 'rgba(203,191,246,0.6)', 'rgba(70,60,130,0.45)')],
  fx: { perfect: '#ffe58f', great: '#6fd9dd', good: '#d9f3ee' },
  petals: ['#ffb3d4', '#7fe0e0', '#ffe6a3', '#ff9cc8', '#a8e6e8'], petalShape: 'bead',
  track: ['rgba(210,90,160,0.28)', 'rgba(215,95,165,0.55)', 'rgba(205,85,155,0.7)'],
  edge: 'rgba(170,240,240,0.3)', rail: 'rgba(190,240,240,0.75)', railGlow: 'rgba(110,220,225,0.55)',
  padLine: 'rgba(255,235,245,0.65)', recStroke: 'rgba(255,240,248,0.6)',
  atmoOpacity: [0.9, 0.9, 0.9, 0.9, 0.9],
};
const bwWhite = { top: '#ffffff', bot: '#e4e8f4', glow: 'rgba(235,240,255,0.5)', hi: 'rgba(255,255,255,0.85)', lo: 'rgba(120,130,170,0.35)', hex: '#e6e9f4' };
const bwBlack = { top: '#4a4a56', bot: '#1d1d25', glow: 'rgba(225,225,240,0.5)', hi: 'rgba(255,255,255,0.3)', lo: 'rgba(0,0,0,0.55)', hex: '#5e5e6c', rim: 'rgba(235,235,248,0.65)' };
THEMES.blackwhite = {
  hex: '#ececf6', lane: '#ececf6', byLane: true, mixPetals: true,
  atmo: 'linear-gradient(90deg,rgba(255,255,255,0.07) 0%,rgba(255,255,255,0) 45%,rgba(0,0,0,0) 55%,rgba(0,0,0,0.2) 100%)',
  pulse: 'radial-gradient(ellipse at 50% 100%,rgba(235,235,245,0.2) 0%,transparent 62%)', flash: 'rgba(235,235,245,0.12)',
  notes: [bwWhite, bwWhite, bwBlack, bwBlack],
  fx: { perfect: '#ffffff', great: '#dcdce8', good: '#b0b0c2' },
  petals: ['#ffffff', '#2a2a33', '#f0f0f5', '#1f1f27'],
  track: ['rgba(20,8,40,0)', 'rgba(34,12,60,0.55)', 'rgba(70,18,80,0.78)'],
  edge: 'rgba(255,170,215,0.16)', rail: 'rgba(255,196,228,0.9)', railGlow: 'rgba(255,107,166,0.9)',
  padLine: 'rgba(255,205,230,0.85)', recStroke: 'rgba(255,107,166,0.65)',
  atmoOpacity: [1, 1, 1, 1, 1],
};
let TH = null;
let COLS_NOW = NOTE_COLS;
const noteCols = () => COLS_NOW;
const ACCENT = () => (TH ? TH.hex : '#ff6ba6');
const _rgbCache = {};

function rgbaOf(hex, a) {
  let c = _rgbCache[hex];
  if (!c) {
    const h = hex.replace('#', '');
    const f = h.length === 3 ? h.split('').map(x => x + x).join('') : h;
    c = _rgbCache[hex] = [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
  }
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
}

function rr(c, x, y, w, h, r) {
  c.beginPath();
  if (c.roundRect) { c.roundRect(x, y, w, h, r); return; }
  r = Math.min(r, w / 2, h / 2);
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

const sAt = (y) => (y - FIELD.yH) / (FIELD.hitY - FIELD.yH);
const yAt = (s) => FIELD.yH + (FIELD.hitY - FIELD.yH) * s;
const laneX = (lane, s) => FIELD.cx + (lane - 1.5) * FIELD.lw * s;
const edgeX = (k, s) => FIELD.cx + (k - 2) * FIELD.lw * s;
function timeToScale(t) {
  if (t > 1.3) t = 1.3;
  return 1 / (Z_FAR - (Z_FAR - 1) * t);
}
function tierVariant() {
  if (currentSong && currentSong.noteJump && combo >= currentSong.noteJump) return 3;
  const t = getTier(combo); return t >= 4 ? 3 : t >= 3 ? 2 : t >= 2 ? 1 : 0;
}

function cardStripBottom() {
  const c = document.querySelector('.card-cheer .pos-c') || document.querySelector('.card-cheer .cc-card');
  if (!c) return 0;
  const r = c.getBoundingClientRect();
  return r.height > 0 ? r.bottom - FIELD.top : 0;
}

function layoutField() {
  const W = playfieldEl.clientWidth, H = playfieldEl.clientHeight;
  if (!W || !H) return;
  const F = FIELD;
  const dprCap = qLowRes ? LITE_DPR : OPT.gfx ? (COARSE ? 1.25 : 1.5) : 1;
  const pxCap = qLowRes ? 0.55e6 : OPT.gfx ? (COARSE ? 0.8e6 : 1.0e6) : (COARSE ? 0.8e6 : 1.0e6), dprMin = qLowRes ? 0.5 : COARSE ? 0.6 : 1;
  let dpr = Math.min(window.devicePixelRatio || 1, dprCap);
  while (W * H * dpr * dpr > pxCap && dpr > dprMin) dpr = Math.max(dprMin, dpr - 0.25);
  layoutVer++;
  const r = playfieldEl.getBoundingClientRect();
  const strip = cardStripBottom();
  const topY = strip > 0 ? Math.min(Math.round(strip + 6), Math.round(H * 0.34)) : 0;
  if (F.lw && W === F.W && H === F.H && dpr === F.dpr && Math.abs(topY - F.topY) < 2) return;
  F.left = r.left; F.top = r.top; F.topY = topY;
  F.W = W; F.H = H; F.dpr = dpr; F.cx = W / 2;
  const fieldW = Math.min(W * 0.58, H * 1.15, 820);
  F.lw = fieldW / 4;
  F.hitY = Math.round(H * 0.78);
  F.yH = (F.topY - F.hitY * S_FAR) / (1 - S_FAR);
  F.recH = F.lw * 0.42;
  F.noteW = F.lw * 0.88;
  F.noteH = F.lw * 0.34;
  for (const cv of [fieldCv, fieldBgCv]) {
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
  }
  buildSprites();
  drawStatic();
  drawField(getSongTime(), 16);
}

function buildSprites() {
  const F = FIELD;
  const COLS = noteCols();
  const pad = Math.ceil(F.lw * 0.14), w = F.noteW, h = F.noteH, k = F.dpr * 1.15;
  COLS.forEach((c, i) => {
    c.h0 = rgbaOf(c.hex, 0.25); c.h1 = rgbaOf(c.hex, 0.7); c.h2 = rgbaOf(c.hex, 0.9); c.hk = rgbaOf(c.hex, 0.95); c._ug = null;
    const cv = (NOTE_SPR[i] && NOTE_SPR[i].cv) || document.createElement('canvas');
    cv.width = Math.ceil((w + 2 * pad) * k);
    cv.height = Math.ceil((h + 2 * pad) * k);
    const g = cv.getContext('2d');
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, w + 2 * pad, h + 2 * pad);
    const rad = h * 0.42;
    g.shadowColor = c.glow; g.shadowBlur = pad * 0.9;
    g.fillStyle = c.bot; rr(g, pad, pad, w, h, rad); g.fill();
    g.shadowBlur = 0;
    const gr = g.createLinearGradient(0, pad, 0, pad + h);
    gr.addColorStop(0, c.top); gr.addColorStop(1, c.bot);
    g.fillStyle = gr; rr(g, pad, pad, w, h, rad); g.fill();
    g.save(); rr(g, pad, pad, w, h, rad); g.clip();
    g.fillStyle = c.lo; g.fillRect(pad, pad + h * 0.86, w, h * 0.14);
    g.restore();
    g.fillStyle = c.hi; g.globalAlpha = 0.9;
    rr(g, pad + h * 0.3, pad + h * 0.1, w - h * 0.6, h * 0.15, h * 0.075); g.fill();
    g.globalAlpha = 1;
    if (c.rim) { g.strokeStyle = c.rim; g.lineWidth = 1.6; rr(g, pad, pad, w, h, rad); g.stroke(); }
    NOTE_SPR[i] = { cv, w: w + 2 * pad, h: h + 2 * pad };
  });
  buildFlares();
}

function buildFlares() {
  const glow = (hex) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 96;
    const g = cv.getContext('2d'), gr = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    gr.addColorStop(0, rgbaOf(hex, 0.55));
    gr.addColorStop(0.25, rgbaOf(hex, 0.32));
    gr.addColorStop(0.6, rgbaOf(hex, 0.1));
    gr.addColorStop(1, rgbaOf(hex, 0));
    g.fillStyle = gr; g.fillRect(0, 0, 96, 96);
    return cv;
  };
  FLARE_SPR.perfect = glow(fxColor('perfect'));
  FLARE_SPR.great = glow(fxColor('great'));
  FLARE_SPR.core = glow('#ffffff');
  const col = document.createElement('canvas'); col.width = 48; col.height = 192;
  const g = col.getContext('2d');
  const v = g.createLinearGradient(0, 192, 0, 0);
  v.addColorStop(0, rgbaOf(fxColor('perfect'), 0.5)); v.addColorStop(0.4, rgbaOf(fxColor('perfect'), 0.2)); v.addColorStop(1, rgbaOf(fxColor('perfect'), 0));
  g.fillStyle = v; g.fillRect(0, 0, 48, 192);
  g.globalCompositeOperation = 'destination-in';
  const hz = g.createLinearGradient(0, 0, 48, 0);
  hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(0.5, 'rgba(0,0,0,1)'); hz.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = hz; g.fillRect(0, 0, 48, 192);
  FLARE_SPR.col = col;
}

function spawnFlare(lane, name) {
  const big = name === 'PERFECT';
  if (!big && name !== 'GREAT') return;
  if (fxFlares.length >= 10) fxFlares.shift();
  fxFlares.push({ lane, t0: performance.now(), big });
}

function drawStatic() {
  const F = FIELD, c = bgCtx;
  c.setTransform(F.dpr, 0, 0, F.dpr, 0, 0);
  c.clearRect(0, 0, F.W, F.H);
  const y0 = F.topY, s0 = sAt(y0), s1 = sAt(F.H);
  c.beginPath();
  c.moveTo(edgeX(0, s0), y0); c.lineTo(edgeX(4, s0), y0);
  c.lineTo(edgeX(4, s1), F.H); c.lineTo(edgeX(0, s1), F.H);
  c.closePath();
  const g = c.createLinearGradient(0, y0, 0, F.H);
  g.addColorStop(0, TH ? TH.track[0] : 'rgba(20,8,40,0)');
  g.addColorStop(0.4, TH ? TH.track[1] : 'rgba(34,12,60,0.55)');
  g.addColorStop(1, TH ? TH.track[2] : 'rgba(70,18,80,0.78)');
  c.fillStyle = g; c.fill();
  c.lineWidth = 1.5; c.strokeStyle = TH ? TH.edge : 'rgba(255,170,215,0.16)';
  for (let k = 1; k <= 3; k++) { c.beginPath(); c.moveTo(edgeX(k, s0), y0); c.lineTo(edgeX(k, s1), F.H); c.stroke(); }
  const rg = c.createLinearGradient(0, y0, 0, y0 + (F.H - y0) * 0.3);
  rg.addColorStop(0, TH ? 'rgba(255,170,185,0)' : 'rgba(255,196,228,0)'); rg.addColorStop(1, TH ? TH.rail : 'rgba(255,196,228,0.9)');
  c.lineWidth = 3; c.strokeStyle = rg;
  c.shadowColor = TH ? TH.railGlow : 'rgba(255,107,166,0.9)'; c.shadowBlur = 12;
  for (const k of [0, 4]) { c.beginPath(); c.moveTo(edgeX(k, s0), y0); c.lineTo(edgeX(k, s1), F.H); c.stroke(); }
  c.shadowBlur = 0;

  const padTop = F.hitY - F.recH / 2, sA = sAt(padTop), sB = sAt(F.H);
  for (let i = 0; i < 4; i++) {
    c.globalAlpha = 0.10; c.fillStyle = TH ? TH.lane : '#ff6ba6';
    c.beginPath();
    c.moveTo(edgeX(i, sA) + 1, padTop); c.lineTo(edgeX(i + 1, sA) - 1, padTop);
    c.lineTo(edgeX(i + 1, sB) - 1, F.H); c.lineTo(edgeX(i, sB) + 1, F.H);
    c.closePath(); c.fill();
    c.globalAlpha = 1;
    c.strokeStyle = TH ? TH.padLine : 'rgba(255,205,230,0.85)';
    c.lineWidth = 3;
    c.beginPath(); c.moveTo(edgeX(i, sA) + 1, padTop); c.lineTo(edgeX(i + 1, sA) - 1, padTop); c.stroke();
    c.strokeStyle = TH ? TH.recStroke : 'rgba(255,107,166,0.65)';
    c.lineWidth = 2.5;
    rr(c, laneX(i, 1) - F.noteW * 0.52, F.hitY - F.recH / 2, F.noteW * 1.04, F.recH, F.recH * 0.4);
    c.stroke();
  }
}

function holdUnitGradient(c, colr, holding) {
  const g = colr._ug || (colr._ug = [null, null]), k = holding ? 1 : 0;
  if (!g[k]) {
    const gr = c.createLinearGradient(0, 0, 0, 1);
    gr.addColorStop(0, colr.h0);
    gr.addColorStop(1, holding ? colr.h2 : colr.h1);
    g[k] = gr;
  }
  return g[k];
}
function holdPath(c, cxT, bwT, yT, cxH, bwH, yH) {
  c.beginPath();
  c.moveTo(cxT - bwT / 2, yT); c.lineTo(cxT + bwT / 2, yT);
  c.lineTo(cxH + bwH / 2, yH); c.lineTo(cxH - bwH / 2, yH);
  c.closePath();
}

let TZ_SPR = null;
function treasureSprite(spr) {
  const F = FIELD, k = F.dpr;
  if (TZ_SPR && TZ_SPR.w === spr.w && TZ_SPR.h === spr.h && TZ_SPR.k === k) return TZ_SPR;
  const cv = (TZ_SPR && TZ_SPR.cv) || document.createElement('canvas');
  cv.width = Math.ceil(spr.w * k); cv.height = Math.ceil(spr.h * k);
  const g = cv.getContext('2d');
  g.setTransform(k, 0, 0, k, 0, 0);
  const W = spr.w, H = spr.h, pad = Math.ceil(F.lw * 0.14), bw = F.noteW, bh = F.noteH;
  g.shadowColor = 'rgba(255,214,70,1)'; g.shadowBlur = pad * 1.5;
  g.lineWidth = Math.max(3, bh * 0.1); g.strokeStyle = '#ffe27a';
  rr(g, pad, pad, bw, bh, bh * 0.42); g.stroke(); g.stroke();
  g.shadowBlur = 0;
  const cw = Math.min(bw * 0.34, bh * 0.95), ch = cw * 0.72, x0 = W / 2 - cw / 2, y0 = H / 2 - ch / 2;
  g.lineWidth = 1.5; g.strokeStyle = '#3a1c08';
  g.fillStyle = '#7a3d14'; rr(g, x0, y0 + ch * 0.38, cw, ch * 0.62, cw * 0.08); g.fill(); g.stroke();
  g.fillStyle = '#b4652a'; rr(g, x0, y0, cw, ch * 0.46, cw * 0.2); g.fill(); g.stroke();
  g.fillStyle = '#ffd23f';
  g.fillRect(W / 2 - cw * 0.07, y0, cw * 0.14, ch);
  g.fillRect(x0, y0 + ch * 0.38, cw, ch * 0.07);
  g.fillStyle = '#3a1c08'; g.fillRect(W / 2 - cw * 0.035, y0 + ch * 0.46, cw * 0.07, ch * 0.14);
  TZ_SPR = { cv, w: spr.w, h: spr.h, k };
  return TZ_SPR;
}
function drawTreasureMark(c, spr, x, y, s, na, wall) {
  const t = treasureSprite(spr);
  const pulse = 0.5 + 0.5 * Math.sin(wall / 160);
  const hr = Math.max(spr.w, spr.h) * s * (0.95 + 0.15 * pulse);
  const hg = c.createRadialGradient(x, y, 0, x, y, hr);
  hg.addColorStop(0, 'rgba(255,230,110,0.75)');
  hg.addColorStop(0.45, 'rgba(255,205,50,0.38)');
  hg.addColorStop(1, 'rgba(255,200,40,0)');
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = na * (0.65 + 0.35 * pulse);
  c.fillStyle = hg;
  c.fillRect(x - hr, y - hr, hr * 2, hr * 2);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = na * (0.85 + 0.15 * pulse);
  c.drawImage(t.cv, x - spr.w * s / 2, y - spr.h * s / 2, spr.w * s, spr.h * s);
  c.globalAlpha = na;
}

function drawField(now, dt) {
  const F = FIELD;
  if (!F.W) return;
  const c = ctx, wall = performance.now();
  c.setTransform(F.dpr, 0, 0, F.dpr, 0, 0);
  c.clearRect(0, 0, F.W, F.H);

  const padTop = F.hitY - F.recH / 2;
  const sA = sAt(padTop), sB = sAt(F.H);

  for (let i = 0; i < 4; i++) {
    const down = lanePressedState[i];
    const target = down ? 0.32 : 0;
    if (beamA[i] > target) beamA[i] = Math.max(target, beamA[i] - dt * 0.004);
    else if (beamA[i] < target) beamA[i] = target;
    if (beamA[i] > 0.02) {
      const yTop = yAt(0.5);
      let gr = beamG[i];
      if (!gr || beamGC[i] !== beamColor[i] || beamGV[i] !== layoutVer) {
        gr = c.createLinearGradient(0, F.hitY, 0, yTop);
        gr.addColorStop(0, rgbaOf(beamColor[i], 0.85));
        gr.addColorStop(1, rgbaOf(beamColor[i], 0));
        beamG[i] = gr; beamGC[i] = beamColor[i]; beamGV[i] = layoutVer;
      }
      c.globalAlpha = Math.min(1, beamA[i]);
      c.fillStyle = gr;
      c.beginPath();
      c.moveTo(edgeX(i, 1), F.hitY); c.lineTo(edgeX(i + 1, 1), F.hitY);
      c.lineTo(edgeX(i + 1, 0.5), yTop); c.lineTo(edgeX(i, 0.5), yTop);
      c.closePath(); c.fill();
    }
    let col = TH ? TH.lane : '#ff6ba6', a = 0;
    if (wall < laneHitUntil[i]) { col = laneHitColor[i]; a = 0.5; }
    else if (down) a = 0.38;
    else if (wall < laneFlashUntil[i]) a = 0.22;
    if (a > 0) {
      c.globalAlpha = (a - 0.10) / 0.90; c.fillStyle = col;
      c.beginPath();
      c.moveTo(edgeX(i, sA) + 1, padTop); c.lineTo(edgeX(i + 1, sA) - 1, padTop);
      c.lineTo(edgeX(i + 1, sB) - 1, F.H); c.lineTo(edgeX(i, sB) + 1, F.H);
      c.closePath(); c.fill();
      c.globalAlpha = 1;
    }
    if (down) {
      c.strokeStyle = '#ffffff';
      c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(edgeX(i, sA) + 1, padTop); c.lineTo(edgeX(i + 1, sA) - 1, padTop); c.stroke();
      c.lineWidth = 3;
      rr(c, laneX(i, 1) - F.noteW * 0.52, F.hitY - F.recH / 2, F.noteW * 1.04, F.recH, F.recH * 0.4);
      c.stroke();
    }
  }
  c.globalAlpha = 1;

  const LM = !!(TH && TH.byLane);
  const v = LM ? 0 : tierVariant();
  const spr0 = NOTE_SPR[v];
  if (spr0) {
    const cols = noteCols(), colr0 = cols[v];
    for (let i = 0; i < active.length; i++) {
      const n = active[i];
      if (n.judged) continue;
      const spr = LM ? NOTE_SPR[n.lane] : spr0, colr = LM ? cols[n.lane] : colr0;
      const tHead = (now - (n.time - APPROACH_TIME)) / APPROACH_TIME;
      if (tHead < 0) continue;
      const na = (tHead < 0.12 ? tHead / 0.12 : 1) * introNoteK;
      if (na !== c.globalAlpha) c.globalAlpha = na;
      if (n.dur > 0) {
        const tTail = Math.max(0, (now - (n.time + n.dur - APPROACH_TIME)) / APPROACH_TIME);
        const th = n.holding ? Math.min(tHead, 1) : tHead;
        const sH = timeToScale(th), sT = timeToScale(tTail);
        const yH = yAt(sH), yT = yAt(sT);
        if (yH > yT) {
          const cxH = laneX(n.lane, sH), cxT = laneX(n.lane, sT);
          const bwH = F.noteW * 0.78 * sH, bwT = F.noteW * 0.78 * sT;
          if (FLAT_HOLD || fxLight()) {
            c.fillStyle = n.holding ? colr.h2 : colr.h1;
            holdPath(c, cxT, bwT, yT, cxH, bwH, yH); c.fill();
          } else {
            c.translate(0, yT); c.scale(1, yH - yT);
            c.fillStyle = holdUnitGradient(c, colr, n.holding);
            holdPath(c, cxT, bwT, 0, cxH, bwH, 1); c.fill();
            c.setTransform(F.dpr, 0, 0, F.dpr, 0, 0);
            holdPath(c, cxT, bwT, yT, cxH, bwH, yH);
          }
          c.strokeStyle = colr.hk; c.lineWidth = 2;
          c.stroke();
        }
        const w = spr.w * sH, h = spr.h * sH;
        c.drawImage(spr.cv, laneX(n.lane, sH) - w / 2, yH - h / 2, w, h);
      } else {
        const s = timeToScale(tHead), y = yAt(s);
        if (y - 40 > F.H) continue;
        const w = spr.w * s, h = spr.h * s;
        c.drawImage(spr.cv, laneX(n.lane, s) - w / 2, y - h / 2, w, h);
        if (n.treasure) drawTreasureMark(c, spr, laneX(n.lane, s), y, s, na, wall);
      }
    }
    c.globalAlpha = 1;
  }

  for (let i = fxPops.length - 1; i >= 0; i--) {
    const p = fxPops[i], age = (wall - p.t0) / 280;
    if (age >= 1) { fxPops[i] = fxPops[fxPops.length - 1]; fxPops.pop(); continue; }
    const sp = NOTE_SPR[p.v];
    if (!sp) continue;
    const k = 1 + 0.8 * age, w = sp.w * k, h = sp.h * k;
    c.globalAlpha = 1 - age;
    c.drawImage(sp.cv, laneX(p.lane, 1) - w / 2, F.hitY - h / 2, w, h);
  }
  c.globalAlpha = 1;

  if (fxFlares.length && FLARE_SPR.perfect) {
    c.globalCompositeOperation = 'lighter';
    for (let i = fxFlares.length - 1; i >= 0; i--) {
      const f = fxFlares[i], age = (wall - f.t0) / (f.big ? 470 : 260);
      if (age >= 1) { fxFlares[i] = fxFlares[fxFlares.length - 1]; fxFlares.pop(); continue; }
      const x = laneX(f.lane, 1), inv = 1 - age;
      if (f.big && qRung < 2 && !PHONE_FX) {
        const ch = F.hitY * 0.46 * (0.5 + 0.5 * age), cw = F.noteW * 0.68 * (1 - 0.3 * age);
        c.globalAlpha = inv * inv * 0.55;
        c.drawImage(FLARE_SPR.col, x - cw / 2, F.hitY - ch, cw, ch);
      }
      const sz = F.noteW * (f.big ? 1.2 + 0.9 * age : 0.95 + 0.5 * age);
      c.globalAlpha = (f.big ? 0.7 : 0.32) * inv * inv;
      c.drawImage(f.big ? FLARE_SPR.perfect : FLARE_SPR.great, x - sz / 2, F.hitY - sz * 0.35, sz, sz * 0.7);
      if (f.big && FLARE_SPR.core && qRung < 2 && !PHONE_FX) {
        const cz = F.noteW * (0.7 + 0.5 * age), ci = 1 - age;
        c.globalAlpha = 0.6 * ci * ci * ci;
        c.drawImage(FLARE_SPR.core, x - cz / 2, F.hitY - cz * 0.35, cz, cz * 0.7);
      }
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
  }

  for (let i = fxRings.length - 1; i >= 0; i--) {
    const r = fxRings[i], age = (wall - r.t0) / 500;
    if (age >= 1) { ringFree.push(r); fxRings[i] = fxRings[fxRings.length - 1]; fxRings.pop(); continue; }
    if (age < 0) continue;
    const k = (1 + 1.4 * age) * (r.m || 1);
    const w = F.noteW * 1.04 * k, h = F.recH * k;
    c.globalAlpha = age < 0.4 ? 1 - age * 0.75 : 0.7 * (1 - (age - 0.4) / 0.6);
    c.strokeStyle = r.col; c.lineWidth = r.lw || 2.5;
    rr(c, laneX(r.lane, 1) - w / 2, F.hitY - h / 2, w, h, h * 0.4);
    c.stroke();
  }
  for (let i = fxParts.length - 1; i >= 0; i--) {
    const p = fxParts[i], age = (wall - p.t0) / 550;
    if (age >= 1) { partFree.push(p); fxParts[i] = fxParts[fxParts.length - 1]; fxParts.pop(); continue; }
    const e = 1 - (1 - age) * (1 - age);
    c.globalAlpha = 1 - age;
    const px = p.x + Math.cos(p.a) * p.d * e, py = p.y + Math.sin(p.a) * p.d * e;
    const spr = particleSprite(p.col, !!p.star);
    const sz = p.star ? p.r * 1.9 * (1 - 0.65 * age) * 2 : p.r * (1 - 0.7 * age) * 2 * (16 / 14);
    c.drawImage(spr, px - sz / 2, py - sz / 2, sz, sz);
  }
  c.globalAlpha = 1;
}

const partSprCache = {};
function particleSprite(col, star) {
  const k = (star ? 's' : 'd') + col;
  let s = partSprCache[k];
  if (s) return s;
  s = document.createElement('canvas'); s.width = s.height = 32;
  const g = s.getContext('2d');
  g.fillStyle = col; g.beginPath();
  if (star) {
    const sr = 15, m = 16;
    g.moveTo(m, m - sr);
    g.quadraticCurveTo(m, m, m + sr, m);
    g.quadraticCurveTo(m, m, m, m + sr);
    g.quadraticCurveTo(m, m, m - sr, m);
    g.quadraticCurveTo(m, m, m, m - sr);
  } else g.arc(16, 16, 14, 0, 6.2832);
  g.fill();
  return (partSprCache[k] = s);
}

function fxColor(j) { const k = String(j).toLowerCase(); return (TH && TH.fx[k]) || FX_COL[k] || ACCENT(); }

function addRing(lane, col, t0, m, lw) {
  const r = fxRings.length >= 12 ? fxRings.shift() : (ringFree.pop() || {});
  r.lane = lane; r.col = col; r.t0 = t0; r.m = m; r.lw = lw;
  fxRings.push(r);
}
function releaseFx() {
  while (fxRings.length) ringFree.push(fxRings.pop());
  while (fxParts.length) partFree.push(fxParts.pop());
  fxPops.length = 0; fxFlares.length = 0;
}

function spawnShockwave(laneIndex, judgement, count) {
  const isP = String(judgement).toLowerCase() === 'perfect';
  let n = fxLite() ? 0 : fxLight() ? (isP ? 2 : 1) : Math.min(count, 2);
  if (PHONE_FX && n > 1) n = 1;
  const col = fxColor(judgement), t = performance.now();
  for (let i = 0; i < n; i++) addRing(laneIndex, col, t + i * 70, 0, 0);
  if (isP && n > 0) addRing(laneIndex, '#ffffff', t, 1.7, 3.5);
}

function spawnParticles(laneIndex, judgement, count) {
  const isP = String(judgement).toLowerCase() === 'perfect';
  const pk = qRung >= 2 ? 0.5 : !OPT.gfx ? (isP ? 0.8 : 0.4) : qRung >= 1 ? 0.75 : 1;
  let n = fxLite() ? 0 : Math.round(count * pk * (COARSE ? 0.6 : 1));
  if (PHONE_FX && n > 4) n = 4;
  const col = fxColor(judgement), t = performance.now();
  const x = laneX(laneIndex, 1), y = FIELD.hitY, sc = Math.max(0.6, FIELD.lw / 110);
  for (let i = 0; i < n && fxParts.length < 64; i++) {
    const p = partFree.pop() || {};
    p.x = x; p.y = y; p.t0 = t;
    p.col = isP && (i & 1) ? '#ffffff' : col;
    p.a = (Math.PI * 2 * i / n) + Math.random() * 0.4;
    p.d = (60 + Math.random() * (isP ? 100 : 70)) * sc * (isP ? 1.25 : 1);
    p.r = isP ? 5.5 : 4.5;
    p.star = isP;
    fxParts.push(p);
  }
}

function flashLane(i) { laneFlashUntil[i] = performance.now() + 160; }

function flashJudgementLine(laneIndex, judgement) {
  const j = String(judgement).toLowerCase();
  if (j === 'miss') return;
  laneHitColor[laneIndex] = fxColor(j);
  laneHitUntil[laneIndex] = performance.now() + 180;
}

function beamHit(laneIndex, judgementName) {
  const j = JUDGE[judgementName];
  beamColor[laneIndex] = TH ? TH.hex : (j ? j.beam : '#ff5252');
  if (fxLight()) return;
  beamA[laneIndex] = judgementName === 'PERFECT' ? 1 : 0.85;
}

function setLanePressed(laneIndex, pressed) { lanePressedState[laneIndex] = pressed; }

function triggerScreenFlash() {
  if (!SCREEN_FLASH) return;
  screenFlash.classList.add('active');
  setTimeout(() => screenFlash.classList.remove('active'), 80);
}

function triggerMissFlash(kind) {
  missFlash.classList.toggle('bad', kind === 'bad');
  missFlash.classList.add('active');
  setTimeout(() => missFlash.classList.remove('active'), kind === 'bad' ? 100 : 130);
}

let shakeAnim = null;
function shakeScreen(intensity) {
  if (fxMid() || PHONE_FX) return;
  if (mode === 'playing' || mode === 'countdown') return;
  const s = Math.min(SHAKE_MAX, intensity * SHAKE_SCALE);
  if (s < 0.2) return;
  if (shakeAnim) shakeAnim.cancel();
  const shakeTarget = game;
  shakeAnim = shakeTarget.animate([
    { transform: 'translate3d(0, 0, 0)' },
    { transform: `translate3d(${-s}px, ${0.6 * s}px, 0)`, offset: 0.25 },
    { transform: `translate3d(${0.9 * s}px, ${-0.7 * s}px, 0)`, offset: 0.5 },
    { transform: `translate3d(${-0.5 * s}px, ${-0.4 * s}px, 0)`, offset: 0.75 },
    { transform: 'translate3d(0, 0, 0)' },
  ], { duration: 110, easing: 'ease-out' });
}

const petals = (() => {
  const cv = mk('canvas', 'petals');
  const ctx = cv.getContext ? cv.getContext('2d') : null;
  const DEFAULT_COLORS = ['#ffb3d1', '#ffb3d1', '#9fd0ff', '#ffe08a', '#d98cff'];
  let COLORS = DEFAULT_COLORS;
  const SAKURA_COLORS = ['#ff80b0', '#ff93bd', '#ff6fa6', '#ff9fc6'];
  let sakuraMode = false, themeCols = null, themeShape = null, themeMix = false;
  function applyColors() {
    COLORS = sakuraMode ? SAKURA_COLORS : (themeCols || DEFAULT_COLORS);
    mixPal = sakuraMode || !!(themeCols && themeMix);
    shape = sakuraMode ? null : ((themeCols && themeShape) || null);
  }
  let mixPal = false;
  const TARGETS = COARSE ? [4, 6, 9, 12, 16] : [8, 14, 22, 32, 44];
  const PETAL_SCALE = 0.7;
  const sprites = [];
  const list = [];
  let w = 0, h = 0, dpr = 1, tier = 0, quality = 0.3, dirty = false;

  function makeSprite(color) {
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const g = c.getContext ? c.getContext('2d') : null;
    if (!g) return c;
    g.translate(16, 16);
    g.fillStyle = color;
    g.globalAlpha = 0.95;
    g.beginPath();
    g.moveTo(0, 13);
    g.bezierCurveTo(-14, 3, -10, -14, 0, -8);
    g.bezierCurveTo(10, -14, 14, 3, 0, 13);
    g.fill();
    const n = parseInt(color.slice(1), 16);
    if (color.length === 7 && ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 < 90) {
      g.globalAlpha = 0.5; g.strokeStyle = '#e8e8f2'; g.lineWidth = 1.3; g.stroke();
    }
    g.globalAlpha = 0.5;
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.ellipse(-2, -2, 3, 6, -0.4, 0, Math.PI * 2);
    g.fill();
    return c;
  }
  let heartMode = false;
  const HEART_N = COARSE ? [3, 4, 6, 9, 12] : [5, 9, 14, 20, 28];
  const HEART_BASE = 0.675;
  const HEART_AMP = [0.08, 0.11, 0.14, 0.18, 0.22];
  const HEART_RATE = [0.9, 1.05, 1.2, 1.4, 1.65];
  const BEAT_N = 64;
  const BEAT = new Float32Array(BEAT_N);
  for (let i = 0; i < BEAT_N; i++) {
    const x = i / BEAT_N;
    const lub = x < 0.22 ? Math.sin(x / 0.22 * Math.PI) : 0;
    const dub = x > 0.3 && x < 0.5 ? Math.sin((x - 0.3) / 0.2 * Math.PI) * 0.6 : 0;
    BEAT[i] = Math.max(lub, dub);
  }
  function makeHeart() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext ? c.getContext('2d') : null;
    if (!g) return c;
    g.translate(32, 33);
    const path = () => {
      g.beginPath();
      g.moveTo(0, 17);
      g.bezierCurveTo(-24, 1, -17, -17, 0, -7);
      g.bezierCurveTo(17, -17, 24, 1, 0, 17);
      g.closePath();
    };
    g.shadowColor = 'rgba(255,105,170,0.95)'; g.shadowBlur = 11;
    g.fillStyle = '#ff6fa8'; g.globalAlpha = 0.9;
    path(); g.fill();
    g.shadowBlur = 5; g.globalAlpha = 0.6;
    path(); g.fill();
    g.shadowBlur = 0;
    const grad = g.createRadialGradient(-6, -8, 2, 0, 0, 24);
    grad.addColorStop(0, '#ffa6cf');
    grad.addColorStop(1, '#ff5c9d');
    g.fillStyle = grad; g.globalAlpha = 0.96;
    path(); g.fill();
    g.globalAlpha = 0.55; g.strokeStyle = '#ffd0e4'; g.lineWidth = 1.4;
    path(); g.stroke();
    g.globalAlpha = 0.6; g.fillStyle = '#ffffff';
    g.beginPath(); g.ellipse(-9, -8, 4, 2.4, -0.6, 0, Math.PI * 2); g.fill();
    return c;
  }
  let textMode = false;
  function makeTextSprite(color, text) {
    const c = document.createElement('canvas');
    const g = c.getContext ? c.getContext('2d') : null;
    const font = '900 30px system-ui, "Segoe UI", Arial, sans-serif';
    if (!g) { c.width = c.height = 32; return c; }
    g.font = font;
    c.width = Math.ceil(g.measureText(text).width) + 14;
    c.height = 44;
    g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = 6; g.strokeStyle = 'rgba(40,10,60,0.45)';
    g.strokeText(text, c.width / 2, c.height / 2 + 1);
    g.fillStyle = color; g.globalAlpha = 0.97;
    g.fillText(text, c.width / 2, c.height / 2 + 1);
    return c;
  }
  function makeFeather(color) {
    const c = document.createElement('canvas');
    c.width = c.height = 40;
    const g = c.getContext ? c.getContext('2d') : null;
    if (!g) return c;
    g.translate(20, 20);
    g.shadowColor = 'rgba(235,242,255,0.9)'; g.shadowBlur = 5;
    g.fillStyle = color; g.globalAlpha = 0.9;
    g.beginPath();
    g.moveTo(0, -15);
    g.bezierCurveTo(-10, -10, -10, 4, -1, 14);
    g.lineTo(1, 14);
    g.bezierCurveTo(10, 4, 10, -10, 0, -15);
    g.fill();
    g.shadowBlur = 0; g.globalAlpha = 0.55;
    g.strokeStyle = 'rgba(165,180,215,1)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, -14); g.lineTo(0, 17); g.stroke();
    g.globalAlpha = 0.3; g.lineWidth = 0.8;
    g.beginPath();
    for (let y = -9; y <= 7; y += 4) { g.moveTo(0, y); g.lineTo(-6.5, y + 4.5); g.moveTo(0, y); g.lineTo(6.5, y + 4.5); }
    g.stroke();
    return c;
  }
  let fruitMode = false;
  const FRUIT_SET = [0, 1, 2, 3, 3];
  const FRUIT_KINDS = 6;
  const fruitSets = [];
  function paintFruit(kind) {
    const c = document.createElement('canvas');
    c.width = c.height = 48;
    const g = c.getContext ? c.getContext('2d') : null;
    if (!g) return c;
    g.translate(24, 24);
    g.lineCap = 'round'; g.lineJoin = 'round';
    const leaf = (x, y, rot) => { g.fillStyle = '#3fae49'; g.beginPath(); g.ellipse(x, y, 5, 2.5, rot, 0, Math.PI * 2); g.fill(); };
    const dot = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
    if (kind === 0) {
      g.fillStyle = '#e8283c';
      g.beginPath(); g.moveTo(0, 13); g.bezierCurveTo(-14, 2, -11, -9, 0, -8); g.bezierCurveTo(11, -9, 14, 2, 0, 13); g.fill();
      [[-4, -2], [4, -2], [0, 3], [-5, 4], [5, 4], [0, -5]].forEach(p => dot(p[0], p[1], 1, '#ffe27a'));
      leaf(-4, -9, 0.5); leaf(4, -9, -0.5); leaf(0, -11, 1.57);
    } else if (kind === 1) {
      g.beginPath(); g.arc(0, -6, 15, 0.2 * Math.PI, 0.8 * Math.PI);
      g.strokeStyle = '#b8860b'; g.lineWidth = 10; g.stroke();
      g.strokeStyle = '#ffd43b'; g.lineWidth = 7; g.stroke();
      dot(-11.5, 4.5, 2, '#6b4a1a'); dot(11.5, 4.5, 2, '#6b4a1a');
    } else if (kind === 2) {
      g.fillStyle = '#e02f3a';
      g.beginPath(); g.arc(-5, 1, 9, 0, Math.PI * 2); g.arc(5, 1, 9, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(0, 7, 10, 7, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#6b4a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -6); g.lineTo(1, -13); g.stroke();
      leaf(6, -11, -0.5);
      g.globalAlpha = 0.5; dot(-7, -1, 2.5, '#fff'); g.globalAlpha = 1;
    } else if (kind === 3) {
      g.fillStyle = '#2e9e4f'; g.beginPath(); g.arc(0, -4, 14, 0, Math.PI); g.closePath(); g.fill();
      g.fillStyle = '#ff5d73'; g.beginPath(); g.arc(0, -4, 10.5, 0, Math.PI); g.closePath(); g.fill();
      [[-5, 1], [0, 4], [5, 1]].forEach(p => dot(p[0], p[1], 1.3, '#3a1b1b'));
    } else if (kind === 4) {
      g.strokeStyle = '#4a8f2f'; g.lineWidth = 1.8;
      g.beginPath(); g.moveTo(-6, 4); g.quadraticCurveTo(-3, -8, 3, -13); g.moveTo(6, 6); g.quadraticCurveTo(5, -6, 3, -13); g.stroke();
      dot(-6, 7, 6, '#d0102f'); dot(6, 9, 6, '#d0102f');
      g.globalAlpha = 0.55; dot(-8, 5, 1.8, '#fff'); dot(4, 7, 1.8, '#fff'); g.globalAlpha = 1;
    } else if (kind === 5) {
      dot(0, 1, 12, '#ff9f1c');
      g.globalAlpha = 0.5; dot(-4, -3, 3, '#fff'); g.globalAlpha = 1;
      dot(0, -10, 1.3, '#a85a00'); leaf(4, -11, -0.4);
    } else {
      g.beginPath(); g.moveTo(0, -14); g.bezierCurveTo(-5, -14, -6, -6, -10, 1); g.bezierCurveTo(-14, 9, -6, 15, 0, 15); g.bezierCurveTo(6, 15, 14, 9, 10, 1); g.bezierCurveTo(6, -6, 5, -14, 0, -14);
      g.fillStyle = '#2f5d1e'; g.fill();
      g.save(); g.translate(0, 2); g.scale(0.78, 0.78); g.translate(0, -2); g.fillStyle = '#c4e07a'; g.fill(); g.restore();
      dot(0, 6, 5, '#7a4a21');
      g.globalAlpha = 0.5; dot(-1.5, 4.5, 1.6, '#fff'); g.globalAlpha = 1;
    }
    return c;
  }
  function glowFruit(src, color) {
    const c = document.createElement('canvas');
    c.width = c.height = 48;
    const g = c.getContext ? c.getContext('2d') : null;
    if (!g) return c;
    g.shadowColor = color; g.shadowBlur = 8;
    g.drawImage(src, 0, 0);
    g.shadowBlur = 0;
    g.drawImage(src, 0, 0);
    return c;
  }
  function buildFruit() {
    fruitSets.length = 0;
    const fr = [], av = paintFruit(-1);
    for (let k = 0; k < FRUIT_KINDS; k++) fr.push(paintFruit(k));
    fruitSets.push(fr);
    fruitSets.push(fr.map(s => glowFruit(s, 'rgba(255,244,190,0.95)')));
    fruitSets.push(fr.map(() => av));
    const gav = glowFruit(av, 'rgba(170,240,90,0.95)');
    fruitSets.push(fr.map(() => gav));
  }
  let noteMode = false;
  const noteSprites = [];
  function makeNote(color, variant) {
    const c = document.createElement('canvas');
    c.width = c.height = 40;
    const g = c.getContext ? c.getContext('2d') : null;
    if (!g) return c;
    g.translate(20, 20);
    g.lineCap = 'round'; g.lineJoin = 'round';
    const shapeIt = (col, grow) => {
      g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 2.2 + grow;
      if (variant === 0) {
        g.beginPath(); g.ellipse(-4, 9, 5 + grow / 2, 3.7 + grow / 2, -0.45, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.moveTo(0.6, 8); g.lineTo(0.6, -12); g.stroke();
        g.beginPath(); g.moveTo(0.6, -12); g.bezierCurveTo(1, -6, 9, -6, 8, 1); g.stroke();
      } else {
        g.beginPath(); g.ellipse(-8, 10, 4.6 + grow / 2, 3.4 + grow / 2, -0.45, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(5, 7, 4.6 + grow / 2, 3.4 + grow / 2, -0.45, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.moveTo(-4, 9); g.lineTo(-4, -10); g.moveTo(9, 6); g.lineTo(9, -13); g.stroke();
        g.lineWidth = 4.2 + grow; g.beginPath(); g.moveTo(-4, -10); g.lineTo(9, -13); g.stroke();
      }
    };
    g.globalAlpha = 0.45; shapeIt('rgba(40,10,60,1)', 2.2);
    g.globalAlpha = 0.97; shapeIt(color, 0);
    return c;
  }
  let indoMode = false;
  const INDO_SET = [0, 0, 1, 2, 2];
  const indoSets = [];
  function paintIndo(kind) {
    const c = document.createElement('canvas');
    c.width = c.height = 56;
    const g = c.getContext ? c.getContext('2d') : null;
    if (!g) return c;
    g.translate(28, 28);
    if (kind === 0) {
      const w = 30, hh = 20, wv = 2.2;
      const edge = (x, y) => y + Math.sin((x / w + 0.5) * Math.PI * 2) * wv;
      g.beginPath();
      g.moveTo(-w / 2, edge(-w / 2, -hh / 2));
      for (let x = -w / 2; x <= w / 2; x += 3) g.lineTo(x, edge(x, -hh / 2));
      for (let x = w / 2; x >= -w / 2; x -= 3) g.lineTo(x, edge(x, hh / 2));
      g.closePath();
      g.save(); g.clip();
      g.fillStyle = '#e70011'; g.fillRect(-w / 2 - 2, -hh / 2 - 4, w + 4, hh / 2 + 4);
      g.fillStyle = '#ffffff'; g.fillRect(-w / 2 - 2, 0, w + 4, hh / 2 + 4);
      g.restore();
      g.strokeStyle = 'rgba(40,10,60,0.45)'; g.lineWidth = 1.5; g.stroke();
      g.strokeStyle = '#6b4a1a'; g.lineWidth = 2.4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-w / 2 - 1.5, -hh / 2 - 3); g.lineTo(-w / 2 - 1.5, hh / 2 + 9); g.stroke();
    } else {
      g.font = '32px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('\u{1F480}', 0, 2);
    }
    return c;
  }
  function glowIcon(src, blur, passes, col) {
    const c = document.createElement('canvas');
    c.width = c.height = 56;
    const g = c.getContext ? c.getContext('2d') : null;
    if (!g) return c;
    g.shadowColor = col || 'rgba(255,255,255,0.95)'; g.shadowBlur = blur;
    for (let i = 0; i < passes; i++) g.drawImage(src, 0, 0);
    g.shadowBlur = 0;
    g.drawImage(src, 0, 0);
    return c;
  }
  function buildIndo() {
    indoSets.length = 0;
    const base = [paintIndo(0), paintIndo(1)];
    indoSets.push(base);
    indoSets.push(base.map(s => glowIcon(s, 7, 1)));
    indoSets.push(base.map(s => glowIcon(s, 14, 2)));
  }
  let roachMode = false;
  const ROACH_SET = [0, 0, 0, 0, 0];
  const roachSets = [];
  function paintRoach(kind) {
    const c = document.createElement('canvas');
    c.width = c.height = 56;
    const g = c.getContext ? c.getContext('2d') : null;
    if (!g) return c;
    g.translate(28, 29);
    g.lineCap = 'round'; g.lineJoin = 'round';
    const legs = (col, lw) => {
      g.strokeStyle = col; g.lineWidth = lw;
      [[-5, -9, 4], [-6, 0, 7], [-5, 8, 10]].forEach(l => {
        for (let s = -1; s <= 1; s += 2) {
          g.beginPath(); g.moveTo(s * 5, l[1]); g.lineTo(s * 12, l[1] + (l[2] - 6) * 0.6 - 3); g.lineTo(s * 16, l[1] + l[2] * 0.5); g.stroke();
        }
      });
    };
    const ants = (col, lw) => {
      g.strokeStyle = col; g.lineWidth = lw;
      const sw = kind ? 1 : -1;
      g.beginPath(); g.moveTo(-2, -13); g.quadraticCurveTo(-9, -22, -10 + sw * 3, -26); g.stroke();
      g.beginPath(); g.moveTo(2, -13); g.quadraticCurveTo(9, -22, 10 + sw * 3, -26); g.stroke();
    };
    const body = (col) => {
      g.fillStyle = col;
      g.beginPath(); g.ellipse(0, 3, 8.5, 13, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(0, -9, 6.2, 4.6, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(0, -13, 3.2, 3, 0, 0, Math.PI * 2); g.fill();
    };
    g.globalAlpha = 0.45;
    legs('rgba(40,10,60,1)', 4.2); ants('rgba(40,10,60,1)', 3.4);
    g.save(); g.translate(0, 0); g.scale(1.18, 1.1); body('rgba(40,10,60,1)'); g.restore();
    g.globalAlpha = 1;
    legs('#4a2610', 2); ants('#4a2610', 1.5);
    body('#6b3b1b');
    g.fillStyle = '#93582b';
    g.beginPath(); g.ellipse(0, -9, 5, 3.4, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#3d1f0d'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(0, -4); g.lineTo(0, 15); g.stroke();
    g.beginPath(); g.moveTo(-6.5, 0); g.quadraticCurveTo(-8, 9, -3, 15); g.stroke();
    g.beginPath(); g.moveTo(6.5, 0); g.quadraticCurveTo(8, 9, 3, 15); g.stroke();
    g.globalAlpha = 0.3; g.fillStyle = '#ffffff';
    g.beginPath(); g.ellipse(-3.2, 3, 1.8, 6, 0.1, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
    return c;
  }
  function buildRoach() {
    roachSets.length = 0;
    const base = [paintRoach(0), paintRoach(1)];
    roachSets.push(base);
  }
  let sunMode = false;
  const SUN_SET = [0, 0, 0, 0, 0];
  const SUN_N = COARSE ? [3, 3, 4, 5, 5] : [5, 5, 7, 9, 9];
  const sunSets = [];
  function paintSunflower() {
    const c = document.createElement('canvas');
    c.width = c.height = 56;
    const g = c.getContext ? c.getContext('2d') : null;
    if (!g) return c;
    g.translate(28, 28);
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const N = 15, petalsList = [];
    for (let i = 0; i < N; i++) {
      petalsList.push({
        a: (Math.PI * 2 * i) / N + (rnd() - 0.5) * 0.28,
        d: 12 + rnd() * 3.5,
        rx: 5.2 + rnd() * 6.6,
        ry: 2.4 + rnd() * 2.2,
        back: rnd() < 0.4,
      });
    }
    g.fillStyle = 'rgba(40,10,60,0.4)';
    for (const p of petalsList) {
      g.save(); g.rotate(p.a); g.translate(p.d + 0.6, 0);
      g.beginPath(); g.ellipse(0, 0, p.rx + 0.7, p.ry + 0.7, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    for (const pass of [true, false]) {
      g.fillStyle = pass ? '#f2a900' : '#ffd21f';
      for (const p of petalsList) {
        if (p.back !== pass) continue;
        g.save(); g.rotate(p.a); g.translate(p.d, 0);
        g.beginPath(); g.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2); g.fill();
        g.restore();
      }
    }
    g.fillStyle = '#6b3d12';
    g.beginPath(); g.arc(0, 0, 7.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#4a2810';
    g.beginPath(); g.arc(0, 0, 4.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#8f5a24';
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, r = 1 + (i % 3) * 1.8;
      g.beginPath(); g.arc(Math.cos(a) * r * 1.6, Math.sin(a) * r * 1.6, 0.9, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 0.3; g.fillStyle = '#ffffff';
    g.beginPath(); g.ellipse(-2.5, -3, 2, 1.2, -0.5, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
    return c;
  }
  function buildSunflower() {
    sunSets.length = 0;
    sunSets.push([paintSunflower()]);
  }
  function makeBead(color) {
    const c = document.createElement('canvas');
    c.width = c.height = 36;
    const g = c.getContext ? c.getContext('2d') : null;
    if (!g) return c;
    g.translate(18, 18);
    g.fillStyle = color; g.globalAlpha = 0.95;
    g.beginPath(); g.arc(0, 0, 12, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 0.14; g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(0, 0, 5, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 0.28;
    g.beginPath(); g.ellipse(-4, -5, 3.2, 2, -0.6, 0, Math.PI * 2); g.fill();
    return c;
  }
  let chocoMode = false;
  const chocoSprites = [];
  const CHOCO_N = COARSE ? [6, 6, 10, 15, 15] : [12, 12, 22, 36, 36];
  function makeChoco(variant) {
    const c = document.createElement('canvas');
    c.width = c.height = 48;
    const g = c.getContext ? c.getContext('2d') : null;
    if (!g) return c;
    g.translate(24, 24);
    g.lineJoin = 'round';
    const bw = 24, bh = 34;
    const rr = (x, y, ww, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + ww, y, x + ww, y + hh, r); g.arcTo(x + ww, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + ww, y, r); g.closePath(); };
    g.fillStyle = 'rgba(40,10,60,0.4)'; rr(-bw / 2 - 1.5, -bh / 2 - 1.5, bw + 3, bh + 3, 4); g.fill();
    g.fillStyle = '#5a3420'; rr(-bw / 2, -bh / 2, bw, bh, 3); g.fill();
    const cw = bw / 3, ch = bh / 4;
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) {
      const x = -bw / 2 + k * cw, y = -bh / 2 + r * ch;
      g.fillStyle = '#7b4a2d'; rr(x + 1, y + 1, cw - 2, ch - 2, 1.5); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x + 1.5, y + 1.5, cw - 3, 1.2);
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x + 1.5, y + ch - 2.7, cw - 3, 1.2);
    }
    if (variant === 1) {
      g.save();
      rr(-bw / 2, -bh / 2, bw, bh, 3); g.clip();
      g.fillStyle = '#d9a441';
      g.beginPath(); g.moveTo(-bw / 2, 2);
      for (let x = -bw / 2, i = 0; x <= bw / 2 + 4; x += 4, i++) g.lineTo(x, i % 2 ? 4 : 0);
      g.lineTo(bw / 2, bh / 2); g.lineTo(-bw / 2, bh / 2); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-bw / 2, 9, bw, 2);
      g.fillStyle = '#b3282d'; g.fillRect(-bw / 2, 13, bw, 4);
      g.restore();
    }
    return c;
  }
  let spellMode = false;
  const spl = [];
  const spSpr = { streak: null, ember: null, star: null };
  function buildSpell() {
    if (spSpr.streak) return;
    let c = document.createElement('canvas'), g;
    c.width = 96; c.height = 16;
    if ((g = c.getContext ? c.getContext('2d') : null)) {
      const gr = g.createLinearGradient(0, 0, 96, 0);
      gr.addColorStop(0, 'rgba(255,100,15,0)'); gr.addColorStop(0.5, 'rgba(255,135,35,0.4)'); gr.addColorStop(0.88, 'rgba(255,190,90,0.9)'); gr.addColorStop(1, 'rgba(255,244,205,1)');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(0, 8); g.lineTo(84, 3); g.quadraticCurveTo(96, 8, 84, 13); g.closePath(); g.fill();
      const hg = g.createRadialGradient(88, 8, 0, 88, 8, 8);
      hg.addColorStop(0, 'rgba(255,240,200,0.95)'); hg.addColorStop(1, 'rgba(255,150,40,0)');
      g.fillStyle = hg; g.fillRect(78, 0, 18, 16);
    }
    spSpr.streak = c;
    c = document.createElement('canvas'); c.width = c.height = 32;
    if ((g = c.getContext ? c.getContext('2d') : null)) {
      const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, 'rgba(255,245,215,1)'); gr.addColorStop(0.3, 'rgba(255,190,90,0.85)'); gr.addColorStop(0.7, 'rgba(255,120,30,0.25)'); gr.addColorStop(1, 'rgba(255,100,20,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    }
    spSpr.ember = c;
    c = document.createElement('canvas'); c.width = c.height = 40;
    if ((g = c.getContext ? c.getContext('2d') : null)) {
      g.translate(20, 20);
      const rg = g.createRadialGradient(0, 0, 0, 0, 0, 10);
      rg.addColorStop(0, 'rgba(255,240,200,0.95)'); rg.addColorStop(1, 'rgba(255,150,40,0)');
      g.fillStyle = rg; g.fillRect(-20, -20, 40, 40);
      for (let k = 0; k < 2; k++) {
        const lg = g.createLinearGradient(-19, 0, 19, 0);
        lg.addColorStop(0, 'rgba(255,200,110,0)'); lg.addColorStop(0.5, 'rgba(255,236,185,0.95)'); lg.addColorStop(1, 'rgba(255,200,110,0)');
        g.fillStyle = lg; g.fillRect(-19, -1, 38, 2);
        g.rotate(Math.PI / 2);
      }
    }
    spSpr.star = c;
  }
  const SPELL_N = COARSE ? [8, 10, 18, 30, 36] : [14, 18, 34, 56, 64];
  function spawnSpell(fast) {
    const p = { x: Math.random() * w, y: Math.random() * h, a: -1.57 + (Math.random() - 0.5) * 1.6, sp: 6 + Math.random() * 12, age: 0, life: 2 + Math.random() * 2.4, s: 0.5 + Math.random() * 0.8, kind: Math.random() < 0.55 ? 1 : 2, rise: 6 + Math.random() * 14, ph: Math.random() * 6.283 };
    if (fast) p.life *= 0.7;
    spl.push(p);
  }
  function updateSpell(dt, t) {
    tier = t;
    const sec = Math.min(dt, 100) / 1000;
    const want = reduceMotion ? 0 : Math.round(SPELL_N[tier] * quality * PETAL_SCALE);
    if (want === 0 && !spl.length) {
      if (dirty) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); dirty = false; }
      return;
    }
    for (let k = 0; k < 3 && spl.length < want; k++) if (Math.random() < 0.5) spawnSpell(false);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    dirty = true;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = spl.length - 1; i >= 0; i--) {
      const p = spl[i];
      p.age += sec;
      const u = p.age / p.life;
      if (u >= 1) { spl.splice(i, 1); continue; }
      const fade = Math.min(1, u / 0.25) * Math.min(1, (1 - u) / 0.4);
      p.x += Math.cos(p.a) * p.sp * sec; p.y += Math.sin(p.a) * p.sp * sec - p.rise * sec;
      if (p.y < -60) { spl.splice(i, 1); continue; }
      const tw = 0.7 + 0.3 * Math.sin(p.age * 9 + p.ph);
      ctx.globalAlpha = 0.9 * fade * tw;
      if (p.kind === 1) {
        const d = 15 * p.s * tw;
        ctx.setTransform(dpr, 0, 0, dpr, p.x * dpr, p.y * dpr);
        ctx.drawImage(spSpr.ember, -d / 2, -d / 2, d, d);
      } else {
        const d = 22 * p.s * tw, rot = p.age * 1.2, ca = Math.cos(rot) * dpr, sa = Math.sin(rot) * dpr;
        ctx.setTransform(ca, sa, -sa, ca, p.x * dpr, p.y * dpr);
        ctx.drawImage(spSpr.star, -d / 2, -d / 2, d, d);
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }
  let planeMode = false;
  const pln = [];
  const planeSprites = [];
  const PLANE_N = COARSE ? [2, 2, 3, 4, 4] : [2, 2, 4, 5, 5];
  function paintPlane(kind) {
    const c = document.createElement('canvas');
    c.width = 72; c.height = 48;
    const g = c.getContext ? c.getContext('2d') : null;
    if (!g) return c;
    g.translate(36, 24);
    g.lineJoin = 'round';
    g.strokeStyle = 'rgba(40,10,60,0.4)'; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(30, 0); g.lineTo(-30, -17); g.lineTo(-24, 0); g.lineTo(-30, 17); g.closePath(); g.stroke();
    g.fillStyle = kind ? '#eaf3ff' : '#ffffff';
    g.beginPath(); g.moveTo(30, 0); g.lineTo(-30, -17); g.lineTo(-23, -1.5); g.closePath(); g.fill();
    g.fillStyle = kind ? '#c9dcf2' : '#dde4ec';
    g.beginPath(); g.moveTo(30, 0); g.lineTo(-30, 17); g.lineTo(-23, 1.5); g.closePath(); g.fill();
    g.fillStyle = kind ? '#9fb6d3' : '#aab6c6';
    g.beginPath(); g.moveTo(30, 0); g.lineTo(-23, -1.5); g.lineTo(-27, 0); g.lineTo(-23, 1.5); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(110,125,150,0.45)'; g.lineWidth = 0.9;
    g.beginPath(); g.moveTo(30, 0); g.lineTo(-26, -8.5); g.moveTo(30, 0); g.lineTo(-26, 8.5); g.stroke();
    return c;
  }
  function buildPlane() {
    planeSprites.length = 0;
    planeSprites.push(paintPlane(0), paintPlane(1));
  }
  function spawnPlane() {
    const dir = Math.random() < 0.5 ? -1 : 1;
    const s = 0.65 + Math.random() * 0.45;
    pln.push({
      x: dir > 0 ? -50 - Math.random() * 60 : w + 50 + Math.random() * 60,
      y: h * (0.06 + Math.random() * 0.55),
      dir, s,
      v0: 34 + 36 * s + Math.random() * 12,
      glide: 0.07 + Math.random() * 0.07,
      amp: 0.22 + Math.random() * 0.18,
      phase: Math.random() * 6.28,
      freq: 0.8 + Math.random() * 0.5,
      bank: Math.random() * 6.28,
      flut: Math.random() * 6.28,
      a: 0.85 + Math.random() * 0.12,
      kind: Math.random() < 0.7 ? 0 : 1,
    });
  }
  function updatePlane(dt, t) {
    tier = t;
    const sec = Math.min(dt, 50) / 1000;
    const want = target();
    if (want === 0 && !pln.length) {
      if (dirty) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); dirty = false; }
      return;
    }
    if (pln.length < want && Math.random() < 0.04) spawnPlane();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    dirty = true;
    for (let i = pln.length - 1; i >= 0; i--) {
      const p = pln[i];
      p.phase += p.freq * sec; p.bank += 0.45 * sec; p.flut += 3.1 * sec;
      const c = Math.cos(p.phase);
      const al = p.glide + p.amp * c;
      const sp = p.v0 * (1 + 0.3 * c);
      const vx = p.dir * sp * Math.cos(al), vy = sp * Math.sin(al);
      p.x += vx * sec; p.y += vy * sec;
      if (p.x < -140 || p.x > w + 140 || p.y > h + 50 || p.y < -80) {
        pln.splice(i, 1);
        if (pln.length < want) spawnPlane();
        continue;
      }
      const ang = Math.atan2(vy, vx) + Math.sin(p.flut) * 0.04;
      const sy = 0.55 + 0.45 * Math.abs(Math.cos(p.bank));
      const k = p.s * dpr, cs = Math.cos(ang), sn = Math.sin(ang);
      ctx.globalAlpha = p.a;
      ctx.setTransform(cs * k, sn * k, -sn * k * sy, cs * k * sy, p.x * dpr, p.y * dpr);
      const spr = planeSprites[p.kind];
      ctx.drawImage(spr, -spr.width / 2, -spr.height / 2);
    }
    ctx.globalAlpha = 1;
  }
  let shape = null;
  function buildSprites(text) {
    sprites.length = 0;
    if (planeMode) { buildPlane(); return; }
    if (spellMode) { buildSpell(); return; }
    if (heartMode) { textMode = false; sprites.push(makeHeart()); return; }
    if (chocoMode) { chocoSprites.length = 0; chocoSprites.push(makeChoco(0), makeChoco(1)); return; }
    if (fruitMode) { buildFruit(); return; }
    if (indoMode) { buildIndo(); return; }
    if (roachMode) { buildRoach(); return; }
    if (sunMode) { buildSunflower(); return; }
    if (noteMode) { noteSprites.length = 0; COLORS.forEach(c => noteSprites.push([makeNote(c, 0), makeNote(c, 1)])); return; }
    textMode = !!text;
    COLORS.forEach(c => sprites.push(text ? makeTextSprite(c, text) : shape === 'feather' ? makeFeather(c) : shape === 'bead' ? makeBead(c) : makeSprite(c)));
  }
  buildSprites(null);

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    dpr = COARSE ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);
    const dprFloor = COARSE ? 0.6 : 1;
    while (w * h * dpr * dpr > (COARSE ? 0.8e6 : 1.2e6) && dpr > dprFloor) dpr = Math.max(dprFloor, dpr - 0.1);
    cv.width = Math.floor(w * dpr);
    cv.height = Math.floor(h * dpr);
  }
  resize();
  window.addEventListener('resize', resize);

  function spawn(fromTop, fast) {
    list.push({
      x: Math.random() * w,
      y: fromTop ? -20 - Math.random() * h * 0.3 : Math.random() * h,
      vy: (fast ? 160 : 45) + Math.random() * (fast ? 160 : 55),
      sway: 18 + Math.random() * 30,
      phase: Math.random() * 6.28,
      freq: 0.6 + Math.random() * 0.9,
      rot: Math.random() * 6.28,
      r0: (Math.random() - 0.5) * 0.7,
      vr: (Math.random() - 0.5) * 2.4,
      s: 0.45 + Math.random() * 0.5,
      a: 0.35 + Math.random() * 0.4,
      spriteIdx: heartMode ? 0 : mixPal ? (Math.random() * COLORS.length) | 0 : tier,
      big: 1.3 + Math.random() * 0.2,
      bp: Math.random(),
      kind: Math.floor(Math.random() * FRUIT_KINDS),
      fast: !!fast,
    });
  }

  function target() {
    if (reduceMotion) return 0;
    if (planeMode) return Math.round(PLANE_N[tier] * quality);
    if (heartMode) return Math.round(HEART_N[tier] * quality * PETAL_SCALE);
    if (chocoMode) return Math.round(CHOCO_N[tier] * quality * PETAL_SCALE);
    if (sunMode) return Math.round(SUN_N[tier] * quality * PETAL_SCALE);
    return Math.round(TARGETS[tier] * quality * PETAL_SCALE);
  }

  let curText = null;
  return {
    setTier(t) { tier = t; },
    setPlane(on) {
      on = !!on;
      if (on === planeMode) return;
      planeMode = on; pln.length = 0; buildSprites(curText);
    },
    setSpell(on) {
      on = !!on;
      if (on === spellMode) return;
      spellMode = on; spl.length = 0; buildSprites(curText);
    },
    setRoach(on) {
      on = !!on;
      if (on === roachMode) return;
      roachMode = on; buildSprites(curText);
    },
    setSunflower(on) {
      on = !!on;
      if (on === sunMode) return;
      sunMode = on; buildSprites(curText);
    },
    setIndo(on) {
      on = !!on;
      if (on === indoMode) return;
      indoMode = on; buildSprites(curText);
    },
    setNotes(on) {
      on = !!on;
      if (on === noteMode) return;
      noteMode = on; buildSprites(curText);
    },
    setChoco(on) {
      on = !!on;
      if (on === chocoMode) return;
      chocoMode = on; buildSprites(curText);
    },
    setHeart(on) {
      on = !!on;
      if (on === heartMode) return;
      heartMode = on; list.length = 0; buildSprites(curText);
    },
    setFruit(on) {
      on = !!on;
      if (on === fruitMode) return;
      fruitMode = on; buildSprites(curText);
    },
    setText(text) {
      text = text || null;
      if (text === curText) return;
      curText = text; buildSprites(text);
    },
    setQuality(q) { quality = q; },
    setColors(cols, shp, mix) {
      themeCols = cols; themeShape = shp; themeMix = mix;
      applyColors();
      buildSprites(curText);
    },
    setSakura(on) {
      on = !!on;
      if (on === sakuraMode) return;
      sakuraMode = on;
      applyColors();
      buildSprites(curText);
    },
    burst(count) {
      if (reduceMotion || fxLight() || songFx) return;
      if (planeMode) return;
      if (spellMode) { for (let i = 0; i < Math.min(count, 3) && spl.length < 80; i++) spawnSpell(true); return; }
      const nb = Math.ceil(count * 0.6);
      for (let i = 0; i < nb && list.length < 60; i++) spawn(true, true);
    },
    update(dt, t) {
      if (!ctx) return;
      if (planeMode) { updatePlane(dt, t); return; }
      if (spellMode) { updateSpell(dt, t); return; }
      tier = t;
      const sec = dt / 1000;
      const want = target();
      if (want === 0 && !list.length) {
        if (dirty) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); dirty = false; }
        return;
      }
      if (list.length < want && Math.random() < 0.25) spawn(true, false);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      dirty = true;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.y += p.vy * sec;
        p.phase += p.freq * sec;
        p.x += Math.sin(p.phase) * p.sway * sec;
        p.rot += p.vr * sec;
        if (p.y > h + 30) {
          if (list.length > want || p.fast) { list.splice(i, 1); continue; }
          p.y = -20; p.x = Math.random() * w; p.spriteIdx = heartMode ? 0 : mixPal ? (Math.random() * COLORS.length) | 0 : tier;
        }
        let sc = p.s;
        let ang;
        if (heartMode) {
          p.bp += HEART_RATE[tier] * sec;
          if (p.bp >= 1) p.bp -= 1;
          sc = p.s * HEART_BASE * p.big * (1 + HEART_AMP[tier] * BEAT[(p.bp * BEAT_N) | 0]);
          ang = p.r0 + Math.sin(p.phase * 1.3) * 0.4;
        } else {
          ang = textMode ? p.r0 + Math.sin(p.phase * 1.3) * 0.5 : p.rot;
        }
        const cos = Math.cos(ang) * sc * dpr, sin = Math.sin(ang) * sc * dpr;
        ctx.globalAlpha = p.a;
        ctx.setTransform(cos, sin, -sin, cos, p.x * dpr, p.y * dpr);
        const sp = sunMode ? sunSets[SUN_SET[tier]][0] : roachMode ? roachSets[ROACH_SET[tier]][p.kind & 1] : chocoMode ? chocoSprites[p.kind & 1] : fruitMode ? fruitSets[FRUIT_SET[tier]][p.kind] : indoMode ? indoSets[INDO_SET[tier]][p.kind & 1] : noteMode ? noteSprites[p.spriteIdx][p.kind & 1] : sprites[p.spriteIdx];
        ctx.drawImage(sp, -sp.width / 2, -sp.height / 2);
      }
      ctx.globalAlpha = 1;
    },
    clear() {
      list.length = 0; spl.length = 0; pln.length = 0;
      if (ctx && dirty) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, cv.width, cv.height);
        dirty = false;
      }
    },
  };
})();


const MOON = {
  WHITE_AT: 100, RED_AT: 200,
  SIZE_W: 0.26, SIZE_H: 0.40,
  CENTER_Y: 0.40,
  SOFT: 0.5,
  BLUR: 0.03,
  UP_MS: 400, DOWN_MS: 600,
};
const moonFx = (() => {
  const cv = document.createElement('canvas');
  cv.id = 'moon-fx';
  game.insertBefore(cv, game.firstChild);
  const c = cv.getContext('2d');
  const HALO = 1.4;
  const T = [0, 0, 0];
  const STATES = [
    { rgb: '190,205,235', ha: 0.1, bloom: '215,225,245', ba: 0.1,
      tint(g, o) { o[0] = g * 0.95; o[1] = g * 0.93; o[2] = g * 0.88; } },
    { rgb: '255,250,240', ha: 0.5, bloom: '255,255,255', ba: 0.32,
      tint(g, o) { const w = Math.min(1, g * 1.18 + 0.04); o[0] = w; o[1] = w; o[2] = Math.min(1, w * 1.03 + 0.02); } },
    { rgb: '255,34,56', ha: 0.5, bloom: '255,70,50', ba: 0.3,
      tint(g, o) { o[0] = Math.min(1, g * 0.95 + 0.14); o[1] = g * g * 0.3; o[2] = g * g * 0.18; } },
  ];
  let spr = [], on = false, W = 0, H = 0, dpr = 1, R = 0, cx = 0, cy = 0, vis = 0, L = 0, lastKey = '';
  let surf = null, surfKey = 0;

  function rng(seed) {
    return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function hash(ix, iy) { let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967295; }
  function vnoise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy), b = hash(ix + 1, iy), c2 = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    return a + (b - a) * sx + (c2 - a) * sy + (a - b - c2 + d) * sx * sy;
  }
  function fbm(x, y, oct) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < oct; i++) { s += a * vnoise(x * f, y * f); f *= 2; a *= 0.5; } return s; }

  function buildSurface(d) {
    const cvs = document.createElement('canvas'); cvs.width = cvs.height = d;
    const x = cvs.getContext('2d', { willReadFrequently: true });
    const img = x.createImageData(d, d), px = img.data, r = d / 2;
    for (let j = 0; j < d; j++) for (let i = 0; i < d; i++) {
      const dx = (i + 0.5 - r) / r, dy = (j + 0.5 - r) / r, rho2 = dx * dx + dy * dy;
      if (rho2 >= 1.02) continue;
      const rho = Math.sqrt(rho2), nz = Math.sqrt(Math.max(0, 1 - rho2));
      const a = Math.max(0, Math.min(1, (1 - rho) * r + 0.5));
      const mare = fbm(dx * 1.5 + 4.2, dy * 1.5 + 9.1, 4);
      const m = Math.max(0, Math.min(1, (mare - 0.40) / 0.36)), ms = m * m * (3 - 2 * m);
      const fine = fbm(dx * 9 + 1.7, dy * 9 + 5.3, 4) - 0.47;
      const alb = 0.82 - 0.26 * ms + fine * 0.14 * (1 - 0.5 * ms);
      const ndl = Math.max(0, dx * -0.32 + dy * -0.32 + nz * 0.89);
      let gv = Math.min(1, alb * (0.7 + 0.3 * ndl) * (0.8 + 0.2 * Math.sqrt(nz)) * 1.12);
      gv = 0.64 + (gv - 0.64) * 0.72;
      const o = (j * d + i) * 4;
      px[o] = px[o + 1] = px[o + 2] = gv * 255; px[o + 3] = a * 255;
    }
    x.putImageData(img, 0, 0);
    x.globalCompositeOperation = 'source-atop';
    const rnd = rng(48);
    const crater = (ux, uy, cr) => {
      const rho = Math.hypot(ux, uy);
      if (rho > 0.97 || cr * r < 1.2) return;
      const nz = Math.sqrt(1 - rho * rho), rr = cr * r;
      x.save();
      x.translate(r + ux * r, r + uy * r);
      x.rotate(Math.atan2(uy, ux)); x.scale(Math.max(0.25, nz), 1);
      const gr = x.createRadialGradient(0, 0, 0, 0, 0, rr);
      gr.addColorStop(0, 'rgba(0,0,0,0.09)'); gr.addColorStop(0.62, 'rgba(0,0,0,0.05)');
      gr.addColorStop(0.86, 'rgba(255,255,255,0.1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = gr; x.beginPath(); x.arc(0, 0, rr, 0, 6.2832); x.fill();
      x.restore();
    };
    for (let k = 0; k < 170; k++) {
      const a = rnd() * 6.2832, rad = Math.sqrt(rnd()) * 0.96;
      crater(Math.cos(a) * rad, Math.sin(a) * rad, 0.008 + 0.075 * Math.pow(rnd(), 3.2));
    }
    const rayCrater = (ux, uy, cr, rays, len) => {
      x.save();
      x.translate(r + ux * r, r + uy * r);
      const hr = len * r * 0.5, hg = x.createRadialGradient(0, 0, 0, 0, 0, hr);
      hg.addColorStop(0, 'rgba(255,255,255,0.2)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = hg; x.beginPath(); x.arc(0, 0, hr, 0, 6.2832); x.fill();
      for (let k = 0; k < rays; k++) {
        const a = rnd() * 6.2832, l = len * r * (0.45 + 0.55 * rnd()), w = 0.03 + 0.04 * rnd();
        const lg = x.createLinearGradient(0, 0, Math.cos(a) * l, Math.sin(a) * l);
        lg.addColorStop(0, 'rgba(255,255,255,0.12)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = lg; x.beginPath(); x.moveTo(0, 0);
        x.lineTo(Math.cos(a - w) * l, Math.sin(a - w) * l); x.lineTo(Math.cos(a + w) * l, Math.sin(a + w) * l);
        x.closePath(); x.fill();
      }
      x.restore();
      crater(ux, uy, cr);
    };
    rayCrater(-0.12, 0.62, 0.05, 22, 0.5);
    rayCrater(-0.38, -0.02, 0.035, 12, 0.28);
    return x.getImageData(0, 0, d, d);
  }

  function build() {
    const drawD = 2 * R * HALO;
    const sc = Math.min(dpr, 900 / drawD);
    const size = Math.max(8, Math.ceil(drawD * sc)), m = size / 2, r = R * sc;
    const dd = Math.max(8, Math.ceil(r * 2));
    const sd0 = Math.max(8, Math.ceil(dd * MOON.SOFT));
    if (!surf || surfKey !== sd0) { surf = buildSurface(sd0); surfKey = sd0; }
    spr = STATES.map(s => {
      const k = document.createElement('canvas');
      k.width = k.height = size;
      const g = k.getContext('2d');
      let h = g.createRadialGradient(m, m, r * 0.9, m, m, m);
      for (const [p, f] of [[0, 1], [0.2, 0.55], [0.45, 0.2], [0.75, 0.05], [1, 0]]) h.addColorStop(p, `rgba(${s.rgb},${s.ha * f})`);
      g.fillStyle = h; g.fillRect(0, 0, size, size);
      h = g.createRadialGradient(m, m, r * 0.95, m, m, r * 1.18);
      for (const [p, f] of [[0, 1], [0.4, 0.35], [1, 0]]) h.addColorStop(p, `rgba(${s.bloom},${s.ba * f})`);
      g.fillStyle = h; g.fillRect(0, 0, size, size);
      const out = new ImageData(sd0, sd0), sd = surf.data, od = out.data;
      for (let q = 0; q < sd.length; q += 4) {
        if (!sd[q + 3]) continue;
        s.tint(sd[q] / 255, T);
        od[q] = Math.min(255, T[0] * 255); od[q + 1] = Math.min(255, T[1] * 255); od[q + 2] = Math.min(255, T[2] * 255); od[q + 3] = sd[q + 3];
      }
      const dc = document.createElement('canvas'); dc.width = dc.height = sd0;
      dc.getContext('2d').putImageData(out, 0, 0);
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      if ('filter' in g) g.filter = `blur(${(r * MOON.BLUR).toFixed(1)}px)`;
      g.drawImage(dc, m - dd / 2, m - dd / 2, dd, dd);
      if ('filter' in g) g.filter = 'none';
      return k;
    });
  }

  function resize(force) {
    if (!on) return;
    const w = game.clientWidth, h = game.clientHeight;
    if (!w || !h) return;
    let d = Math.min(window.devicePixelRatio || 1, 1);
    while (w * h * d * d > 1.4e6 && d > 0.75) d = Math.max(0.75, d - 0.05);
    if (!force && w === W && h === H && d === dpr) return;
    W = w; H = h; dpr = d;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    R = Math.min(w * MOON.SIZE_W, h * MOON.SIZE_H);
    cx = w / 2; cy = h * MOON.CENTER_Y;
    build();
    lastKey = '';
  }

  function draw() {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.height);
    if (vis <= 0.01 || !spr.length) return;
    const dsz = 2 * R * HALO * dpr;
    const x = cx * dpr - dsz / 2, y = cy * dpr - dsz / 2;
    const i = Math.min(1, Math.floor(L)), f = L - i;
    c.globalAlpha = vis;
    c.drawImage(spr[i], x, y, dsz, dsz);
    if (f > 0.005) { c.globalAlpha = vis * f; c.drawImage(spr[i + 1], x, y, dsz, dsz); }
    c.globalAlpha = 1;
  }

  return {
    start() {
      on = true; vis = 0; L = 0; lastKey = '';
      cv.style.display = 'block';
      cv.classList.remove('lit');
      resize(true);
    },
    clear() {
      on = false;
      cv.style.display = 'none';
      cv.classList.remove('lit');
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, cv.width, cv.height);
    },
    resize,
    update(dt) {
      if (!on) return;
      if (!W) { resize(true); if (!W) return; }
      const target = combo >= MOON.RED_AT ? 2 : combo >= MOON.WHITE_AT ? 1 : 0;
      if (L !== target) {
        const step = dt / (target > L ? MOON.UP_MS : MOON.DOWN_MS);
        L = target > L ? Math.min(target, L + step) : Math.max(target, L - step);
      }
      if (vis < 1) vis = Math.min(1, vis + dt / 900);
      const key = vis.toFixed(2) + '|' + L.toFixed(2);
      if (key === lastKey) return;
      lastKey = key;
      draw();
      cv.classList.toggle('lit', L > 0.5);
    },
  };
})();

const SPARK = {
  FIRST_AT: 48, MORE_AT: 100, FIREWORK_AT: 200, FIREWORK2_AT: 300,
  DARK: 0.5,
  SPOTS: [[0.14, 0.64], [0.86, 0.58], [0.22, 0.30], [0.78, 0.26]],
  FIREWORKS: [
    { x: 0.5, y: 0.32, size: 0.40, delay: 0,   col: 0 },
    { x: 0.5, y: 0.27, size: 0.48, delay: 1.5, col: 1 },
  ],
  FIREWORKS2: [
    { x: 0.36, y: 0.30, size: 0.38, delay: 0,   col: 0 },
    { x: 0.64, y: 0.27, size: 0.42, delay: 1.2, col: 1 },
    { x: 0.5,  y: 0.24, size: 0.55, delay: 2.6, col: 2 },
  ],
  UP_MS: 700, DOWN_MS: 500,
};
const FW_COLS = [{ hi: 'rgb(255,242,205)', lo: 'rgb(255,168,72)' }, { hi: 'rgb(255,232,215)', lo: 'rgb(255,140,115)' }, { hi: 'rgb(255,226,185)', lo: 'rgb(255,118,88)' }];

function fireworkSound(kind) {
  try {
    ensureAudio();
    if (kind === 'launch') {
      uTone(520, { dur: 0.58, to: 1900, vol: 0.05, lp: 3200 });
      uNoise({ type: 'bandpass', from: 900, to: 3600, dur: 0.5, vol: 0.05, q: 2 });
    } else {
      uTone(95, { dur: 0.4, to: 38, vol: 0.34 });
      uNoise({ type: 'lowpass', from: 2600, to: 300, dur: 0.24, vol: 0.22, q: 0.7 });
      uNoise({ type: 'highpass', from: 5000, dur: 0.06, vol: 0.1 });
      for (let k = 0; k < 6; k++) uNoise({ at: 0.1 + Math.random() * 0.95, type: 'highpass', from: 4500 + Math.random() * 3500, dur: 0.03, vol: 0.04 + Math.random() * 0.05 });
    }
  } catch (e) {  }
}

const sparklerFx = (() => {
  const cv = document.createElement('canvas');
  cv.id = 'sparkler-fx';
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:none;pointer-events:none;z-index:0;';
  game.insertBefore(cv, game.firstChild);
  const c = cv.getContext('2d');
  const K = COARSE ? 0.32 : 0.4;
  const MAXP = COARSE ? 46 : 74, MAXF = COARSE ? 100 : 150;
  const clamp01 = (v) => v < 0 ? 0 : v > 1 ? 1 : v;

  function sprite(size, stops) {
    const k = document.createElement('canvas');
    k.width = k.height = size;
    const g = k.getContext('2d'), gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    stops.forEach(s => gr.addColorStop(s[0], s[1]));
    g.fillStyle = gr; g.fillRect(0, 0, size, size);
    return k;
  }
  const GLOW = sprite(128, [[0, 'rgba(255,215,150,0.55)'], [0.3, 'rgba(255,170,80,0.2)'], [1, 'rgba(255,120,40,0)']]);
  const SGLOW = sprite(128, [[0, 'rgba(255,196,120,0.34)'], [0.25, 'rgba(255,150,70,0.17)'], [0.6, 'rgba(230,100,45,0.06)'], [1, 'rgba(200,80,30,0)']]);
  const CORE = sprite(64, [[0, 'rgba(255,244,222,0.85)'], [0.2, 'rgba(255,224,170,0.6)'], [0.5, 'rgba(255,175,95,0.2)'], [1, 'rgba(255,140,60,0)']]);
  const DOT = sprite(32, [[0, 'rgba(255,250,235,1)'], [0.25, 'rgba(255,225,160,0.7)'], [0.6, 'rgba(255,170,70,0.18)'], [1, 'rgba(255,140,40,0)']]);
  function pool(n) {
    const a = [];
    for (let i = 0; i < n; i++) a.push({ x: 0, y: 0, vx: 0, vy: 0, l: 0, m: 1, w: 1, g: 0, d: 1, o: 1, st: -1, c: 0 });
    let i = 0;
    return {
      a,
      add(x, y, vx, vy, life, w, grav, drag, op, st, col) {
        let p = null;
        for (let t = 0; t < n; t++) { const q = a[i]; i = (i + 1) % n; if (q.l <= 0) { p = q; break; } }
        if (!p) { p = a[i]; i = (i + 1) % n; }
        p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.l = p.m = life; p.w = w; p.g = grav; p.d = drag; p.o = op; p.st = st; p.c = col;
      },
      step(sec) {
        let alive = 0;
        for (let k = 0; k < n; k++) {
          const p = a[k];
          if (p.l <= 0) continue;
          p.l -= sec;
          if (p.l <= 0) continue;
          alive++;
          const e = Math.exp(-p.d * sec);
          p.vx *= e; p.vy = p.vy * e + p.g * sec;
          p.x += p.vx * sec; p.y += p.vy * sec;
        }
        return alive;
      },
      reset() { for (let k = 0; k < n; k++) a[k].l = 0; },
    };
  }
  const S = pool(MAXP), FWP = pool(MAXF);

  let on = false, W = 0, H = 0, sc = 1, vis = 0, Lv = 0, fired = [false, false], lastKey = '', tms = 0, drawAcc = 0;
  const fwList = [];
  const act = [0, 0, 0, 0], acc = [0, 0, 0, 0], accS = [0, 0, 0, 0], tipX = [0, 0, 0, 0], tipY = [0, 0, 0, 0];
  const TL = 0.065, TLF = 0.05;

  function resize(force) {
    if (!on) return;
    const w = game.clientWidth, h = game.clientHeight;
    if (!w || !h) return;
    if (!force && w === W && h === H) return;
    W = w; H = h; sc = Math.max(0.7, Math.min(w, h) / 360);
    cv.width = Math.round(w * K); cv.height = Math.round(h * K);
    lastKey = '';
  }

  function burstFw(f) {
    const R = f.spec.size * H, d = 2.1;
    const n = fxLite() ? 12 : fxLight() ? 22 : COARSE ? 30 : 44;
    for (let k = 0; k < n; k++) {
      const a = (6.2832 * k) / n + (Math.random() - 0.5) * 0.12, r = Math.random();
      let v, life, grav, w;
      if (r < 0.25) { v = R * d * (0.4 + 0.12 * Math.random()); life = 1.0 + 0.5 * Math.random(); grav = 40 * sc; w = 1.5 * sc; }
      else if (r < 0.65) { v = R * d * (0.8 + 0.25 * Math.random()); life = 1.3 + 0.6 * Math.random(); grav = 50 * sc; w = 2.2 * sc; }
      else { v = R * d * (0.7 + 0.2 * Math.random()); life = 1.8 + 0.8 * Math.random(); grav = 150 * sc; w = 1.6 * sc; }
      FWP.add(f.x, f.cy, Math.cos(a) * v, Math.sin(a) * v, life, w, grav, d, 0.9, -1, f.spec.col);
    }
    f.burst = true; f.flash = 1;
    fireworkSound('burst');
  }

  return {
    start() {
      on = true; vis = 0; Lv = 0; fired[0] = fired[1] = false; lastKey = ''; tms = 0;
      act.fill(0); acc.fill(0); accS.fill(0);
      S.reset(); FWP.reset(); fwList.length = 0;
      cv.style.display = 'block';
      resize(true);
    },
    clear() {
      on = false; fwList.length = 0;
      cv.style.display = 'none';
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, cv.width, cv.height);
    },
    resize,
    update(dt) {
      if (!on) return;
      if (!W) { resize(true); if (!W) return; }
      const sec = dt / 1000;
      tms += dt;

      const target = combo >= SPARK.MORE_AT ? 2 : combo >= SPARK.FIRST_AT ? 1 : 0;
      if (Lv !== target) {
        const st = dt / (target > Lv ? SPARK.UP_MS : SPARK.DOWN_MS);
        Lv = target > Lv ? Math.min(target, Lv + st) : Math.max(target, Lv - st);
      }
      if (vis < 1) vis = Math.min(1, vis + dt / 900);
      let anyAct = false;
      for (let i = 0; i < 4; i++) {
        const th = i === 0 ? 0 : 1 + (i - 1) * 0.15, span = i === 0 ? 0.6 : 0.45;
        act[i] = clamp01((Lv - th) / span);
        if (act[i] > 0.001) anyAct = true;
        tipX[i] = SPARK.SPOTS[i][0] * W + Math.sin(tms / 310 + i * 2.1) * 3 * sc;
        tipY[i] = SPARK.SPOTS[i][1] * H + Math.cos(tms / 270 + i) * 3 * sc;
      }

      for (let ti = 0; ti < 2; ti++) {
        const at = ti ? SPARK.FIREWORK2_AT : SPARK.FIREWORK_AT, list = ti ? SPARK.FIREWORKS2 : SPARK.FIREWORKS;
        if (combo >= at) {
          if (!fired[ti]) {
            fired[ti] = true;
            for (const spec of list) fwList.push({ tier: ti, spec, x: spec.x * W, y0: H * 0.92, ty: spec.y * H, cy: H * 0.92, wait: spec.delay, t: 0, launched: false, burst: false, flash: 0, acc: 0 });
          }
        } else {
          fired[ti] = false;
          for (let i = fwList.length - 1; i >= 0; i--) if (!fwList[i].launched && fwList[i].tier === ti) fwList.splice(i, 1);
        }
      }

      const light = fxLite();
      const rateK = light ? 0.25 : fxLight() ? 0.5 : 1;
      const rate = (COARSE ? 14 : 22) * rateK, srate = (COARSE ? 2.5 : 4) * rateK;
      for (let i = 0; i < 4; i++) {
        if (act[i] <= 0.001) { acc[i] = 0; accS[i] = 0; continue; }
        acc[i] += rate * act[i] * sec;
        while (acc[i] >= 1) {
          acc[i]--;
          const a = Math.random() * 6.2832, sp = (60 + Math.random() * 170) * sc;
          S.add(tipX[i], tipY[i], Math.cos(a) * sp, Math.sin(a) * sp - 20 * sc, 0.3 + Math.random() * 0.5, (0.6 + Math.random() * 0.5) * sc, 230 * sc, 1.8, 0.8, -1, 0);
        }
        accS[i] += srate * act[i] * sec;
        while (accS[i] >= 1) {
          accS[i]--;
          const a = Math.random() * 6.2832, sp = (20 + Math.random() * 90) * sc;
          S.add(tipX[i], tipY[i], Math.cos(a) * sp, Math.sin(a) * sp - 10 * sc, 0.12 + Math.random() * 0.22, (1.2 + Math.random() * 1.2) * sc, 120 * sc, 2.4, 0.8, 0, 0);
        }
      }

      for (let i = fwList.length - 1; i >= 0; i--) {
        const f = fwList[i];
        f.wait -= sec;
        if (f.wait > 0) continue;
        if (!f.launched) { f.launched = true; fireworkSound('launch'); }
        if (!f.burst) {
          f.t += sec;
          const p = Math.min(1, f.t / 0.6);
          f.cy = f.y0 + (f.ty - f.y0) * (1 - (1 - p) * (1 - p));
          f.acc += 40 * sec;
          while (f.acc >= 1) { f.acc--; S.add(f.x + (Math.random() - 0.5) * 3 * sc, f.cy, (Math.random() - 0.5) * 20 * sc, 30 * sc, 0.25 + Math.random() * 0.2, 1.4 * sc, 80 * sc, 1.5, 0.7, -1, 0); }
          if (p >= 1) burstFw(f);
        } else {
          f.flash -= sec * 2.4;
          if (f.flash <= 0) fwList.splice(i, 1);
        }
      }

      const alive = S.step(sec) + FWP.step(sec);
      const key = vis.toFixed(2) + '|' + Lv.toFixed(2);
      if (!alive && !anyAct && !fwList.length && key === lastKey) return;
      drawAcc += dt;
      if (drawAcc < (fxLite() ? 100 : fxLight() ? 66 : 40)) return;
      drawAcc = 0;
      lastKey = key;

      c.setTransform(K, 0, 0, K, 0, 0);
      c.clearRect(0, 0, W, H);
      const D = SPARK.DARK * (1 - 0.36 * Math.min(Lv, 1) - 0.42 * Math.max(0, Lv - 1));
      c.fillStyle = `rgba(16,5,4,${(D * vis).toFixed(3)})`;
      c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'lighter';
      c.lineCap = 'round';
      const boost = 0.6 + 0.4 * clamp01(Lv - 1);
      for (let i = 0; i < 4; i++) {
        if (act[i] <= 0.001) continue;
        const tx = tipX[i], ty = tipY[i], a0 = act[i] * vis;
        const flick = 0.82 + 0.18 * (0.5 + 0.5 * Math.sin(tms / 61 + i * 1.7) * Math.sin(tms / 37 + i * 2.9) + 0.5 * Math.sin(tms / 23 + i));
        const r = H * (i === 0 ? 0.42 : 0.37);
        c.globalAlpha = a0 * flick * boost;
        c.drawImage(SGLOW, tx - r, ty - r, 2 * r, 2 * r);
        const cr = 8 * sc * (0.9 + 0.2 * flick);
        c.globalAlpha = a0 * 0.7;
        c.drawImage(CORE, tx - cr, ty - cr, 2 * cr, 2 * cr);
      }
      for (let pass = 0; pass < 3; pass++) {
        c.strokeStyle = pass === 0 ? 'rgb(255,228,175)' : pass === 1 ? 'rgb(255,172,82)' : 'rgb(232,104,46)';
        for (let k = 0; k < MAXP; k++) {
          const p = S.a[k];
          if (p.l <= 0 || p.st >= 0) continue;
          const f = p.l / p.m;
          if ((f > 0.6 ? 0 : f > 0.28 ? 1 : 2) !== pass) continue;
          c.globalAlpha = Math.min(1, f * 2) * p.o * vis * 0.5;
          c.lineWidth = p.w * (0.6 + 0.4 * f);
          c.beginPath(); c.moveTo(p.x - p.vx * TL, p.y - p.vy * TL); c.lineTo(p.x, p.y); c.stroke();
        }
      }
      for (let k = 0; k < MAXP; k++) {
        const p = S.a[k];
        if (p.l <= 0) continue;
        const f = p.l / p.m;
        if (p.st < 0) {
          if (k % 3) continue;
          const s = 2.6 * sc * (0.6 + 0.4 * f);
          c.globalAlpha = Math.min(1, f * 2) * vis * 0.5;
          c.drawImage(DOT, p.x - s, p.y - s, 2 * s, 2 * s);
        } else {
          const s = p.w * (0.5 + 0.5 * f);
          c.globalAlpha = Math.min(1, f * 2) * (0.4 + 0.6 * Math.abs(Math.sin(tms / 16 + k * 2.3))) * vis * 0.5;
          c.drawImage(DOT, p.x - s, p.y - s, 2 * s, 2 * s);
        }
      }
      for (const f of fwList) {
        if (f.wait > 0) continue;
        if (!f.burst) {
          const s = 6 * sc;
          c.globalAlpha = 0.85 * vis;
          c.drawImage(DOT, f.x - s, f.cy - s, 2 * s, 2 * s);
        } else {
          const r = H * 0.42 * (1 + (1 - f.flash) * 0.3);
          c.globalAlpha = Math.max(0, f.flash) * 0.5 * vis;
          c.drawImage(GLOW, f.x - r, f.cy - r, 2 * r, 2 * r);
        }
      }
      for (let k = 0; k < MAXF; k++) {
        const p = FWP.a[k];
        if (p.l <= 0) continue;
        const f = p.l / p.m, col = FW_COLS[p.c];
        c.strokeStyle = f > 0.45 ? col.hi : col.lo;
        c.globalAlpha = Math.min(1, f * 1.5) * p.o * vis * 0.9;
        c.lineWidth = p.w * (0.6 + 0.4 * f);
        c.beginPath(); c.moveTo(p.x - p.vx * TLF, p.y - p.vy * TLF); c.lineTo(p.x, p.y); c.stroke();
        if (k % 6 === 0) { const s = 3 * sc * (0.5 + 0.5 * f); c.drawImage(DOT, p.x - s, p.y - s, 2 * s, 2 * s); }
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
    },
  };
})();


const lightningFx = (() => {
  const cv = document.createElement('canvas');
  cv.id = 'lightning-fx';
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:none;pointer-events:none;z-index:0;';
  game.insertBefore(cv, game.firstChild);
  const c = cv.getContext('2d');
  const K = COARSE ? 0.3 : 0.42;
  const START_AT = 10, FULL_AT = 300;
  const NB = COARSE ? 2 : 3, NA = COARSE ? 4 : 6;
  const mk = () => ({ l: 0, m: 1, n: 0, n2: 0, p: new Float32Array(48) });
  const bolts = Array.from({ length: NB }, mk), arcs = Array.from({ length: NA }, mk);
  const GLOW = (() => {
    const k = document.createElement('canvas'); k.width = k.height = 64;
    const g = k.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(210,230,255,0.9)'); gr.addColorStop(0.35, 'rgba(110,160,255,0.35)'); gr.addColorStop(1, 'rgba(60,100,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return k;
  })();
  const PASSES = [['rgb(70,120,255)', 7, 0.28], ['rgb(165,205,255)', 3, 0.6], ['rgb(255,255,255)', 1.2, 0.95]];

  let on = false, W = 0, H = 0, sc = 1, Lv = 0, flash = 0, boltAcc = 0, arcAcc = 0, lastCombo = 0, drawAcc = 0, dirty = false, hazeShown = -1;

  function resize(force) {
    if (!on) return;
    const w = game.clientWidth, h = game.clientHeight;
    if (!w || !h) return;
    if (!force && w === W && h === H) return;
    W = w; H = h; sc = Math.max(0.7, Math.min(w, h) / 360);
    cv.width = Math.round(w * K); cv.height = Math.round(h * K);
  }
  function zig(p, o, x0, y0, x1, y1, n, jit) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), j = (i === 0 || i === n - 1) ? 0 : (Math.random() - 0.5) * 2 * jit;
      p[2 * (o + i)] = x0 + dx * t + nx * j;
      p[2 * (o + i) + 1] = y0 + dy * t + ny * j;
    }
  }
  function spawnBolt() {
    let b = null;
    for (const q of bolts) if (q.l <= 0) { b = q; break; }
    if (!b) return;
    const x0 = W * (0.08 + 0.84 * Math.random()), y1 = H * (0.4 + 0.5 * Math.random()), x1 = x0 + (Math.random() - 0.5) * W * 0.3;
    b.n = 11; zig(b.p, 0, x0, -4, x1, y1, b.n, H * 0.035);
    const bi = 4 + Math.floor(Math.random() * 3), bx = b.p[2 * bi], by = b.p[2 * bi + 1];
    b.n2 = 6; zig(b.p, b.n, bx, by, bx + (Math.random() < 0.5 ? -1 : 1) * W * (0.08 + 0.1 * Math.random()), by + H * (0.1 + 0.12 * Math.random()), b.n2, H * 0.02);
    b.l = b.m = 0.16 + 0.14 * Math.random();
    if (!reduceMotion) flash = Math.max(flash, 0.5 + 0.5 * Lv);
  }
  function spawnArc() {
    let a = null;
    for (const q of arcs) if (q.l <= 0) { a = q; break; }
    if (!a) return;
    const right = Math.random() < 0.5, x0 = right ? W * (0.98 - 0.06 * Math.random()) : W * (0.02 + 0.06 * Math.random()), y0 = H * (0.08 + 0.84 * Math.random());
    a.n = 6; a.n2 = 0;
    zig(a.p, 0, x0, y0, x0 + (right ? -1 : 1) * W * 0.05 * Math.random(), y0 + (Math.random() - 0.5) * H * 0.3, a.n, H * 0.018);
    a.l = a.m = 0.08 + 0.12 * Math.random();
  }
  function path(b, from, n) {
    c.moveTo(b.p[2 * from], b.p[2 * from + 1]);
    for (let i = 1; i < n; i++) c.lineTo(b.p[2 * (from + i)], b.p[2 * (from + i) + 1]);
  }
  function drawList(list, big) {
    for (const b of list) {
      if (b.l <= 0) continue;
      const f = b.l / b.m, a = Math.min(1, f * 1.8) * (Math.random() < 0.6 ? 1 : 0.3);
      for (const ps of PASSES) {
        c.strokeStyle = ps[0]; c.lineWidth = ps[1] * sc * (big ? 1 : 0.6); c.globalAlpha = a * ps[2] * (big ? 1 : 0.8);
        c.beginPath(); path(b, 0, b.n); if (b.n2) path(b, b.n, b.n2); c.stroke();
      }
      if (big) {
        const r = H * 0.12;
        c.globalAlpha = a * 0.6;
        c.drawImage(GLOW, b.p[2 * (b.n - 1)] - r, b.p[2 * b.n - 1] - r, 2 * r, 2 * r);
      }
    }
  }

  return {
    start() {
      on = true; Lv = 0; flash = 0; boltAcc = arcAcc = 0; lastCombo = 0; drawAcc = 0; dirty = false; hazeShown = -1;
      bolts.forEach(b => b.l = 0); arcs.forEach(b => b.l = 0);
      cv.style.display = 'block';
      resize(true);
    },
    clear() {
      on = false; cv.style.display = 'none'; cv.style.background = '';
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, cv.width, cv.height);
    },
    resize,
    update(dt) {
      if (!on) return;
      if (!W) { resize(true); if (!W) return; }
      const sec = dt / 1000;
      const target = combo >= START_AT ? Math.min(1, (combo - START_AT) / (FULL_AT - START_AT)) : 0;
      Lv += (target - Lv) * Math.min(1, dt / (target > Lv ? 500 : 900));
      if (Math.abs(Lv - target) < 0.002) Lv = target;
      const hz = Math.round(0.3 * Lv * 50) / 50;
      if (hz !== hazeShown) { hazeShown = hz; cv.style.background = hz > 0 ? 'rgba(6,10,36,' + hz + ')' : ''; }

      const light = fxLite(), mid = fxLight(), rk = light ? 0.35 : mid ? 0.6 : 1;
      if (combo >= START_AT) {
        if (lastCombo < START_AT) boltAcc = 1;
        boltAcc += (0.22 + 1.3 * Lv) * rk * sec;
        arcAcc += (0.5 + 4.5 * Lv) * rk * sec;
        if (boltAcc >= 1) { boltAcc = 0; if (!light || !bolts.some(q => q.l > 0)) spawnBolt(); }
        if (arcAcc >= 1) { arcAcc = 0; if (!light || !arcs.some(q => q.l > 0)) spawnArc(); }
      }
      lastCombo = combo;

      let alive = 0;
      for (const b of bolts) if (b.l > 0) { b.l -= sec; if (b.l > 0) alive++; }
      for (const b of arcs) if (b.l > 0) { b.l -= sec; if (b.l > 0) alive++; }
      flash = Math.max(0, flash - sec * 3);
      if (!alive && flash <= 0) {
        if (dirty) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); dirty = false; }
        return;
      }
      drawAcc += dt;
      if (drawAcc < (light ? 100 : mid ? 66 : 33)) return;
      drawAcc = 0; dirty = true;

      c.setTransform(K, 0, 0, K, 0, 0);
      c.clearRect(0, 0, W, H);
      c.globalCompositeOperation = 'lighter';
      c.lineCap = 'round'; c.lineJoin = 'round';
      if (flash > 0) { c.globalAlpha = 1; c.fillStyle = 'rgba(150,185,255,' + (flash * 0.16).toFixed(3) + ')'; c.fillRect(0, 0, W, H); }
      drawList(arcs, false);
      drawList(bolts, true);
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
    },
  };
})();

const magicFx = (() => {
  let root = null, cold = null, lv = -1, liteShown = null;
  function build() {
    const st = document.createElement('style');
    st.textContent =
      '.mg{position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;z-index:0;overflow:hidden;display:none}' +
      '.mg .mg-cold{position:absolute;left:0;top:0;right:0;bottom:0;opacity:0;visibility:hidden;transition:opacity 4s ease,visibility 0s 4s;' +
        'background:radial-gradient(ellipse at 50% 42%,rgba(120,170,230,0) 22%,rgba(46,84,140,.3) 68%,rgba(12,30,70,.55) 100%),linear-gradient(180deg,rgba(170,205,245,.14),rgba(170,205,245,0) 40%)}' +
      '.mg .mg-cold.c1{opacity:.55;visibility:visible;transition:opacity 3s ease}' +
      '.mg .mg-cold.c2{opacity:.9;visibility:visible;transition:opacity 3s ease}' +
      '.mg .mg-fog{position:absolute;left:-30%;bottom:-6%;width:160%;height:38%;background:radial-gradient(ellipse closest-side at 50% 60%,rgba(150,190,235,.2),rgba(150,190,235,0));will-change:transform;animation:mgFog 34s ease-in-out infinite alternate}' +
      '.mg .mg-fog.b{height:28%;bottom:10%;opacity:.7;animation-duration:46s;animation-direction:alternate-reverse}' +
      '@keyframes mgFog{from{transform:translate3d(-9%,0,0)}to{transform:translate3d(9%,0,0)}}' +
      '.mg.mgl .mg-fog{display:none}' +
      '@media (prefers-reduced-motion:reduce){.mg .mg-fog{animation:none}}';
    document.head.appendChild(st);
    root = document.createElement('div');
    root.className = 'mg';
    root.innerHTML = '<div class="mg-cold"><div class="mg-fog"></div><div class="mg-fog b"></div></div>';
    cold = root.firstChild;
    game.insertBefore(root, game.firstChild);
  }
  function reset() { lv = 0; if (cold) cold.className = 'mg-cold'; }
  return {
    show() { if (!root) build(); reset(); liteShown = null; root.style.display = 'block'; },
    hide() { if (!root) return; reset(); root.style.display = 'none'; },
    setCombo(c) {
      if (!root || root.style.display === 'none') return;
      const lite = fxLite();
      if (lite !== liteShown) { liteShown = lite; root.classList.toggle('mgl', lite); }
      const l = c >= TIER_STEPS[2] ? 2 : c >= TIER_STEPS[1] ? 1 : 0;
      if (l === lv) return;
      lv = l;
      cold.className = 'mg-cold' + (l === 2 ? ' c2' : l === 1 ? ' c1' : '');
    },
  };
})();

const METEOR = { MARKS: [48, 100, 200, 300, 400, 480], COUNTS: [3, 5, 8, 11, 14, 20], SPREAD: 2.4 };
const meteorFx = (() => {
  const cv = document.createElement('canvas');
  cv.id = 'meteor-fx';
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:none;pointer-events:none;z-index:0;';
  game.insertBefore(cv, game.firstChild);
  const c = cv.getContext('2d');
  const K = COARSE ? 0.34 : 0.42;
  const MAXM = COARSE ? 10 : 16;
  const spr = (() => {
    const k = document.createElement('canvas'); k.width = 160; k.height = 24;
    const g = k.getContext('2d');
    if ('filter' in g) g.filter = 'blur(1.6px)';
    const tail = g.createLinearGradient(0, 0, 140, 0);
    tail.addColorStop(0, 'rgba(120,170,255,0)'); tail.addColorStop(0.55, 'rgba(160,200,255,0.35)'); tail.addColorStop(1, 'rgba(235,245,255,0.95)');
    g.fillStyle = tail;
    g.beginPath(); g.moveTo(0, 12); g.lineTo(140, 7); g.quadraticCurveTo(152, 12, 140, 17); g.closePath(); g.fill();
    const head = g.createRadialGradient(140, 12, 0, 140, 12, 11);
    head.addColorStop(0, 'rgba(255,255,255,1)'); head.addColorStop(0.4, 'rgba(210,230,255,0.7)'); head.addColorStop(1, 'rgba(150,190,255,0)');
    g.fillStyle = head; g.fillRect(124, 0, 36, 24);
    return k;
  })();
  const pool = [];
  for (let i = 0; i < MAXM; i++) pool.push({ l: 0, m: 1, x: 0, y: 0, vx: 0, vy: 0, s: 1, a: 1 });
  const fired = [false, false, false, false, false, false];
  let pending = [];
  let on = false, W = 0, H = 0, sc = 1, anyAlive = false, dirty = false;

  function resize(force) {
    if (!on) return;
    const w = game.clientWidth, h = game.clientHeight;
    if (!w || !h) return;
    if (!force && w === W && h === H) return;
    W = w; H = h; sc = Math.max(0.7, Math.min(w, h) / 360);
    cv.width = Math.round(w * K); cv.height = Math.round(h * K);
  }
  function launch(i) {
    let p = null;
    for (const q of pool) if (q.l <= 0) { p = q; break; }
    if (!p) return;
    const ang = 1.95 + Math.random() * 0.3;
    const sp = H * (0.8 + Math.random() * 0.5);
    p.vx = Math.cos(ang) * sp; p.vy = Math.sin(ang) * sp;
    p.x = W * (0.2 + Math.random() * 0.95); p.y = -30 - Math.random() * H * 0.25;
    p.l = p.m = (H + 120) / p.vy;
    p.s = (0.55 + Math.random() * 0.55) * sc * (1 + i * 0.08);
    p.a = 0.55 + Math.random() * 0.3;
  }
  return {
    start() { on = true; fired.fill(false); pending.length = 0; pool.forEach(p => p.l = 0); anyAlive = false; dirty = false; cv.style.display = 'block'; resize(true); },
    clear() { on = false; pending.length = 0; cv.style.display = 'none'; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); },
    resize,
    update(dt) {
      if (!on) return;
      if (!W) { resize(true); if (!W) return; }
      const sec = Math.min(dt, 100) / 1000;
      for (let i = 0; i < METEOR.MARKS.length; i++) {
        if (combo >= METEOR.MARKS[i]) {
          if (!fired[i]) {
            fired[i] = true;
            if (!reduceMotion) { const n = Math.ceil(METEOR.COUNTS[i] * (fxLite() ? 0.5 : 1)); for (let k = 0; k < n; k++) pending.push({ t: Math.random() * METEOR.SPREAD, i }); }
          }
        } else if (fired[i]) { fired[i] = false; pending = pending.filter(q => q.i !== i); }
      }
      for (let k = pending.length - 1; k >= 0; k--) { pending[k].t -= sec; if (pending[k].t <= 0) { launch(pending[k].i); pending.splice(k, 1); } }
      anyAlive = false;
      for (const p of pool) if (p.l > 0) { p.l -= sec; if (p.l > 0) { anyAlive = true; p.x += p.vx * sec; p.y += p.vy * sec; } }
      if (!anyAlive) {
        if (dirty) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); dirty = false; }
        return;
      }
      dirty = true;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, cv.width, cv.height);
      c.globalCompositeOperation = 'lighter';
      for (const p of pool) {
        if (p.l <= 0) continue;
        const u = 1 - p.l / p.m, fade = Math.min(1, u / 0.1) * Math.min(1, (1 - u) / 0.25);
        const ang = Math.atan2(p.vy, p.vx), k = p.s * K * 0.8, cs = Math.cos(ang), sn = Math.sin(ang);
        c.globalAlpha = p.a * fade;
        c.setTransform(cs * k, sn * k, -sn * k, cs * k, p.x * K, p.y * K);
        c.drawImage(spr, -140, -12);
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
    },
  };
})();

const SONG_FX = { moon: moonFx, sparkler: sparklerFx, lightning: lightningFx, meteors: meteorFx };

function applySongFx(song) {
  clearSongFx();
  if (song && song.coldMist) { try { magicFx.show(); } catch (e) { console.warn('cold mist failed', e); } }
  songFx = (song && song.fx && SONG_FX[song.fx]) || null;
  if (songFx) { try { songFx.start(); } catch (e) { console.warn('song effect failed to start', e); try { songFx.clear(); } catch (e2) {  } songFx = null; } }
}
function clearSongFx() {
  try { magicFx.hide(); } catch (e) {  }
  if (songFx) { try { songFx.clear(); } catch (e) {  } songFx = null; }
  clearSongTheme();
}

const atmo = (() => {
  const el = document.createElement('div');
  el.id = 'theme-atmo';
  el.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none;display:none;opacity:0;transition:opacity .6s ease;' +
    'background:radial-gradient(ellipse at 50% 38%,rgba(190,12,48,0.34) 0%,rgba(120,6,32,0.46) 45%,rgba(40,0,10,0.72) 100%);';
  game.insertBefore(el, game.firstChild);
  return el;
})();
let themeTierShown = -1;
function setThemeTier(t) {
  if (!TH || t === themeTierShown) return;
  themeTierShown = t;
  atmo.style.opacity = TH.atmoOpacity[t];
}
function applySongTheme(song) {
  const name = song && song.theme;
  const next = (name && THEMES[name]) || null;
  if (next === TH) { if (TH) { themeTierShown = -1; setThemeTier(0); } return; }
  TH = next;
  COLS_NOW = TH ? NOTE_COLS.map((c, i) => TH.notes[i] || c) : NOTE_COLS;
  for (let i = 0; i < 4; i++) { beamColor[i] = laneHitColor[i] = ACCENT(); }
  petals.setColors(TH ? TH.petals : null, TH ? TH.petalShape : null, TH ? TH.mixPetals : false);
  tierGlow.style.display = TH ? 'none' : '';
  beatPulse.style.background = TH ? TH.pulse : '';
  screenFlash.style.background = TH ? TH.flash : '';
  if (TH) atmo.style.background = TH.atmo;
  atmo.style.display = TH ? 'block' : 'none';
  themeTierShown = -1;
  if (TH) { atmo.style.transition = 'none'; atmo.style.opacity = 0; void atmo.offsetWidth; atmo.style.transition = ''; setThemeTier(0); }
  else atmo.style.opacity = 0;
  if (FIELD.W) { buildSprites(); drawStatic(); }
}
function clearSongTheme() { document.body.classList.remove('tier-jump'); if (TH) applySongTheme(null); }
function songFxUpdate(dt) {
  try { songFx.update(dt); } catch (e) { console.warn('song effect failed', e); clearSongFx(); }
}

const Q_MAX = 3, Q_KEY = 'jeketi.q';
const Q_WINDOW_MS = 5000, Q_EVAL_MS = 500, Q_MIN_SAMPLES = 60;
const Q_DOWN_P95 = 20, Q_UP_P95 = 18.5;
const Q_UNEVEN = 1.3, Q_SLOW_MEDIAN = 40;
const Q_UP_AFTER_MS = 20000, Q_RELAPSE_MS = 30000, Q_SAVE_AFTER_MS = 15000;
const Q_BUF = 720;
const qT = new Float64Array(Q_BUF), qD = new Float32Array(Q_BUF), qScratch = new Float32Array(Q_BUF);
let qN = 0, qHead = 0, qLastEval = 0, qP95 = 0;
let qRungSince = 0, qGoodSince = 0, qUpWait = Q_UP_AFTER_MS, qLastUpAt = 0, qRelapse = 0, qUpBlocked = false, qSaved = -1;

function qLoad() {
  try { const v = parseInt(localStorage.getItem(Q_KEY), 10); return v >= 0 && v <= Q_MAX ? v : -1; } catch (e) { return -1; }
}
function qSave() {
  qSaved = qRung;
  try { localStorage.setItem(Q_KEY, String(qRung)); } catch (e) {  }
}

function qApply() {
  const b = document.body;
  b.classList.toggle('low-fx', !OPT.gfx || qRung >= 3);
  b.classList.toggle('lite-fx', qRung >= 3);
  b.classList.toggle('q1', qRung >= 1);
  b.classList.toggle('q2', qRung >= 2);
  const rq = [1, 0.7, 0.4, 0][qRung];
  petals.setQuality(OPT.gfx ? rq : Math.min(0.3, rq));
  if (qRung >= 2) { beatPulse.style.opacity = 0; lastBeatOpacity = 0; }
}

function qBegin() {
  const saved = qLoad();
  qRung = OPT.gfx ? 0 : (saved >= 0 ? saved : WEAK_DEVICE ? 2 : 0);
  qSaved = saved;
  qLowRes = qRung >= 3;
  qN = 0; qHead = 0; qLastEval = 0; qP95 = 0;
  qRungSince = performance.now(); qGoodSince = 0;
  qUpWait = Q_UP_AFTER_MS; qLastUpAt = 0; qRelapse = 0; qUpBlocked = false;
  qApply();
}

function qSetRung(r, now) {
  r = Math.max(0, Math.min(Q_MAX, r));
  if (OPT.gfx || r === qRung) return;
  if (r > qRung) {
    if (qLastUpAt && now - qLastUpAt < Q_RELAPSE_MS) {
      qUpWait = Math.min(qUpWait * 2, 120000);
      if (++qRelapse >= 2) qUpBlocked = true;
    }
  } else qLastUpAt = now;
  qRung = r; qRungSince = now; qGoodSince = 0;
  qN = 0; qHead = 0;
  qApply();
  setStatus(status.textContent.split('\n')[0] + (qRung >= 3 ? '\nlite-fx mode' : ''));
}

function qEvaluate(now) {
  let n = 0, oldest = now;
  for (let i = 0; i < qN; i++) {
    if (qT[i] >= now - Q_WINDOW_MS) { qScratch[n++] = qD[i]; if (qT[i] < oldest) oldest = qT[i]; }
  }
  if (n < Q_MIN_SAMPLES || now - oldest < Q_WINDOW_MS * 0.8) return;
  const s = qScratch.subarray(0, n); s.sort();
  const p95 = qP95 = s[Math.floor(0.95 * (n - 1))];
  const p50 = s[Math.floor(0.5 * (n - 1))];
  const steady = p50 <= Q_SLOW_MEDIAN && p95 <= p50 * Q_UNEVEN;
  if (p95 > Q_DOWN_P95 && !steady) { qGoodSince = 0; if (qRung < Q_MAX) { qSetRung(qRung + 1, now); return; } }
  else if (qRung > 0 && !qUpBlocked && (p95 <= Q_UP_P95 || steady)) {
    if (!qGoodSince) qGoodSince = now;
    else if (now - qGoodSince >= qUpWait) { qSetRung(qRung - 1, now); return; }
  } else qGoodSince = 0;
  if (qRung !== qSaved && now - qRungSince >= Q_SAVE_AFTER_MS) qSave();
}

function trackPerformance(dt) {
  const now = performance.now();
  frameEma += (Math.min(dt, 80) - frameEma) * 0.05;
  if (now - playBeganAt < WARMUP_MS || document.hidden) return;
  qT[qHead] = now; qD[qHead] = dt; qHead = (qHead + 1) % Q_BUF; if (qN < Q_BUF) qN++;
  if (now - qLastEval < Q_EVAL_MS) return;
  qLastEval = now;
  qEvaluate(now);
}

function applyGfx() {
  qApply();
  if (!OPT.gfx) { beatPulse.style.opacity = 0; lastBeatOpacity = 0; releaseFx(); }
  measureLane();
}
applyGfx();
(function addLiteStyles() {
  const st = document.createElement('style');
  st.textContent = 'body.lite-fx #screen-flash, body.lite-fx #tier-glow { display: none !important; }' +
    'body.q2 #beat-pulse { display: none; } body.q1 .cc-spark { display: none !important; } body.q1 .cc-aura { animation: none !important; }';
  document.head.appendChild(st);
})();

function popScore() {
  const t = performance.now();
  if (t - lastPopScore < 90) return;
  lastPopScore = t;
  scoreEl.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.15)', offset: 0.4 }, { transform: 'scale(1)' }],
    { duration: 200, easing: 'ease-out' }
  );
}

function popCombo() {
  if (comboEl.classList.contains('milestone')) return;
  if (comboEl.classList.contains('broke')) return;
  const t = performance.now();
  if (t - lastPopCombo < 90) return;
  lastPopCombo = t;
  comboEl.animate(
    [
      { transform: 'translateX(-50%) scale(1)' },
      { transform: 'translateX(-50%) scale(1.1)', offset: 0.4 },
      { transform: 'translateX(-50%) scale(1)' }
    ],
    { duration: 130, easing: 'ease-out' }
  );
}

function pulseScore() {
  const t = performance.now();
  if (t - lastScorePulse < 150) return;
  lastScorePulse = t;
  scoreEl.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.06)', offset: 0.5 }, { transform: 'scale(1)' }],
    { duration: 150, easing: 'ease-out' }
  );
}

function getTier(c) {
  if (c >= TIER_STEPS[3]) return 4;
  if (c >= TIER_STEPS[2]) return 3;
  if (c >= TIER_STEPS[1]) return 2;
  if (c >= TIER_STEPS[0]) return 1;
  return 0;
}

let shownCombo = -1;
function setComboHidden() {
  comboEl.className = 'off';
  shownCombo = -1;
}

function updateComboVisuals() {
  const tier = getTier(combo);
  if (combo >= COMBO_SHOW_FROM) {
    if (shownCombo !== combo) {
      comboNumEl.textContent = combo;
      shownCombo = combo;
    }
    const cls = tier > 0 ? `tier-${tier}` : '';
    if (comboEl.className !== cls && !(comboEl.classList.contains('milestone') && cls === comboEl.className.replace(' milestone', ''))) {
      const keep = comboEl.classList.contains('milestone') ? ' milestone' : '';
      comboEl.className = cls + keep;
    }
  } else if (!comboEl.classList.contains('broke')) {
    setComboHidden();
  } else if (combo === 0) {
  }
  const ts = '' + tier;
  if (document.body.getAttribute('data-tier') !== ts) document.body.setAttribute('data-tier', ts);
  petals.setTier(tier);
  document.body.classList.toggle('tier-jump', !!(currentSong && currentSong.noteJump && combo >= currentSong.noteJump));
  setThemeTier(tier);
  magicFx.setCombo(combo);
}

function showBrokenCombo(prev) {
  if (prev < 5) return;
  comboNumEl.textContent = prev;
  shownCombo = -1;
  comboEl.className = `tier-${getTier(prev)} broke`;
}

function updateScoreboard() {
  updateComboVisuals();
}

function updateLife() {
  const left = Math.max(0, 1 - missCount / missLimit);
  lifeFill.style.transform = `scaleX(${left})`;
  lifeEl.classList.toggle('low', left <= 0.35);
}

function healFromPerfect() {
  if (missCount <= 0) { healCount = 0; return; }
  if (++healCount < PERFECTS_PER_HEAL) return;
  healCount = 0;
  missCount--;
  updateLife();
  if (lifeEl.animate) lifeEl.animate([{ filter: 'brightness(1.9)' }, { filter: 'none' }], { duration: 320, easing: 'ease-out' });
}

function showJudgement(text, color) {
  const jw = currentSong && currentSong.words && currentSong.words.judge;
  judgementEl.textContent = (jw && jw[text]) || text;
  judgementEl.style.color = color;
  const miss = text === 'MISS' || text === 'BAD';
  const isP = text === 'PERFECT', isG = text === 'GREAT';
  judgementEl.style.textShadow = qRung >= 2 ? '' : isP ? '0 0 14px ' + color + ', 0 2px 0 rgba(0,0,0,0.35)' : isG ? '0 0 8px ' + color : '';
  if (judgeAnim) judgeAnim.cancel();
  const s0 = isP ? 2.1 : isG ? 1.35 : 1.12, T = 'translateX(-50%) scale(';
  perfectTilt = -perfectTilt;
  const pt = (s, r) => 'translateX(-50%) scale(' + s + ') rotate(' + r + 'deg)';
  judgeAnim = judgementEl.animate(isP ? [
    { transform: pt(s0, perfectTilt * 3), opacity: 0 },
    { transform: pt(0.94, 0), opacity: 1, offset: 0.12 },
    { transform: pt(1.3, -perfectTilt), opacity: 1, offset: 0.24 },
    { transform: pt(1.0, 0), opacity: 1, offset: 0.38 },
    { transform: pt(1.06, 0), opacity: 1, offset: 0.5 },
    { transform: pt(1.0, 0), opacity: 1, offset: 0.68 },
    { transform: pt(1.0, 0), opacity: 0 },
  ] : [
    { transform: T + s0 + ')', opacity: 0 },
    { transform: T + '1)', opacity: 1, offset: 0.15 },
    { transform: T + '1)', opacity: 1, offset: 0.6 },
    { transform: T + '1)', opacity: 0 },
  ], { duration: miss ? 480 : isP ? 560 : 400, easing: 'ease-out' });
}

function showTiming(name, signedDiff) {
  if (name === 'PERFECT') { timingEl.style.opacity = 0; return; }
  const early = signedDiff < 0;
  timingEl.textContent = early ? 'EARLY' : 'LATE';
  timingEl.style.color = early ? '#7fc4ff' : '#ffab66';
  if (timingAnim) timingAnim.cancel();
  timingAnim = timingEl.animate([
    { transform: 'translateX(-50%)', opacity: 0 },
    { transform: 'translateX(-50%)', opacity: 0.85, offset: 0.15 },
    { transform: 'translateX(-50%)', opacity: 0.85, offset: 0.6 },
    { transform: 'translateX(-50%)', opacity: 0 },
  ], { duration: 400, easing: 'ease-out' });
}

const TIER_NAMES = { 1: 'COOL!', 2: 'SUPER!', 3: 'MANTAP!', 4: 'ANJIR!' };
function showTierBanner(tier, c, isTierUp) {
  tbTitle.textContent = isTierUp ? TIER_NAMES[tier] : `${c} COMBO!`;
  tbSub.textContent = isTierUp ? `${c} COMBO` : '';
  tierBanner.className = 't' + Math.max(1, tier);
  if (bannerAnim) bannerAnim.cancel();
  bannerAnim = tierBanner.animate([
    { transform: 'translateX(-50%)', opacity: 0 },
    { transform: 'translateX(-50%)', opacity: 0.95, offset: 0.12 },
    { transform: 'translateX(-50%)', opacity: 0.95, offset: 0.7 },
    { transform: 'translateX(-50%)', opacity: 0 },
  ], { duration: 900, easing: 'ease-out' });
}

function handleComboIncrement(c) {
  const stepIdx = TIER_STEPS.indexOf(c);
  const isTierUp = stepIdx >= 0;
  const isMilestone = isTierUp || (c >= 300 && c % 100 === 0);
  if (!isMilestone) return;

  playComboSound(c);
  comboEl.classList.remove('milestone');
  void comboEl.offsetWidth;
  comboEl.classList.add('milestone');
  setTimeout(() => comboEl.classList.remove('milestone'), 400);

  showTierBanner(isTierUp ? stepIdx + 1 : getTier(c), c, isTierUp);
  petals.burst(isTierUp ? 26 : 14);
  kick = Math.min(1, kick + 0.5);
  if (c >= 100) triggerScreenFlash();
  shakeScreen(1.6 + getTier(c) * 0.4);
}

const NOTE_TOKEN = { classList: { add() {}, remove() {} } };
function acquireNoteEl(n) { n.h = -1; return NOTE_TOKEN; }

function clearNotes() {
  for (let i = 0; i < active.length; i++) {
    const n = active[i];
    n.el = null;
  }
  active = [];
  releaseFx();
}

function buildQueue(chart) {
  clearNotes();
  queue = [];
  chart.forEach(c => {
    if (!c) return;
    const time = Number(c.time);
    const lane = Number(c.lane);
    if (!Number.isFinite(time) || !Number.isInteger(lane) || lane < 0 || lane > 3) return;
    const dur = Number(c.duration);
    queue.push({
      time, lane,
      dur: dur > 0 ? dur : 0,
      judged: false, holding: false,
      lastTick: 0, headJ: null,
      el: null, h: -1,
    });
  });
  queue.sort((a, b) => a.time - b.time);
  laneQueues = [[], [], [], []];
  laneHead = [0, 0, 0, 0];
  queue.forEach(n => laneQueues[n.lane].push(n));
  spawnIdx = 0;
}

function removeNoteAnimated(n) {
  n.judged = true;
  if (n.el) {
    n.el = null;
    if (fxPops.length < 12) fxPops.push({ lane: n.lane, t0: performance.now(), v: (TH && TH.byLane) ? n.lane : tierVariant() });
  }
}

function removeNote(n) {
  n.judged = true;
  n.el = null;
}

function laneDown(lane) {
  if (mode === 'countdown') {
    pressedLanes.add(lane);
    setLanePressed(lane, true);
    return;
  }
  if (mode !== 'playing') return;
  if (pressedLanes.has(lane)) return;

  pressedLanes.add(lane);
  setLanePressed(lane, true);
  beamColor[lane] = ACCENT();

  const now = getSongTime();
  const q = laneQueues[lane];
  let h = laneHead[lane];
  while (h < q.length && (q[h].judged || q[h].holding)) h++;
  laneHead[lane] = h;

  let best = null, bestDiff = Infinity, bestSigned = 0;
  for (let i = h; i < q.length; i++) {
    const n = q[i];
    if (n.judged || n.holding) continue;
    const signed = now - n.time;
    if (signed < -MAX_WINDOW) break;
    const diff = Math.abs(signed);
    if (diff <= MAX_WINDOW && diff < bestDiff) { best = n; bestDiff = diff; bestSigned = signed; }
  }

  if (best) {
    if (best.dur > 0) startHold(best, bestDiff, bestSigned);
    else judgeTap(best, bestSigned);
  } else {
    queueHitFx(HFX_EMPTY, lane, '', 0, 0, false);
  }
}

function laneUp(lane) {
  if (pressedLanes.has(lane)) {
    pressedLanes.delete(lane);
    setLanePressed(lane, false);
  }

  if (mode === 'playing') {
    const now = getSongTime();
    for (let i = 0; i < active.length; i++) {
      const n = active[i];
      if (n.judged || !n.holding || n.lane !== lane) continue;
      const endTime = n.time + n.dur;
      if (now < endTime - HOLD_GRACE) breakHold(n);
      else completeHold(n);
    }
  }
}

function perfectStreakStep(name) {
  if (name !== 'PERFECT') { perfectStreak = 0; return false; }
  return ++perfectStreak % 10 === 0;
}

const HFX_TAP = 0, HFX_HOLD_START = 1, HFX_HOLD_END = 2, HFX_EMPTY = 3, HFX_MAX = 48;
const hfxPool = [];
for (let i = 0; i < HFX_MAX; i++) hfxPool.push({ k: 0, lane: 0, name: '', signed: 0, combo: 0, burst: false });
let hfxN = 0;
function queueHitFx(k, lane, name, signed, comboAt, burst) {
  if (hfxN >= HFX_MAX) return;
  const e = hfxPool[hfxN++];
  e.k = k; e.lane = lane; e.name = name; e.signed = signed; e.combo = comboAt; e.burst = burst;
}
function streakBurst() {
  if (fxLite()) return;
  if (PHONE_FX) return;
  for (let l = 0; l < 4; l++) { spawnShockwave(l, 'perfect', 1); spawnFlare(l, 'PERFECT'); }
  if (!fxLight()) triggerScreenFlash();
  buzz(30);
}
function flushHitFx() {
  const n = hfxN;
  if (!n) return;
  hfxN = 0;
  let kickAdd = 0, judgeEv = null, timingEv = null, timingClear = false, scored = false;
  for (let i = 0; i < n; i++) {
    const e = hfxPool[i], lane = e.lane;
    if (e.k === HFX_EMPTY) { flashLane(lane); try { playEmptyTap(lane); } catch (err) {  } continue; }
    const name = e.name, bad = name === 'BAD';
    scored = true;
    flashLane(lane);
    flashJudgementLine(lane, bad ? 'miss' : name);
    beamHit(lane, name);
    playHitSound(name, e.combo);
    if (e.burst) streakBurst();
    if (e.k === HFX_HOLD_END) {
      kickAdd += 0.35; timingEv = null; timingClear = true;
      const tier = getTier(e.combo);
      spawnShockwave(lane, 'perfect', 1 + Math.min(tier, 2));
      spawnFlare(lane, 'PERFECT');
      spawnParticles(lane, 'perfect', 6 + tier);
      shakeScreen(1.2 + tier * 0.25);
      buzz(20);
      continue;
    }
    kickAdd += JUDGE[name].kick;
    judgeEv = e; timingEv = e; timingClear = false;
    if (e.k === HFX_HOLD_START) {
      spawnShockwave(lane, bad ? 'miss' : name, 1);
      spawnFlare(lane, name);
      spawnParticles(lane, bad ? 'miss' : name, 3);
      buzz(12);
      continue;
    }
    if (bad) {
      triggerMissFlash('bad');
      shakeScreen(2.2);
      if (navigator.vibrate && OPT.vib) navigator.vibrate([40, 25, 40]);
      continue;
    }
    const tier = getTier(e.combo), isP = name === 'PERFECT';
    spawnShockwave(lane, name, isP ? 1 + Math.min(tier, 2) : 1);
    spawnParticles(lane, name, isP ? 8 + tier * 2 : name === 'GREAT' ? 4 + Math.floor(tier / 2) : 3);
    spawnFlare(lane, name);
    if (isP && window.Shop) Shop.pulse();
  }
  if (!scored) return;
  kick = Math.min(0.7, kick + kickAdd);
  if (judgeEv) showJudgement(judgeEv.name, JUDGE[judgeEv.name].color);
  if (timingEv) showTiming(timingEv.name, timingEv.signed);
  else if (timingClear) timingEl.style.opacity = 0;
  updateScoreboard();
  popScore();
  let nonMilestone = false;
  for (let i = 0; i < n; i++) {
    const e = hfxPool[i];
    if (e.k !== HFX_TAP && e.k !== HFX_HOLD_END) continue;
    const c = e.combo;
    if (TIER_STEPS.indexOf(c) >= 0 || (c >= 300 && c % 100 === 0)) handleComboIncrement(c);
    else nonMilestone = true;
  }
  if (nonMilestone) popCombo();
}

function classify(diffMs) {
  if (diffMs <= HIT_WINDOWS.PERFECT) return JUDGE.PERFECT;
  if (diffMs <= HIT_WINDOWS.GREAT) return JUDGE.GREAT;
  if (diffMs <= HIT_WINDOWS.GOOD) return JUDGE.GOOD;
  return JUDGE.BAD;
}

function judgeTap(n, signedDiff) {
  const j = classify(Math.abs(signedDiff));
  const name = j.name;

  stats[name]++;
  judgedCount++;
  if (n.treasure && !treasureGot) {
    treasureGot = true;
    if (window.Treasure) Treasure.secured();
  }
  if (name === 'PERFECT') healFromPerfect();
  const burst = perfectStreakStep(name);

  combo++;
  maxCombo = Math.max(maxCombo, combo);
  addScore(j.points);

  queueHitFx(HFX_TAP, n.lane, name, signedDiff, combo, burst);
  if (name === 'BAD') removeNote(n); else removeNoteAnimated(n);
}

function startHold(n, diffMs, signedDiff) {
  const j = classify(diffMs);
  const name = j.name;

  addScore(j.points);
  const burst = perfectStreakStep(name === 'BAD' ? 'MISS' : name);
  n.headJ = name;
  n.holding = true;
  n.lastTick = Math.round(getSongTime());
  if (n.el) n.el.classList.add('holding');
  queueHitFx(HFX_HOLD_START, n.lane, name, signedDiff, combo, burst);
}

function completeHold(n) {
  const endTime = n.time + n.dur;
  const remainingTicks = Math.floor((endTime - (n.lastTick || n.time)) / HOLD_TICK_INTERVAL);
  if (remainingTicks > 0) {
    addScore(remainingTicks * HOLD_TICK_POINTS);
    n.lastTick = endTime;
  }

  addScore(50);
  combo++;
  maxCombo = Math.max(maxCombo, combo);
  stats[n.headJ || 'PERFECT']++;
  judgedCount++;
  if ((n.headJ || 'PERFECT') === 'PERFECT') healFromPerfect();

  queueHitFx(HFX_HOLD_END, n.lane, 'PERFECT', 0, combo, false);
  removeNoteAnimated(n);
}

function breakCombo(missSoundShake) {
  const brokenCombo = combo;
  combo = 0;
  perfectStreak = 0;
  missCount++;
  stats.MISS++;
  judgedCount++;

  showJudgement('MISS', missSoundShake.color);
  timingEl.style.opacity = 0;
  updateScoreboard();
  updateLife();
  playMissSound();
  triggerMissFlash();
  shakeScreen(missSoundShake.shake);
  showBrokenCombo(brokenCombo);
  if (navigator.vibrate && OPT.vib) navigator.vibrate([80, 40, 80]);
}

function breakHold(n) {
  flashJudgementLine(n.lane, 'miss');
  breakCombo({ color: '#c22303', shake: 2.4 });
  removeNote(n);
  if (missCount >= missLimit) triggerGameOver();
}

function registerMiss(n) {
  flashJudgementLine(n.lane, 'miss');
  breakCombo({ color: '#8a0f1f', shake: 2 });
  removeNote(n);
  if (missCount >= missLimit) triggerGameOver();
}

function resetRunState() {
  score = 0; scoreExact = 0; combo = 0; maxCombo = 0; displayScore = 0;
  missCount = 0; healCount = 0;
  wallOffset = 0;
  kick = 0;
  stats = { PERFECT: 0, GREAT: 0, GOOD: 0, BAD: 0, MISS: 0 };
  judgedCount = 0;
  perfectStreak = 0;
  hfxN = 0;
  lastCountdownNum = 0;
  frameEma = 16.7;
  shownScoreInt = -1;
  accFx = accBeat = 0;
  lastFrameT = 0;
  shownCombo = -1;
  beamA.fill(0); lanePressedState.fill(false);
  updateLife();
}

const INTRO_LANES_MS = 1000;
const INTRO_HUD_MS = 1000;
const INTRO_NOTES_AT = 400;
const INTRO_NOTES_MS = 600;
const INTRO_MAX_WAIT_MS = 8000;
const INTRO_NO_PROGRESS_MS = 1500;
let introT0 = 0;
let introNoteK = 1;
let startArm = null;
const START_ARM_MAX_MS = 600;

(function addIntroStyles() {
  const st = document.createElement('style');
  st.textContent =
    'body.intro-hud .card-cheer, body.intro-hud #score, body.intro-hud #life, body.intro-hud #pause-btn { opacity: 0 !important; transition: none !important; }' +
    'body.intro-hud #score, body.intro-hud #life { translate: 0 -14px; }' +
    'body.intro-hud-in .card-cheer, body.intro-hud-in #score, body.intro-hud-in #life, body.intro-hud-in #pause-btn { transition: opacity 700ms ease-out, translate 700ms ease-out !important; }';
  document.head.appendChild(st);
})();

const introLoadingEl = mk('div', 'intro-loading');
introLoadingEl.style.cssText =
  'position:fixed;left:0;right:0;top:46%;text-align:center;z-index:60;pointer-events:none;display:none;' +
  'font:900 28px/1.2 system-ui,sans-serif;letter-spacing:.2em;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.7);';
introLoadingEl.textContent = 'LOADING…';

function runIntro(token, done) {
  const alive = () => token === playToken && mode === 'starting';
  introT0 = performance.now();

  if (playfieldEl.animate) {
    const slide = reduceMotion ? [] : [{ transform: 'translateY(36px)' }, { transform: 'translateY(0)' }];
    playfieldEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' });
    if (slide.length) for (const cv of [fieldBgCv, fieldCv]) cv.animate(slide, { duration: 800, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }

  setTimeout(() => {
    if (!alive()) return;
    document.body.classList.add('intro-hud-in');
    document.body.classList.remove('intro-hud');
    setTimeout(() => document.body.classList.remove('intro-hud-in'), 800);
  }, INTRO_LANES_MS);

  setTimeout(() => {
    if (!alive()) return;
    const t0 = performance.now();
    const poll = () => {
      if (!alive()) return;
      const waited = performance.now() - t0;
      let ok = true;
      try {
        ok = music.readyState >= 3;
        if (!ok && waited > INTRO_NO_PROGRESS_MS && !(music.buffered && music.buffered.length)) ok = true;
      } catch (e) { ok = true; }
      if (ok || waited > INTRO_MAX_WAIT_MS) { introLoadingEl.style.display = 'none'; done(); return; }
      if (waited > 300) introLoadingEl.style.display = 'block';
      setTimeout(poll, 150);
    };
    poll();
  }, INTRO_LANES_MS + INTRO_HUD_MS);
}

function prewarmHud() {
  const still = (el, tf) => { try { el.animate([{ transform: tf }, { transform: tf }], { duration: 40 }); } catch (e) {  } };
  still(judgementEl, 'translateX(-50%)'); still(timingEl, 'translateX(-50%)'); still(tierBanner, 'translateX(-50%)');
  still(scoreEl, 'scale(1)'); still(comboEl, 'translateX(-50%) scale(1)');
}
function warmAudio() {
  try {
    ensureAudio();
    const A = audioCtx, t = A.currentTime;
    const comp = A.createDynamicsCompressor();
    comp.connect(A.destination);
    const g = A.createGain(); g.gain.value = 0.00005; g.connect(comp);
    ['sine', 'triangle', 'sawtooth', 'square'].forEach((type) => {
      const o = A.createOscillator(); o.type = type; o.frequency.value = 440; o.connect(g); o.start(t); o.stop(t + 0.03);
    });
    uTone(440, { vol: 0.00011, dur: 0.03, type: 'triangle', lp: 3000 });
    uNoise({ vol: 0.0002, dur: 0.02, type: 'highpass', from: 4500 });
    setTimeout(() => { try { comp.disconnect(); g.disconnect(); } catch (e) {  } }, 400);
  } catch (e) {  }
}
let warmFxPending = false;
function warmFx() {
  if (mode !== 'starting' || fxLite()) return;
  try {
    spawnShockwave(1, 'perfect', 2); spawnShockwave(2, 'great', 2);
    spawnParticles(1, 'perfect', 8); spawnParticles(2, 'great', 6); spawnParticles(3, 'good', 4);
    spawnFlare(1, 'PERFECT'); spawnFlare(2, 'GREAT');
    releaseFx();
  } catch (e) {  }
  warmFxPending = true;
}
function warmFxDraw() {
  const F = FIELD, c = ctx;
  if (!F.W || !c) return;
  try {
    c.save();
    c.setTransform(F.dpr, 0, 0, F.dpr, 0, 0);
    c.globalAlpha = 0.003;
    const x = laneX(1, 1), y = F.hitY;
    c.strokeStyle = '#ffffff'; c.lineWidth = 3.5;
    rr(c, x - F.noteW * 0.9, y - F.recH, F.noteW * 1.8, F.recH * 2, F.recH * 0.8); c.stroke();
    [fxColor('perfect'), fxColor('great'), fxColor('good'), '#ffffff'].forEach((col) => {
      c.drawImage(particleSprite(col, false), x - 8, y - 8, 16, 16);
      c.drawImage(particleSprite(col, true), x - 8, y - 8, 16, 16);
    });
    if (FLARE_SPR.perfect) {
      c.globalCompositeOperation = 'lighter';
      const sz = F.noteW;
      c.drawImage(FLARE_SPR.col, x - sz / 4, y - sz, sz / 2, sz);
      c.drawImage(FLARE_SPR.perfect, x - sz / 2, y - sz * 0.35, sz, sz * 0.7);
      c.drawImage(FLARE_SPR.great, x - sz / 2, y - sz * 0.35, sz, sz * 0.7);
      if (FLARE_SPR.core) c.drawImage(FLARE_SPR.core, x - sz / 2, y - sz * 0.35, sz, sz * 0.7);
      c.globalCompositeOperation = 'source-over';
    }
    const sp = NOTE_SPR[(TH && TH.byLane) ? 1 : tierVariant()];
    if (sp) c.drawImage(sp.cv, x - sp.w / 2, y - sp.h / 2, sp.w, sp.h);
    c.restore();
  } catch (e) { try { c.restore(); } catch (e2) {  } }
}

function autoPickQuality() {
  if (introFrames > 30 && frameEma > Q_SLOW_MEDIAN && qRung < Q_MAX) qSetRung(qRung + 1, performance.now());
}

const START_COUNTDOWN_STEP = 1000;
function runStartCountdown(token, done) {
  let n = 3;
  const step = () => {
    if (token !== playToken || mode !== 'starting') return;
    if (n <= 0) { countdownEl.classList.remove('show'); done(); return; }
    if (n === 3) { prewarmHud(); setTimeout(() => { if (token === playToken && mode === 'starting') warmAudio(); }, 350); }
    if (n === 2) autoPickQuality();
    if (n === 1) warmFx();
    countdownEl.classList.add('show');
    countdownEl.textContent = n;
    countdownEl.animate([
      { transform: 'scale(1.7)', opacity: 0 },
      { transform: 'scale(1)', opacity: 1, offset: 0.25 },
      { transform: 'scale(0.9)', opacity: 0.85 },
    ], { duration: START_COUNTDOWN_STEP - 40, easing: 'ease-out' });
    try { playCountdownBeep(n); } catch (e) {  }
    n--;
    setTimeout(step, START_COUNTDOWN_STEP);
  };
  step();
}

let musicGain = null;
function canBoostMusic() {
  try {
    if (location.protocol === 'file:' || IS_IOS) return false;
    return music.crossOrigin != null || new URL(music.currentSrc || music.src, location.href).origin === location.origin;
  } catch (e) { return false; }
}
function applySongVolume(song) {
  const vol = song && Number(song.volume) > 0 ? Number(song.volume) : 1;
  ensureAudio();
  if (vol > 1 && !musicGain && canBoostMusic()) {
    try {
      const src = audioCtx.createMediaElementSource(music);
      musicGain = audioCtx.createGain();
      const lim = audioCtx.createDynamicsCompressor();
      lim.threshold.value = -2; lim.knee.value = 0; lim.ratio.value = 20;
      lim.attack.value = 0.003; lim.release.value = 0.1;
      src.connect(musicGain).connect(lim).connect(audioCtx.rawDestination || audioCtx.destination);
    } catch (e) { musicGain = null; }
  }
  if (musicGain) { musicGain.gain.value = vol * OPT.music; music.volume = 1; }
  else music.volume = Math.min(1, vol * OPT.music);
}

function audioToast(msg) {
  try {
    let el = document.getElementById('audio-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'audio-toast';
      el.style.cssText = 'position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:2147483500;max-width:90%;padding:8px 14px;border-radius:12px;background:rgba(160,30,30,.92);color:#fff;font:600 14px system-ui,sans-serif;text-align:center;pointer-events:none';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.display = 'none'; }, 6000);
  } catch (e) {  }
}

let warmSeq = 0;
function warmDecoder(token) {
  const mySeq = ++warmSeq;
  try {
    const wasMuted = music.muted;
    const restore = () => { if (mySeq === warmSeq) music.muted = wasMuted; };
    const fin = () => {
      if (mySeq !== warmSeq) return;
      try { music.pause(); music.currentTime = 0; } catch (e) {  }
      restore();
      frameEma = 16.7;
    };
    music.muted = true;
    const p = music.play();
    if (p && p.then) p.then(() => setTimeout(fin, 250), restore);
    else setTimeout(fin, 250);
  } catch (e) {  }
}

let treasureNote = null, treasureGot = false;
function setupTreasure() {
  treasureNote = null; treasureGot = false;
  if (!window.Treasure || !Treasure.roll(currentSong)) return;
  const taps = queue.filter(n => !(n.dur > 0));
  const lo = Math.floor(taps.length * 0.15), hi = Math.floor(taps.length * 0.85);
  if (hi <= lo) return;
  treasureNote = taps[lo + Math.floor(Math.random() * (hi - lo))];
  treasureNote.treasure = true;
}

function startPlayback() {
  hideResults();
  hideGameOverScreen();
  pauseOverlay.classList.remove('show');
  hideTransientHud();
  stopPreview();
  applySongVolume(currentSong);
  releaseAllInputs();

  resetRunState();
  scoreMult = 1;
  if (window.Shop) { const run = Shop.beginRun(currentSong); scoreMult = run.mult; }
  missLimit = Math.min(20, Math.max(10, Math.ceil(currentChart.length * 0.05)));
  updateLife();
  buildQueue(currentChart);
  { const total = perfectRunTotal(); scoreNorm = total > 0 ? BASE_MAX_SCORE / total : 1; }
  setupTreasure();
  setComboHidden();
  document.body.dataset.tier = 0;
  petals.clear();
  petals.setTier(0);
  petals.setFruit(currentSong && currentSong.petalFruit);
  petals.setChoco(currentSong && currentSong.petalChoco);
  petals.setNotes(currentSong && currentSong.petalNotes);
  petals.setIndo(currentSong && currentSong.petalIndo);
  petals.setRoach(currentSong && currentSong.petalRoach);
  petals.setSunflower(currentSong && currentSong.petalSunflower);
  petals.setText(currentSong && currentSong.petalText);
  petals.setSpell(currentSong && currentSong.petalSpell);
  petals.setPlane(currentSong && currentSong.petalPlane);
  petals.setSakura(currentSong && currentSong.petalSakura);
  petals.setHeart(currentSong && currentSong.petalHeart);
  applySongFx(currentSong);
  applySongTheme(currentSong);
  scoreEl.textContent = 'Score: 0';
  qBegin();
  measureLane();

  introNoteK = reduceMotion ? 1 : 0;
  introFrames = 0; playBeganAt = 0;
  document.body.classList.add('intro-hud');
  pauseBtn.classList.add('show');
  setHudVisible(true);
  [80, 400, 1000].forEach(ms => setTimeout(measureLane, ms));

  mode = 'starting';
  const token = ++playToken;
  music.currentTime = 0;
  wallStart = performance.now();

  const begin = (audioOk) => {
    if (token !== playToken || mode !== 'starting') return;
    introShow = false;
    introT0 = 0; introNoteK = 1;
    playBeganAt = performance.now(); dbgReset();
    useAudio = audioOk;
    if (!audioOk) wallStart = performance.now();
    wallOffset = 0;
    resetClock();
    mode = 'playing';
    lastFrameT = 0;
    lastPlayNow = null;
    if (treasureNote && window.Treasure) Treasure.hunt();
    startUpdateLoop();
  };

  const arm = (audioOk) => {
    if (token !== playToken || mode !== 'starting') return;
    if (!audioOk) { begin(false); return; }
    startArm = { token, t0: performance.now(), go: begin };
  };

  startArm = null;
  introShow = true;
  startUpdateLoop();
  runIntro(token, () => { warmDecoder(token); runStartCountdown(token, () => {
    if (token !== playToken || mode !== 'starting') return;
    warmSeq++;
    music.muted = false;
    music.currentTime = 0;
    wallStart = performance.now();
    const p = music.play();
    const checkSound = () => {
      if (token !== playToken || mode !== 'playing' || !useAudio || document.hidden) return;
      if (music.paused || music.muted || music.currentTime < 0.2) {
        audioToast('No sound: paused=' + music.paused + ' muted=' + music.muted + ' time=' + music.currentTime.toFixed(1) +
          ' ready=' + music.readyState + ' file=' + ((music.currentSrc || '').split(/[?#]/)[0].split('.').pop().slice(0, 5) || '?') + ' err=' + (music.error ? music.error.code : 'none'));
        if (music.muted) music.muted = false;
        if (music.paused) { const q = music.play(); if (q && q.catch) q.catch(() => {}); }
      }
    };
    if (p && p.then) p.then(() => { arm(true); setTimeout(checkSound, 2000); }, (err) => {
      console.warn('music.play() rejected:', err && err.name, err && err.message, 'mediaError:', music.error && music.error.code);
      const why = (err && err.name) || (music.error && 'code ' + music.error.code) || 'unknown';
      setStatus('Audio failed (' + why + ')');
      audioToast('Audio failed (' + why + ')');
      arm(false);
    });
    else arm(true);
  }); });

  setStatus(`▶ ${currentSong.title} | ${currentChart.length} notes | miss limit ${missLimit}`);
}

function findLaneFromPoint(x, y) {
  const F = FIELD;
  if (!F.W) return null;
  let s = (y - F.top - F.yH) / (F.hitY - F.yH);
  if (s < 0.9) s = 0.9; else if (s > 1.6) s = 1.6;
  const k = Math.floor((x - F.left - F.cx) / (F.lw * s) + 2);
  if (k < 0 || k > 3) return null;
  return k;
}

const PAUSE_ZONE_PX = 44;
function nearPauseButton(x, y) {
  if (x > 260 || y > 260 || !pauseBtn.classList.contains('show')) return false;
  const r = pauseBtn.getBoundingClientRect();
  return r.width > 0 && x >= r.left - PAUSE_ZONE_PX && x <= r.right + PAUSE_ZONE_PX && y >= r.top - PAUSE_ZONE_PX && y <= r.bottom + PAUSE_ZONE_PX;
}
playfieldEl.addEventListener('touchstart', (e) => {
  if (mode !== 'playing' && mode !== 'countdown') return;
  e.preventDefault();
  for (const touch of e.changedTouches) {
    if (activeTouches.has(touch.identifier)) continue;
    if (nearPauseButton(touch.clientX, touch.clientY)) {
      pauseGame();
      try { ensureAudio(); UI_SND.pause(); } catch (err) {  }
      return;
    }
    const lane = findLaneFromPoint(touch.clientX, touch.clientY);
    if (lane !== null) {
      activeTouches.set(touch.identifier, lane);
      laneDown(lane);
    }
  }
}, { passive: false });

playfieldEl.addEventListener('touchend', (e) => {
  e.preventDefault();
  for (const touch of e.changedTouches) {
    const lane = activeTouches.get(touch.identifier);
    if (lane !== undefined) {
      activeTouches.delete(touch.identifier);
      laneUp(lane);
    }
  }
}, { passive: false });

playfieldEl.addEventListener('touchcancel', (e) => {
  for (const touch of e.changedTouches) {
    const lane = activeTouches.get(touch.identifier);
    if (lane !== undefined) {
      activeTouches.delete(touch.identifier);
      laneUp(lane);
    }
  }
});

game.addEventListener('touchstart', (e) => {
  if (e.target === game || e.target === playfieldEl) e.preventDefault();
}, { passive: false });

playBtn.addEventListener('click', () => {
  tryLandscapeLock();
  try { ensureAudio(); } catch (e) {  }
  if (window.Packs && Packs.needsStarter()) holdPreview = true;
  showSongSelect();
  warmPreview(window.SONGS && window.SONGS[0]);
  unlockPreview();
  if (window.Packs) Packs.onFirstPlay();
});
backToMainBtn.addEventListener('click', () => showMainMenu());

document.getElementById('rotate-hint').addEventListener('click', () => { tryFullscreen(); tryLandscapeLock(); });

btnPlayAgain.addEventListener('click', () => { if (currentSong) startPlayback(); });
btnBack.addEventListener('click', () => { backToSongSelect(); });
btnGoPlayAgain.addEventListener('click', () => { if (currentSong) startPlayback(); });
btnGoBack.addEventListener('click', () => { backToSongSelect(); });
btnResume.addEventListener('click', () => { resumeGame(); });
btnQuit.addEventListener('click', () => { backToSongSelect(); });
btnRestart.addEventListener('click', () => {
  if (!currentSong) return;
  if (window.Shop) Shop.setCheerPaused(false);
  startPlayback();
});
(function easyPause() {
  const st = document.createElement('style');
  st.textContent = '#pause-btn::after{content:"";position:absolute;left:-16px;right:-16px;top:-16px;bottom:-16px;}' +
    '#pause-btn{touch-action:manipulation;-webkit-tap-highlight-color:transparent;}';
  document.head.appendChild(st);
  try { if (getComputedStyle(pauseBtn).position === 'static') pauseBtn.style.position = 'fixed'; } catch (e) {  }
  pauseBtn.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    if (mode !== 'playing' && mode !== 'countdown') return;
    e.stopPropagation();
    pauseGame();
    try { ensureAudio(); UI_SND.pause(); } catch (err) {  }
  });
})();
pauseBtn.addEventListener('click', () => { pauseGame(); });

function uTone(freq, o = {}) {
  const t = audioCtx.currentTime + (o.at || 0), dur = o.dur || 0.12;
  const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
  osc.type = o.type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur * 0.9);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(o.vol || 0.15, t + (o.attack || 0.004));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node = osc;
  if (o.lp) { const f = audioCtx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; osc.connect(f); node = f; }
  node.connect(g).connect(audioCtx.destination);
  osc.start(t); osc.stop(t + dur + 0.03);
}
function uNoise(o = {}) {
  const t = audioCtx.currentTime + (o.at || 0), dur = o.dur || 0.08;
  const src = audioCtx.createBufferSource(), f = audioCtx.createBiquadFilter(), g = audioCtx.createGain();
  src.buffer = getNoiseBuffer(0.25, 0.35);
  f.type = o.type || 'bandpass';
  f.frequency.setValueAtTime(o.from || 2000, t);
  if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  f.Q.value = o.q || 1;
  g.gain.setValueAtTime(o.vol || 0.12, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(audioCtx.destination);
  src.start(t, 0, Math.min(dur + 0.02, 0.24));
}
const PENTA = [0, 2, 4, 7, 9];
const noteAt = (i, base = 523.25) => base * Math.pow(2, (PENTA[i % 5] + 12 * Math.floor(i / 5)) / 12);

const UI_SND = {
  start() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => uTone(f, { at: i * 0.05, dur: 0.34, vol: 0.1, type: 'triangle' }));
    uNoise({ from: 600, to: 5200, dur: 0.28, vol: 0.07, q: 0.8 });
    uTone(110, { dur: 0.22, to: 55, vol: 0.2 });
  },
  back() {
    uTone(659.25, { dur: 0.09, vol: 0.13, type: 'triangle' });
    uTone(440, { at: 0.075, dur: 0.17, vol: 0.13, type: 'triangle' });
  },
  shop() {
    uTone(1318.5, { dur: 0.35, vol: 0.1, type: 'triangle' }); uTone(2637, { dur: 0.25, vol: 0.035 });
    uTone(1975.5, { at: 0.09, dur: 0.5, vol: 0.1, type: 'triangle' }); uTone(3951, { at: 0.09, dur: 0.3, vol: 0.03 });
    uNoise({ type: 'highpass', from: 5000, dur: 0.03, vol: 0.09 });
  },
  cards() {
    for (let i = 0; i < 4; i++) uNoise({ at: i * 0.035, from: 2600 + i * 500, to: 900, dur: 0.05, vol: 0.1, q: 2 });
    uTone(220, { at: 0.13, dur: 0.09, to: 140, vol: 0.12 });
  },
  playBtn() {
    uTone(392, { dur: 0.15, to: 784, type: 'square', vol: 0.06, lp: 2600 });
    uTone(85, { dur: 0.15, to: 45, vol: 0.26 });
    uNoise({ type: 'highpass', from: 4200, dur: 0.02, vol: 0.08 });
  },
  ask() {
    uTone(659.25, { dur: 0.12, vol: 0.12 });
    uTone(987.77, { at: 0.09, dur: 0.3, vol: 0.12 }); uTone(1975.5, { at: 0.09, dur: 0.2, vol: 0.03 });
    uNoise({ from: 1500, to: 4000, dur: 0.08, vol: 0.04 });
  },
  yes() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      uTone(f, { at: i * 0.04, dur: 0.3, type: 'sawtooth', vol: 0.05, lp: 3200 });
      uTone(f * 2, { at: i * 0.04, dur: 0.22, vol: 0.04, type: 'triangle' });
    });
    uTone(100, { dur: 0.2, to: 48, vol: 0.28 });
    uNoise({ type: 'highpass', from: 5500, dur: 0.14, vol: 0.06, at: 0.16 });
  },
  no() {
    uTone(311, { dur: 0.16, to: 196, type: 'triangle', vol: 0.15 });
    uTone(233, { at: 0.1, dur: 0.24, to: 150, type: 'triangle', vol: 0.13 });
    uTone(90, { dur: 0.12, to: 55, vol: 0.18 });
  },
  pause() {
    uTone(900, { dur: 0.26, to: 220, type: 'sawtooth', vol: 0.055, lp: 1800 });
    uNoise({ type: 'lowpass', from: 3000, to: 300, dur: 0.22, vol: 0.1 });
    uTone(180, { dur: 0.05, vol: 0.14 });
  },
  resume() {
    uTone(260, { dur: 0.2, to: 880, type: 'sawtooth', vol: 0.055, lp: 2600 });
    uNoise({ type: 'lowpass', from: 300, to: 3500, dur: 0.18, vol: 0.08 });
    uTone(1046.5, { at: 0.13, dur: 0.18, vol: 0.12, type: 'triangle' });
  },
  quit() {
    uTone(130, { dur: 0.3, to: 52, vol: 0.28 });
    uNoise({ type: 'lowpass', from: 700, to: 150, dur: 0.2, vol: 0.14 });
    uTone(330, { dur: 0.12, to: 220, type: 'triangle', vol: 0.07 });
  },
  retry() {
    [659.25, 783.99, 987.77, 1318.5].forEach((f, i) => uTone(f, { at: i * 0.04, dur: 0.1, type: 'square', vol: 0.045, lp: 3200 }));
    uNoise({ from: 5000, to: 1500, dur: 0.08, vol: 0.05 });
  },
  tab(i = 0) {
    const p = 640 + (i % 6) * 110;
    uTone(p, { dur: 0.08, to: p * 0.7, vol: 0.18, type: 'triangle' });
    uNoise({ type: 'highpass', from: 3500, dur: 0.012, vol: 0.06 });
  },
  chip(i = 0) {
    const f = noteAt(i, 440);
    uTone(f, { dur: 0.09, to: f * 2, vol: 0.13 });
    uTone(f * 1.5, { at: 0.05, dur: 0.07, to: f * 3, vol: 0.06 });
  },
  close() {
    uTone(740, { dur: 0.1, to: 370, type: 'triangle', vol: 0.13 });
    uNoise({ type: 'highpass', from: 3000, dur: 0.015, vol: 0.05 });
  },
  coin() {
    uTone(1568, { dur: 0.08, type: 'square', vol: 0.045, lp: 5000 });
    uTone(2093, { at: 0.07, dur: 0.38, type: 'square', vol: 0.045, lp: 5000 }); uTone(3136, { at: 0.07, dur: 0.2, vol: 0.03 });
  },
  arrowL() { uNoise({ from: 3600, to: 700, dur: 0.1, vol: 0.12, q: 1.4 }); uTone(520, { dur: 0.06, to: 400, type: 'triangle', vol: 0.07 }); },
  arrowR() { uNoise({ from: 700, to: 3600, dur: 0.1, vol: 0.12, q: 1.4 }); uTone(520, { dur: 0.06, to: 650, type: 'triangle', vol: 0.07 }); },
  rustle() {
    uNoise({ from: 1800, to: 3600, dur: 0.12, vol: 0.1, q: 0.7 }); uNoise({ at: 0.06, from: 3000, to: 1500, dur: 0.08, vol: 0.07, q: 0.7 });
    uTone(1318.5, { at: 0.1, dur: 0.2, vol: 0.07, type: 'triangle' });
  },
  daily() {
    [880, 1108.73, 1318.5, 1760].forEach((f, i) => uTone(f, { at: i * 0.045, dur: 0.24, vol: 0.09, type: 'triangle' }));
    uNoise({ type: 'highpass', from: 6000, dur: 0.18, vol: 0.05 });
  },
  checkin() {
    uTone(140, { dur: 0.18, to: 55, vol: 0.28 }); uNoise({ from: 1200, to: 300, dur: 0.07, vol: 0.12 });
    [784, 1046.5, 1318.5].forEach((f, i) => uTone(f, { at: 0.07 + i * 0.06, dur: 0.32, vol: 0.1, type: 'triangle' }));
  },
  rotate() {
    [784, 1046.5, 1568].forEach((f, i) => uTone(f, { at: i * 0.1, dur: 0.32, vol: 0.11, type: 'triangle' }));
  },
};

function uiAuto(el) {
  const s = (el.id || '') + (el.className && el.className.baseVal === undefined ? el.className : '') + (el.getAttribute('aria-label') || '') + (el.textContent || '').slice(0, 24);
  let hsh = 0;
  for (let i = 0; i < s.length; i++) hsh = (hsh * 31 + s.charCodeAt(i)) >>> 0;
  const f = [392, 440, 494, 523.25, 587.33, 659.25, 740, 784][hsh % 8];
  switch ((hsh >> 3) % 5) {
    case 0: uTone(f, { dur: 0.1, to: f * 0.8, type: 'triangle', vol: 0.15 }); break;
    case 1: uTone(f, { dur: 0.09, to: f * 2, vol: 0.13 }); break;
    case 2: uTone(f * 2, { dur: 0.07, type: 'square', vol: 0.05, lp: 3000 }); break;
    case 3: uTone(f * 2, { dur: 0.22, vol: 0.12 }); uTone(f * 4, { dur: 0.14, vol: 0.035 }); break;
    default: uNoise({ type: 'highpass', from: 4000, dur: 0.015, vol: 0.08 }); uTone(f, { dur: 0.06, vol: 0.12, type: 'triangle' });
  }
}
function playEmptyTap(lane) {
  ensureAudio();
  const f = [262, 311, 370, 440][lane % 4];
  uTone(f, { dur: 0.05, to: f * 0.75, type: 'triangle', vol: 0.05 });
  uNoise({ type: 'highpass', from: 4500, dur: 0.01, vol: 0.03 });
}

const UI_MAP = [
  ['#play-btn', 'start'],
  ['#back-to-main-btn, #cards-back-btn, .sh-back, .dy-back, #btn-back, #btn-go-back, .opt-done', 'back'],
  ['#option-btn, #sort-btn, .opt-toggle', 'chip'],
  ['#daily-btn', 'daily'],
  ['.dy-checkin-btn', 'checkin'],
  ['.dy-claim, .dy-bonus-btn', 'coin'],
  ['.dy-go', 'playBtn'],
  ['#shop-btn', 'shop'],
  ['#my-cards-btn', 'cards'],
  ['.card-play-btn', 'playBtn'],
  ['.cp-yes', 'yes'],
  ['.cp-no', 'no'],
  ['#pause-btn', 'pause'],
  ['#btn-resume', 'resume'],
  ['#btn-quit', 'quit'],
  ['#btn-play-again, #btn-go-play-again, #btn-restart', 'retry'],
  ['.cards-tab', 'tab'],
  ['.cards-chip', 'chip'],
  ['.cv-close, .sh-mx', 'close'],
  ['.op-arrow.l', 'arrowL'],
  ['.op-arrow.r', 'arrowR'],
  ['.op-ok', null],
  ['.cv-btn.pink, .cv-btn.gold', null],
  ['.cv-btn', 'chip'],
  ['.sh-odds', 'rustle'],
  ['.sh-btn.alt', 'chip'],
  ['.sh-btn', 'coin'],
  ['.sh-pm, .op-filters button', 'chip'],
  ['#rotate-hint', 'rotate'],
];
function playUiFor(target) {
  ensureAudio();
  for (const [sel, name] of UI_MAP) {
    const el = target.closest(sel);
    if (!el) continue;
    if (!name) return;
    let idx = 0;
    if (name === 'tab' || name === 'chip') idx = Array.prototype.indexOf.call(el.parentNode ? el.parentNode.children : [], el);
    UI_SND[name](Math.max(0, idx));
    return;
  }
  const b = target.closest('button, [role="button"]');
  if (b) uiAuto(b);
}

document.addEventListener('click', (e) => {
  if (mode === 'paused' && e.target.closest('#pause-btn')) return;
  if (e.target.closest('.song-card') && !e.target.closest('.card-play-btn')) return;
  if (e.target.closest('button, [role="button"], #rotate-hint')) {
    try { playUiFor(e.target); } catch (err) {  }
  }
}, true);

window.addEventListener('daily:goto', (e) => {
  const card = Array.prototype.find.call(songGrid.querySelectorAll('.song-card'), c => c.dataset.songId === e.detail.id);
  if (card) { selectCard(card, card._song); centerCard(card, true); }
});

const confirmEl = document.createElement('div');
confirmEl.id = 'confirm-play';
confirmEl.innerHTML = `
  <div class="cp-box" role="dialog" aria-modal="true" aria-labelledby="cp-title">
    <div class="cp-cover"><span>♪</span><img alt=""></div>
    <div class="cp-title" id="cp-title">PLAY THIS SONG?</div>
    <div class="cp-song"></div>
    <div class="cp-artist"></div>
    <div class="cp-btns">
      <button type="button" class="cp-yes">YES</button>
      <button type="button" class="cp-no">NO</button>
    </div>
    <button type="button" class="cp-hs">VIEW HIGH SCORE</button>
  </div>`;
document.body.appendChild(confirmEl);
const cpSong = confirmEl.querySelector('.cp-song'), cpArtist = confirmEl.querySelector('.cp-artist');
const cpImg = confirmEl.querySelector('.cp-cover img'), cpYes = confirmEl.querySelector('.cp-yes'), cpNo = confirmEl.querySelector('.cp-no');
const cpHs = confirmEl.querySelector('.cp-hs');
let confirmSong = null;

const cpTitle = confirmEl.querySelector('.cp-title');
const songWords = (song) => (song && song.words) || {};
const highScoreLabel = () => songWords(confirmSong).highScore || 'VIEW HIGH SCORE';

function relabelLeaderboard() {
  const word = songWords(confirmSong).leaderboard;
  const walker = document.createTreeWalker(confirmEl, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n._orig !== undefined && n.nodeValue !== n._set) n._orig = undefined;
    const orig = n._orig !== undefined ? n._orig : n.nodeValue;
    if (!/leaderboard/i.test(orig)) continue;
    const next = word ? orig.replace(/leaderboard/i, word) : orig;
    n._orig = orig; n._set = next;
    if (n.nodeValue !== next) n.nodeValue = next;
  }
}
new MutationObserver(relabelLeaderboard).observe(confirmEl, { childList: true, subtree: true, characterData: true });

function askPlay(song) {
  confirmSong = song;
  const w = songWords(song);
  cpTitle.textContent = w.playTitle || 'PLAY THIS SONG?';
  cpYes.textContent = w.yes || 'YES';
  cpNo.textContent = w.no || 'NO';
  cpHs.textContent = highScoreLabel();
  relabelLeaderboard();
  cpSong.textContent = song.title || song.id || '';
  cpArtist.textContent = song.artist || '';
  cpImg.style.display = 'none';
  cpImg.onload = () => { cpImg.style.display = 'block'; };
  cpImg.onerror = () => { cpImg.style.display = 'none'; };
  cpImg.removeAttribute('src');
  if (song.cover) cpImg.src = song.cover;
  confirmEl.classList.remove('show'); void confirmEl.offsetWidth;
  confirmEl.classList.add('show');
  try { ensureAudio(); UI_SND.ask(); } catch (e) {  }
  setTimeout(() => cpYes.focus({ preventScroll: true }), 40);
}
function closeConfirm() { confirmEl.classList.remove('show'); confirmSong = null; }
function denyPlay() { try { ensureAudio(); UI_SND.no(); } catch (e) {  } closeConfirm(); }
cpYes.addEventListener('click', () => { const s = confirmSong; closeConfirm(); if (s) proceedSong(s); });
cpNo.addEventListener('click', () => closeConfirm());
confirmEl.addEventListener('click', (e) => { if (e.target === confirmEl) denyPlay(); });
cpHs.addEventListener('click', () => {
  if (!confirmSong) return;
  if (!openHighScoreView(confirmSong)) {
    const none = songWords(confirmSong).noHighScore || 'NO HIGH SCORE YET';
    cpHs.textContent = none;
    setTimeout(() => { if (cpHs.textContent === none) cpHs.textContent = highScoreLabel(); }, 1400);
  }
});

let hsView = false, hsSavedTitle = '';
function openHighScoreView(song) {
  const best = song && loadBest(song.id);
  if (!best || !(best.score > 0)) return false;
  const r = best.run || { score: best.score, combo: best.combo, acc: best.acc, grade: best.grade, fc: best.fc, ap: false, stats: null, cards: [], bonus: 0 };
  hsView = true;
  clearResultTimers();
  results.classList.add('hs-view');
  const titleEl = results.querySelector('.results-title');
  if (titleEl) {
    if (!hsSavedTitle) hsSavedTitle = titleEl.innerHTML;
    titleEl.innerHTML = '<span class="hs-title">HIGH SCORE</span>';
  }
  finalSongEl.textContent = song.title || '';
  setCoverImage(finalCoverEl, song);
  [finalScoreEl, finalComboEl, finalAccEl].concat(Object.keys(judgeNumEls).map(k => judgeNumEls[k])).forEach(el => { el._numTok = (el._numTok || 0) + 1; });
  finalScoreEl.textContent = Math.round(best.score).toLocaleString();
  finalComboEl.textContent = Math.round(r.combo || 0).toLocaleString();
  finalAccEl.textContent = ((r.acc || 0) * 100).toFixed(1) + '%';
  for (const k in judgeNumEls) judgeNumEls[k].textContent = r.stats ? String(r.stats[k] || 0) : '–';
  finalGradeEl.getAnimations().forEach(a => a.cancel());
  const g = best.grade;
  finalGradeEl.textContent = g;
  finalGradeEl.className = 'grade-stamp g-' + g;
  applyResultWords(song);
  finalGradeEl.style.opacity = 1;
  finalGradeEl.style.transform = 'rotate(-8deg)';
  finalBannerEl.getAnimations().forEach(a => a.cancel());
  finalBannerEl.textContent = best.ap ? '★ ALL PERFECT ★' : (best.fc ? 'FULL COMBO' : '');
  finalBannerEl.className = 'results-banner' + (best.ap ? ' ap' : best.fc ? ' fc' : '');
  finalBannerEl.style.opacity = 1;
  finalRecordEl.classList.remove('show');
  finalPointsEl.innerHTML = '';
  finalPointsEl.classList.remove('show');
  fillResultCenter({ cards: r.cards || [] });
  results.classList.remove('show');
  void results.offsetWidth;
  results.classList.add('show');
  return true;
}
function exitHighScoreView() {
  if (!hsView) return;
  hsView = false;
  results.classList.remove('hs-view');
  const titleEl = results.querySelector('.results-title');
  if (titleEl && hsSavedTitle) titleEl.innerHTML = hsSavedTitle;
  finalGradeEl.style.transform = '';
}
function closeHighScoreView() {
  if (!hsView) return;
  exitHighScoreView();
  results.classList.remove('show');
}
results.addEventListener('click', (e) => { if (hsView && e.target === results) closeHighScoreView(); });

const optionEl = document.createElement('div');
optionEl.id = 'option-overlay';
optionEl.innerHTML = `
  <div class="opt-card" role="dialog" aria-modal="true" aria-labelledby="opt-title">
    <div class="tape-top"></div>
    <div class="opt-title" id="opt-title">OPTION</div>
    <div class="opt-row">
      <label class="opt-label" for="opt-music">Music</label>
      <input id="opt-music" type="range" min="0" max="100" step="5">
      <output class="opt-val" id="opt-music-v"></output>
    </div>
    <div class="opt-row">
      <label class="opt-label" for="opt-sfx">Effects</label>
      <input id="opt-sfx" type="range" min="0" max="100" step="5">
      <output class="opt-val" id="opt-sfx-v"></output>
    </div>
    <div class="opt-row">
      <label class="opt-label" for="opt-speed">Note Speed</label>
      <input id="opt-speed" type="range" min="${SPEED_MIN}" max="${SPEED_MAX}" step="${SPEED_STEP}">
      <output class="opt-val" id="opt-speed-v"></output>
    </div>
    <div class="opt-row" id="opt-extra-row">
      <label class="opt-label" for="opt-extra">Extra Speed</label>
      <input id="opt-extra" type="range" min="0" max="${EXTRA_MAX}" step="${EXTRA_STEP}">
      <output class="opt-val" id="opt-extra-v"></output>
    </div>
    <div class="opt-speed-demo" id="opt-speed-demo" aria-hidden="true">
      <div class="osd-lanes"><i></i><i></i><i></i></div>
      <div class="osd-line"></div>
      <div class="osd-note n1"></div>
      <div class="osd-note n2"></div>
    </div>
    <div class="opt-hint opt-speed-hint">Higher = notes fall faster (timing and score stay the same).</div>
    <div class="opt-row">
      <label class="opt-label" for="opt-offset">Audio Offset</label>
      <input id="opt-offset" type="range" min="${OFFSET_MIN}" max="${OFFSET_MAX}" step="${OFFSET_STEP}">
      <output class="opt-val" id="opt-offset-v"></output>
    </div>
    <div class="opt-hint">Using Bluetooth earphones? Try +150 to +250. Song sounds too late? Increase it. Song sounds too early? Decrease it.</div>
    <div class="opt-row" id="opt-vib-row">
      <span class="opt-label">Vibration</span>
      <button type="button" class="opt-toggle" id="opt-vib" role="switch"></button>
    </div>
    <div class="opt-row">
      <span class="opt-label">Graphics</span>
      <button type="button" class="opt-toggle" id="opt-gfx" role="switch"></button>
    </div>
    <div class="opt-hint">Graphics ON adds beat glow, lane beams, screen shake and more particles. It can lag on phones.</div>
    <div id="opt-keys-block">
      <div class="opt-row">
        <span class="opt-label">Keys</span>
        <div class="opt-keys" id="opt-keys">
          <button type="button" class="opt-key" data-lane="0"></button>
          <button type="button" class="opt-key" data-lane="1"></button>
          <button type="button" class="opt-key" data-lane="2"></button>
          <button type="button" class="opt-key" data-lane="3"></button>
        </div>
      </div>
      <div class="opt-hint opt-keys-hint"><span id="opt-keys-msg">PC only. Click a lane, then press the key you want.</span><button type="button" class="opt-toggle opt-keys-reset" id="opt-keys-reset">RESET</button></div>
    </div>
    <div class="opt-hint" style="margin-top:10px"><b>SAVE DATA</b> &mdash; Move your progress to another device. Your cards and best scores. Points, Daily rewards and the Daily Pack timer stay on this device.</div>
    <div class="opt-row" style="flex-wrap:wrap;gap:6px;justify-content:center">
      <button type="button" class="opt-toggle" id="opt-save-export">EXPORT PROGRESS</button>
      <button type="button" class="opt-toggle" id="opt-save-import">IMPORT PROGRESS</button>
      <input type="file" id="opt-save-file" accept=".json,application/json,text/plain" style="display:none">
    </div>
    <div class="opt-hint" id="opt-save-msg" aria-live="polite"></div>
    <button type="button" class="gif-btn opt-done"><span class="back-pill option-pill">DONE</span></button>
  </div>`;
document.body.appendChild(optionEl);
const optMusic = optionEl.querySelector('#opt-music'), optMusicV = optionEl.querySelector('#opt-music-v');
const optSfx = optionEl.querySelector('#opt-sfx'), optSfxV = optionEl.querySelector('#opt-sfx-v');
const optVib = optionEl.querySelector('#opt-vib'), optGfx = optionEl.querySelector('#opt-gfx');
const optSpeed = optionEl.querySelector('#opt-speed'), optSpeedV = optionEl.querySelector('#opt-speed-v');
const optExtra = optionEl.querySelector('#opt-extra'), optExtraV = optionEl.querySelector('#opt-extra-v'), optExtraRow = optionEl.querySelector('#opt-extra-row');
const optOffset = optionEl.querySelector('#opt-offset'), optOffsetV = optionEl.querySelector('#opt-offset-v');
const offsetText = (v) => (v > 0 ? '+' : '') + v + ' ms';
const speedDemo = optionEl.querySelector('#opt-speed-demo'), speedDemoNotes = speedDemo.querySelectorAll('.osd-note');
const optKeyBtns = Array.from(optionEl.querySelectorAll('.opt-key'));
const optKeysMsg = optionEl.querySelector('#opt-keys-msg'), optKeysReset = optionEl.querySelector('#opt-keys-reset');
const KEYS_MSG = 'PC only. Click a lane, then press the key you want.';
optionEl.querySelector('#opt-keys-block').style.display = PHONE_FX ? 'none' : '';
let rebindLane = -1;
let speedAnims = [];

function stopSpeedDemo() { speedAnims.forEach(a => a.cancel()); speedAnims = []; }
function startSpeedDemo() {
  stopSpeedDemo();
  if (reduceMotion || !speedDemoNotes[0] || !speedDemoNotes[0].animate) return;
  const H = speedDemo.clientHeight;
  if (!H) return;
  const hitY = H - 12;
  const ms = approachFor(effSpeed()), frames = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, sc = timeToScale(t);
    frames.push({
      transform: 'translateY(' + (((sc - S_FAR) / (1 - S_FAR)) * hitY).toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')',
      opacity: Math.min(1, t / 0.12),
    });
  }
  speedDemoNotes.forEach((el, k) => {
    speedAnims.push(el.animate(frames, { duration: ms, iterations: Infinity, delay: -k * ms / 2 }));
  });
}
optionEl.querySelector('#opt-vib-row').style.display = navigator.vibrate ? '' : 'none';

function syncKeys() {
  optKeyBtns.forEach((b, i) => {
    const waiting = i === rebindLane;
    b.textContent = waiting ? '...' : keyLabel(OPT.keys[i]);
    b.classList.toggle('waiting', waiting);
  });
  optKeysMsg.textContent = rebindLane >= 0 ? 'Press a key for this lane (Esc to cancel).' : KEYS_MSG;
  optKeysReset.style.visibility = OPT.keys.every((k, i) => k === DEFAULT_KEYS[i]) ? 'hidden' : '';
}
function cancelRebind() { if (rebindLane >= 0) { rebindLane = -1; syncKeys(); } }
function setLaneKey(lane, code) {
  const other = OPT.keys.indexOf(code);
  if (other >= 0 && other !== lane) OPT.keys[other] = OPT.keys[lane];
  OPT.keys[lane] = code;
  rebuildKeyMap();
  saveOpt();
}
optKeyBtns.forEach((b, i) => b.addEventListener('click', () => { rebindLane = rebindLane === i ? -1 : i; syncKeys(); }));
optKeysReset.addEventListener('click', () => { rebindLane = -1; OPT.keys = DEFAULT_KEYS.slice(); rebuildKeyMap(); saveOpt(); syncKeys(); });
document.addEventListener('keydown', (e) => {
  if (rebindLane < 0) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (e.repeat) return;
  if (e.code === 'Escape') { cancelRebind(); return; }
  if (RESERVED_KEYS.indexOf(e.code) >= 0 || !e.code) return;
  setLaneKey(rebindLane, e.code);
  rebindLane = -1;
  syncKeys();
  document.addEventListener('keyup', (ev) => ev.preventDefault(), { capture: true, once: true });
}, true);

(function addExtraStyles() {
  const st = document.createElement('style');
  st.textContent = '#opt-extra-row.off{opacity:.4;filter:grayscale(1)}#opt-extra-row.off input{cursor:not-allowed}';
  document.head.appendChild(st);
})();
function syncExtra() {
  const on = OPT.speed >= SPEED_MAX;
  optExtra.disabled = !on;
  optExtraRow.classList.toggle('off', !on);
  optExtra.value = OPT.extra;
  optExtraV.textContent = OPT.extra.toFixed(1);
}
function syncOptions() {
  syncKeys();
  optMusic.value = Math.round(OPT.music * 100); optMusicV.textContent = Math.round(OPT.music * 100) + '%';
  optSfx.value = Math.round(OPT.sfx * 100); optSfxV.textContent = Math.round(OPT.sfx * 100) + '%';
  optSpeed.value = OPT.speed; optSpeedV.textContent = OPT.speed.toFixed(1);
  optOffset.value = OPT.offset; optOffsetV.textContent = offsetText(OPT.offset);
  syncExtra();
  for (const [b, on] of [[optVib, OPT.vib], [optGfx, OPT.gfx]]) { b.setAttribute('aria-checked', on ? 'true' : 'false'); b.textContent = on ? 'ON' : 'OFF'; }
}
function openOptions() {
  syncOptions();
  optionEl.classList.remove('show'); void optionEl.offsetWidth;
  optionEl.classList.add('show');
  startSpeedDemo();
  setTimeout(() => optionEl.querySelector('.opt-done').focus({ preventScroll: true }), 40);
}
function closeOptions() { cancelRebind(); optionEl.classList.remove('show'); stopSpeedDemo(); }

document.getElementById('option-btn').addEventListener('click', openOptions);
optionEl.querySelector('.opt-done').addEventListener('click', closeOptions);
optionEl.addEventListener('click', (e) => { if (e.target === optionEl) closeOptions(); });

const SAVE_PREFIX = 'jeketi.';
const SAVE_SKIP = ['jeketi.options', 'jeketi.q', 'jeketi.points', 'jeketi.daily'];
const SAVE_SHOP = 'jeketi.shop';
function shopStrip(v) {
  try { const o = JSON.parse(v); delete o.cd; delete o.firstDone; return JSON.stringify(o); } catch (e) { return v; }
}
const SAVE_VER = 1;
const saveMsgEl = optionEl.querySelector('#opt-save-msg');
const saveFileEl = optionEl.querySelector('#opt-save-file');
function saveMsg(t) { saveMsgEl.textContent = t; }
function saveHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16);
}
function saveKeys() {
  const out = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.indexOf(SAVE_PREFIX) === 0 && SAVE_SKIP.indexOf(k) < 0) out.push(k);
    }
  } catch (e) {  }
  return out.sort();
}
function buildSave() {
  const data = {};
  saveKeys().forEach((k) => { const v = localStorage.getItem(k); if (v != null) data[k] = (k === SAVE_SHOP ? shopStrip(v) : v); });
  return JSON.stringify({ game: 'jeketi', v: SAVE_VER, at: new Date().toISOString(), check: saveHash(JSON.stringify(data)), data });
}
function parseSave(text) {
  let o;
  try { o = JSON.parse(String(text).trim()); } catch (e) { return { err: 'That is not a valid save.' }; }
  if (!o || o.game !== 'jeketi' || !o.data || typeof o.data !== 'object') return { err: 'That is not a save from this game.' };
  if (o.v > SAVE_VER) return { err: 'This save is from a newer version of the game.' };
  if (o.check !== saveHash(JSON.stringify(o.data))) return { err: 'The save is incomplete or damaged.' };
  const data = {};
  Object.keys(o.data).forEach((k) => {
    const v = o.data[k];
    if (k.indexOf(SAVE_PREFIX) !== 0 || SAVE_SKIP.indexOf(k) >= 0 || typeof v !== 'string') return;
    try { JSON.parse(v); } catch (e) { return; }
    data[k] = v;
  });
  if (!Object.keys(data).length) return { err: 'The save has no progress in it.' };
  return { data, at: o.at };
}
function applySave(p) {
  const devSold = parseInt(localStorage.getItem('jeketi.sold'), 10) || 0;
  const saveSold = parseInt(p.data['jeketi.sold'], 10) || 0;
  if (saveSold < devSold) { saveMsg('This save is older than your progress on this device, so it cannot be imported.'); return; }
  const when = p.at && !isNaN(new Date(p.at)) ? new Date(p.at).toLocaleString() : 'an unknown date';
  if (!confirm('Import the save from ' + when + '?\n\nThis REPLACES the cards and best scores on this device. Your Points, Daily rewards and Daily Pack timer are not changed. Export first if you want to keep them.')) { saveMsg('Import cancelled.'); return; }
  const before = {};
  saveKeys().forEach((k) => { before[k] = localStorage.getItem(k); });
  const dev = {};
  try { const o = JSON.parse(localStorage.getItem(SAVE_SHOP)); if (o) { if (o.cd) dev.cd = o.cd; if (o.firstDone) dev.firstDone = o.firstDone; } } catch (e) {  }
  try {
    saveKeys().forEach((k) => localStorage.removeItem(k));
    Object.keys(p.data).forEach((k) => localStorage.setItem(k, p.data[k]));
    if (dev.cd || dev.firstDone) {
      let o = {};
      try { o = JSON.parse(p.data[SAVE_SHOP]) || {}; } catch (e) { o = {}; }
      o.cd = dev.cd || {}; o.firstDone = dev.firstDone || {};
      localStorage.setItem(SAVE_SHOP, JSON.stringify(o));
    }
  } catch (e) {
    try {
      saveKeys().forEach((k) => localStorage.removeItem(k));
      Object.keys(before).forEach((k) => localStorage.setItem(k, before[k]));
    } catch (e2) {  }
    saveMsg('Import failed (storage full or blocked). Nothing was changed.');
    return;
  }
  saveMsg('Imported! Reloading...');
  setTimeout(() => location.reload(), 600);
}
function importText(text) {
  const p = parseSave(text);
  if (p.err) { saveMsg(p.err); return; }
  applySave(p);
}
optionEl.querySelector('#opt-save-export').addEventListener('click', () => {
  try {
    const d = new Date(), pad = (n) => String(n).padStart(2, '0');
    const name = 'jeketi-save-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '.json';
    const url = URL.createObjectURL(new Blob([buildSave()], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    saveMsg('Saved ' + name + '. Open it on your other device with IMPORT PROGRESS.');
  } catch (e) { saveMsg('Download failed. Please try again.'); }
});
optionEl.querySelector('#opt-save-import').addEventListener('click', () => { saveFileEl.value = ''; saveFileEl.click(); });
saveFileEl.addEventListener('change', () => {
  const f = saveFileEl.files && saveFileEl.files[0];
  if (!f) return;
  if (f.size > 4 * 1024 * 1024) { saveMsg('That file is too big to be a save.'); return; }
  const r = new FileReader();
  r.onload = () => importText(r.result);
  r.onerror = () => saveMsg('Could not read that file.');
  r.readAsText(f);
});

optMusic.addEventListener('input', () => { OPT.music = optMusic.value / 100; optMusicV.textContent = optMusic.value + '%'; saveOpt(); });
optSfx.addEventListener('input', () => {
  OPT.sfx = optSfx.value / 100; optSfxV.textContent = optSfx.value + '%'; saveOpt();
  if (audioCtx && audioCtx.sfxBus) audioCtx.sfxBus.gain.value = SFX_VOLUME * OPT.sfx;
});
optSpeed.addEventListener('input', () => {
  OPT.speed = Number(optSpeed.value);
  APPROACH_TIME = approachFor(effSpeed());
  optSpeedV.textContent = OPT.speed.toFixed(1);
  syncExtra();
  saveOpt();
  startSpeedDemo();
});
optExtra.addEventListener('input', () => {
  if (OPT.speed < SPEED_MAX) return;
  OPT.extra = Number(optExtra.value);
  APPROACH_TIME = approachFor(effSpeed());
  optExtraV.textContent = OPT.extra.toFixed(1);
  saveOpt();
  startSpeedDemo();
});
optOffset.addEventListener('input', () => {
  OPT.offset = Math.max(OFFSET_MIN, Math.min(OFFSET_MAX, Number(optOffset.value) || 0));
  optOffsetV.textContent = offsetText(OPT.offset);
  saveOpt();
});
optSfx.addEventListener('change', () => { try { ensureAudio(); UI_SND.chip(1); } catch (e) {  } });
optVib.addEventListener('click', () => { OPT.vib = !OPT.vib; saveOpt(); syncOptions(); if (OPT.vib) buzz(30); });
optGfx.addEventListener('click', () => { OPT.gfx = !OPT.gfx; saveOpt(); syncOptions(); applyGfx(); });

document.addEventListener('keydown', (e) => {
  if (e.repeat) return;

  if (hsView) {
    if (e.code === 'Escape') { e.preventDefault(); closeHighScoreView(); }
    return;
  }

  if (optionEl.classList.contains('show')) {
    if (e.code === 'Escape') { e.preventDefault(); closeOptions(); }
    return;
  }

  if (confirmEl.classList.contains('show')) {
    if (e.code === 'Escape') { e.preventDefault(); denyPlay(); }
    return;
  }

  if (e.code === 'Escape') {
    e.preventDefault();
    if (mode === 'playing' || mode === 'countdown') pauseGame();
    else if (mode === 'paused') resumeGame();
    return;
  }

  if (mode === 'idle' && menuScreen.style.display !== 'none') {
    if (e.code === 'ArrowRight') { e.preventDefault(); stepCarousel(1); return; }
    if (e.code === 'ArrowLeft') { e.preventDefault(); stepCarousel(-1); return; }
  }

  const lane = KEY_TO_LANE[e.code];
  if (lane !== undefined && (mode === 'playing' || mode === 'countdown')) {
    e.preventDefault();
    laneDown(lane);
    return;
  }
});

document.addEventListener('keyup', (e) => {
  const lane = KEY_TO_LANE[e.code];
  if (lane !== undefined) {
    laneUp(lane);
    return;
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopPreview();
    if (mode === 'playing' || mode === 'countdown') pauseGame();
  }
  else if (mode === 'paused') refreshGfx();
});

function updateBeat(now, dt) {
  if (!BEAT_PULSE || fxMid()) return;
  let v = kick;
  kick *= Math.exp(-dt / 140);
  if (kick < 0.01) kick = 0;

  const bpm = currentSong && Number(currentSong.bpm);
  if (bpm > 0) {
    const beatLen = 60000 / bpm;
    const off = Number(currentSong.beatOffset) || 0;
    const phase = ((((now - off) % beatLen) + beatLen) % beatLen) / beatLen;
    v += Math.pow(1 - phase, 3) * 0.5;
  }

  const strength = [0.4, 0.55, 0.7, 0.85, 1][getTier(combo)];
  const o = Math.min(1, v * strength);
  if (Math.abs(o - lastBeatOpacity) > 0.02) {
    beatPulse.style.opacity = o.toFixed(2);
    lastBeatOpacity = o;
  }
}

function update(ts) {
  if (mode === 'idle' || mode === 'gameover') {
    loopRunning = false;
    return;
  }
  requestAnimationFrame(update);

  const dt = lastFrameT ? Math.min(ts - lastFrameT, 100) : 16.7;
  lastFrameT = ts;

  if (mode === 'countdown') { tickCountdown(); drawField(frozenTime + clockShift(), dt); if (songFx) songFxUpdate(dt); return; }
  if (mode === 'starting' && introShow) {
    if (introT0) {
      const k = Math.min(1, Math.max(0, (performance.now() - introT0 - INTRO_NOTES_AT) / INTRO_NOTES_MS));
      introNoteK = 1 - Math.pow(1 - k, 3);
    }
    if (introT0 && performance.now() - introT0 > INTRO_LANES_MS + INTRO_HUD_MS) { frameEma += (dt - frameEma) * 0.05; introFrames++; }
    while (spawnIdx < queue.length && queue[spawnIdx].time - APPROACH_TIME - SPAWN_LEAD <= 0) {
      const n = queue[spawnIdx++];
      if (n.judged) continue;
      n.el = acquireNoteEl(n);
      active.push(n);
    }
    drawField(0, dt);
    if (warmFxPending) { warmFxPending = false; warmFxDraw(); }
    if (songFx) songFxUpdate(dt);
    if (startArm) {
      if (startArm.token !== playToken) startArm = null;
      else if (music.currentTime > 0 || performance.now() - startArm.t0 > START_ARM_MAX_MS) { const go = startArm.go; startArm = null; go(true); }
    }
    return;
  }
  if (mode !== 'playing') return;

  trackPerformance(dt);
  if (DBG) dbgTick(dt);
  const now = getSongTime();
  if (lastPlayNow !== null && now < lastPlayNow - 300) resyncNotes(now);
  lastPlayNow = now;

  while (spawnIdx < queue.length && queue[spawnIdx].time - APPROACH_TIME - SPAWN_LEAD <= now) {
    const n = queue[spawnIdx++];
    if (n.judged) continue;
    if (!n.holding && now - n.time > MAX_WINDOW) {
      registerMiss(n);
      if (mode !== 'playing') return;
      continue;
    }
    n.el = acquireNoteEl(n);
    active.push(n);
  }

  for (let i = active.length - 1; i >= 0; i--) {
    const n = active[i];
    if (n.judged) { active.splice(i, 1); continue; }

    if (!n.holding && now - n.time > MAX_WINDOW) {
      registerMiss(n);
      active.splice(i, 1);
      if (mode !== 'playing') return;
      continue;
    }

    if (n.holding) {
      const tickDelta = now - n.lastTick;
      if (tickDelta >= HOLD_TICK_INTERVAL) {
        const ticks = Math.floor(tickDelta / HOLD_TICK_INTERVAL);
        addScore(ticks * HOLD_TICK_POINTS);
        n.lastTick += ticks * HOLD_TICK_INTERVAL;
        pulseScore();
      }
      if (now >= n.time + n.dur) {
        completeHold(n);
        active.splice(i, 1);
        continue;
      }
    }

  }

  flushHitFx();

  if (displayScore !== score) {
    const diff = score - displayScore;
    displayScore = Math.abs(diff) < 1 ? score : displayScore + diff * 0.3;
    const r = Math.round(displayScore);
    if (r !== shownScoreInt) { shownScoreInt = r; scoreEl.textContent = 'Score: ' + NUM_FMT.format(r); }
  }

  drawField(now, dt);

  accFx += dt; accBeat += dt;
  const ambT = songFx
    ? (fxLite() ? 80 : qRung >= 2 ? 60 : fxLight() ? 48 : qRung >= 1 ? 40 : 30)
    : (fxLite() ? 90 : qRung >= 2 ? 66 : fxLight() ? 58 : qRung >= 1 ? 52 : 46);
  if (performance.now() - playBeganAt < AMBIENT_DELAY_MS) { accFx = 0; accBeat = 0; }
  else if (accFx >= ambT) {
    const d = accFx; accFx = 0;
    if (songFx) songFxUpdate(d);
    else petals.update(d, getTier(combo));
  } else if (accBeat >= ambT) {
    const d = accBeat; accBeat = 0;
    updateBeat(now, d);
  }
}

// the song can end just as the game is paused; the result must still be saved
function finishSong() {
  if (mode !== 'playing' && mode !== 'paused' && mode !== 'countdown' && mode !== 'resuming') return;
  pauseOverlay.classList.remove('show');
  countdownEl.classList.remove('show');
  if (window.Shop) Shop.setCheerPaused(false);
  displayScore = score;
  showResults();
}
music.addEventListener('ended', finishSong);

buildMenu();
showMainMenu();

(function watchPlayMode() {
  let last = null;
  function sync() {
    const playing = game.style.display !== 'none';
    if (playing === last) return;
    last = playing;
    document.documentElement.classList.toggle('play-phone', playing);
    if (window.parent !== window) { try { window.parent.postMessage({ jeketi: 'play', on: playing }, '*'); } catch (e) {} }
  }
  new MutationObserver(sync).observe(game, { attributes: true, attributeFilter: ['style'] });
  sync();
})();