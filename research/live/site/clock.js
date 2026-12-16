(() => {
  'use strict';
  // Trusted clock: asks the server what time it is and then counts forward with
  // performance.now(), which does NOT change when the player edits the device
  // date, time or timezone. Daily resets happen at a FIXED timezone (WIB, UTC+7).
  const RESET_OFFSET_H = 7, RESET_LABEL = 'WIB';
  const SOURCES = ['/api/time', '/cdn-cgi/trace'];
  const TIMEOUT = 6000, RESYNC_MS = 10 * 60 * 1000, MIN_GAP = 20000;
  const LOCAL = location.protocol === 'file:' || /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname);

  let synced = false, anchorSrv = 0, anchorPerf = 0, lastSync = -1e9, inflight = null, dbgShift = 0;
  const pad = (n) => String(n).padStart(2, '0');

  async function probe(url) {
    const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), TIMEOUT);
    const t0 = performance.now();
    try {
      const r = await fetch(url + '?_=' + Date.now().toString(36) + Math.random().toString(36).slice(2),
        { cache: 'no-store', credentials: 'omit', signal: ctrl.signal });
      const t1 = performance.now();
      if (!r.ok) return null;
      const txt = await r.text();
      let srv = NaN;
      const m = /(?:^|\n)ts=(\d+(?:\.\d+)?)/.exec(txt);
      if (m) srv = parseFloat(m[1]) * 1000;
      else { try { srv = Number(JSON.parse(txt).t); } catch (e) {  } }
      if (!(srv > 1.7e12)) return null;
      return { srv: srv + (t1 - t0) / 2, perf: t1 };
    } catch (e) { return null; } finally { clearTimeout(to); }
  }

  function sync() {
    if (inflight) return inflight;
    inflight = (async () => {
      let got = null;
      for (const u of SOURCES) { got = await probe(u); if (got) break; }
      inflight = null;
      if (!got) return LOCAL;
      // a stale/replayed response must never move the clock backwards
      if (synced && got.srv < now() - 60000) return true;
      const first = !synced;
      anchorSrv = got.srv; anchorPerf = got.perf; synced = true; lastSync = performance.now();
      if (first) window.dispatchEvent(new CustomEvent('tt:ready'));
      return true;
    })();
    return inflight;
  }

  const ok = () => synced || LOCAL;
  function now() {
    if (synced) return anchorSrv + (performance.now() - anchorPerf);
    return LOCAL ? Date.now() + dbgShift * 864e5 : null;
  }
  const shifted = () => { const n = now(); return n == null ? null : n + RESET_OFFSET_H * 3600e3; };
  function dayKey() {
    const s = shifted(); if (s == null) return null;
    const d = new Date(s);
    return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate());
  }
  const dayNum = () => { const s = shifted(); return s == null ? null : Math.floor(s / 864e5); };
  const msToReset = () => { const s = shifted(); return s == null ? 0 : 864e5 - (s % 864e5); };
  // fresh server check, used right before anything that hands out a reward
  const verify = () => sync().then(() => synced || LOCAL);

  const soon = () => { if (!document.hidden && performance.now() - lastSync > MIN_GAP) sync(); };
  document.addEventListener('visibilitychange', soon);
  window.addEventListener('focus', soon);
  window.addEventListener('online', () => sync());
  setInterval(() => { if (!document.hidden) sync(); }, RESYNC_MS);
  sync();

  window.TT = {
    ok, now, dayKey, dayNum, msToReset, verify, sync, RESET_LABEL, isLocal: LOCAL,
    debugShift(n) { if (LOCAL) dbgShift += n; },
  };
})();
