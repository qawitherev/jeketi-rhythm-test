(() => {
  'use strict';

  const KEY = 'jeketi.shop';
  const COOLDOWN_MS = 24 * 3600 * 1000;
  const TIER_BONUS = [1, 2, 5, 9, 14];
  const CENTER_BONUS = [2, 4, 8, 14, 20];
  const OSHI_MULT = 1.5;
  const SONG_MATCH = 1;
  const TEAM_BONUS = { 3: 3, 4: 5, 5: 8 };
  const MAX_LINEUP = 12;
  const SONG_TEAM = { 'ayo senyumlah': null, 'wakaka people': 'dream', '12 seconds': 'love', 'dekat namun jauh': 'passion' };
  const norm = (x) => String(x || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  function songTeam(song) {
    if (!song) return null;
    if (song.team) return String(song.team).toLowerCase();
    for (const k of [song.title, song.id]) {
      const n = norm(k);
      if (n && Object.prototype.hasOwnProperty.call(SONG_TEAM, n)) return SONG_TEAM[n];
    }
    return null;
  }
  function songOnly(song) {
    if (!song || !Array.isArray(song.only) || !song.only.length) return null;
    const set = new Set();
    song.only.forEach(x => {
      const q = String(x).toLowerCase().trim();
      const m = everyone().find(mm => mm.id === q || mm.name.toLowerCase() === q);
      if (m) set.add(m.id);
    });
    return set.size ? set : null;
  }
  function slotCount(song) {
    const cap = Math.max(MAX_LINEUP, songGuests(song).length);
    const fixed = song && Math.floor(Number(song.slots));
    if (fixed > 0) return Math.min(cap, fixed);
    const only = songOnly(song);
    if (!only) return MAX_LINEUP;
    const ids = new Set(only);
    songGuests(song).forEach(g => ids.add(g));
    return Math.max(1, Math.min(cap, ids.size));
  }
  const PITY_A = 15;
  const SHOP_ORDER = ['daily', 'standard', 'premium', 'oshi'];
  const SALE = 0.52;
  const basePrice = (kind) => Packs.PACKS[kind].price;
  const priceOf = (kind) => { const p = basePrice(kind); return p > 0 ? Math.max(1, Math.round(p * SALE)) : 0; };
  const onSale = (kind) => SALE < 1 && basePrice(kind) > 0;

  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const snd = (name, ...a) => { try { window.SFX && SFX[name](...a); } catch (e) {  } };
  const fmt = (n) => Math.round(n).toLocaleString();

  let S = load();
  function load() {
    let o = {};
    try { o = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { o = {}; }
    return {
      firstDone: o.firstDone && typeof o.firstDone === 'object' ? o.firstDone : {},
      cd: o.cd && typeof o.cd === 'object' ? o.cd : {},
      pity: Math.max(0, parseInt(o.pity, 10) || 0),
      oshi: typeof o.oshi === 'string' ? o.oshi : null,
    };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {  } }

  const C = () => window.Cards;
  const GUEST_TIER = 4;
  const GUEST_LABEL = 'R';
  const GUESTS = {
    bernadya: { id: 'bernadya', name: 'Bernadya', team: 'Special', color: '#ff6ad5', front: 'images/cards/bernadya.webp', back: 'images/cards/love_back.webp', guest: true },
    tasya: { id: 'tasya', name: 'Tasya', caption: 'Tasya Tety', team: 'Special', color: '#ff6ad5', front: 'images/cards/tasya.webp', back: 'images/cards/love_back.webp', guest: true },
    pia: { id: 'pia', name: 'Pia', caption: 'Pia Meraleo', team: 'Special', color: '#ff6ad5', front: 'images/cards/pia_v2.webp', back: 'images/cards/love_back.webp', guest: true },
    kanaia: { id: 'kanaia', name: 'Kanaia', caption: 'Kanaia Asa', team: 'Special', color: '#ff6ad5', front: 'images/cards/kanaia.webp', back: 'images/cards/love_back.webp', guest: true },
    tana: { id: 'tana', name: 'Tana', caption: 'Tana Nona', team: 'Special', color: '#ff6ad5', front: 'images/cards/tana.webp', back: 'images/cards/love_back.webp', guest: true },
    shani: { id: 'shani', name: 'Shani', caption: 'Kak Ci Shani', team: 'Special', color: '#ff6ad5', front: 'images/cards/shani.webp', back: 'images/cards/love_back.webp', guest: true },
    sisca: { id: 'sisca', name: 'Sisca', caption: 'Phi Sisca', team: 'Special', color: '#ff6ad5', front: 'images/cards/sisca.webp', back: 'images/cards/love_back.webp', guest: true },
    melody: { id: 'melody', name: 'Melody', label: 'GM', team: 'Special', color: '#ff6ad5', front: 'images/cards/melody.webp', back: 'images/cards/love_back.webp', guest: true },
    yona: { id: 'yona', name: 'Yona', team: 'Special', color: '#ff6ad5', front: 'images/cards/yona.webp', back: 'images/cards/love_back.webp', guest: true },
    zee: { id: 'zee', name: 'Zee', team: 'Special', color: '#ff6ad5', front: 'images/cards/zee.webp', back: 'images/cards/love_back.webp', guest: true },
    haruka: { id: 'haruka', name: 'Haruka', team: 'Special', color: '#ff6ad5', front: 'images/cards/haruka.webp', back: 'images/cards/love_back.webp', guest: true },
    vienny: { id: 'vienny', name: 'Vienny', team: 'Special', color: '#ff6ad5', front: 'images/cards/vienny.webp', back: 'images/cards/love_back.webp', guest: true },
    djtaz: { id: 'djtaz', name: 'DJ Taz', team: 'Special', color: '#ff6ad5', front: 'images/cards/djtaz.webp', back: 'images/cards/love_back.webp', guest: true },
    mystery: { id: 'mystery', name: '???', label: '???', team: 'Special', color: '#ff6ad5', front: '', back: 'images/cards/love_back.webp', guest: true, secret: true },
  };
  ['ekin', 'jemima', 'intan', 'virgi', 'bella', 'rilly', 'maxine', 'giaa', 'sona', 'mikaela', 'maira', 'carissa', 'fahira', 'ralyne', 'heidi', 'fera', 'rara', 'jazzy'].forEach(id => {
    GUESTS[id] = { id, name: id.charAt(0).toUpperCase() + id.slice(1), label: 'T', team: 'Special', color: '#ff7ab8', front: 'images/cards/' + id + '.webp', back: 'images/cards/love_back.webp', guest: true, trainee: true, tier: 4, bonus: TIER_BONUS[4], center: CENTER_BONUS[4] };
  });
  const GUEST_BONUS = 25;
  const SECRET_LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 1 1 6 0v3H9z"/></svg>';
  GUESTS.melody.bonus = 48;
  const guestBonus = (id) => (GUESTS[id] ? (GUESTS[id].bonus != null ? GUESTS[id].bonus : GUEST_BONUS) : 0);
  const guestCenter = (id) => (GUESTS[id] && GUESTS[id].center != null ? GUESTS[id].center : guestBonus(id));
  const guestLabel = (id) => (GUESTS[id] ? (GUESTS[id].label || GUEST_LABEL) : '');
  const member = (id) => GUESTS[id] || C().memberOf(id);
  const everyone = () => C().MEMBERS.concat(Object.keys(GUESTS).map(k => GUESTS[k]));
  const bestT = (id) => (GUESTS[id] ? (GUESTS[id].tier != null ? GUESTS[id].tier : GUEST_TIER) : C().best(id));
  function mkCard(id, ti) {
    const m = member(id), el = C().makeCard(m, C().TIERS[ti], true);
    if (m.guest) { const b = el.querySelector('.tc-badge'); if (b) { const lb = m.label || GUEST_LABEL; b.textContent = lb; b.dataset.t = lb; } }
    if (m.trainee) el.classList.add('trainee');
    if (m.secret) {
      el.classList.add('secret');
      el.querySelectorAll('.sp').forEach(x => x.remove());
      el.querySelectorAll('.tc-front img').forEach(x => x.remove());
      const art = el.querySelector('.tc-front .tc-art');
      if (art) art.insertAdjacentHTML('beforeend', '<div class="tc-lock">' + SECRET_LOCK + '</div>');
    }
    return el;
  }
  function songGuests(song) {
    if (!song) return [];
    const raw = [].concat(Array.isArray(song.only) ? song.only : [], song.guest || []);
    const out = [];
    raw.forEach(x => { const q = String(x).toLowerCase().trim(); if (GUESTS[q] && out.indexOf(q) < 0) out.push(q); });
    return out;
  }

  const getOshi = () => (S.oshi && member(S.oshi) ? S.oshi : null);
  function setOshi(id) { S.oshi = id && member(id) ? id : null; save(); changed(); }

  const timeOk = () => !!(window.TT && TT.ok());
  const now = () => (timeOk() ? TT.now() : Date.now());
  function cooldownLeft(kind) {
    const t = S.cd[kind] || 0;
    return Math.max(0, Math.min(t - now(), COOLDOWN_MS));
  }
  function packStatus(kind) {
    const P = Packs.PACKS[kind];
    const left = kind === 'daily' ? cooldownLeft(kind) : 0;
    const first = !S.firstDone[kind];
    const price = priceOf(kind);
    const free = price === 0 || (first && kind === 'daily');
    const st = { kind, price, free, first, left, ok: false, reason: '' };
    if (kind === 'daily' && !timeOk()) { st.wait = true; st.reason = 'Connecting to server'; return st; }
    if (P.oshi && !getOshi()) { st.needsOshi = true; st.reason = 'Pick an oshi first'; return st; }
    if (left > 0) { st.reason = 'locked'; return st; }
    if (!free && Points.get() < price) { st.reason = 'Not enough Points'; return st; }
    st.ok = true;
    return st;
  }
  function pityA() { return S.pity >= PITY_A - 1; }
  function noteResult(hasA) { S.pity = hasA ? 0 : S.pity + 1; save(); }
  const tierBonus = (ti) => TIER_BONUS[ti] || 0;

  function openPack(kind) {
    const st = packStatus(kind);
    if (!st.ok) return false;
    const P = Packs.PACKS[kind];
    if (!st.free && !Points.spend(st.price)) return false;
    const before = { fd: S.firstDone[kind], cd: S.cd[kind], pity: S.pity };
    S.firstDone[kind] = 1;
    if (kind === 'daily') S.cd[kind] = now() + COOLDOWN_MS;
    save();
    const drops = Packs.open(kind);
    if (!drops) {
      if (!st.free) Points.add(st.price);
      if (before.fd) S.firstDone[kind] = before.fd; else delete S.firstDone[kind];
      if (before.cd) S.cd[kind] = before.cd; else delete S.cd[kind];
      S.pity = before.pity;
      save();
      return false;
    }
    return true;
  }
  const anyReady = () => SHOP_ORDER.some(k => { const s = packStatus(k); return s.ok && s.free; });

  function songSet(song) {
    const set = new Set();
    if (song && Array.isArray(song.members)) {
      song.members.forEach(x => {
        const q = String(x).toLowerCase();
        const m = everyone().find(mm => mm.id === q || mm.name.toLowerCase() === q);
        if (m) set.add(m.id);
      });
    }
    return set;
  }
  function calc(ids, song, centerId) {
    const oshi = getOshi(), set = songSet(song);
    const slots = Math.max(1, slotCount(song)), f = MAX_LINEUP / slots;
    let cards = 0, oshiExtra = 0, match = 0;
    const teams = {};
    ids.forEach(id => {
      const t = bestT(id);
      if (t < 0) return;
      const base = GUESTS[id] ? guestBonus(id) : TIER_BONUS[t];
      cards += base;
      if (id === oshi) oshiExtra += base * (OSHI_MULT - 1);
      if (set.has(id)) match += SONG_MATCH;
      const mm = member(id);
      if (!mm.guest) teams[mm.team] = (teams[mm.team] || 0) + 1;
    });
    let teamId = null, teamN = 0;
    Object.keys(teams).forEach(k => { if (teams[k] > teamN) { teamN = teams[k]; teamId = k; } });
    const teamEq = (slots < MAX_LINEUP && teamN >= 2) ? teamN * f : (slots < MAX_LINEUP ? 0 : teamN);
    const teamPct = teamEq >= 5 ? TEAM_BONUS[5] : (TEAM_BONUS[Math.floor(teamEq)] || 0);
    const r = (v) => Math.round(v * 10) / 10;
    const ctr = (centerId && ids.indexOf(centerId) >= 0 && bestT(centerId) >= 0) ? (GUESTS[centerId] ? guestCenter(centerId) : (CENTER_BONUS[bestT(centerId)] || 0)) : 0;
    cards *= f; oshiExtra *= f; match *= f;
    const total = cards + oshiExtra + match + teamPct + ctr;
    return { cards: r(cards), oshiExtra: r(oshiExtra), match: r(match), team: { id: teamId, n: teamN, pct: teamPct }, center: r(ctr), total: r(total) };
  }
  let rollKeys = new Map();
  const rollKey = (id) => { let k = rollKeys.get(id); if (k === undefined) { k = Math.random(); rollKeys.set(id, k); } return k; };
  function rerollSquad() { rollKeys = new Map(); }
  function autoLineup(song) {
    const oshi = getOshi(), team = songTeam(song), only = songOnly(song);
    const guests = songGuests(song);
    const owned = Array.from(new Set(C().ownedIds()))
      .filter(id => C().memberOf(id) && C().best(id) >= 0 && (!team || member(id).team.toLowerCase() === team) && (!only || only.has(id)))
      .sort((a, b) => (C().best(b) - C().best(a)) || ((b === oshi) - (a === oshi)) || (rollKey(a) - rollKey(b)))
      .slice(0, slotCount(song) - guests.length);
    return guests.concat(owned);
  }

  let centerPick = null;
  let cpick = null;
  const songKey = (s) => (s && (s.id || s.title)) || '';
  const centerOf = (song, ids) => (centerPick && centerPick.song === songKey(song) && ids.indexOf(centerPick.id) >= 0 ? centerPick.id : null);
  let run = { mult: 1, bonus: 0, cards: [] };
  function beginRun(song) {
    const ids = song ? autoLineup(song) : [];
    const center = centerOf(song, ids);
    const b = calc(ids, song, center);
    const oshi = getOshi();
    run = { mult: 1 + b.total / 100, bonus: b.total, center, breakdown: b, cards: ids.map(id => ({ id, tier: bestT(id), oshi: id === oshi, center: id === center })) };
    showHud(run);
    return run;
  }
  const getRun = () => run;

  const listeners = [];
  function changed() { listeners.forEach(f => { try { f(); } catch (e) {  } }); refreshBadges(); try { sqCache.clear(); sqSig = ''; renderSquad(); warmSquad(); } catch (e) {  } }
  window.addEventListener('cards:change', changed);

  const root = h('div', 'shop-root');
  document.body.appendChild(root);
  let openName = null;

  function mkScreen(name, title) {
    const el = h('div', 'sh-screen sh-' + name);
    el.id = name + '-screen';
    const titleHTML = name === 'shop'
      ? '<div class="sh-title has-img"><img class="sh-title-img" src="images/shop.gif" alt="' + title + '" onerror="this.replaceWith(document.createTextNode(this.alt))"></div>'
      : '<div class="sh-title">' + title + '</div>';
    el.innerHTML = '<div class="sh-head"><button class="sh-back gif-btn" type="button" aria-label="Back"><span class="back-pill">BACK</span></button>' + titleHTML + '<div class="sh-pts"></div></div><div class="sh-body"></div>';
    root.appendChild(el);
    el.querySelector('.sh-back').addEventListener('click', () => { hide(); if (typeof showSongSelect === 'function') showSongSelect(); });
    return { el, body: el.querySelector('.sh-body'), pts: el.querySelector('.sh-pts') };
  }
  function refreshPts(scr) { scr.pts.innerHTML = window.Points ? Points.chipHTML() : ''; }
  window.addEventListener('points:change', () => { if (openName === 'shop') refreshPts(shop); refreshBadges(); });

  function modal(inner) {
    const m = h('div', 'sh-modal');
    const box = h('div', 'sh-mbox');
    box.appendChild(inner);
    const x = h('button', 'sh-mx', '×');
    box.appendChild(x);
    m.appendChild(box);
    document.body.appendChild(m);
    requestAnimationFrame(() => m.classList.add('in'));
    const close = () => { m.classList.remove('in'); setTimeout(() => m.remove(), 180); };
    x.addEventListener('click', close);
    m.addEventListener('click', (e) => { if (e.target === m) close(); });
    return { close };
  }

  function show(name) {
    const menu = $('menu-screen'), main = $('main-menu-screen');
    if (typeof stopPreview === 'function') stopPreview();
    if (window.Cards) Cards.hideScreen();
    if (menu) menu.style.display = 'none';
    if (main) main.style.display = 'none';
    root.querySelectorAll('.sh-screen').forEach(el => el.classList.toggle('show', el.classList.contains('sh-' + name)));
    openName = name;
  }
  function hide() {
    root.querySelectorAll('.sh-screen').forEach(el => el.classList.remove('show'));
    openName = null;
    clearInterval(tick); tick = 0;
  }

  const shop = mkScreen('shop', 'CARD SHOP');
  shop.body.innerHTML = '<div class="sh-row"></div><div class="sh-foot"><button class="sh-odds" type="button">ODDS &amp; RULES</button></div>';
  const row = shop.body.querySelector('.sh-row');
  let tick = 0;

  function packArt(kind) {
    const P = Packs.PACKS[kind];
    const d = h('div', 'shp');
    d.style.setProperty('--p1', P.p1); d.style.setProperty('--p2', P.p2); d.style.setProperty('--ac', P.accent);
    d.innerHTML = '<i class="shp-crimp"></i><div class="shp-emb">' + P.emblem + '</div><div class="shp-nm">' + esc(P.name.replace(' Pack', '')) + '</div><div class="shp-ct">5 cards</div><i class="shp-gloss"></i><i class="shp-crimp b"></i>';
    return d;
  }
  const mmss = (ms) => { const s = Math.ceil(ms / 1000); return [Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60].map(v => String(v).padStart(2, '0')).join(':'); };

  function renderShop() {
    refreshPts(shop);
    row.innerHTML = '';
    SHOP_ORDER.forEach(kind => {
      const P = Packs.PACKS[kind], st = packStatus(kind);
      const t = h('div', 'sh-tile' + (st.left > 0 ? ' locked' : '') + ' k-' + kind);
      t.dataset.kind = kind;
      const art = h('div', 'sh-art');
      art.appendChild(packArt(kind));
      if (st.ok && st.free) art.appendChild(h('div', 'sh-ribbon', st.first && P.price ? 'FIRST TIME FREE' : 'FREE'));
      else if (onSale(kind)) art.appendChild(h('div', 'sh-ribbon sale', Math.round((1 - SALE) * 100) + '% OFF'));
      if (st.left > 0) art.appendChild(h('div', 'sh-lock', '🔒'));
      t.appendChild(art);
      t.appendChild(h('div', 'sh-name', esc(P.name)));
      t.appendChild(h('div', 'sh-sub', esc(kind === 'oshi' && getOshi() ? 'Boosted chance of ' + member(getOshi()).name : P.sub)));
      const b = h('button', 'sh-btn');
      const info = h('div', 'sh-timer');
      if (st.wait) { b.textContent = 'CONNECTING…'; b.disabled = true; info.textContent = 'Needs internet'; }
      else if (st.needsOshi) { b.textContent = 'PICK OSHI'; b.classList.add('alt'); }
      else if (st.left > 0) { b.textContent = 'LOCKED'; b.disabled = true; info.textContent = mmss(st.left); }
      else if (st.free) { b.textContent = 'OPEN · FREE'; b.classList.add('gold'); }
      else if (st.ok) { b.innerHTML = 'OPEN · ' + (onSale(kind) ? '<s class="sh-was">' + fmt(basePrice(kind)) + '</s> ' : '') + fmt(st.price) + ' <small>Point</small>'; }
      else { b.innerHTML = (onSale(kind) ? '<s class="sh-was">' + fmt(basePrice(kind)) + '</s> ' : '') + fmt(st.price) + ' <small>Point</small>'; b.disabled = true; info.textContent = 'Need ' + fmt(st.price - Points.get()) + ' more'; }
      b.addEventListener('click', () => onPack(kind));
      art.addEventListener('click', () => { if (!b.disabled) onPack(kind); });
      t.appendChild(b); t.appendChild(info);
      row.appendChild(t);
    });
  }
  function onPack(kind) {
    const st = packStatus(kind);
    if (st.needsOshi) { pickOshi(() => renderShop()); return; }
    if (!st.ok) { snd('locked'); return; }
    if (kind === 'daily') { verifyThen(kind); return; }
    openPack(kind);
  }
  let verifying = false;
  function verifyThen(kind) {
    if (verifying) return;
    verifying = true;
    Promise.resolve(window.TT ? TT.verify() : false).then(live => {
      verifying = false;
      if (live && packStatus(kind).ok) { openPack(kind); return; }
      snd('locked');
      const el = row.querySelector('.sh-tile.k-' + kind + ' .sh-timer');
      if (el) el.textContent = live ? 'Not ready yet' : 'Could not verify time';
    });
  }
  window.addEventListener('packs:closed', () => { if (openName === 'shop') renderShop(); changed(); });
  window.addEventListener('tt:ready', () => { if (openName === 'shop') renderShop(); changed(); });

  function tickShop() {
    if (openName !== 'shop') return;
    let again = false;
    row.querySelectorAll('.sh-tile.locked').forEach(t => {
      const left = cooldownLeft(t.dataset.kind);
      if (left <= 0) again = true; else t.querySelector('.sh-timer').textContent = mmss(left);
    });
    if (again) renderShop();
  }

  shop.body.querySelector('.sh-odds').addEventListener('click', () => {
    const b = h('div', 'sh-odds-box');
    let html = '<h3>ODDS &amp; RULES</h3><table><tr><th>Pack</th><th>Price</th><th>C</th><th>B</th><th>A</th><th>Guarantee</th></tr>';
    SHOP_ORDER.forEach(k => {
      const P = Packs.PACKS[k], sum = P.odds.C + P.odds.B + P.odds.A;
      html += '<tr><td>' + esc(P.name.replace(' Pack', '')) + '</td><td>' + (P.price ? (onSale(k) ? '<s>' + fmt(P.price) + '</s> ' : '') + fmt(priceOf(k)) : 'FREE') + '</td><td>' + Math.round(P.odds.C / sum * 100) + '%</td><td>' + Math.round(P.odds.B / sum * 100) + '%</td><td>' + Math.round(P.odds.A / sum * 100) + '%</td><td>' + P.minBest + '+</td></tr>';
    });
    html += '</table><ul><li>The <b>Daily Pack</b> is ' + (Packs.PACKS.daily.price ? 'free the first time you open it' : 'free') + '. All other packs cost Points.</li><li>Only the <b>Daily Pack</b> is locked for 24 hours after opening. Every other pack can be opened again right away.</li><li>Packs only hold C, B and A cards. <b>Combine</b> cards of the same member and tier to rank up: ' + C().COMBINE_NEED.map((n, i) => n + '× ' + C().TIERS[i].id + ' → ' + C().TIERS[i + 1].id).join(', ') + ' (S and SS come only from combining).</li><li>Oshi Pack: each card has a ' + Math.round(Packs.PACKS.oshi.oshi * 100) + '% chance to be your oshi.</li><li>Pity: ' + (PITY_A - 1) + ' packs in a row without an A card, and the next one has one.</li></ul>';
    b.innerHTML = html;
    modal(b);
  });

  function pickOshi(done) {
    if (document.querySelector('.oshi-pick')) return;
    const ov = h('div', 'oshi-pick');
    ov.innerHTML =
      '<div class="op-bg"></div><div class="op-fx"></div>' +
      '<div class="op-top"><div class="op-title"><span>♥</span> Who is your oshi?</div><div class="op-filters"></div></div>' +
      '<div class="op-main"><button class="op-arrow l" type="button" aria-label="Previous">◀</button><div class="op-car"></div><button class="op-arrow r" type="button" aria-label="Next">▶</button>' +
      '<div class="op-side"><div class="op-count"></div><div class="op-name"></div><div class="op-team"></div><div class="op-hint">Swipe to browse.<br>Oshi card gets a bigger score bonus.</div><button class="sh-btn gold op-ok" type="button">♥ THIS IS MY OSHI</button></div></div>';
    document.body.appendChild(ov);
    const car = ov.querySelector('.op-car'), fil = ov.querySelector('.op-filters'), nameEl = ov.querySelector('.op-name'),
      teamEl = ov.querySelector('.op-team'), countEl = ov.querySelector('.op-count'), ok = ov.querySelector('.op-ok'), fx = ov.querySelector('.op-fx');
    let list = [], idx = 0, filter = 'all', done_ = false, dragMoved = false;
    const els = new Map();

    for (let i = 0; i < 7; i++) fx.appendChild(h('i', '', '♥'));
    fx.querySelectorAll('i').forEach((el, i) => { el.style.left = (8 + i * 14) + '%'; el.style.animationDelay = (-i * 1.7) + 's'; el.style.fontSize = (12 + (i % 3) * 7) + 'px'; });

    const FAN = 4;
    const layout = () => {
      const on = new Set();
      list.forEach((m, i) => {
        const el = els.get(m.id);
        if (!el) return;
        on.add(m.id);
        const d = i - idx, a = Math.abs(d), sgn = d < 0 ? -1 : 1, k = Math.min(a, FAN + 1);
        const x = a === 0 ? 0 : sgn * (.40 + (k - 1) * .18);
        const sc = a === 0 ? 1 : .88 - Math.min(k, 4) * .015;
        el.style.transform = 'translateX(calc(var(--pw) * ' + x + ')) rotate(' + (sgn * k * 6) + 'deg) scale(' + sc + ')';
        el.style.zIndex = 1000 - a;
        el.classList.toggle('sel', a === 0);
        el.classList.toggle('far', a > FAN);
      });
      els.forEach((el, id) => { if (!on.has(id)) { el.classList.add('far'); el.classList.remove('sel'); } });
    };
    const fitName = () => {
      nameEl.style.fontSize = '';
      const box = nameEl.parentNode, cs = getComputedStyle(box), avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      let fs = parseFloat(getComputedStyle(nameEl).fontSize), guard = 0;
      while (avail > 0 && nameEl.scrollWidth > avail && fs > 14 && guard++ < 50) { fs -= 2; nameEl.style.fontSize = fs + 'px'; }
    };
    const paint = (sound) => {
      layout();
      const m = list[idx];
      if (!m) return;
      ov.style.setProperty('--tc', m.color);
      nameEl.textContent = m.name;
      fitName();
      teamEl.innerHTML = '<span>Team ' + esc(m.team) + '</span>';
      countEl.textContent = (idx + 1) + ' / ' + list.length;
      nameEl.classList.remove('pop'); void nameEl.offsetWidth; nameEl.classList.add('pop');
      if (sound) snd('hover');
    };
    const goTo = (i, silent) => {
      i = Math.max(0, Math.min(list.length - 1, i));
      if (i === idx && !silent) return;
      idx = i; paint(!silent);
    };
    let down = false, dragging = false, dragX = 0, dragIdx = 0, wheelAt = 0;
    car.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      down = true; dragging = false; dragMoved = false; dragX = e.clientX; dragIdx = idx;
    });
    car.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - dragX;
      if (!dragging) {
        if (Math.abs(dx) < 8) return;
        dragging = true; dragMoved = true;
        try { car.setPointerCapture(e.pointerId); } catch (er) {  }
      }
      const first = car.firstElementChild, step = Math.max(30, (first ? first.offsetWidth : 200) * .28);
      goTo(dragIdx - Math.round(dx / step));
    });
    const endDrag = () => { down = false; dragging = false; setTimeout(() => { dragMoved = false; }, 0); };
    car.addEventListener('pointerup', endDrag);
    car.addEventListener('pointercancel', endDrag);
    car.addEventListener('wheel', (e) => {
      e.preventDefault();
      const t = performance.now(), d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (t - wheelAt < 80 || Math.abs(d) < 4) return;
      wheelAt = t; goTo(idx + (d > 0 ? 1 : -1));
    }, { passive: false });
    ov.querySelector('.op-arrow.l').addEventListener('click', () => goTo(idx - 1));
    ov.querySelector('.op-arrow.r').addEventListener('click', () => goTo(idx + 1));
    const onKey = (e) => {
      if (!ov.isConnected) return;
      if (confirmEl) {
        e.preventDefault(); e.stopPropagation();
        if (e.code === 'Enter') confirmEl.querySelector('.oc-yes').click();
        else if (e.code === 'Escape') confirmEl.querySelector('.oc-no').click();
        return;
      }
      if (e.code === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); goTo(idx - 1); }
      else if (e.code === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); goTo(idx + 1); }
      else if (e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); ok.click(); }
    };
    window.addEventListener('keydown', onKey, true);

    const makeItem = (m) => {
      const c = h('div', 'op-item far'); c.style.setProperty('--tc', m.color);
      const pic = h('div', 'op-pic');
      const im = new Image(); im.alt = m.name; im.draggable = false; im.decoding = 'async';
      im.onerror = () => im.replaceWith(h('div', 'op-ph', '<b>' + esc(m.name) + '</b><small>Team ' + esc(m.team) + '</small>'));
      im.src = m.front;
      pic.appendChild(im);
      c.appendChild(pic);
      c.addEventListener('click', () => { if (dragMoved) return; const i = list.findIndex(x => x.id === m.id); if (i >= 0 && i !== idx) goTo(i); });
      return c;
    };
    const build = (keepId) => {
      const cur = keepId || (list[idx] && list[idx].id) || getOshi();
      list = C().MEMBERS.filter(m => filter === 'all' || m.team === filter);
      list.sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
      if (!els.size) {
        const frag = document.createDocumentFragment();
        C().MEMBERS.forEach(m => { const c = makeItem(m); els.set(m.id, c); frag.appendChild(c); });
        car.appendChild(frag);
      }
      fil.innerHTML = '';
      [['all', 'ALL']].concat(C().TEAMS.map(t => [t.id, t.id.toUpperCase()])).forEach(([k, label]) => {
        const b = h('button', filter === k ? 'on' : '', label); b.type = 'button';
        b.addEventListener('click', () => { if (filter === k) return; filter = k; build(); });
        fil.appendChild(b);
      });
      const at = Math.max(0, list.findIndex(m => m.id === cur));
      car.classList.add('snap');
      goTo(at, true);
      void car.offsetWidth;
      car.classList.remove('snap');
    };

    let confirmEl = null;
    const closeConfirm = () => { if (confirmEl) { confirmEl.remove(); confirmEl = null; } };
    ok.addEventListener('click', () => {
      const m = list[idx];
      if (!m || done_ || confirmEl) return;
      confirmEl = h('div', 'oshi-confirm');
      confirmEl.innerHTML =
        '<div class="oc-box" role="dialog" aria-modal="true"><div class="oc-title">PICK <b>' + esc(m.name.toUpperCase()) + '</b> AS YOUR OSHI?</div>' +
        '<div class="oc-btns"><button type="button" class="sh-btn gold oc-yes">YES</button><button type="button" class="sh-btn alt oc-no">NO</button></div></div>';
      confirmEl.querySelector('.oc-yes').addEventListener('click', () => { closeConfirm(); choose(m); });
      confirmEl.querySelector('.oc-no').addEventListener('click', closeConfirm);
      confirmEl.addEventListener('click', (e) => { if (e.target === confirmEl) closeConfirm(); });
      document.body.appendChild(confirmEl);
      const tt = confirmEl.querySelector('.oc-title'), bx = confirmEl.querySelector('.oc-box');
      const avail = bx.clientWidth - parseFloat(getComputedStyle(bx).paddingLeft) - parseFloat(getComputedStyle(bx).paddingRight);
      let fs = parseFloat(getComputedStyle(tt).fontSize), guard = 0;
      while (avail > 0 && tt.scrollWidth > avail && fs > 10 && guard++ < 60) { fs -= 1; tt.style.fontSize = fs + 'px'; }
      snd('hover');
      confirmEl.querySelector('.oc-yes').focus({ preventScroll: true });
    });
    const choose = (m) => {
      if (done_) return;
      done_ = true;
      setOshi(m.id); snd('fanfare');
      try { if (navigator.vibrate) navigator.vibrate([20, 30, 60]); } catch (e) {  }
      const sel = els.get(m.id);
      if (sel) {
        const r = sel.getBoundingClientRect();
        for (let i = 0; i < 14; i++) {
          const hh = h('i', 'op-burst', '♥');
          hh.style.left = (r.left + r.width / 2) + 'px'; hh.style.top = (r.top + r.height * .55) + 'px';
          hh.style.fontSize = (14 + Math.random() * 18) + 'px';
          ov.appendChild(hh);
          const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 150;
          hh.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d - 40}px)) scale(1)`, opacity: 0 }], { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => hh.remove();
        }
      }
      ov.classList.add('chosen');
      setTimeout(() => {
        window.removeEventListener('keydown', onKey, true);
        ov.classList.add('out'); setTimeout(() => ov.remove(), 280);
        if (done) done();
      }, 750);
    };
    build();
  }

  let curSong = null;
  const sqBar = h('div', 'sq-bar');
  sqBar.id = 'squad-bar';
  sqBar.innerHTML = '<div class="sq-best"></div><div class="sq-main"><div class="sq-cap"></div><div class="sq-grid"></div></div><div class="sq-tag"></div>';
  document.body.appendChild(sqBar);
  const SG_LEFT = '25vw';
  const SG_PEEK = 'clamp(70px, 25vh, 300px)';
  let sqGirlBad = false;
  const sqGirl = document.createElement('img');
  sqGirl.id = 'squad-girl';
  sqGirl.alt = '';
  sqGirl.draggable = false;
  sqGirl.style.cssText = 'position:fixed;z-index:39;display:none;max-width:none;width:auto;pointer-events:none;user-select:none;-webkit-user-select:none;' +
    'left:' + SG_LEFT + ';height:calc(' + SG_PEEK + ' * 1.2);bottom:calc(var(--sq-h, 0px) - ' + SG_PEEK + ' * .2);';
  sqGirl.onerror = () => { sqGirlBad = true; sqGirl.style.display = 'none'; };
  sqGirl.src = 'images/nata.png';
  { const m = $('menu-screen'); if (m && m.parentNode) m.parentNode.insertBefore(sqGirl, m); else document.body.appendChild(sqGirl); }
  function showSqGirl(on) {
    sqGirl.style.display = on && !sqGirlBad ? 'block' : 'none';
    if (on && !sqGirlBad && sqGirl.animate && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      sqGirl.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 350, easing: 'cubic-bezier(.2, 1.2, .4, 1)' });
    }
  }
  const sqBest = sqBar.querySelector('.sq-best'), sqGrid = sqBar.querySelector('.sq-grid'), sqTag = sqBar.querySelector('.sq-tag'), sqCap = sqBar.querySelector('.sq-cap');

  let sqCache = new Map(), sqSig = '', sqCapHTML = '', sqTagHTML = '', sqTimer = 0;
  function sqCardEl(id) {
    const ti = bestT(id), key = id + ':' + ti;
    let el = sqCache.get(key);
    if (!el) {
      el = mkCard(id, ti);
      el.style.setProperty('--cw', 'var(--sq-cw)');
      el.style.pointerEvents = 'none';
      el.classList.add('flat');
      const bk = el.querySelector('.tc-back'); if (bk) bk.remove();
      sqCache.set(key, el);
    }
    return el;
  }
  const idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 900 }) : setTimeout(f, 150));
  function warmSquad() {
    if (!window.Cards || !C().ownedIds) return;
    const q = C().ownedIds().slice();
    const step = (dl) => {
      if (!sqOn) return;
      let n = 0;
      while (q.length && n < 3 && (!dl || !dl.timeRemaining || dl.timeRemaining() > 4)) {
        try { sqCardEl(q.shift()).querySelectorAll('img').forEach(im => { if (im.decode) im.decode().catch(() => {}); }); } catch (e) {  }
        n++;
      }
      if (q.length) idle(step);
    };
    idle(step);
  }
  function renderSquad() {
    if (!window.Cards || !C().MEMBERS) return;
    const ids = autoLineup(curSong), slots = slotCount(curSong), oshi = getOshi(), set = songSet(curSong), tm = songTeam(curSong), on = songOnly(curSong), gn = songGuests(curSong).map(g => (GUESTS[g].caption || GUESTS[g].name).toUpperCase()), bo = calc(ids, curSong);
    const sig = [ids.map(id => id + ':' + bestT(id)).join(','), oshi || '', ids.filter(id => set.has(id)).join(','), tm || '', on ? 'only' : '', slots].join('|');
    if (sig !== sqSig || !sqGrid.firstChild) {
      sqSig = sig;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < slots; i++) {
        const id = ids[i];
        const cell = h('div', 'sq-cell');
        let ok = false;
        if (id) {
          try {
            cell.appendChild(sqCardEl(id));
            if (set.has(id) || id === oshi) cell.insertAdjacentHTML('beforeend', '<span class="sq-fl">' + (set.has(id) ? '<u>♪</u>' : '') + (id === oshi ? '<u class="h">♥</u>' : '') + '</span>');
            ok = true;
          } catch (e) {  }
        }
        if (ok) cell.dataset.m = id;
        if (!ok) { cell.classList.add('empty'); cell.innerHTML = '<div class="sq-blank"><span>🔒</span></div>'; }
        frag.appendChild(cell);
      }
      sqGrid.replaceChildren(frag);
    }
    sqBar.style.setProperty('--sq-n', slots);
    const tmName = tm ? tm.toUpperCase() : '';
    const duet = !!(curSong && curSong.duet) && gn.length > 0;
    const gtxt = gn.length > 3 ? gn.length + ' GUESTS' : gn.join(' & ');
    const allGuests = !!on && gn.length > 0 && gn.length === on.size;
    const capHTML = esc((curSong && curSong.words && curSong.words.equipped) || 'HIGHEST CARDS EQUIPPED') + (duet ? ' <em>· DUET WITH ' + esc(gtxt) + '</em>' : allGuests ? ' <em>· ' + esc(songGuests(curSong).every(g => GUESTS[g].trainee) ? 'TRAINEE MEMBERS' : gn.length > 3 ? gn.length + ' SPECIAL GUESTS' : 'GUESTS ' + gtxt) + '</em>' : on ? ' <em>· ' + esc((curSong.words && curSong.words.chosen) || 'CHOSEN MEMBERS') + (gn.length ? ' WITH ' + esc(gtxt) : '') + '</em>' : tm ? ' <em>· TEAM ' + esc(tmName) + ' ONLY</em>' : ' <em>· ALL MEMBERS' + (gn.length ? ' WITH ' + esc(gtxt) : '') + '</em>');
    sqBar.classList.toggle('sq-big', slots > 12);
    const tagHTML = ids.length ? 'TEAM <b>+' + bo.total + '%</b> <small>' + ids.length + '/' + slots + '</small>' : (on ? 'NO CARDS OF THE CHOSEN MEMBERS YET · OPEN A PACK IN THE SHOP' : tm ? 'NO ' + esc(tmName) + ' CARDS YET · OPEN A PACK IN THE SHOP' : 'NO CARDS YET · OPEN A PACK IN THE SHOP');
    if (capHTML !== sqCapHTML) { sqCapHTML = capHTML; sqCap.innerHTML = capHTML; }
    if (tagHTML !== sqTagHTML) { sqTagHTML = tagHTML; sqTag.innerHTML = tagHTML; }
    sqTag.classList.toggle('none', !ids.length);
    renderBest();
    measureSquad();
  }
  let sqBestHTML = '';
  function renderBest() {
    let b = null;
    try { b = curSong && typeof loadBest === 'function' ? loadBest(curSong.id) : null; } catch (e) { b = null; }
    const has = b && Number(b.score) > 0;
    const bw = (curSong && curSong.words) || {};
    const html = has
      ? '<div class="sb-label">' + esc(bw.bestLabel || 'BEST SCORE') + '</div><div class="sb-grade">' + esc(b.grade || '-') + '</div><div class="sb-score">' + fmt(b.score) + '</div>' + (b.fc ? '<div class="sb-fc">FULL COMBO</div>' : '')
      : '<div class="sb-label">' + esc(bw.bestLabel || 'BEST SCORE') + '</div><div class="sb-none">' + esc(bw.noBest || 'NOT PLAYED YET') + '</div>';
    if (html !== sqBestHTML) { sqBestHTML = html; sqBest.innerHTML = html; }
  }
  function measureSquad() {
    const hgt = sqBar.classList.contains('show') ? sqBar.offsetHeight : 0;
    document.documentElement.style.setProperty('--sq-h', hgt + 'px');
  }

  let sqOn = false, menuWasShown = false;
  function syncSquad() {
    const menu = $('menu-screen');
    const shown = !!menu && menu.style.display !== 'none';
    if (shown && !menuWasShown) { rerollSquad(); sqCache.clear(); sqSig = ''; }
    menuWasShown = shown;
    let on = false;
    if (menu && !openName && !document.querySelector('.oshi-pick')) {
      const cs = getComputedStyle(menu);
      on = cs.display !== 'none' && cs.visibility !== 'hidden' && menu.getClientRects().length > 0;
    }
    if (on === sqOn) return;
    sqOn = on;
    sqBar.classList.toggle('show', on);
    document.body.classList.toggle('squad-on', on);
    showSqGirl(on);
    if (on) { renderSquad(); warmSquad(); }
    else {
      measureSquad();
      const g = $('game');
      if (g && g.style.display !== 'none') { sqCache.clear(); sqSig = ''; sqGrid.replaceChildren(); }
    }
  }
  (() => {
    const menu = $('menu-screen');
    if (menu && window.MutationObserver) new MutationObserver(syncSquad).observe(menu, { attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
    setInterval(() => {
      const g = $('game');
      if (g && g.style.display !== 'none') return;
      if (!document.body.classList.contains('carousel-scrolling')) syncSquad();
    }, 600);
    window.addEventListener('resize', measureSquad);
    window.addEventListener('orientationchange', () => setTimeout(measureSquad, 250));
    syncSquad();
  })();
  function setSong(song) {
    if (cpick) return;
    curSong = song || null;
    if (!sqOn) return;
    clearTimeout(sqTimer);
    sqTimer = setTimeout(() => idle(() => { if (sqOn && !document.body.classList.contains('carousel-scrolling')) renderSquad(); else if (sqOn) setSong(curSong); }), 220);
  }
  let pickEl = null;
  const centerBonusFor = (ti) => CENTER_BONUS[ti] || 0;
  function pickBuild() {
    if (pickEl) return;
    pickEl = h('div');
    pickEl.id = 'center-pick';
    pickEl.innerHTML =
      '<div class="cp-box cpk-box" role="dialog" aria-modal="true" aria-labelledby="cpk-title">' +
        '<div class="cp-title cpk-title" id="cpk-title"></div>' +
        '<div class="cpk-sub"></div>' +
        '<div class="cp-btns cpk-btns"><button type="button" class="cp-yes">YES</button><button type="button" class="cp-no">NO</button></div>' +
        '<button type="button" class="cpk-back">BACK</button>' +
      '</div>';
    document.body.appendChild(pickEl);
    pickEl.querySelector('.cp-yes').addEventListener('click', pickYes);
    pickEl.querySelector('.cp-no').addEventListener('click', pickNo);
    pickEl.querySelector('.cpk-back').addEventListener('click', pickCancel);
  }
  function pickMark(id) {
    sqGrid.querySelectorAll('.sq-cell').forEach(c => c.classList.toggle('sel', !!id && c.dataset.m === id));
    document.body.classList.toggle('cp-has-sel', !!id);
  }
  function pickRender() {
    if (!cpick || !pickEl) return;
    const title = pickEl.querySelector('.cpk-title'), sub = pickEl.querySelector('.cpk-sub');
    pickEl.classList.toggle('confirm', !!cpick.sel);
    const w = cpick.song.words || {};
    pickEl.querySelector('.cp-yes').textContent = w.yes || 'YES';
    pickEl.querySelector('.cp-no').textContent = w.no || 'NO';
    pickEl.querySelector('.cpk-back').textContent = w.back || 'BACK';
    if (!cpick.sel) {
      title.textContent = w.pickTitle || 'PICK THE CENTER FOR THIS SONG';
      sub.innerHTML = w.pickSub || 'Tap one of your equipped cards below.<br>A higher tier card gives a bigger <b>CENTER</b> bonus.';
    } else {
      const ti = bestT(cpick.sel), t = C().TIERS && C().TIERS[ti], isG = !!GUESTS[cpick.sel];
      const pct = isG ? (GUESTS[cpick.sel].secret ? '???' : guestCenter(cpick.sel)) : centerBonusFor(ti), lab = isG ? guestLabel(cpick.sel) : (t ? t.id : '');
      title.textContent = (w.confirmTitle || 'PICK {name} AS CENTER?').replace('{name}', String(member(cpick.sel).name || '').toUpperCase());
      sub.innerHTML = '<b>' + (w.bonus || 'CENTER') + '</b> ' + (w.bonusAfter || 'bonus') + ' <b>+' + pct + '%</b>' + (lab ? ' <small>(' + esc(lab) + ' ' + (w.card || 'card') + ')</small>' : '');
    }
  }
  function pickSelect(cell) {
    if (!cpick || !cell || !cell.dataset.m) return;
    cpick.sel = cell.dataset.m;
    pickMark(cpick.sel);
    pickRender();
    try { if (typeof UI_SND !== 'undefined' && UI_SND.chip) UI_SND.chip(Math.max(0, Array.prototype.indexOf.call(sqGrid.children, cell))); } catch (e) {  }
    const y = pickEl.querySelector('.cp-yes');
    if (y) y.focus({ preventScroll: true });
  }
  function pickClose() {
    if (pickEl) pickEl.classList.remove('show');
    document.body.classList.remove('center-picking');
    pickMark(null);
    cpick = null;
  }
  function pickYes() {
    const q = cpick;
    if (!q || !q.sel) return;
    centerPick = { song: songKey(q.song), id: q.sel };
    pickClose();
    q.go();
  }
  function pickNo() {
    if (!cpick) return;
    cpick.sel = null;
    pickMark(null);
    pickRender();
  }
  function pickCancel() {
    if (!cpick) return;
    centerPick = null;
    pickClose();
  }
  sqGrid.addEventListener('click', (e) => {
    if (cpick) pickSelect(e.target.closest ? e.target.closest('.sq-cell') : null);
  });
  window.addEventListener('keydown', (e) => {
    if (!cpick) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (cpick.sel) pickNo(); else pickCancel(); }
    else if (e.key && e.key.indexOf('Arrow') === 0) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  function openLineup(song, go) {
    if (cpick) return true;
    if (!song || typeof go !== 'function') return false;
    centerPick = null;
    curSong = song;
    if (!sqBar.classList.contains('show')) return false;
    renderSquad();
    if (!autoLineup(song).length) return false;
    pickBuild();
    cpick = { song, go, sel: null };
    document.body.classList.add('center-picking');
    pickEl.classList.remove('show'); void pickEl.offsetWidth;
    pickEl.classList.add('show');
    pickMark(null);
    pickRender();
    return true;
  }

  function slotCard(id, size) {
    const el = mkCard(id, bestT(id));
    el.style.setProperty('--cw', size + 'px');
    el.style.pointerEvents = 'none';
    return el;
  }
  let hud = null, cheer = null, cheerPaused = false, lastPulse = 0;
  function cheerCard(id) {
    let w = cheer.els.get(id);
    if (w) return w;
    const t = bestT(id);
    w = h('div', 'cc-card ct-' + t);
    const bob = h('div', 'cc-bob');
    if (!cheer.lite) bob.innerHTML = '<i class="cc-aura"></i>';
    const pl = h('div', 'cc-pulse');
    const cardEl = mkCard(id, t);
    cardEl.classList.add('flat');
    const bk = cardEl.querySelector('.tc-back'); if (bk) bk.remove();
    pl.appendChild(cardEl);
    bob.appendChild(pl);
    if (cheer.center === id) bob.appendChild(h('b', 'cc-center', '★ CENTER'));
    if (!cheer.lite) bob.insertAdjacentHTML('beforeend', '<i class="cc-spark s1">✦</i><i class="cc-spark s2">✦</i><i class="cc-spark s3">✦</i>');
    w.appendChild(bob);
    cheer.els.set(id, w);
    return w;
  }
  function setPos(w, pos) { w.className = w.className.replace(/\s*pos-\w+/, '') + ' pos-' + pos; }
  function layoutCheer(initial) {
    const ids = cheer.ids, n = ids.length, i = cheer.i;
    const want = new Map();
    want.set(ids[i], 'c');
    if (n >= 2) want.set(ids[(i + 1) % n], 'r');
    if (n >= 3) want.set(ids[(i - 1 + n) % n], 'l');
    want.forEach((pos, id) => {
      const w = cheerCard(id);
      clearTimeout(w._rm);
      w._want = pos;
      if (!w.parentNode) {
        setPos(w, 'fr'); hud.appendChild(w);
        if (initial) void w.offsetWidth;
        else {
          const tok = w._tok = (w._tok || 0) + 1;
          requestAnimationFrame(() => requestAnimationFrame(() => { if (w._tok === tok && w.parentNode) setPos(w, w._want); }));
          return;
        }
      }
      w._tok = (w._tok || 0) + 1;
      setPos(w, pos);
    });
    Array.from(hud.querySelectorAll('.cc-card')).forEach(w => {
      const id = w.querySelector('.tcard').dataset.m;
      if (want.has(id)) return;
      setPos(w, 'fl');
      clearTimeout(w._rm);
      const c = cheer;
      w._rm = setTimeout(() => {
        if (w.parentNode && w.classList.contains('pos-fl')) {
          w.remove();
          if (c && c.lite && c === cheer && c.els.get(id) === w) c.els.delete(id);
        }
      }, 650);
    });
  }
  function cheerLoop() {
    if (!hud || !cheer) return;
    const tier = +document.body.dataset.tier || 0;
    if (cheer.ids.length > 1 && !cheerPaused && !document.hidden) {
      cheer.i = (cheer.i + 1) % cheer.ids.length;
      layoutCheer();
      pulseEl(cheerCard(cheer.ids[cheer.i]), cheer.lite ? 1.08 : 1.14);
      if (cheer.lite) warmAhead(cheer, 2);
    }
    cheer.timer = setTimeout(cheerLoop, cheer.lite ? Math.max(3000, 3800 - tier * 450) : 3800 - tier * 450);
  }
  function warmAhead(c, ahead) {
    const id = c.ids[(c.i + ahead) % c.ids.length];
    setTimeout(() => {
      if (cheer !== c || document.body.classList.contains('carousel-scrolling')) return;
      try {
        const w = cheerCard(id);
        w.querySelectorAll('img').forEach(im => { if (im.decode) im.decode().catch(() => {}); });
      } catch (e) {  }
    }, 900);
  }
  function liteCheerStyle() {
    if (document.getElementById('cheer-lite-css')) return;
    const st = document.createElement('style');
    st.id = 'cheer-lite-css';
    st.textContent = '.card-cheer.lite .cc-aura, .card-cheer.lite .cc-spark { display: none !important; }' +
      '.card-cheer.lite .cc-bob { animation: none !important; }' +
      '.card-cheer.lite .tcard .tc-glow { display: none !important; }';
    document.head.appendChild(st);
  }
  function cheerWarm(c) {
    let k = 0;
    const next = () => {
      if (cheer !== c || k >= c.ids.length) return;
      const w = cheerCard(c.ids[k++]);
      try { w.querySelectorAll('img').forEach(im => { if (im.decode) im.decode().catch(() => {}); }); } catch (e) {  }
      const p = w.parentNode && w.querySelector('.cc-pulse');
      if (p && p.animate) { try { p.animate([{ transform: 'scale(1)' }, { transform: 'scale(1)' }], { duration: 30 }); } catch (e) {  } }
      setTimeout(next, 50);
    };
    next();
  }
  function pulseEl(w, k) {
    const p = w && w.querySelector('.cc-pulse');
    if (p) p.animate([{ transform: 'scale(1)' }, { transform: 'scale(' + k + ')', offset: .35 }, { transform: 'scale(1)' }], { duration: 230, easing: 'ease-out' });
  }
  function showHud(r) {
    hideHud();
    cheerPaused = false;
    if (!r || !r.cards.length || !window.Cards) return;
    const lite = r.cards.length > 12;
    hud = h('div', 'card-cheer' + (lite ? ' lite' : '') + (cheerPaused ? ' paused' : ''));
    hud.innerHTML = '<b class="cc-bonus">+' + r.bonus + '%</b>';
    cheer = { ids: r.cards.map(c => c.id), center: r.center || null, i: 0, els: new Map(), timer: 0, lite };
    if (lite) liteCheerStyle();
    document.body.appendChild(hud);
    layoutCheer(true);
    cheer.timer = setTimeout(cheerLoop, 3800);
    { const mine = cheer; if (lite) warmAhead(mine, 2); else setTimeout(() => cheerWarm(mine), 250); }
  }
  function hideHud() {
    if (cheer) clearTimeout(cheer.timer);
    if (hud) hud.remove();
    hud = null; cheer = null;
  }
  function setCheerPaused(p) { cheerPaused = !!p; if (hud) hud.classList.toggle('paused', cheerPaused); }
  function fillStrips() {
    document.querySelectorAll('.eq-strip').forEach(el => {
      el.textContent = '';
      if (!run || !run.cards.length || !window.Cards) return;
      const row = h('div', 'eq-row');
      run.cards.forEach(c => {
        const card = mkCard(c.id, bestT(c.id));
        card.style.pointerEvents = 'none';
        if (c.center) card.appendChild(h('b', 'eq-center', '★ CENTER'));
        row.appendChild(card);
      });
      el.appendChild(h('div', 'eq-label', 'EQUIPPED CARDS <b>+' + run.bonus + '%</b>'));
      el.appendChild(row);
    });
  }
  function fillStripFrom(el, cards, bonus) {
    if (!el) return;
    el.textContent = '';
    if (!cards || !cards.length || !window.Cards) return;
    const row = h('div', 'eq-row');
    cards.forEach(cd => {
      try {
        const card = mkCard(cd.id, cd.tier >= 0 ? cd.tier : bestT(cd.id));
        card.style.pointerEvents = 'none';
        if (cd.center) card.appendChild(h('b', 'eq-center', '★ CENTER'));
        row.appendChild(card);
      } catch (e) {  }
    });
    el.appendChild(h('div', 'eq-label', 'EQUIPPED CARDS <b>+' + (bonus || 0) + '%</b>'));
    el.appendChild(row);
  }
  function fillCenter(el, saved) {
    if (!el) return;
    el.textContent = '';
    let id = null, ti = -1;
    if (saved) {
      const c = (saved.cards || []).find(x => x.center);
      if (c) { id = c.id; ti = c.tier; }
    } else if (run && run.center) { id = run.center; }
    if (!id || !window.Cards) return;
    try {
      const card = mkCard(id, ti >= 0 ? ti : bestT(id));
      card.style.pointerEvents = 'none';
      el.appendChild(card);
      el.appendChild(h('b', 'eq-center rl-center-tag', '\u2605 CENTER'));
    } catch (e) {  }
  }
  function pulse() {
    if (!hud || !cheer) return;
    const now = performance.now();
    if (now - lastPulse < (cheer.lite ? 450 : 130)) return;
    lastPulse = now;
    pulseEl(hud.querySelector('.pos-c'), cheer.lite ? 1.1 : 1.2);
  }

  function refreshBadges() {
    const b = $('shop-btn');
    if (b) b.classList.toggle('has-new', anyReady());
    const c = $('my-cards-btn');
    if (c && window.Cards && C().canCombineAny()) c.classList.add('has-new');
  }
  setInterval(() => { const g = $('game'); if ((g && g.style.display !== 'none') || document.hidden) return; refreshBadges(); }, 5000);

  function openShop() {
    show('shop');
    renderShop();
    clearInterval(tick);
    tick = setInterval(tickShop, 1000);
  }
  const sb = $('shop-btn');
  if (sb) sb.addEventListener('click', openShop);

  window.Shop = {
    open: openShop, openLineup, setSong, songTeam, renderSquad, hide, openPack, packStatus, cooldownLeft,
    getOshi, setOshi, pickOshi, tierBonus, pityA, noteResult, calc, autoLineup, slotCount, renderBest, beginRun, getRun, hideHud, pulse, setCheerPaused, fillStrips, fillStripFrom, fillCenter,
    onChange(fn) { listeners.push(fn); },
    TIER_BONUS, CENTER_BONUS, OSHI_MULT, SONG_MATCH, TEAM_BONUS,
    isOpen: () => !!openName,
    reset() { S = load(); S.firstDone = {}; S.cd = {}; S.pity = 0; save(); if (openName === 'shop') renderShop(); refreshBadges(); },
  };
  refreshBadges();
  setTimeout(() => { try { renderSquad(); } catch (e) {  } }, 600);
})();