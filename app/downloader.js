(() => {
  'use strict';
  if (!('serviceWorker' in navigator) || !window.caches || location.protocol === 'file:' || /[?&]nosw/.test(location.search)) return;
  if (!Array.isArray(window.SONGS)) return;

  const PACK_ID = 'p1';
  const STARTER_SONGS = ['ayo_senyumlah', 'wakaka_people', '12_seconds'];
  const UI_IMAGES = [
    'title.gif', 'play.webp', 'back.webp', 'pick-song.gif', 'shop.gif', 'my-cards.gif', 'cards-shop.gif',
    'exit.gif', 'finish.gif', 'game-over.gif', 'play-again.gif'
  ];
  const CARDS = [
    'anindya', 'aralie', 'bernadya', 'christy', 'cynthia', 'daisy', 'danella', 'delynn', 'dream_back', 'eli', 'elin',
    'ella', 'erine', 'feni_v2', 'fiony', 'freya', 'fritzy', 'gita', 'gracie', 'greesel', 'indah', 'jessi', 'kathrina',
    'kimmy', 'lana', 'levi', 'lia', 'lily', 'love_back', 'lulu', 'lyn', 'marsha', 'michie', 'muthe', 'nachia', 'nala',
    'nayla', 'oline', 'olla', 'oniel', 'passion_back', 'pia_v2', 'raisha', 'ribka', 'trisha'
  ];
  const STEP1_PARALLEL = 3;
  const MIN_FREE_MB = 120;
  // A single file is given up on (and retried) if no bytes arrive for this long.
  const STALL_MS = 20000;
  // These two names MUST match PACK and AUDIO in sw.js, so the service worker can serve what we store here.
  const PACK_CACHE = 'jeketi-pack-p3';
  const AUDIO_CACHE = 'jeketi-audio-v2';

  const FLAG = 'jeketi.pack.' + PACK_ID;
  const abs = (u) => new URL(u, document.baseURI).href;
  const uniq = (a) => Array.from(new Set(a));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const mb = (b) => (b / 1048576).toFixed(b < 10485760 ? 1 : 0);
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {  } }
  };
  const isAudio = (url) => /\.(mp3|ogg|m4a|aac|wav|opus|flac)$/i.test(new URL(url).pathname);
  const AUDIO_TYPES = { mp3: 'audio/mpeg', m4a: 'audio/mp4', mp4: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/ogg', flac: 'audio/flac' };
  const audioType = (url) => AUDIO_TYPES[new URL(url).pathname.split('.').pop().toLowerCase()] || '';
  const keyOf = (url) => { const u = new URL(url); return new Request(u.origin + u.pathname); };
  const baseName = (url) => { try { return decodeURIComponent(new URL(url).pathname.split('/').pop()); } catch (e) { return url; } };

  const starter = window.SONGS.filter((s) => STARTER_SONGS.indexOf(s.id) >= 0);
  const later = window.SONGS.filter((s) => STARTER_SONGS.indexOf(s.id) < 0);
  const songFiles = (s) => [s.chart && !Array.isArray(s.chart) ? s.chart : null, s.audio].filter(Boolean);

  const STEP1 = uniq([].concat(
    UI_IMAGES.map((n) => 'images/' + n),
    window.SONGS.map((s) => s.cover).filter(Boolean),
    CARDS.map((n) => 'images/cards/' + n + '.webp'),
    [].concat.apply([], starter.map(songFiles))
  )).map(abs);

  let ui = null;
  function css() {
    if (document.getElementById('dl-css')) return;
    const s = document.createElement('style');
    s.id = 'dl-css';
    s.textContent = [
      '#dl-screen{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;',
      'background:radial-gradient(ellipse at 50% 40%,#2f5a40 0%,#1d3a2a 55%,#16261c 100%);color:#f3ecd8;',
      'font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;transition:opacity .45s}',
      '#dl-screen.dl-out{opacity:0;pointer-events:none}',
      '#dl-card{width:min(88%,720px);text-align:center}',
      '#dl-title{font-size:clamp(26px,4.6vw,64px);font-weight:800;letter-spacing:.04em;margin:0 0 .25em}',
      '#dl-sub{font-size:clamp(16px,2.1vw,30px);opacity:.85;margin:0 0 1.4em;line-height:1.35}',
      '#dl-bar{height:clamp(14px,1.9vw,26px);border-radius:99px;background:rgba(0,0,0,.35);overflow:hidden;',
      'box-shadow:inset 0 0 0 2px rgba(243,236,216,.25)}',
      '#dl-fill{height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#e9c46a,#f4a261);transition:width .25s}',
      '#dl-info{font-size:clamp(14px,1.8vw,26px);margin-top:.9em;opacity:.9;font-variant-numeric:tabular-nums}',
      '#dl-fail{font-size:clamp(12px,1.3vw,20px);margin-top:.6em;opacity:.7;word-break:break-all}',
      '#dl-note{font-size:clamp(13px,1.5vw,22px);margin-top:1.6em;opacity:.65}',
      '#dl-btns{margin-top:1.4em;display:none;gap:14px;justify-content:center}',
      '#dl-btns button{font:inherit;font-weight:700;font-size:clamp(15px,1.9vw,26px);padding:.55em 1.3em;border-radius:99px;',
      'border:2px solid #f3ecd8;background:transparent;color:#f3ecd8;cursor:pointer}',
      '#dl-btns button.dl-main{background:#f3ecd8;color:#1d3a2a}',
    ].join('');
    document.head.appendChild(s);
  }
  function showScreen() {
    if (ui) return;
    css();
    const el = document.createElement('div');
    el.id = 'dl-screen';
    el.innerHTML =
      '<div id="dl-card"><h1 id="dl-title">JEKETI RHYTHM</h1>' +
      '<p id="dl-sub">Getting the game ready.<br>This only happens the first time.</p>' +
      '<div id="dl-bar"><div id="dl-fill"></div></div>' +
      '<div id="dl-info">Starting…</div>' +
      '<div id="dl-fail"></div>' +
      '<div id="dl-btns"><button class="dl-main" id="dl-retry">Try again</button><button id="dl-skip">Play anyway</button></div>' +
      '<div id="dl-note">Wi-Fi is recommended, but Mobile Data is sometimes faster.</div></div>';
    document.body.appendChild(el);
    ui = {
      el, fill: el.querySelector('#dl-fill'), info: el.querySelector('#dl-info'), sub: el.querySelector('#dl-sub'),
      fail: el.querySelector('#dl-fail'),
      btns: el.querySelector('#dl-btns'), retry: el.querySelector('#dl-retry'), skip: el.querySelector('#dl-skip')
    };
  }
  function hideScreen() {
    if (!ui) return;
    const el = ui.el; ui = null;
    el.classList.add('dl-out');
    setTimeout(() => el.remove(), 600);
  }
  function getSW() {
    return Promise.race([
      navigator.serviceWorker.ready.then((r) => r.active || navigator.serviceWorker.controller),
      sleep(10000).then(() => null)
    ]);
  }

  // ---- Everything below runs in the PAGE, not in the service worker. ----
  // iOS kills service workers after ~30s, which silently froze long downloads.
  // The page can write straight into the same Cache Storage the service worker reads from.
  async function isSaved(url) {
    try { return !!(await caches.match(keyOf(url))); } catch (e) { return false; }
  }
  async function missingOf(urls) {
    const missing = [];
    for (const url of urls) if (!(await isSaved(url))) missing.push(url);
    return missing;
  }

  async function download(url, ac) {
    const audio = isAudio(url);
    let timer = 0;
    const kick = () => { clearTimeout(timer); timer = setTimeout(() => ac.abort(), STALL_MS); };
    kick();
    try {
      const res = await fetch(url, audio ? { cache: 'no-store', signal: ac.signal } : { signal: ac.signal });
      if (!res.ok || res.status !== 200) return { ok: false, why: 'HTTP ' + res.status };
      const chunks = [];
      let got = 0;
      if (res.body && res.body.getReader) {
        const rd = res.body.getReader();
        for (;;) {
          const { done, value } = await rd.read();
          if (done) break;
          chunks.push(value); got += value.length;
          kick();
        }
      } else {
        const buf = await res.arrayBuffer();
        chunks.push(new Uint8Array(buf)); got = buf.byteLength;
      }
      const cl = Number(res.headers.get('content-length')) || 0;
      if (cl && !res.headers.get('content-encoding') && got !== cl) return { ok: false, why: 'incomplete' };
      const cache = await caches.open(audio ? AUDIO_CACHE : PACK_CACHE);
      await cache.put(keyOf(url), new Response(new Blob(chunks), {
        status: 200,
        headers: { 'Content-Type': (audio && audioType(url)) || res.headers.get('Content-Type') || (audio ? 'audio/mpeg' : 'application/octet-stream') }
      }));
      return { ok: true, bytes: got };
    } catch (e) {
      return { ok: false, why: ac.signal.aborted ? 'stalled' : String((e && e.message) || e) };
    } finally { clearTimeout(timer); }
  }

  async function fetchOne(url, guard) {
    let why = '';
    for (let i = 0; i < 3; i++) {
      if (await isSaved(url)) return { ok: true, bytes: 0 };
      const ac = new AbortController();
      let busyAbort = false, watch = 0;
      const stop = () => { busyAbort = true; ac.abort(); };
      if (guard) { watch = setInterval(() => { if (gameBusy()) stop(); }, 250); addEventListener('jeketi:busy', stop); }
      let r;
      try { r = await download(url, ac); }
      finally { if (guard) { clearInterval(watch); removeEventListener('jeketi:busy', stop); } }
      if (r.ok) return r;
      why = r.why || '';
      if (busyAbort) {
        while (gameBusy() || document.hidden) await sleep(1500);
        i--; continue;
      }
      if (navigator.onLine === false) await new Promise((res) => addEventListener('online', res, { once: true }));
      else if (i < 2) await sleep(1200 * (i + 1));
    }
    return { ok: false, why };
  }

  async function step1(visible) {
    let missing = await missingOf(STEP1);
    const total = STEP1.length;
    let done = total - missing.length, bytes = 0, failed = [], skipped = false;
    const paint = () => {
      if (visible && ui) {
        ui.fill.style.width = (total ? Math.round(done / total * 100) : 100) + '%';
        ui.info.textContent = done + ' / ' + total + ' files' + (bytes ? '  ·  ' + mb(bytes) + ' MB' : '');
      }
    };
    if (visible && ui) ui.skip.onclick = () => { skipped = true; hideScreen(); };
    for (;;) {
      const queue = missing.slice();
      failed = [];
      paint();
      const worker = async () => {
        while (queue.length) {
          const url = queue.shift();
          const r = await fetchOne(url);
          if (r.ok) { done++; bytes += r.bytes || 0; } else failed.push({ url, why: r.why });
          paint();
        }
      };
      await Promise.all(Array.from({ length: STEP1_PARALLEL }, worker));
      if (!failed.length || skipped) break;
      if (!visible) break;
      if (ui) {
        ui.sub.innerHTML = 'Some files did not download.<br>Check your connection.';
        ui.info.textContent = done + ' / ' + total + ' files';
        ui.fail.textContent = 'Failed: ' + failed.slice(0, 4).map((f) => baseName(f.url) + ' (' + f.why + ')').join(', ') + (failed.length > 4 ? ' +' + (failed.length - 4) + ' more' : '');
        ui.btns.style.display = 'flex';
        await new Promise((res) => {
          ui.retry.onclick = () => { ui.btns.style.display = 'none'; ui.fail.textContent = ''; ui.sub.innerHTML = 'Getting the game ready.<br>This only happens the first time.'; res(); };
          ui.skip.onclick = () => { skipped = true; hideScreen(); res(); };
        });
        if (skipped) break;
      }
      missing = failed.map((f) => f.url);
    }
    // Only remember "done" if everything really downloaded, so a skipped/failed first run tries again next time.
    if (!failed.length) store.set(FLAG, '1');
    hideScreen();
  }

  const gameBusy = () => { try { return typeof playBusy === 'function' ? playBusy() : (typeof mode !== 'undefined' && mode !== 'idle'); } catch (e) { return false; } };
  async function lowStorage() {
    try {
      const e = await navigator.storage.estimate();
      return !!(e && e.quota && (e.quota - (e.usage || 0)) < MIN_FREE_MB * 1048576);
    } catch (e) { return false; }
  }
  async function step2() {
    const c = navigator.connection;
    if (c && c.saveData) return;
    const songs = later.filter((s) => s.audio);
    const list = [].concat.apply([], songs.map(songFiles)).map(abs);
    const missing = new Set(await missingOf(list));
    const todo = songs.filter((s) => songFiles(s).some((f) => missing.has(abs(f))));
    if (!todo.length) return;
    for (const s of todo) {
      while (gameBusy() || document.hidden) await sleep(2500);
      if (await lowStorage()) return;
      let ok = true;
      for (const f of songFiles(s)) {
        const r = await fetchOne(abs(f), true);
        if (!r.ok) { ok = false; break; }
      }
      if (!ok) return;
    }
  }

  async function run() {
    const first = !store.get(FLAG);
    if (first) { showScreen(); }
    const sw = await getSW();
    if (!sw) { hideScreen(); return; }
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {  }
    await step1(first);
    await sleep(1500);
    await step2();
  }
  const start = () => run().catch(() => { hideScreen(); });
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);

  window.JeketiPack = { step1Files: STEP1.length, reset: () => { try { localStorage.removeItem(FLAG); } catch (e) {  } } };
})();
