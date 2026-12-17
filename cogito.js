/* Cogito : module commun à tous les casse-tête.
   Réglages (thème, sons, vibrations), statistiques et séries, grilles du jour et archives.
   Chargé dans le <head> de chaque page, avant les styles du jeu. */
(function () {
  'use strict';
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch (e) { return d } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } }
  };

  /* ---------- Dates (nombres AAAAMMJJ) ---------- */
  const num = d => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  const toDate = n => new Date(Math.floor(n / 10000), Math.floor(n / 100) % 100 - 1, n % 100, 12);
  const shift = (n, k) => { const d = toDate(n); d.setDate(d.getDate() + k); return num(d) };
  const realToday = () => num(new Date());
  const FIRST = 20260101; // première date proposée dans les archives

  let arch = null;
  try {
    const p = new URLSearchParams(location.search).get('d');
    if (p && /^\d{8}$/.test(p)) {
      const n = +p, d = toDate(n);
      if (num(d) === n && n >= FIRST && n < realToday()) arch = n;
    }
  } catch (e) { }
  const day = () => arch || realToday();
  const label = (n, opt) => toDate(n).toLocaleDateString('fr-FR', opt || { weekday: 'long', day: 'numeric', month: 'long' });

  /* ---------- Réglages ---------- */
  const DEF = { theme: 'auto', sound: false, vib: true };
  const settings = () => Object.assign({}, DEF, LS.get('cogito.settings', {}));
  const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: light)') : null;
  function applyTheme() {
    const t = settings().theme, light = t === 'light' || (t === 'auto' && mq && mq.matches);
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', light ? '#f4f1ea' : '#151a21');
  }
  function setSetting(k, v) { const s = settings(); s[k] = v; LS.set('cogito.settings', s); if (k === 'theme') applyTheme() }

  // Thème clair : seul l'habillage change, les plateaux de jeu gardent leur fond sombre
  const css = `
html[data-theme=light]{color-scheme:light;--line:#ddd6c8;--bg:#f4f1ea;--panel:#ffffff;--panel2:#d9d2c3;--ink:#1f2630;--mute:#646d7b;--acc:#d4962a;--bad:#c9423b}
html[data-theme=light] .tools svg{stroke:var(--ink)}
html[data-theme=light] .tools button,html[data-theme=light] .lv button{box-shadow:0 1px 3px rgba(40,30,10,.12)}
html[data-theme=light] .lv button[aria-pressed=true] small{color:#c3c9d3}
html[data-theme=light] #modes button[aria-pressed="true"]{color:var(--bg)}
html[data-theme=light] a.card{box-shadow:0 1px 4px rgba(40,30,10,.1)}
.cg-arch{display:flex;justify-content:space-between;align-items:center;gap:10px;background:var(--panel);border:1.5px solid var(--acc);border-radius:12px;padding:8px 12px;margin:0 0 10px;font-size:16px}
.cg-arch a{color:var(--ink);font-weight:600;white-space:nowrap;min-height:36px;display:flex;align-items:center}`;
  const st = document.createElement('style'); st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
  applyTheme();
  if (mq) { const f = () => applyTheme(); mq.addEventListener ? mq.addEventListener('change', f) : mq.addListener(f) }

  /* ---------- Sons (Web Audio, sans fichier) ---------- */
  let ac = null;
  function tone(freq, t0, dur, vol, type) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .008);
    g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + dur + .02);
  }
  function sfx(kind, force) {
    if (!force && !settings().sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime + .01;
      if (kind === 'win') [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, t + i * .09, .35, .12, 'triangle'));
      else if (kind === 'end') [392, 329.63, 261.63].forEach((f, i) => tone(f, t + i * .12, .3, .1, 'triangle'));
      else tone(880, t, .06, .07, 'sine');
    } catch (e) { }
  }
  // Les jeux appellent navigator.vibrate sur les actions marquantes : on s'y branche pour
  // respecter le réglage « Vibrations » et jouer un petit son quand « Sons » est activé.
  const nativeVib = navigator.vibrate ? navigator.vibrate.bind(navigator) : null;
  try {
    Object.defineProperty(navigator, 'vibrate', {
      configurable: true, writable: true,
      value: function (p) { sfx('tap'); if (nativeVib && settings().vib) { try { return nativeVib(p) } catch (e) { } } return true }
    });
  } catch (e) { }

  /* ---------- Statistiques ---------- */
  // Journal : {g: jeu, at: date réelle, pd: date de la grille du jour (sinon absent), l: niveau, t: secondes, s: score}
  function win(g, o) {
    o = o || {};
    const e = { g, at: realToday() };
    if (o.daily) e.pd = day();
    if (o.l) e.l = String(o.l);
    if (o.t != null) e.t = Math.round(o.t);
    if (o.s != null) e.s = o.s;
    if (o.h) e.h = o.h;
    const log = LS.get('cogito.log', []); log.push(e);
    while (log.length > 4000) log.shift();
    LS.set('cogito.log', log);
    if (!LS.get('cogito.since', null)) LS.set('cogito.since', realToday());
    sfx(o.end ? 'end' : 'win');
  }
  const log = () => LS.get('cogito.log', []);

  // Grilles du jour terminées : { jeu: [niveaux] } pour une date donnée
  function doneOn(n) {
    const r = {};
    log().forEach(e => { if (e.pd === n) (r[e.g] = r[e.g] || []).includes(e.l) || r[e.g].push(e.l) });
    return r;
  }
  // Série : jours consécutifs avec au moins une grille du jour résolue le jour même
  function streaks(g) {
    const days = new Set();
    log().forEach(e => { if (e.pd && e.pd === e.at && (!g || e.g === g)) days.add(e.pd) });
    const T = realToday();
    let cur = 0, d = days.has(T) ? T : shift(T, -1);
    while (days.has(d)) { cur++; d = shift(d, -1) }
    let best = 0, run = 0, prev = null;
    [...days].sort().forEach(x => { run = prev && shift(prev, 1) === x ? run + 1 : 1; prev = x; if (run > best) best = run });
    return { cur, best, today: days.has(T) };
  }
  function gameStats(g) {
    const E = log().filter(e => e.g === g), lv = {};
    E.forEach(e => {
      const k = e.l || '—', x = lv[k] = lv[k] || { n: 0, sum: 0, nt: 0, best: null, sumS: 0, ns: 0, bestS: null };
      x.n++;
      if (e.t != null) { x.sum += e.t; x.nt++; if (!e.h && (x.best === null || e.t < x.best)) x.best = e.t }
      if (e.s != null) { x.sumS += e.s; x.ns++; if (x.bestS === null || e.s > x.bestS) x.bestS = e.s }
    });
    return { n: E.length, daily: E.filter(e => e.pd).length, levels: lv, streak: streaks(g) };
  }

  /* ---------- Bandeau « archive » dans les jeux ---------- */
  function banner() {
    if (!arch) return;
    const h = document.querySelector('header');
    if (!h || document.querySelector('.cg-arch')) return;
    const b = document.createElement('div'); b.className = 'cg-arch';
    b.innerHTML = '<span>Archive : grille du ' + label(arch, { day: 'numeric', month: 'long', year: 'numeric' }) + '</span><a href="./">Aujourd’hui ›</a>';
    h.insertAdjacentElement('afterend', b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', banner); else banner();

  window.Cogito = {
    day, arch: () => arch, realToday, shift, toDate, num, FIRST,
    dateLabel: () => label(day()), label,
    settings, setSetting, sfx,
    win, log, doneOn, streaks, gameStats,
    fmt: s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
  };
})();

/* ---------- Tutoriel de première ouverture ---------- */
(function () {
  const G = (n, f, extra) => { // grille n×n ; f(r,c) → {fill, txt, col}
    let s = `<svg viewBox="0 0 ${n * 10 + 2} ${n * 10 + 2}" class="tg">`;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const o = f(r, c) || {};
      s += `<rect x="${c * 10 + 1.5}" y="${r * 10 + 1.5}" width="9" height="9" rx="1.6" fill="${o.fill || '#212833'}"/>`;
      if (o.txt) s += `<text x="${c * 10 + 6}" y="${r * 10 + 7.4}" font-size="${o.fs || 6}" text-anchor="middle" fill="${o.col || '#151a21'}" font-weight="700">${o.txt}</text>`;
    }
    return s + (extra || '') + '</svg>';
  };
  const K = '♛', X = '✕';
  const ZC = ['#f1d9bd', '#90a4c2', '#d8b4df', '#acc7aa'];
  const ZR = ['0011', '0211', '2233', '2333'];
  const SUN = '☀', MOON = '☾';
  const T = {
    rois: [
      ['Un roi par ligne, colonne et zone', G(4, (r, c) => ({ fill: ZC[+ZR[r][c]], txt: [[0, 1], [1, 3], [2, 0], [3, 2]].some(([a, b]) => a === r && b === c) ? K : '', fs: 7 })), 'Chaque ligne, chaque colonne et chaque zone de couleur contient exactement un roi (deux en mode 2 rois).'],
      ['Les rois ne se touchent pas', G(3, (r, c) => r === 1 && c === 1 ? { fill: '#f1d9bd', txt: K, fs: 7 } : { fill: '#f1d9bd', txt: X, col: '#c9423b', fs: 5 }), 'Même en diagonale : les huit cases autour d’un roi restent vides.'],
      ['Touchez pour marquer', G(3, (r, c) => ({ fill: '#acc7aa', txt: c === 0 ? '' : c === 1 ? '•' : K, fs: 7 })) , 'Un toucher pose un point (case exclue), un deuxième un roi. Glissez pour poser plusieurs points. « Indice » explique la prochaine déduction, mais il est compté.']
    ],
    cube: [
      ['Tournez le cube', '<svg viewBox="0 0 60 50" class="tg"><path d="M30 6 50 16 30 26 10 16z" fill="#e2e6ee"/><path d="M10 16 30 26v20L10 36z" fill="#b9c0cc"/><path d="M50 16 30 26v20l20-10z" fill="#cfd5df"/><path d="M6 44q24 10 48 0" stroke="#f0c36b" stroke-width="2.4" fill="none"/><path d="m50 40 5 4-6 2" stroke="#f0c36b" stroke-width="2.4" fill="none"/></svg>', 'Glissez un doigt pour tourner le cube, pincez pour zoomer.'],
      ['Faites sortir les flèches', G(4, (r, c) => r === 1 ? { fill: '#2a313d', txt: c === 3 ? '➜' : '–', col: '#f0c36b', fs: 6 } : {}), 'Touchez une flèche : elle avance dans le sens de sa pointe et quitte le cube, si rien ne lui barre la route.'],
      ['Attention aux vies', '<svg viewBox="0 0 60 20" class="tg"><text x="30" y="15" text-anchor="middle" font-size="14" fill="#e0605a">♥ ♥ <tspan fill="#3a414c">♥</tspan></text></svg>', 'Une flèche qui bute contre une autre coûte une vie. Videz le cube pour gagner.']
    ],
    blocs: [
      ['Glissez les pièces', G(5, (r, c) => (r === 3 && c < 3) || (r === 2 && c === 0) ? { fill: '#4f78e6' } : {}), 'Faites glisser les trois pièces du bas sur le plateau. Elles ne pivotent pas.'],
      ['Complétez lignes et colonnes', G(5, (r, c) => r === 2 ? { fill: '#f2cf45' } : (c === 1 && r > 2 ? { fill: '#5cc46a' } : {})), 'Une ligne ou une colonne pleine disparaît. Plusieurs d’un coup, et les combos enchaînés, rapportent beaucoup plus.'],
      ['Défi du jour', '<svg viewBox="0 0 60 24" class="tg"><text x="30" y="17" text-anchor="middle" font-size="13" fill="#f0c36b">★ même suite ★</text></svg>', 'La partie s’arrête quand plus aucune pièce ne rentre. Le défi du jour donne la même suite de pièces à tout le monde.']
    ],
    soleils: [
      ['Autant de chaque', G(4, (r, c) => ({ fill: '#2a313c', txt: 'SMSM,MSMS,SSMM,MMSS'.split(',')[r][c] === 'S' ? SUN : MOON, col: 'SMSM,MSMS,SSMM,MMSS'.split(',')[r][c] === 'S' ? '#f2b33d' : '#8fb3e6', fs: 7 })), 'Chaque ligne et chaque colonne contient autant de soleils que de lunes.'],
      ['Jamais trois pareils', G(3, (r, c) => r === 1 ? { fill: '#2a313c', txt: SUN, col: c === 2 ? '#e0605a' : '#f2b33d', fs: 7 } : {}), 'Pas plus de deux symboles identiques côte à côte, en ligne comme en colonne.'],
      ['Les signes = et ×', '<svg viewBox="0 0 64 22" class="tg"><rect x="2" y="2" width="18" height="18" rx="3" fill="#2a313c"/><text x="11" y="16" font-size="13" text-anchor="middle" fill="#f2b33d">☀</text><text x="25" y="16" font-size="12" text-anchor="middle" fill="#eef2fa">=</text><rect x="30" y="2" width="18" height="18" rx="3" fill="#2a313c"/><text x="39" y="16" font-size="13" text-anchor="middle" fill="#f2b33d">☀</text></svg>', '« = » relie deux cases identiques, « × » deux cases opposées. Touchez une case pour alterner soleil, lune et vide.']
    ],
    fil: [
      ['Partez du 1', G(4, (r, c) => r === 0 && c === 0 ? { fill: '#eef2fa', txt: '1' } : r === 3 && c === 3 ? { fill: '#eef2fa', txt: '2' } : {}), 'Posez le doigt sur le 1 et tracez un chemin case par case, en ligne droite ou en tournant.'],
      ['Toutes les cases, dans l’ordre', G(4, (r, c) => ({ fill: '#e8a85b', txt: r === 0 && c === 0 ? '1' : r === 3 && c === 3 ? '2' : '' })), 'Le chemin passe par les numéros dans l’ordre et remplit toutes les cases, sans traverser les murs.'],
      ['Revenez en arrière', '<svg viewBox="0 0 60 22" class="tg"><text x="30" y="16" text-anchor="middle" font-size="13" fill="#f0c36b">← ↩</text></svg>', 'Repassez sur la case précédente pour effacer le dernier segment, ou touchez une case du chemin pour le couper là.']
    ],
    pixels: [
      ['Les indices', G(5, (r, c) => r === 2 && (c < 3 || c === 4) ? { fill: '#f0c36b' } : {}), 'Les nombres d’une ligne donnent la longueur des groupes de cases noires, dans l’ordre. Ici « 3 1 ».'],
      ['Au moins une case vide entre deux groupes', G(5, (r, c) => r === 2 && c === 3 ? { fill: '#212833', txt: X, col: '#8a93a3', fs: 6 } : r === 2 && c !== 3 ? { fill: '#f0c36b' } : {}), 'Marquez d’une croix les cases sûres d’être vides (appui long ou bouton ×).'],
      ['Révélez le dessin', G(5, (r, c) => '.#.#.|#####|#####|.###.|..#..'.split('|')[r][c] === '#' ? { fill: '#f0c36b' } : {}), 'Chaque grille cache un vrai dessin, que l’on trouve sans jamais deviner.']
    ],
    parking: [
      ['Faites glisser', G(4, (r, c) => r === 1 && c < 2 ? { fill: '#e8574f' } : c === 2 && r < 3 ? { fill: '#f2cf45' } : {}), 'Chaque véhicule glisse seulement dans le sens de sa longueur.'],
      ['Libérez la voiture rouge', G(4, (r, c) => r === 1 && c > 1 ? { fill: '#e8574f' } : c === 2 && r > 1 ? { fill: '#f2cf45' } : {}), 'Dégagez le passage pour que la voiture rouge atteigne la sortie, à droite.'],
      ['Visez l’optimum', '<svg viewBox="0 0 60 22" class="tg"><text x="30" y="17" text-anchor="middle" font-size="16" fill="#f0c36b">★★★</text></svg>', '3 étoiles en jouant le nombre minimal de coups, 2 jusqu’à 50 % de plus.']
    ],
    liens: [
      ['Reliez les paires', G(4, (r, c) => (r === 0 && (c === 0 || c === 3)) ? { fill: '#e8524a' } : (r === 3 && (c === 0 || c === 3)) ? { fill: '#4f8ff0' } : {}), 'Tracez un tube entre les deux points de même couleur.'],
      ['Sans croiser', G(4, (r, c) => r === 0 ? { fill: '#e8524a' } : r === 3 || (c === 0 && r > 0) || (c === 3 && r > 0) ? { fill: '#4f8ff0' } : {}), 'Les tubes ne se croisent jamais.'],
      ['Remplissez tout', G(4, (r, c) => ({ fill: r === 0 ? '#e8524a' : (r === 1 && c > 0 && c < 3) || (r === 2 && c > 0 && c < 3) ? '#3fbf6f' : '#4f8ff0' })), 'La grille est résolue quand toutes les paires sont reliées et que toutes les cases sont remplies.']
    ]
  };
  const id = (location.pathname.match(/\/(\w+)\/(?:index\.html)?$/) || [])[1];
  if (!T[id]) return;
  const css = `.tu{position:fixed;inset:0;z-index:50;display:none;place-items:end center;background:rgba(5,8,12,.6)}
.tu>div{background:var(--panel);width:min(560px,100%);border-radius:22px 22px 0 0;padding:20px 18px calc(20px + env(safe-area-inset-bottom));max-height:90vh;overflow:auto}
.tu h2{font-size:28px;margin:0 0 6px;line-height:1.1}.tu p{margin:0 0 10px;color:var(--mute)}
.tu .ill{display:grid;place-items:center;background:#151a21;border-radius:16px;padding:14px;margin:6px 0 12px;min-height:150px}
.tu .tg{width:150px;max-height:150px;animation:tuin .35s ease-out}
@keyframes tuin{from{opacity:0;transform:scale(.92)}}
.tu .dots{display:flex;gap:6px;justify-content:center;margin:6px 0 12px}.tu .dots i{width:8px;height:8px;border-radius:50%;background:var(--panel2)}.tu .dots i.on{background:var(--ink)}
.tu .bt{display:grid;grid-template-columns:1fr 2fr;gap:8px}.tu button{font:inherit;border:0;border-radius:14px;min-height:48px;cursor:pointer}
.tu .nx{background:var(--ink);color:var(--bg);font-weight:600}.tu .sk{background:transparent;color:var(--mute);border:1.5px solid var(--panel2)}
.tu .rules{color:var(--mute);font-size:16px}.tu .rules summary{display:none}
.cg-how{display:block;width:100%;margin-top:18px;background:transparent;border:1.5px solid var(--panel2)!important;border-radius:14px;min-height:46px;color:var(--ink)}
details.help{display:none!important}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function open() {
    const steps = T[id], det = document.querySelector('details.help');
    const all = steps.concat(det ? [['Toutes les règles', '', '<div class="rules">' + det.innerHTML + '</div>']] : []);
    let k = 0;
    const w = document.createElement('div'); w.className = 'tu'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    document.body.appendChild(w); w.style.display = 'grid';
    const close = () => { w.remove(); try { localStorage.setItem('cogito.tuto.' + id, '1') } catch (e) { } };
    const show = () => {
      const [t, ill, txt] = all[k], last = k === all.length - 1;
      w.innerHTML = `<div><h2>${t}</h2>${ill ? `<div class="ill">${ill}</div>` : ''}${txt.startsWith('<') ? txt : `<p>${txt}</p>`}
<div class="dots">${all.map((_, i) => `<i class="${i === k ? 'on' : ''}"></i>`).join('')}</div>
<div class="bt"><button class="sk">${k ? 'Retour' : 'Passer'}</button><button class="nx">${last ? 'À vous de jouer' : k === steps.length - 1 ? 'Voir toutes les règles' : 'Suivant'}</button></div></div>`;
      w.querySelector('.sk').onclick = () => { if (k) { k--; show() } else close() };
      w.querySelector('.nx').onclick = () => { if (last) close(); else { k++; show() } };
    };
    show();
    w.addEventListener('click', e => { if (e.target === w) close() });
  }
  function init() {
    const det = document.querySelector('details.help');
    if (det && !document.querySelector('.cg-how')) {
      const b = document.createElement('button'); b.className = 'cg-how'; b.textContent = 'Comment jouer ?'; b.onclick = open;
      det.insertAdjacentElement('afterend', b);
    }
    let seen = false; try { seen = !!localStorage.getItem('cogito.tuto.' + id) } catch (e) { }
    if (!seen) setTimeout(open, 300);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
