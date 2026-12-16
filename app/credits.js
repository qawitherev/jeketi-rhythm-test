(() => {
  'use strict';
  const init = () => {

  // ---- CREDITS button + page ----
  const chip = document.querySelector('#menu-screen .menu-header .points-chip');
  const crHeader = document.querySelector('#menu-screen .menu-header');
  const crBtn = document.createElement('button');
  crBtn.type = 'button'; crBtn.id = 'credits-btn'; crBtn.className = 'gif-btn'; crBtn.setAttribute('aria-label', 'Credits');
  crBtn.innerHTML = '<span class="back-pill credits-pill">CREDITS</span>';
  (crHeader || document.body).appendChild(crBtn);

  const crScreen = document.createElement('div');
  crScreen.id = 'credits-screen';
  crScreen.innerHTML = '<div class="cr-head"><button class="cr-back gif-btn" type="button" aria-label="Back"><span class="back-pill">BACK</span></button></div>' +
    '<div class="cr-body"><div class="cr-stage"><img class="cr-neru" src="images/neru.png" alt="Neru" onerror="this.style.display=\'none\'"><div class="cr-neru-top"><img class="cr-illusby-t" src="images/credits-illusby-text.png" alt="illustration by"><button type="button" class="cr-link cr-neru-btn gif-btn" data-url="https://x.com/vhyrie_" aria-label="@vhyrie_ on X"><span class="back-pill cr-neru-pill">@vhyrie_</span></button></div><div class="desk-paper cr-paper"><div class="pin pin-tl"></div><div class="pin pin-tr"></div>' +
    '<img class="cr-gif" src="images/credits.gif" alt="Credits" onerror="this.style.display=\'none\'">' +
    '<div class="cr-ent-wrap"><img class="cr-fontby" src="images/credits-fontby.png" alt="font by">' +
    '<button type="button" class="cr-ent gif-btn" aria-label="@ent_stuff on X"><span class="back-pill cr-ent-pill">@ent_stuff</span></button></div>' +
    '<img class="cr-nata" src="images/nata.png" alt="Nata" onerror="this.style.display=\'none\'">' +
    '<div class="cr-nata-wrap"><img class="cr-illusby" src="images/credits-illusby.png" alt="illustration by">' +
    '<button type="button" class="cr-link cr-nata-btn gif-btn" data-url="https://www.tiktok.com/@nataprisc" aria-label="@nataprisc on TikTok"><span class="back-pill cr-nata-pill">@nataprisc</span></button></div></div>' +
    '</div></div>';
  document.body.appendChild(crScreen);
  const crOpen = () => crScreen.classList.contains('show');
  crBtn.addEventListener('click', () => crScreen.classList.add('show'));
  crScreen.addEventListener('click', (e) => { if (e.target.closest('.cr-back')) crScreen.classList.remove('show');
    else if (e.target.closest('.cr-ent')) window.open('https://x.com/ent_stuff', '_blank', 'noopener,noreferrer');
    else { const l = e.target.closest('.cr-link'); if (l) window.open(l.dataset.url, '_blank', 'noopener,noreferrer'); }
  });
  document.addEventListener('keydown', (e) => { if (e.code === 'Escape' && crOpen()) { e.preventDefault(); crScreen.classList.remove('show'); } });

  function placeCredits() {
    if (!chip) return;
    const r = chip.getBoundingClientRect();
    if (!r.height) return;
    crBtn.style.right = (document.documentElement.clientWidth - r.left + 10) + 'px';
    crBtn.style.top = (r.top + (r.height - crBtn.offsetHeight) / 2) + 'px';
  }
  if (chip && window.ResizeObserver) new ResizeObserver(placeCredits).observe(chip);
  window.addEventListener('resize', placeCredits);
  window.addEventListener('orientationchange', () => setTimeout(placeCredits, 250));
  window.addEventListener('load', placeCredits);
  setTimeout(placeCredits, 300);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
