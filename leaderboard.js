(function () {
  'use strict';

  var SUPABASE_URL = 'https://gpbffmigrfacgwdjcqhj.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_sAuwhgZR34XPG--2Pk6uvw_A6kpAmVR';

  var NAME_RE = /^[A-Za-z0-9]{1,10}$/;
  var LS_NAME = 'jeketi.lb.name';
  var LS_SESSION = 'jeketi.lb.session';
  var LS_MINE = 'jeketi.lb.mine.';
  var LS_CLAIM = 'jeketi.lb.claimed';
  var CLAIM_GAP = 300000;
  var firstClaim = true;
  var API = SUPABASE_URL.replace(/\/+$/, '');
  var configured = SUPABASE_URL.indexOf('YOUR') === -1 && SUPABASE_KEY.indexOf('YOUR') === -1;

  var HEAD = { 'apikey': SUPABASE_KEY, 'Content-Type': 'application/json' };

  function req(url, opts) {
    return fetch(url, opts).then(function (r) {
      return r.text().then(function (t) {
        var j = null;
        try { j = t ? JSON.parse(t) : null; } catch (e) {  }
        if (!r.ok) {
          var err = new Error((j && (j.message || j.msg || j.error_description)) || ('HTTP ' + r.status));
          err.status = r.status;
          throw err;
        }
        return j;
      });
    });
  }

  function loadSession() { try { return JSON.parse(localStorage.getItem(LS_SESSION) || 'null'); } catch (e) { return null; } }
  function saveSession(s) {
    try {
      localStorage.setItem(LS_SESSION, JSON.stringify({
        access_token: s.access_token,
        refresh_token: s.refresh_token,
        expires_at: s.expires_at || (Math.floor(Date.now() / 1000) + (s.expires_in || 3600))
      }));
    } catch (e) {  }
  }

  function signInAnon() {
    return req(API + '/auth/v1/signup', { method: 'POST', headers: HEAD, body: JSON.stringify({ data: {} }) })
      .then(function (s) { saveSession(s); return s.access_token; });
  }

  function getToken() {
    var s = loadSession();
    var now = Math.floor(Date.now() / 1000);
    if (s && s.access_token && s.expires_at - 60 > now) return Promise.resolve(s.access_token);
    if (s && s.refresh_token) {
      return req(API + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: HEAD, body: JSON.stringify({ refresh_token: s.refresh_token }) })
        .then(function (n) { saveSession(n); return n.access_token; })
        .catch(function (e) {
          if (e.status === 400 || e.status === 401 || e.status === 403 || e.status === 422) return signInAnon();
          throw e;
        });
    }
    return signInAnon();
  }

  function submitScore(songId, name, score, accPct) {
    function attempt(retried) {
      return getToken().then(function (token) {
        var h = { 'apikey': SUPABASE_KEY, 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token };
        return req(API + '/rest/v1/rpc/submit_score', {
          method: 'POST', headers: h,
          body: JSON.stringify({ p_song_id: songId, p_name: name, p_score: score, p_accuracy: accPct })
        });
      }).catch(function (e) {
        if (!retried && (e.status === 401 || e.status === 403)) {
          try { localStorage.removeItem(LS_SESSION); } catch (x) {}
          return attempt(true);
        }
        throw e;
      });
    }
    return attempt(false);
  }

  var BOARD_TTL = 600000;
  var OPEN_TTL = 1200000;
  var CLOSED_NOTE = 'Leaderboard is closed - final results';
  var boardCache = {};
  var openCache = null;

  function fetchBoard(songId) {
    var c = boardCache[songId];
    if (c && Date.now() - c.t < BOARD_TTL) return Promise.resolve(c.rows);
    var url = API + '/rest/v1/leaderboard_public?select=player_name,score&song_id=eq.' + encodeURIComponent(songId) +
      '&order=score.desc,created_at.asc&limit=10';
    return req(url, { headers: { 'apikey': SUPABASE_KEY } }).then(function (rows) {
      boardCache[songId] = { t: Date.now(), rows: rows };
      return rows;
    });
  }

  function checkOpen() {
    if (openCache && Date.now() - openCache.t < OPEN_TTL) return Promise.resolve(openCache.v);
    return req(API + '/rest/v1/lb_config?select=open&id=eq.1', {
      headers: { 'apikey': SUPABASE_KEY }, cache: 'no-store'
    }).then(function (r) {
      var v = !(r && r[0] && r[0].open === false);
      openCache = { t: Date.now(), v: v };
      return v;
    }).catch(function () { return true; });
  }

  var css = '' +
    "#lb-submit{display:block;visibility:hidden;flex:none;margin:6px auto 0;font:800 17px/1.05 Fredoka,var(--font-game,sans-serif);letter-spacing:.06em;" +
      "text-align:center;color:#fff;text-shadow:0 2px 0 rgba(160,40,90,.35);padding:.42em 1em .5em;border:2px solid #fff;border-radius:999px;" +
      "background:linear-gradient(180deg,#ff9cc4,#ff66a3);box-shadow:0 3px 0 #c23b79,0 4px 10px rgba(0,0,0,.3);cursor:pointer;touch-action:manipulation}" +
    '#lb-submit:active{transform:translateY(2px);box-shadow:0 1px 0 #c23b79}' +
    '#lb-submit:disabled{background:linear-gradient(180deg,#d9d9d9,#b5b5b5);box-shadow:0 3px 0 #8a8a8a;text-shadow:none;cursor:default}' +
    '#results.show:not(.hs-view) #lb-submit.on{visibility:visible;animation:lbIn .35s ease 1.8s both}' +
    '#results.hs-view #lb-submit{display:none}' +
    '@keyframes lbIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}' +
    '@media (max-height:700px) and (min-height:501px){#lb-submit{font-size:15px}}' +
    '@media (max-height:500px){#lb-submit{font-size:12px;margin-top:3px;border-width:2px}}' +
    '.cp-lb{margin-top:8px}' +
    '.lb-ov{position:fixed;left:0;top:0;right:0;bottom:0;z-index:3000;display:none;align-items:center;justify-content:center;padding:12px;' +
      'background:rgba(5,2,10,.72);touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
    '.lb-ov.show{display:flex;animation:cp-fade .18s ease-out}' +
    '#lb-name{align-items:flex-start;padding-top:4dvh}' +
    '.lb-box{position:relative;box-sizing:border-box;width:min(90vw,520px);max-height:94dvh;overflow:hidden;display:flex;flex-direction:column;' +
      'padding:clamp(12px,3dvh,22px) clamp(14px,4vw,26px);background:var(--paper,#fdf6e3);color:#3a2140;text-align:center;border-radius:16px;' +
      'border:3px solid #fff;box-shadow:0 14px 44px rgba(0,0,0,.65),0 0 0 4px rgba(255,107,166,.55);' +
      'font-family:Fredoka,var(--font-game,sans-serif);animation:cp-pop .34s cubic-bezier(.2,1.5,.4,1)}' +
    '.lb-narrow{width:min(90vw,400px)}' +
    '.lb-title{font:900 clamp(22px,6dvh,34px)/1.05 var(--font-impact,Fredoka,sans-serif);letter-spacing:.5px;color:#e0488a;text-shadow:0 2px 0 rgba(0,0,0,.12)}' +
    '.lb-song{margin:clamp(2px,.8dvh,6px) 0 clamp(6px,1.6dvh,12px);font:700 clamp(14px,3.6dvh,20px)/1.2 Fredoka,sans-serif;overflow-wrap:anywhere}' +
    '.lb-score{font:900 clamp(26px,7dvh,40px)/1 var(--font-impact,Fredoka,sans-serif);color:#2f9e6a;margin:0 0 clamp(6px,1.6dvh,12px)}' +
    '.lb-list{flex:1 1 auto;min-height:0;overflow-y:auto}' +
    '.lb-row{display:flex;align-items:center;gap:10px;padding:clamp(3px,.9dvh,7px) 12px;border-radius:10px;font:700 clamp(14px,3.8dvh,22px)/1.15 Fredoka,sans-serif}' +
    '.lb-row:nth-child(odd){background:rgba(224,72,138,.08)}' +
    '.lb-row.me{background:#ffe9a3;box-shadow:inset 0 0 0 2px #ffcc33}' +
    '.lb-rank{flex:0 0 2.2em;text-align:right;color:#e0488a;font-family:var(--font-impact,Fredoka,sans-serif)}' +
    '.lb-pname{flex:1;min-width:0;text-align:left;letter-spacing:.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.lb-pscore{font-variant-numeric:tabular-nums}' +
    '.lb-msg{padding:clamp(10px,3dvh,22px) 6px;font:600 clamp(15px,3.8dvh,22px)/1.3 Fredoka,sans-serif;white-space:pre-line}' +
    '.lb-note{font:500 clamp(12px,2.8dvh,15px)/1.2 Fredoka,sans-serif;opacity:.65;margin:6px 0 0}' +
    '.lb-extra{font:700 clamp(12px,3dvh,16px)/1.25 Fredoka,sans-serif;color:#b0630a;margin:0 0 6px}' +
    '.lb-extra:empty{display:none}' +
    '.lb-hint{flex:none;font:500 clamp(11px,2.6dvh,14px)/1 Fredoka,sans-serif;opacity:.5;margin-top:clamp(6px,1.6dvh,10px)}' +
    '.lb-input{width:100%;box-sizing:border-box;font:800 clamp(22px,6dvh,32px)/1.1 Fredoka,sans-serif;text-align:center;letter-spacing:2px;' +
      'padding:clamp(6px,1.6dvh,10px);border:3px solid #e0488a;border-radius:12px;background:#fff;color:#3a2140;outline:none;' +
      '-webkit-user-select:text;user-select:text;-webkit-appearance:none;appearance:none}' +
    '.lb-input:focus{border-color:#5dbcf2}' +
    '.lb-err{min-height:1.3em;font:700 clamp(12px,3dvh,16px)/1.3 Fredoka,sans-serif;color:#d0293f;margin:6px 0 2px}' +
    '.lb-btns{display:flex;gap:12px;justify-content:center;margin-top:clamp(6px,1.6dvh,12px)}' +
    '.lb-btn{flex:1 1 0;max-width:160px;min-height:clamp(40px,9dvh,52px);border-radius:999px;border:3px solid #fff;cursor:pointer;' +
      'font:900 clamp(18px,4.8dvh,24px)/1 var(--font-impact,Fredoka,sans-serif);letter-spacing:1px;color:#fff;touch-action:manipulation}' +
    '.lb-go{background:linear-gradient(180deg,#62e096,#2f9e6a);box-shadow:0 4px 0 #1f7049;text-shadow:0 2px 0 rgba(0,0,0,.25)}' +
    '.lb-cancel{background:linear-gradient(180deg,#ff9db4,#e0486a);box-shadow:0 4px 0 #a02a48;text-shadow:0 2px 0 rgba(0,0,0,.25)}' +
    '.lb-btn:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.35)}' +
    '.lb-btn:disabled{opacity:.6}';
  var styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }

  var lbPop = el('div', 'lb-ov');
  lbPop.id = 'lb-pop';
  lbPop.innerHTML =
    '<div class="lb-box">' +
      '<div class="lb-title">LEADERBOARD</div>' +
      '<div class="lb-song"></div>' +
      '<div class="lb-extra"></div>' +
      '<div class="lb-list"></div>' +
      '<div class="lb-hint">tap anywhere to close</div>' +
    '</div>';
  document.body.appendChild(lbPop);
  var lbTitleEl = lbPop.querySelector('.lb-title');
  var lbSongEl = lbPop.querySelector('.lb-song');
  var lbExtraEl = lbPop.querySelector('.lb-extra');
  var lbListEl = lbPop.querySelector('.lb-list');
  var lbToken = 0;

  function showMsg(text) {
    lbListEl.textContent = '';
    var m = el('div', 'lb-msg');
    m.textContent = text;
    lbListEl.appendChild(m);
  }

  function renderBoard(rows, songId, song) {
    lbListEl.textContent = '';
    if (!rows || !rows.length) { showMsg((song && song.words && song.words.lbEmpty) || 'No scores yet.\nBe the first!'); return; }
    var mine = null;
    try { mine = JSON.parse(localStorage.getItem(LS_MINE + songId) || 'null'); } catch (e) {  }
    var markedMine = false;
    rows.forEach(function (r, i) {
      var row = el('div', 'lb-row');
      if (mine && !markedMine && r.player_name === mine.name && r.score === mine.score) { row.className += ' me'; markedMine = true; }
      var rank = el('div', 'lb-rank'); rank.textContent = String(i + 1);
      var nm = el('div', 'lb-pname'); nm.textContent = r.player_name;
      var sc = el('div', 'lb-pscore'); sc.textContent = Number(r.score).toLocaleString('en-US');
      row.appendChild(rank); row.appendChild(nm); row.appendChild(sc);
      lbListEl.appendChild(row);
    });
  }

  function openBoard(song, extra) {
    lbTitleEl.textContent = (song.words && song.words.leaderboard) || 'LEADERBOARD';
    lbSongEl.textContent = song.title || song.id || '';
    lbExtraEl.textContent = extra || '';
    lbPop.classList.add('show');
    if (!configured) { showMsg('Leaderboard is not set up yet.'); return; }
    showMsg('Loading…');
    var tok = ++lbToken;
    checkOpen().then(function (open) {
      if (tok !== lbToken) return;
      return fetchBoard(song.id).then(function (rows) {
        if (tok !== lbToken) return;
        if (!open && !extra) lbExtraEl.textContent = CLOSED_NOTE;
        renderBoard(rows, song.id, song);
      });
    }).catch(function () {
      if (tok === lbToken) showMsg("Couldn't load the leaderboard.\nCheck your connection.");
    });
  }
  function closeBoard() { lbToken++; lbPop.classList.remove('show'); }
  lbPop.addEventListener('click', closeBoard);

  var run = null;
  var busy = false;

  var namePop = el('div', 'lb-ov');
  namePop.id = 'lb-name';
  namePop.innerHTML =
    '<div class="lb-box lb-narrow">' +
      '<div class="lb-title">SUBMIT SCORE</div>' +
      '<div class="lb-song"></div>' +
      '<div class="lb-score"></div>' +
      '<input class="lb-input" type="text" maxlength="10" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="YOUR NAME">' +
      '<div class="lb-note">1-10 letters or numbers</div>' +
      '<div class="lb-err"></div>' +
      '<div class="lb-btns"><button type="button" class="lb-btn lb-go">SUBMIT</button><button type="button" class="lb-btn lb-cancel">CANCEL</button></div>' +
    '</div>';
  document.body.appendChild(namePop);
  var nSong = namePop.querySelector('.lb-song'), nScore = namePop.querySelector('.lb-score');
  var nInput = namePop.querySelector('.lb-input'), nErr = namePop.querySelector('.lb-err');
  var nGo = namePop.querySelector('.lb-go'), nCancel = namePop.querySelector('.lb-cancel');

  nInput.addEventListener('input', function () {
    nInput.value = nInput.value.replace(/[^A-Za-z0-9]/g, '').slice(0, 10);
    nErr.textContent = '';
  });
  function closeName() { namePop.classList.remove('show'); nInput.blur(); }
  nCancel.addEventListener('click', closeName);

  function doSubmit() {
    if (busy || !run) return;
    var name = nInput.value;
    if (!NAME_RE.test(name)) { nErr.textContent = 'Use 1-10 letters or numbers.'; return; }
    busy = true;
    nGo.disabled = true; nGo.textContent = 'SENDING…'; nErr.textContent = '';
    var r = run;
    submitScore(r.song.id, name, r.score, r.acc).then(function (updated) {
      busy = false; nGo.disabled = false; nGo.textContent = 'SUBMIT';
      try { localStorage.setItem(LS_NAME, name); } catch (e) {  }
      if (updated) { try { localStorage.setItem(LS_MINE + r.song.id, JSON.stringify({ name: name, score: r.score })); } catch (e) {  } }
      r.sent = true;
      delete boardCache[r.song.id];
      if (run === r) { submitBtn.textContent = (r.song.words && r.song.words.lbDone) || 'SUBMITTED ✓'; submitBtn.disabled = true; }
      closeName();
      openBoard(r.song, updated ? '' : 'Your higher score from this device is already on the board.');
    }).catch(function (e) {
      busy = false; nGo.disabled = false; nGo.textContent = 'SUBMIT';
      nErr.textContent = (e && e.status)
        ? "Couldn't send (" + e.status + "): " + String(e.message).slice(0, 60)
        : "Couldn't send. Check your connection and try again.";
    });
  }
  nGo.addEventListener('click', doSubmit);
  nInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doSubmit(); } });

  function openName() {
    if (!run || run.sent) return;
    if (!configured || (openCache && openCache.v === false)) { openBoard(run.song); return; }
    nSong.textContent = run.song.title || run.song.id || '';
    nScore.textContent = run.score.toLocaleString('en-US');
    var saved = '';
    try { saved = localStorage.getItem(LS_NAME) || ''; } catch (e) {  }
    nInput.value = NAME_RE.test(saved) ? saved : '';
    nErr.textContent = '';
    namePop.classList.add('show');
    setTimeout(function () { try { nInput.focus(); nInput.select(); } catch (e) {  } }, 60);
  }

  var submitBtn = el('button', '');
  submitBtn.id = 'lb-submit';
  submitBtn.type = 'button';
  submitBtn.innerHTML = 'SUBMIT TO<br>LEADERBOARD';
  submitBtn.addEventListener('click', function (e) { e.stopPropagation(); openName(); });
  var resultsEl = document.getElementById('results');
  var gradeRow = resultsEl && resultsEl.querySelector('.rl-grade-row');
  if (gradeRow && gradeRow.parentNode) gradeRow.parentNode.insertBefore(submitBtn, gradeRow.nextSibling);
  else if (resultsEl) resultsEl.appendChild(submitBtn);

  function addConfirmButton() {
    var box = document.querySelector('#confirm-play .cp-box');
    if (!box) return false;
    if (box.querySelector('.cp-lb')) return true;
    var b = el('button', 'cp-hs cp-lb');
    b.type = 'button';
    b.textContent = 'LEADERBOARD';
    var hs = box.querySelector('.cp-hs');
    if (hs && hs.parentNode) hs.parentNode.insertBefore(b, hs.nextSibling); else box.appendChild(b);
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var s = (typeof confirmSong !== 'undefined') ? confirmSong : null;
      if (s) openBoard(s);
    });
    return true;
  }
  if (!addConfirmButton()) document.addEventListener('DOMContentLoaded', addConfirmButton);

  document.addEventListener('keydown', function (e) {
    var inName = namePop.classList.contains('show'), inBoard = lbPop.classList.contains('show');
    if (!inName && !inBoard) return;
    e.stopPropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      if (inBoard) closeBoard(); else closeName();
    }
  }, true);

  function claimGifts() {
    if (!configured || !loadSession()) return Promise.resolve({ points: 0, messages: [] });
    var first = firstClaim;
    firstClaim = false;
    if (!first) {
      var last = 0;
      try { last = Number(localStorage.getItem(LS_CLAIM)) || 0; } catch (e) {  }
      if (Date.now() - last < CLAIM_GAP) return Promise.resolve({ points: 0, messages: [] });
    }
    try { localStorage.setItem(LS_CLAIM, String(Date.now())); } catch (e) {  }
    return getToken().then(function (token) {
      var h = { 'apikey': SUPABASE_KEY, 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token };
      return req(API + '/rest/v1/rpc/claim_gifts', { method: 'POST', headers: h, body: '{}' });
    }).then(function (r) {
      if (typeof r === 'number') return { points: r, messages: [] };
      if (r && typeof r.points === 'number') return { points: r.points, messages: r.messages || [] };
      return { points: 0, messages: [] };
    }).catch(function () {
      try { localStorage.removeItem(LS_CLAIM); } catch (e) {  }
      return { points: 0, messages: [] };
    });
  }

  window.Leaderboard = {
    claimGifts: claimGifts,
    onResults: function (song, score, acc) {
      var ok = !!(song && song.id && score > 0);
      run = ok ? { song: song, score: Math.round(score), acc: Math.round((acc || 0) * 10000) / 100, sent: false } : null;
      submitBtn.innerHTML = (song && song.words && song.words.lbSubmit) || 'SUBMIT TO<br>LEADERBOARD';
      submitBtn.disabled = false;
      submitBtn.classList.remove('on');
      if (ok) checkOpen().then(function (open) {
        if (open && run && run.song === song) submitBtn.classList.add('on');
      });
    }
  };
})();