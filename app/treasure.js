(() => {
  'use strict';

  const TREASURES = {
    ayo_senyumlah: { cards: [['trisha', 'A']] },
    trisha_miaw: { cards: [['trisha', 'SS']], text: {
      found: 'MIAW FOUND', button: 'MIAW?',
      hunt: 'MIAW MIAW!', huntSub: 'Miaw miaw miaw miaw, miaw miaw miaw miaw',
      secured: 'MIAW MIAW!', securedSub: 'Miaw miaw miaw miaw miaw miaw',
      newCard: 'MIAW!', dupe: 'MIAW MIAW',
    } },
    wakaka_people: { cards: [['marsha', 'A'], ['greesel', 'A']], text: { found: 'GLICA FOUND', button: 'GLICA?' } },
    '12_seconds': { cards: [['lana', 'A'], ['nayla', 'A']], text: { found: 'LANAY FOUND', button: 'LANAY!!' } },
    dekat_namun_jauh: { cards: [['danella', 'A'], ['daisy', 'A']] },
    bagai_cinta_pertama: { anyMember: 'S' },
    jurus_rahasia_teleport_revoice: { oneOf: [['ella', 'A'], ['aralie', 'A'], ['oniel', 'A'], ['cynthia', 'A'], ['freya', 'A']] },
    refrain_penuh_harapan_revoice: { oneOf: [['greesel', 'A'], ['eli', 'A'], ['lyn', 'A'], ['lulu', 'A']] },
    seesaw_game_penuh_air_mata_revoice: { oneOf: [['lulu', 'A'], ['oniel', 'A'], ['freya', 'A'], ['eli', 'A']] },
    kamulah_yang_memberi_tahu_aku: { oneOf: [['cynthia', 'A'], ['lyn', 'A'], ['freya', 'A'], ['nachia', 'A']] },
    pujangga_revoice: { oneOf: [['lulu', 'S'], ['lulu', 'S'], ['lulu', 'S'], ['lulu', 'S'], ['aralie', 'S']] },
    andai_ku_bukan_idola: { cards: [['fiony', 'A']] },
    beginners_gamble: { equipped: 'A' },
    raja_hati: { equipped: 'A' },
    sahabat_atau_cinta: { equipped: 'S' },
    percik_kecil: { equipped: 'A' },
    oh_my_pumpkin: { equipped: 'A' },
    go_and_fight: { cards: [['michie', 'A']] },
    bibir_yang_telah_dicuri: { cards: [['indah', 'A']] },
    kusangatsuka: { cards: [['feni', 'A']] },
    ingatan_kosmos: { equipped: 'A' },
    laptime_masa_remaja: { equipped: 'A' },
    belalang_yang_membangkang: { equipped: 'S' },
    magic_hour: { equipped: 'A' },
    langit_biru_cinta_searah: { equipped: 'A' },
    must_be_now: { equipped: 'A' },
    apa_yang_sang_gadis_perbuat_di_musim_panas: { equipped: 'A' },
    eureka_milik_kita: { equipped: 'A' },
    jiwaru_days: { equipped: 'A' },
    green_flash: { equipped: 'A' },
    better: { equipped: 'A' },
    seventeen: { equipped: 'A' },
    aitakatta: { equipped: 'A' },
    sayonara_crawl: { equipped: 'A' },
    kebun_binatang_saat_hujan: { equipped: 'A' },
    'Ponytail_dan_Shu-Shu': { equipped: 'A' },
    masa_depan_yang_menyilaukan_mata: { equipped: 'A' },
    benang_sari_putik_dan_kupu_kupu_malam: { cards: [['marsha', 'S'], ['greesel', 'S']], text: { found: 'GLICA FOUND', button: 'GLICA?' } },
    dialog_dengan_kenari: { equipped: 'A' },
    only_today: { equipped: 'S' },
    '109_marukyuu': { equipped: 'A' },
    flying_high: { equipped: 'A' },
    cara_ceroboh_untuk_mencinta: { equipped: 'A' },
    cara_meminum_ramune: { equipped: 'A' },
    balerina_dalam_sepi: { equipped: 'A' },
    burung_unta_si_pembohong: { equipped: 'A' },
    finland_miracle: { equipped: 'A' },
    rapsodi: { equipped: 'A' },
    menanti: { equipped: 'A' },
    sweet___bitter: { equipped: 'A' },
    relax: { equipped: 'A' },
    bukan_alpukat: { equipped: 'S' },
    fajar_sang_idola: { equipped: 'A' },
    bersama_sama_semuanya: { equipped: 'S' },
    sobakasu_no_kiss: { equipped: 'A' },
    high_tension: { equipped: 'A' },
    kenyataan_yang_ternoda: { equipped: 'A' },
    after_rain: { equipped: 'A' },
    musim_yang_selanjutnya: { equipped: 'A' },
    everyday_kachuusha: { equipped: 'A' },
    seesaw_game_penuh_air_mata: { equipped: 'A' },
    uza: { equipped: 'A' },
    saka_agari: { equipped: 'A' },
    balada_serangga: { equipped: 'A' },
    to_be_continued: { equipped: 'A' },
    telapak_tangan: { equipped: 'A' },
    dirimu_melody: { equipped: 'A' },
    cinta_pertama: { equipped: 'A' },
    sungai_impian: { equipped: 'A' },
    pesawat_kertas_365_hari: { equipped: 'A' },
    persentase_meteor: { equipped: 'A' },
    arah_sang_cinta_dan_balasannya: { equipped: 'A' },
    papan_penanda_isi_hati: { equipped: 'A' },
    sakura_no_hanabiratachi: { equipped: 'A' },
    dua_orang_yang_terlarang: { anyMember: 'S' },
    beach_sandal: { equipped: 'A' },
    dont_disturb: { equipped: 'A' },
    fortune_cookie_yang_mencinta: { equipped: 'A' },
    baby_baby_baby: { equipped: 'A' },
    bingo: { equipped: 'A' },
    himawari: { equipped: 'A' },
    river: { equipped: 'A' },
    jejak_awan_pesawat: { equipped: 'A' },
    cahaya_panjang: { equipped: 'A' },
    ekor_malaikat: { equipped: 'A' },
    jurus_rahasia_teleport: { equipped: 'A' },
    Heavy_Rotation: { equipped: 'A' },
    overture: { cards: [['marsha', 'S']] },
    dai_dai_dai: { anyMember: 'S' },
    onyx: { anyMember: 'A' },
    heart_gata_virus: { anyMember: 'A' },
    punkish: { anyMember: 'S' },
    kusuka_hari_minggu: { anyMember: 'A' },
    sambil_menggandeng_erat_tanganku: { anyMember: 'A' },
  };

  const DEFAULT_CHANCE = 1;
  const CHIME_GAIN = 3;

  const END_DAY = null;

  const TZ_KEY = 'jeketi.treasure';
  const BURST_COLORS = {
    C: ['#e0a56b', '#f6c897'], B: ['#ff3b3b', '#ffb23d', '#ffffff'], A: ['#b06bff', '#e9d2ff', '#ffffff'],
    S: ['#ffd23f', '#fffbd2', '#ffb300'], SS: ['#ffe680', '#ff9fd0', '#7fe0ff', '#ffffff', '#c9a0ff'],
  };
  const active = () => {
    if (!END_DAY) return true;
    const k = window.TT && TT.ok() ? TT.dayKey() : null;
    return !!k && String(k) < END_DAY;
  };
  const snd = (name, ...a) => { try { window.SFX && SFX[name](...a); } catch (e) {  } };
  function sfx(t) {
    snd('cardTap', Cards.TIERS.indexOf(t));
    try {
      if (t.id === 'S' || t.id === 'SS') { if (typeof playStampSound === 'function') playStampSound('S'); }
      if (t.id !== 'C' && t.id !== 'B' && typeof playRecordSound === 'function') playRecordSound();
    } catch (e) {  }
  }

  let tzStore = (() => { try { return JSON.parse(localStorage.getItem(TZ_KEY)) || {}; } catch (e) { return {}; } })();
  const tzSave = () => { try { localStorage.setItem(TZ_KEY, JSON.stringify(tzStore)); } catch (e) {  } };

  let ac = null;
  function audio() {
    if (!ac) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return null;
      try { ac = new A(); } catch (e) { return null; }
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    return ac;
  }
  function chime() {
    const a = audio();
    if (!a) return;
    const t0 = a.currentTime + 0.01;
    const comp = a.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 8;
    comp.attack.value = 0.003; comp.release.value = 0.2;
    const master = a.createGain();
    master.gain.value = CHIME_GAIN;
    master.connect(comp); comp.connect(a.destination);
    const tone = (f, t, vol, len, type) => {
      const o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + len + 0.05);
    };
    tone(523.25, t0, 0.14, 0.18, 'sine');
    [1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone(f, t0 + 0.04 + i * 0.07, 0.15, 0.55, 'triangle'));
    tone(3136, t0 + 0.32, 0.05, 0.6, 'sine');
  }

  let tzToastEl = null, tzToastTimer = 0;
  function tzToast(title, sub) {
    if (!tzToastEl) {
      tzToastEl = document.createElement('div');
      tzToastEl.id = 'tz-toast';
      document.body.appendChild(tzToastEl);
    }
    tzToastEl.innerHTML = '<b></b><small></small>';
    tzToastEl.firstChild.textContent = title;
    tzToastEl.lastChild.textContent = sub || '';
    tzToastEl.classList.remove('show');
    void tzToastEl.offsetWidth;
    tzToastEl.classList.add('show');
    clearTimeout(tzToastTimer);
    tzToastTimer = setTimeout(() => tzToastEl.classList.remove('show'), 2200);
  }

  let lastId = null, huntId = null;
  function textFor(id) {
    const t = (TREASURES[id] && TREASURES[id].text) || {};
    return { found: t.found || 'TREASURE FOUND', button: t.button || 'ACCEPT',
             newCard: t.newCard || 'NEW CARD!', dupe: t.dupe || 'DUPLICATE' };
  }

  function tzPlay(drops, done) {
    const words = textFor(lastId);
    if (!Array.isArray(drops)) drops = [drops];
    const n = drops.length;
    const ov = document.createElement('div');
    ov.id = 'tz';
    if (n > 1) ov.classList.add('multi');
    ov.style.setProperty('--n', n);
    ov.innerHTML =
      '<div class="tz-title"></div>' +
      '<div class="tz-stage"><div class="tz-glow"></div><div class="tz-card"></div>' +
        '<div class="tz-chest"><div class="tz-body"></div><div class="tz-lid"></div></div></div>' +
      '<div class="tz-info"></div><button type="button" class="tz-accept"></button><div class="cv-burst"></div>';
    document.body.appendChild(ov);
    ov.querySelector('.tz-title').textContent = words.found + '!';
    ov.querySelector('.tz-accept').textContent = words.button;
    Cards.enableTilt(ov);
    const q = (sel) => ov.querySelector(sel);
    const stage = q('.tz-stage'), chest = q('.tz-chest'), glow = q('.tz-glow'), cardBox = q('.tz-card'),
          title = q('.tz-title'), info = q('.tz-info'), btn = q('.tz-accept'), fx = q('.cv-burst');

    const cards = drops.map(d => {
      const c = Cards.makeCard(d.m, d.t, true);
      c.classList.add('flipped');
      cardBox.appendChild(c);
      info.insertAdjacentHTML('beforeend',
        `<div class="tz-one cv-info"><span class="tz-new">${d.isNew ? words.newCard : words.dupe + ' ×' + d.n}</span>` +
        `<b>${d.m.name}</b><span>Team ${d.m.team}</span><em class="chip t-${d.t.id.toLowerCase()}">${d.t.id} · ${d.t.name}</em></div>`);
      return c;
    });
    info.style.visibility = 'hidden';
    btn.style.visibility = 'hidden';
    cardBox.style.opacity = 0;

    let ready = false, closed = false;
    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));

    at(180, () => snd('deal'));
    at(520, () => chest.classList.add('shake'));
    at(950, () => { chest.classList.add('open'); snd('flip'); });
    at(1200, () => {
      const r = stage.getBoundingClientRect();
      fx.style.left = (r.left + r.width / 2) + 'px';
      fx.style.top = (r.top + r.height / 2) + 'px';
      cardBox.style.opacity = 1;
      cardBox.animate([
        { transform: 'translateY(14%) scale(.3)', opacity: 0 },
        { transform: 'translateY(-8%) scale(1.06)', opacity: 1, offset: .7 },
        { transform: 'none', opacity: 1 },
      ], { duration: 520, easing: 'cubic-bezier(.3,.9,.4,1)', fill: 'both' });
      chest.animate([
        { transform: 'none', opacity: 1 },
        { transform: 'translateY(40%) scale(.9)', opacity: 0 },
      ], { duration: 420, delay: 160, easing: 'ease-in', fill: 'forwards' });
      glow.animate([{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: .55 }], { duration: 900, fill: 'forwards' });
      cards.forEach(c => c.classList.remove('flipped'));
      title.classList.add('show');
      const best = drops.reduce((a, d) => (Cards.TIERS.indexOf(d.t) > Cards.TIERS.indexOf(a.t) ? d : a), drops[0]);
      const cols = BURST_COLORS[best.t.id], cnt = ({ C: 10, B: 12, A: 16, S: 24, SS: 32 }[best.t.id] || 12);
      fx.innerHTML = '';
      for (let i = 0; i < cnt; i++) {
        const p = document.createElement('i');
        p.style.setProperty('--a', (Math.PI * 2 * i / cnt + Math.random() * .4) + 'rad');
        p.style.setProperty('--d', (r.width * (.6 + Math.random() * .7) / (n > 1 ? 1.6 : 1)).toFixed(0) + 'px');
        p.style.setProperty('--c', cols[i % cols.length]);
        fx.appendChild(p);
      }
      at(1100, () => { fx.innerHTML = ''; });
      sfx(best.t);
    });
    at(1700, () => {
      info.style.visibility = ''; info.style.animation = 'tz-fade .3s ease-out';
      btn.style.visibility = ''; btn.style.animation = 'tz-fade .3s ease-out';
      ready = true;
    });

    function finish() {
      if (closed || !ready) return;
      closed = true;
      timers.forEach(clearTimeout);
      document.removeEventListener('keydown', onKey, true);
      snd('close');
      ov.classList.add('out');
      setTimeout(() => { ov.remove(); try { done && done(); } catch (e) { console.error(e); } }, 230);
    }
    function onKey(e) {
      if (e.code !== 'Enter' && e.code !== 'Space' && e.code !== 'Escape') return;
      e.preventDefault(); e.stopPropagation();
      finish();
    }
    btn.addEventListener('click', (e) => { e.stopPropagation(); finish(); });
    document.addEventListener('keydown', onKey, true);
  }

  function resolve(song) {
    const tr = TREASURES[song.id];
    if (!tr) return [];
    if (tr.cards) return tr.cards;
    if (tr.oneOf) return [tr.oneOf[Math.floor(Math.random() * tr.oneOf.length)]];
    if (tr.anyMember) {
      const pool = Cards.MEMBERS.filter(m => m.id !== song.guest);
      const list = pool.length ? pool : Cards.MEMBERS;
      return [[list[Math.floor(Math.random() * list.length)].id, tr.anyMember]];
    }
    if (tr.equipped) {
      let ids = [];
      try {
        const run = window.Shop && Shop.getRun && Shop.getRun();
        ids = ((run && run.cards) || []).map(c => c && c.id);
      } catch (e) {  }
      ids = ids.filter((id, i) => id && id !== song.guest && Cards.memberOf(id) && ids.indexOf(id) === i);
      if (!ids.length) ids = Cards.MEMBERS.map(m => m.id);
      return [[ids[Math.floor(Math.random() * ids.length)], tr.equipped]];
    }
    return [];
  }

  window.Treasure = {
    roll(song) {
      huntId = song ? song.id : null;
      const tr = song && TREASURES[song.id];
      if (!tr || !active() || tzStore[song.id]) return false;
      return Math.random() < (typeof tr.chance === 'number' ? tr.chance : DEFAULT_CHANCE);
    },
    text: textFor,
    isFound(id) { return active() && !!tzStore[id]; },
    collect(song) {
      if (!song || !TREASURES[song.id]) return null;
      const drops = resolve(song).map(([id, tier]) => Cards.give(id, tier)).filter(Boolean);
      if (!drops.length) return null;
      tzStore[song.id] = 1; tzSave();
      lastId = song.id;
      window.dispatchEvent(new CustomEvent('cards:change'));
      return drops;
    },
    play: tzPlay,
    toast: tzToast,
    hunt() {
      audio();
      const t = (TREASURES[huntId] && TREASURES[huntId].text) || {};
      tzToast(t.hunt || 'TREASURE HUNT!', t.huntSub || 'Hit the chest note, then finish the song');
    },
    secured() {
      chime();
      const t = (TREASURES[huntId] && TREASURES[huntId].text) || {};
      tzToast(t.secured || 'TREASURE SECURED!', t.securedSub || 'Finish the song to open it');
    },
    reset(id) { if (id) delete tzStore[id]; else tzStore = {}; tzSave(); },
  };
})();
