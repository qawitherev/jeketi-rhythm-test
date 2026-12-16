(function () {
  var BONUS_KEY = 'jeketi.gift.bonus1m';
  var SESSION_KEY = 'jeketi.lb.session';
  var BONUS_POINTS = 4800;
  var BONUS_MESSAGE = 'Thank you for playing!! bonus point buat semua pemain, merayakan 1.000.000 views web game (dan marsha mainin di live).';

  function popup(total, messages) {
    return new Promise(function (resolve) {
      var ov = document.createElement('div');
      ov.style.cssText =
        'position:fixed;left:0;top:0;right:0;bottom:0;z-index:99999;display:flex;' +
        'align-items:center;justify-content:center;padding:12px;background:rgba(5,2,10,.72);' +
        'touch-action:manipulation;-webkit-tap-highlight-color:transparent';

      var box = document.createElement('div');
      box.style.cssText =
        'box-sizing:border-box;width:min(90vw,460px);max-height:92dvh;overflow:auto;' +
        'background:#2f5a40;color:#fff;font-family:Fredoka,sans-serif;text-align:center;' +
        'padding:22px 28px;border-radius:16px;border:3px solid #fff;' +
        'box-shadow:0 14px 44px rgba(0,0,0,.65)';

      var head = document.createElement('div');
      head.style.cssText = 'font-weight:700;font-size:16px;letter-spacing:.12em;opacity:.85';
      head.textContent = '\uD83C\uDF81 GIFT';
      box.appendChild(head);

      var t = document.createElement('div');
      t.style.cssText = 'font-weight:900;font-size:clamp(24px,6dvh,32px);margin-top:6px';
      t.textContent = 'You received +' + total.toLocaleString('en-US') + ' Points!';
      box.appendChild(t);

      (messages || []).forEach(function (m) {
        var line = document.createElement('div');
        line.style.cssText = 'font-size:clamp(16px,3.8dvh,20px);margin-top:10px;opacity:.95;overflow-wrap:anywhere';
        line.textContent = m;
        box.appendChild(line);
      });

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'ACCEPT';
      btn.style.cssText =
        'display:block;margin:18px auto 0;font:800 20px/1.05 Fredoka,sans-serif;letter-spacing:.06em;' +
        'color:#fff;text-shadow:0 2px 0 rgba(160,40,90,.35);padding:.5em 1.6em .55em;' +
        'border:2px solid #fff;border-radius:999px;cursor:pointer;touch-action:manipulation;' +
        'background:linear-gradient(180deg,#ff9cc4,#ff66a3);box-shadow:0 3px 0 #c23b79,0 4px 10px rgba(0,0,0,.3)';
      btn.addEventListener('click', function () {
        try { if (window.SFX) { SFX.fanfare(); setTimeout(function () { SFX.coin(); }, 700); } } catch (e) {}
        ov.remove();
        resolve();
      });
      box.appendChild(btn);

      ov.appendChild(box);
      document.body.appendChild(ov);
      try { btn.focus(); } catch (e) {}
    });
  }

  function inSong() {
    var g = document.getElementById('game');
    return !!(g && g.style.display !== 'none');
  }

  var busy = false;
  function waiting() {
    try { if (window.Packs && Packs.needsStarter()) return true; } catch (e) {  }
    return !!window.jeketiNoticePending;
  }
  function waitReady() {
    return new Promise(function (resolve) {
      var iv = 0;
      function tick() {
        if (waiting() || inSong()) return;
        clearInterval(iv);
        window.removeEventListener('jeketi:notice-closed', onClosed);
        resolve();
      }
      function onClosed() { setTimeout(tick, 250); }
      window.addEventListener('jeketi:notice-closed', onClosed);
      iv = setInterval(tick, 700);
      tick();
    });
  }
  function eligible() {
    try { return !localStorage.getItem(BONUS_KEY) && !localStorage.getItem(SESSION_KEY); } catch (e) { return false; }
  }
  function bonus() {
    if (!window.Points || !eligible()) return Promise.resolve();
    return waitReady().then(function () {
      if (!eligible()) return;
      try {
        localStorage.setItem(BONUS_KEY, '1');
        if (!localStorage.getItem(BONUS_KEY)) return;
      } catch (e) { return; }
      Points.add(BONUS_POINTS);
      return popup(BONUS_POINTS, [BONUS_MESSAGE]);
    });
  }
  function claimServer() {
    if (!window.Leaderboard || !Leaderboard.claimGifts) return Promise.resolve();
    return Leaderboard.claimGifts().then(function (r) {
      if (r && r.points > 0) {
        Points.add(r.points);
        return popup(r.points, r.messages);
      }
    });
  }
  function checkGifts() {
    if (busy || !window.Points) return;
    if (inSong()) { setTimeout(checkGifts, 5000); return; }
    busy = true;
    bonus().then(claimServer).catch(function () {}).then(function () { busy = false; });
  }

  window.addEventListener('load', function () { setTimeout(checkGifts, 800); });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) checkGifts();
  });
})();
