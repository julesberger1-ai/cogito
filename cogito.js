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
  const DEF = { theme: 'dark', sound: false, vib: true };
  const settings = () => Object.assign({}, DEF, LS.get('cogito.settings', {}));
  const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: light)') : null;
  function applyTheme() {
    const t = settings().theme, light = t === 'light' || (t === 'auto' && mq && mq.matches);
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', light ? '#f3f1ec' : '#1c2127');
  }
  function setSetting(k, v) { const s = settings(); s[k] = v; LS.set('cogito.settings', s); if (k === 'theme') applyTheme() }

  /* Thème « Ardoise ambre » : toutes les couleurs et la police communes à l'app.
     Les jeux n'utilisent que ces variables (ou Cogito.PAL pour les canvas).
     Thème clair : seul l'habillage change, les plateaux de jeu gardent leur fond sombre. */
  const css = `
:root{color-scheme:dark;--font:"Inter",system-ui,-apple-system,"Segoe UI",sans-serif;
--bg:#1c2127;--panel:#262d36;--panel2:#313a45;--line:#2f3740;--ink:#e6e8eb;--mute:#9aa3ad;
--acc:#e0a458;--on-acc:#1c2127;--bad:#d9695f;--ok:#7fb08a;--board:#161a1f;--cell:#242b34;--cell2:#2c343e;
--p1:#e0a458;--p2:#7fa2c9;--p3:#8fb89a;--p4:#c98a8a;--p5:#a69bcb;--p6:#6fb3b0;--p7:#d8c59a;--p8:#c97b5a;
--z1:#d9c7a7;--z2:#9fb2c8;--z3:#c4abc9;--z4:#a9c1a8;--z5:#d6a99a;--z6:#a7c4c4;--z7:#c9c09a;--z8:#b3a9cf;
--z9:#cfa7b4;--z10:#9fbfa0;--z11:#c2b29e;--z12:#a3b6d6;--z13:#d3b98f;--z14:#b7c7a1;--z15:#c7a3a3;--z16:#9ec7b8}
html[data-theme=light]{color-scheme:light;--line:#dcd8cf;--bg:#f3f1ec;--panel:#ffffff;--panel2:#e2ded5;--ink:#1f252c;--mute:#646d78;--acc:#c2863a;--on-acc:#1c2127;--bad:#c4473e;--ok:#4f8a5c}
body{font-family:var(--font)!important;font-feature-settings:"tnum" 1,"cv11" 1;letter-spacing:-.005em}
button,input,select,textarea,dialog{font-family:var(--font)!important}
h1,h2,h3,h4{letter-spacing:-.02em;font-weight:600}
html[data-theme=light] .tools svg{stroke:var(--ink)}
html[data-theme=light] .tools button,html[data-theme=light] .lv button{box-shadow:0 1px 3px rgba(30,30,30,.1)}
html[data-theme=light] .lv button[aria-pressed=true] small{color:#c3c9d3}
html[data-theme=light] #modes button[aria-pressed="true"]{color:var(--bg)}
html[data-theme=light] a.card{box-shadow:0 1px 4px rgba(30,30,30,.08)}
.cg-arch{display:flex;justify-content:space-between;align-items:center;gap:10px;background:var(--panel);border:1.5px solid var(--acc);border-radius:12px;padding:8px 12px;margin:0 0 10px;font-size:16px}
.cg-arch a{color:var(--ink);font-weight:600;white-space:nowrap;min-height:36px;display:flex;align-items:center}
.cg-modes{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;background:var(--panel);border-radius:13px;padding:3px;margin:0 0 8px!important}
.cg-modes button{background:transparent!important;border:0!important;border-radius:10px!important;min-height:44px!important;color:var(--mute)!important;font-weight:600!important;font-size:16px!important;padding:0 4px!important;position:relative}
.cg-modes button[aria-pressed=true]{background:var(--acc)!important;color:var(--on-acc)!important}
.cg-modes button.cg-ok::after{content:'✓';margin-left:5px;color:var(--ok);font-weight:700}
.cg-modes button.cg-ok[aria-pressed=true]::after{color:var(--on-acc)}
.cg-lvbar{display:grid;grid-template-columns:48px minmax(0,1fr) 48px;gap:6px;margin:0 0 8px}
.cg-lvbar[hidden]{display:none!important}
.cg-lvbar button{background:var(--panel);border:0;border-radius:12px;min-height:52px;color:var(--ink);cursor:pointer;font:inherit}
.cg-lvbar .pv,.cg-lvbar .nx{font-size:26px;line-height:1}
.cg-lvbar .nx.sk{font-size:17px;font-weight:700;color:var(--acc)}.cg-lvbar .nx.x{font-size:20px}.cg-lvbar .pk small.sk{color:var(--acc)}
.cg-lvbar button:disabled{opacity:.3;cursor:default}
.cg-lvbar .pk{display:flex;align-items:center;justify-content:center;column-gap:8px;row-gap:1px;flex-wrap:wrap;line-height:1.15;padding:4px 8px;min-width:0;overflow:hidden}
.cg-lvbar .pk b{font-size:17px;white-space:nowrap;flex:none}.cg-lvbar .pk b span{color:var(--mute);font-weight:400}
.cg-lvbar .pk small{color:var(--mute);font-size:14px;white-space:nowrap;min-width:0;max-width:100%;flex:0 1 auto;overflow:hidden;text-overflow:ellipsis}
.cg-lvbar .pk i,.cg-lvbar .pk em{flex:none}.cg-lvbar .pk i{font-style:normal;color:var(--acc);letter-spacing:1px;font-size:14px}
.cg-lvbar .pk em{font-style:normal;color:var(--mute);font-size:13px}
.lv button{padding-left:2px!important;padding-right:2px!important;white-space:nowrap;font-size:15px}
.cg-stars{font-size:34px;letter-spacing:4px;color:var(--acc);line-height:1.2;margin:0 0 4px}.cg-stars span{color:var(--mute)}`;
  if (!document.querySelector('link[data-cg-font]')) {
    const lf = document.createElement('link'); lf.rel = 'stylesheet'; lf.dataset.cgFont = '1';
    lf.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap';
    (document.head || document.documentElement).appendChild(lf);
  }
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
    try { dispatchEvent(new CustomEvent('cogito:win', { detail: e })) } catch (x) { }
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

  /* ---------- Mise à jour prête ----------
     Le service worker télécharge une nouvelle version en entier puis prend la main (controllerchange) :
     la page affichée tourne encore sur l'ancienne, on propose donc de redémarrer. Rien au tout premier lancement. */
  if ('serviceWorker' in navigator) {
    const had = !!navigator.serviceWorker.controller;
    let shown = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !shown) { shown = true; updToast() } });
    // App laissée ouverte en arrière-plan : on cherche une mise à jour en revenant dessus
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => { });
    });
    // Tous les niveaux hors ligne : une fois la page chargée et au calme, le service worker télécharge en fond
    // les paquets de niveaux qui lui manquent (une seule vérification par session ; rien à faire s'il les a déjà).
    const sync = () => { try { if (sessionStorage.getItem('cogito.lvsync')) return; sessionStorage.setItem('cogito.lvsync', '1') } catch (e) { }
      navigator.serviceWorker.ready.then(r => { r.active && r.active.postMessage('lvSync') }).catch(() => { }) };
    const later = () => setTimeout(() => (window.requestIdleCallback || (f => f()))(sync, { timeout: 5000 }), 3000);
    if (document.readyState === 'complete') later(); else addEventListener('load', later);
  }
  function updToast() {
    const t = document.createElement('div'); t.className = 'cg-upd'; t.setAttribute('role', 'status');
    t.innerHTML = '<span>Mise à jour téléchargée.</span><button class="go">Redémarrer</button><button class="x" aria-label="Plus tard">✕</button>';
    const s = document.createElement('style');
    s.textContent = `.cg-upd{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:70;display:flex;align-items:center;gap:8px;background:var(--panel);color:var(--ink);border:1.5px solid var(--acc);border-radius:14px;padding:8px 8px 8px 14px;box-shadow:0 6px 24px rgba(0,0,0,.35);font-size:15px;width:max-content;max-width:calc(100% - 24px);animation:cgUp .25s ease-out}
.cg-upd span{flex:1}.cg-upd button{border:0;border-radius:10px;min-height:40px;cursor:pointer;font:600 15px var(--font)}
.cg-upd .go{background:var(--acc);color:var(--on-acc);padding:0 14px}.cg-upd .x{background:transparent;color:var(--mute);min-width:36px;font-size:16px}
@keyframes cgUp{from{opacity:0;transform:translate(-50%,12px)}}`;
    document.head.appendChild(s);
    t.querySelector('.go').onclick = () => location.reload();
    t.querySelector('.x').onclick = () => t.remove();
    (document.body || document.documentElement).appendChild(t);
  }

  // Jeux, dans l'ordre de l'accueil
  const NAMES = { rois: 'Rois', rois2: 'Deux rois', cube: 'Cube', blocs: 'Blocs', soleils: 'Duo', fil: 'Fil', pixels: 'Pixels', parking: 'Parking', liens: 'Liens', sorties: 'Sorties', sudoku: 'Sudoku', ponts: 'Ponts', tubes: 'Tubes', lampes: 'Lampes', tentes: 'Tentes', mines: 'Mines', sommes: 'Sommes', caisses: 'Caisses', bus: 'Bus' };

  /* ---------- Sauvegarde de la progression (fichier) ----------
     Toutes les clés de l'app : « cogito.* » et « <jeu>.* » (les autres clés du même site ne sont pas touchées). */
  const OWN = new RegExp('^(cogito|' + Object.keys(NAMES).join('|') + ')\\.');
  function backup() {
    const d = {};
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (OWN.test(k)) d[k] = localStorage.getItem(k) } } catch (e) { }
    return { app: 'cogito', v: 1, at: new Date().toISOString(), d };
  }
  // Remplace la progression par celle du fichier ; renvoie le nombre de clés restaurées (0 si le fichier n'est pas valide)
  function restore(o) {
    if (!o || o.app !== 'cogito' || !o.d || typeof o.d !== 'object') return 0;
    const E = Object.entries(o.d).filter(([k, v]) => OWN.test(k) && typeof v === 'string');
    if (!E.length) return 0;
    try {
      const old = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (OWN.test(k)) old.push(k) }
      old.forEach(k => localStorage.removeItem(k));
      E.forEach(([k, v]) => localStorage.setItem(k, v));
    } catch (e) { return 0 }
    return E.length;
  }
  /* ---------- Classement entre joueurs (Supabase) ----------
     Chaque partie gagnée sans indice (grille du jour du jour même, grille libre ou niveau) est envoyée avec le pseudo
     du joueur : temps en secondes, ou score pour Blocs. File d'attente locale 'cogito.sendq' : rien n'est perdu hors
     ligne, l'envoi reprend au prochain lancement.
     Identité : 'cogito.device' est un identifiant aléatoire secret, envoyé avec les scores et jamais relu par l'app.
     Les classements désignent les joueurs par son empreinte publique (pid = 16 premiers caractères hexadécimaux du
     SHA-256 des 16 octets de l'identifiant) : personne ne peut publier à la place d'un autre joueur.
     Vues lues : rangs (rang, points et nombre de joueurs par grille), points_jour, progression.
     La clé ci-dessous est la clé publique du projet (lecture des vues et ajout de scores seulement). */
  const SB = 'https://xmtpbqousvezkalebciv.supabase.co/rest/v1/', SBK = 'sb_publishable_5RD3KP3v66TtoXeWIZ6rVA_gE7ZJIrE';
  const iso = n => String(Math.floor(n / 10000)) + '-' + String(Math.floor(n / 100) % 100).padStart(2, '0') + '-' + String(n % 100).padStart(2, '0');
  const fmtT = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const escH = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function device() {
    let d = LS.get('cogito.device', null);
    if (!d || !/^[0-9a-f-]{36}$/.test(d)) {
      try { d = crypto.randomUUID() } catch (e) {
        d = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16) });
      }
      LS.set('cogito.device', d);
    }
    return d;
  }
  // Identifiant public du joueur (calculé une fois, gardé avec l'identifiant d'appareil qu'il représente)
  async function pid() {
    const d = device(), c = LS.get('cogito.pid', null);
    if (c && c.d === d && c.p) return c.p;
    try {
      const b = new Uint8Array(d.replace(/-/g, '').match(/../g).map(x => parseInt(x, 16)));
      const h = new Uint8Array(await crypto.subtle.digest('SHA-256', b));
      const p = Array.from(h.slice(0, 8), x => x.toString(16).padStart(2, '0')).join('');
      LS.set('cogito.pid', { d, p }); return p;
    } catch (e) { return '' } // page non sécurisée : on ne se reconnaît pas dans les classements, le reste fonctionne
  }
  const pseudo = () => LS.get('cogito.pseudo', '');
  const cleanName = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 20);
  // Envoi de la file d'attente ; la promesse vaut true quand tout est parti
  let sending = null;
  function flush() {
    if (sending) return sending;
    sending = (async () => {
      const p = pseudo(); if (!p) return false;
      for (; ;) {
        const Q = LS.get('cogito.sendq', []); if (!Q.length) return true;
        if (navigator.onLine === false) return false;
        let st = 0;
        try {
          const res = await fetch(SB + 'scores', { method: 'POST', headers: { apikey: SBK, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
            body: JSON.stringify(Object.assign({}, Q[0], { player: p, device: device() })) });
          st = res.status;
        } catch (e) { return false } // hors ligne : on réessaiera
        // envoyé, ou refusé pour de bon (ex. grille du jour trop ancienne) : on passe au suivant ; sinon on réessaiera plus tard
        if (!(st >= 200 && st < 300) && ![400, 401, 403, 409, 422].includes(st)) return false;
        LS.set('cogito.sendq', LS.get('cogito.sendq', []).slice(1));
      }
    })();
    const done = () => { sending = null }; sending.then(done, done);
    return sending;
  }
  function setPseudo(s) {
    const n = cleanName(s), old = pseudo(); if (n.length < 2) return false;
    LS.set('cogito.pseudo', n);
    // Changement de pseudo : le dernier pseudo publié fait foi dans tous les classements ; une ligne témoin le publie tout de suite
    if (old && old !== n) { const q = LS.get('cogito.sendq', []); q.push({ game: 'pseudo', level: '—', day: null, value: 1 }); LS.set('cogito.sendq', q) }
    flush().then(backfill); return true;
  }
  // Rattrapage : les niveaux déjà réussis avant le classement comptent aussi dans « niveaux réussis ».
  // Le temps vient du journal quand une réussite sans indice y figure, sinon il est inconnu (UNK : affiché « — », jamais classé).
  const UNK = 9999999;
  const starsOf = (g, n) => { const v = LS.get('cogito.lv.' + g, null), s = v && v.d ? Math.round(+v.d[n]) : 0; return s >= 1 && s <= 3 ? s : 0 };
  let filling = null;
  function backfill() {
    if (filling) return filling;
    filling = (async () => {
      const p = pseudo(); if (!p || navigator.onLine === false) return;
      const done = LS.get('cogito.bd.bf', {}), log = LS.get('cogito.log', []);
      for (const g of Object.keys(NAMES)) {
        if (done[g]) continue;
        const v = LS.get('cogito.lv.' + g, null), ns = Object.keys(v && v.d ? v.d : {}).map(Number).filter(n => n >= 1 && n <= 1000);
        if (ns.length) {
          const best = {};
          log.forEach(e => {
            if (e.g !== g || e.h || !/^Niveau \d{1,4}$/.test(e.l || '')) return;
            const n = +e.l.slice(7), x = g === 'blocs' ? e.s : e.t;
            if (x == null || !(x >= 0)) return;
            best[n] = best[n] == null ? x : g === 'blocs' ? Math.max(best[n], x) : Math.min(best[n], x);
          });
          const dev = device(), rows = ns.map(n => ({ game: g, level: 'Niveau ' + n, day: null, value: best[n] != null ? Math.max(1, Math.round(best[n])) : g === 'blocs' ? 1 : UNK, etoiles: starsOf(g, n) || null, player: p, device: dev }));
          for (let i = 0; i < rows.length; i += 250) {
            let st = 0;
            try {
              const res = await fetch(SB + 'scores', { method: 'POST', headers: { apikey: SBK, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(rows.slice(i, i + 250)) });
              st = res.status;
            } catch (e) { return }
            if (!(st >= 200 && st < 300) && ![400, 401, 403, 409, 422].includes(st)) return;
          }
        }
        done[g] = 1; LS.set('cogito.bd.bf', done);
      }
    })();
    const end = () => { filling = null }; filling.then(end, end);
    return filling;
  }
  // Lecture d'une vue publique (rangs, points_jour, progression) avec un filtre PostgREST
  async function board(q, view) {
    const res = await fetch(SB + (view || 'rangs') + '?' + q, { headers: { apikey: SBK } });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }
  /* Écran de victoire : pseudo à choisir à la première partie publiée, puis rang obtenu sur la grille.
     La boîte de fin est #win>div (ou #over>div pour Blocs et Cube) ; tout <div> y est stylé par le jeu, d'où <a>, <form>, <span>. */
  const winBox = () => document.querySelector('#win>div,#over>div');
  function winCss() {
    if (document.getElementById('cgBdCss')) return;
    const s = document.createElement('style'); s.id = 'cgBdCss';
    s.textContent = `.cg-bd{margin:10px 0 2px;padding-top:10px;border-top:1px solid var(--line);text-align:left}.cg-bd b{display:block;font-size:15px;margin-bottom:2px}.cg-bd small{display:block;color:var(--mute);font-size:13px;margin-bottom:6px}.cg-bd span{display:flex;gap:6px;align-items:stretch}.cg-bd input{flex:1;min-width:0;font:16px var(--font);color:var(--ink);background:var(--bg);border:1.5px solid var(--line);border-radius:12px;padding:0 10px;min-height:44px}.cg-bd input:focus{outline:none;border-color:var(--acc)}
#win .cg-bd button,#over .cg-bd button{width:auto!important;margin:0!important;min-height:44px;padding:0 14px;border:0;border-radius:12px;background:var(--acc);color:var(--on-acc);font:600 15px var(--font)}
.cg-rank{display:flex;align-items:center;gap:10px;margin-top:10px;padding:10px 12px;border-radius:14px;background:var(--bg);color:var(--ink);text-decoration:none;text-align:left}
.cg-rank>span{flex:1;min-width:0;display:block}.cg-rank>span b{display:block;font-size:15px;line-height:1.25;font-weight:600}.cg-rank>span small{display:block;color:var(--mute);font-size:13px;line-height:1.3}
.cg-rank>i{font-style:normal;color:var(--mute);font-size:20px;line-height:1}
.cg-rk{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--panel2);color:var(--ink);font-weight:700;font-size:16px;font-variant-numeric:tabular-nums}
.cg-rk.r1{background:var(--acc);color:var(--on-acc)}.cg-rk.r2{background:#b9c1ca;color:#1c2127}.cg-rk.r3{background:#c98a6a;color:#1c2127}`;
    document.head.appendChild(s);
  }
  let winSeq = 0;
  async function rankStrip(row, k, sent) {
    const box = winBox(); if (!box || k !== winSeq) return;
    winCss();
    const a = document.createElement('a'); a.className = 'cg-rank'; a.href = '../#classement' + (row.day ? '' : '=' + row.game);
    const put = h => { if (k !== winSeq) return; a.innerHTML = h + '<i aria-hidden="true">›</i>'; if (!a.isConnected) { const nx = box.querySelector('.cg-next'); nx ? box.insertBefore(a, nx) : box.appendChild(a) } };
    if (!sent) return put('<span><b>Résultat enregistré</b><small>Il sera publié au classement dès le retour de la connexion.</small></span>');
    try {
      const me = await pid(); if (!me) return;
      const R = await board('game=eq.' + row.game + '&level=eq.' + encodeURIComponent(row.level) + '&day=' + (row.day ? 'eq.' + row.day : 'is.null') + '&or=(rk.lte.2,pid.eq.' + me + ')&order=rk');
      const m = R.find(r => r.pid === me); if (!m) return;
      const sc = row.game === 'blocs', v = x => sc ? x.toLocaleString('fr-FR') : fmtT(x), gap = d => sc ? d.toLocaleString('fr-FR') + (d > 1 ? ' points' : ' point') : fmtT(d);
      const o = R.find(r => r.pid !== me), nv = /^Niveau \d+$/.test(row.level);
      let t = (m.rk === 1 ? '1er' : m.rk + 'e') + ' sur ' + m.nb + (row.day ? ' aujourd’hui' : nv ? ' sur ce niveau' : ' en ' + escH(row.level)), s;
      if (m.nb === 1) { t = row.day ? 'Premier classé aujourd’hui' : 'Premier résultat publié'; s = 'Personne d’autre n’a encore ' + (row.day ? 'joué cette grille' : nv ? 'publié ce niveau' : 'publié cette difficulté') }
      else if (m.best !== row.value) s = (row.day && !sc ? 'Ta première réussite du jour est retenue : ' : 'Ton meilleur résultat reste ') + v(m.best);
      else if (!o) s = ''; else { const d = Math.abs(o.best - m.best); s = !d ? 'À égalité avec ' + escH(o.player) : gap(d) + (m.rk === 1 ? ' d’avance sur ' : ' derrière ') + escH(o.player) }
      if (row.day) s += (s ? ' · ' : '') + '+' + m.pts + (m.pts > 1 ? ' pts' : ' pt');
      put('<b class="cg-rk' + (m.rk < 4 ? ' r' + m.rk : '') + '">' + m.rk + '</b><span><b>' + t + '</b><small>' + s + '</small></span>');
    } catch (e) { }
  }
  // Premier résultat : on propose de choisir un pseudo, dans l'écran de victoire
  function askPseudo(row, k) {
    const box = winBox(); if (!box) return;
    winCss();
    const f = document.createElement('form'); f.className = 'cg-bd';
    f.innerHTML = '<b>Classement entre joueurs</b><small>Choisis un pseudo pour classer tes résultats avec ceux des autres joueurs (2 à 20 caractères).</small><span><input maxlength="20" placeholder="Ton pseudo" autocomplete="nickname" aria-label="Pseudo"><button>Publier</button></span>';
    f.onsubmit = ev => { ev.preventDefault(); const i = f.querySelector('input');
      if (setPseudo(i.value)) { f.remove(); flush().then(ok => rankStrip(row, k, ok)) }
      else { i.focus(); i.style.borderColor = 'var(--bad)' } };
    box.appendChild(f);
  }
  // Partie gagnée : mise en file du résultat (sans indice ; grille du jour seulement le jour même, pas les archives)
  addEventListener('cogito:win', ev => {
    const e = ev.detail, k = ++winSeq;
    document.querySelectorAll('.cg-bd,.cg-rank').forEach(x => x.remove());
    if (!e || !/^[a-z0-9]{2,12}$/.test(e.g || '')) return;
    if (e.pd && e.pd !== realToday()) return;
    // Niveau réussi avec indice : compté dans « niveaux réussis » (temps inconnu), mais sans temps ni rang
    const hinted = !!e.h;
    if (hinted && (e.pd || !/^Niveau \d{1,4}$/.test(e.l || ''))) return;
    const v = hinted ? (e.g === 'blocs' ? 1 : UNK) : e.g === 'blocs' ? e.s : e.t;
    if (v == null || !(v >= 0)) return;
    const row = { game: e.g, level: String(e.l || '—').slice(0, 40), day: e.pd ? iso(e.pd) : null, value: Math.max(1, Math.round(v)) };
    // Niveau : étoiles obtenues (meilleur score gardé sur l'appareil), pour le classement général des étoiles
    if (!e.pd && /^Niveau \d{1,4}$/.test(e.l || '')) { const st = starsOf(e.g, +e.l.slice(7)); if (st) row.etoiles = st }
    const q = LS.get('cogito.sendq', []); q.push(row); while (q.length > 200) q.shift(); LS.set('cogito.sendq', q);
    if (hinted) { if (pseudo()) flush(); return }
    if (pseudo()) flush().then(ok => rankStrip(row, k, ok)); else askPseudo(row, k);
  });
  // Un bouton de l'écran de fin (nouvelle grille, niveau suivant…) : le rang affiché ne vaut plus pour la partie suivante
  addEventListener('pointerdown', ev => { if (ev.target.closest && ev.target.closest('#win button,#over button') && !ev.target.closest('.cg-bd')) { winSeq++; document.querySelectorAll('.cg-bd,.cg-rank').forEach(x => x.remove()) } }, true);
  addEventListener('online', () => flush().then(backfill));
  addEventListener('load', () => setTimeout(() => flush().then(backfill), 1500));

  // Demande au navigateur de ne pas effacer les données de l'app quand le téléphone manque de place
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }) } catch (e) { }

  window.Cogito = {
    day, arch: () => arch, realToday, shift, toDate, num, FIRST,
    dateLabel: () => label(day()), label,
    settings, setSetting, sfx,
    win, log, doneOn, streaks, gameStats,
    // Palette commune (pièces, tubes, voitures…) et couleurs de zones (Rois), à lire dans les canvas
    PAL: ['#e0a458', '#7fa2c9', '#8fb89a', '#c98a8a', '#a69bcb', '#6fb3b0', '#d8c59a', '#c97b5a'],
    ZONES: ['#d9c7a7', '#9fb2c8', '#c4abc9', '#a9c1a8', '#d6a99a', '#a7c4c4', '#c9c09a', '#b3a9cf', '#cfa7b4', '#9fbfa0', '#c2b29e', '#a3b6d6', '#d3b98f', '#b7c7a1', '#c7a3a3', '#9ec7b8'],
    C: { bg: '#1c2127', panel: '#262d36', board: '#161a1f', cell: '#242b34', cell2: '#2c343e', line: '#2f3740', ink: '#e6e8eb', mute: '#9aa3ad', acc: '#e0a458', bad: '#d9695f', ok: '#7fb08a' },
    fmt: s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'),
    // Teinte sombre d'une couleur (fond de zone sur le thème ardoise) : mélange avec la couleur des cases
    tint: (hex, a = .78, base = '#242b34') => { const h = x => [1, 3, 5].map(k => parseInt(x.slice(k, k + 2), 16)), p = h(hex), q = h(base); return '#' + p.map((v, i) => Math.round(q[i] + (v - q[i]) * a).toString(16).padStart(2, '0')).join('') },
    levels: Levels(),
    NAMES, backup, restore,
    board: { pseudo, setPseudo, pid, get: board, flush, pending: () => LS.get('cogito.sendq', []).filter(r => r.game !== 'pseudo').length },
    // Étoiles d'un niveau réussi, même présentation dans tous les jeux (écran de victoire)
    stars: s => `<div class="cg-stars" aria-label="${s} étoile${s > 1 ? 's' : ''} sur 3">${'★'.repeat(s)}<span>${'☆'.repeat(3 - s)}</span></div>`
  };

  /* ---------- Onglets de mode communs : « Du jour · Niveaux · Libre », juste sous le titre ----------
     Chaque jeu écrit <div class="cg-modes"> avec trois boutons data-cg="day|lv|free" (dans cet ordre) et gère
     aria-pressed lui-même. Ici : coche ✓ sur « Du jour » quand la grille du jour est faite. */
  const GID = (location.pathname.match(/\/(\w+)\/(?:index\.html)?$/) || [])[1];
  function markDaily() {
    const b = document.querySelector('.cg-modes [data-cg=day]'); if (!b || !GID) return;
    b.classList.toggle('cg-ok', !!doneOn(day())[GID]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', markDaily); else markDaily();
  addEventListener('cogito:win', markDaily);
  // Dernier jeu ouvert : l'accueil propose de le reprendre
  if (GID && NAMES[GID]) LS.set('cogito.last', GID);

  /* Après une grille du jour réussie : lien vers le prochain défi du jour pas encore fait, dans l'écran de victoire */
  const nxCss = document.createElement('style');
  nxCss.textContent = '.cg-next{display:flex;align-items:center;justify-content:center;min-height:48px;margin-top:6px;border-radius:14px;border:1.5px solid var(--acc);color:var(--acc);font-weight:600;text-decoration:none;padding:0 10px}';
  document.head.appendChild(nxCss);
  addEventListener('cogito:win', ev => {
    document.querySelectorAll('.cg-next').forEach(x => x.remove());
    const e = ev.detail, box = document.querySelector('#win>div');
    if (!box || !e || e.pd !== realToday()) return;
    const d = doneOn(realToday()), ids = Object.keys(NAMES), k = ids.indexOf(GID);
    const nx = ids.slice(k + 1).concat(ids.slice(0, Math.max(k, 0))).find(g => !d[g]);
    const a = document.createElement('a'); a.className = 'cg-next';
    if (nx) { a.href = '../' + nx + '/'; a.textContent = 'Défi suivant : ' + NAMES[nx] + ' ›' }
    else { a.href = '../'; a.textContent = 'Tous les défis du jour sont faits ✓' }
    box.appendChild(a);
  });
  // le lien ne doit pas rester sur l'écran de victoire d'une autre partie (niveau, grille libre)
  addEventListener('pointerdown', ev => { if (ev.target.closest && ev.target.closest('#win button') && !ev.target.closest('.cg-bd')) document.querySelectorAll('.cg-next').forEach(x => x.remove()) }, true);

  /* ---------- Mode Niveaux : 1000 niveaux fixes par jeu, difficulté croissante ----------
     Progression : localStorage 'cogito.lv.<jeu>' = { d: { "n": étoiles (1 à 3) }, c: dernier niveau ouvert }.
     Un niveau est ouvert quand le précédent est réussi ; les niveaux réussis se rejouent librement.
     Données par paquets de 100 (pour ne rien alourdir à l'ouverture) : <jeu>/levels.js = niveaux 1 à 100
     (window.LEVELS = [...]) ; <jeu>/lv/2.js … lv/10.js = niveaux 101 à 1000, chacun appelant
     Cogito.levels.add(k, [...100 niveaux]). window.LEVELS[n-1] est rempli au fur et à mesure.
     Une page appelle Cogito.levels.need(n, cb) avant de lire window.LEVELS[n-1] : le paquet est chargé à la demande,
     et le paquet suivant est préchargé en tâche de fond quand le joueur approche de la fin du sien. */
  function Levels() {
    // Nombre de niveaux par jeu : 1000 par défaut ; les jeux encore à 100 niveaux sont listés ici (retirer un jeu de
    // la liste quand ses paquets lv/2…10 sont prêts). Cogito.levels.N = total du jeu de la page (1000 sur l'accueil).
    const SHORT = {};
    const MAX = 1000, CH = 100, K = g => 'cogito.lv.' + g, total = g => SHORT[g] || MAX;
    const has = n => !!(window.LEVELS && window.LEVELS[n - 1] != null);
    const add = (k, a) => { const L = window.LEVELS = window.LEVELS || []; for (let i = 0; i < a.length; i++) L[(k - 1) * CH + i] = a[i] };
    const src = k => k === 1 ? 'levels.js' : 'lv/' + k + '.js';
    const wait = {};
    function chunk(k, cb) {
      if (k < 1 || k > MAX / CH) return cb && cb(false);
      if (has((k - 1) * CH + 1)) return cb && cb(true);
      if (wait[k]) { cb && wait[k].push(cb); return }
      wait[k] = cb ? [cb] : [];
      const s = document.createElement('script'); s.src = src(k);
      const end = ok => { const w = wait[k]; delete wait[k]; if (!ok) s.remove(); w.forEach(f => f(ok)) };
      s.onload = () => end(has((k - 1) * CH + 1)); s.onerror = () => end(false);
      document.head.appendChild(s);
    }
    const idle = f => (window.requestIdleCallback || (f => setTimeout(f, 1500)))(f);
    // cb(true) quand window.LEVELS[n-1] est disponible, cb(false) si le paquet n'a pas pu être chargé (hors ligne).
    // Renvoie aussi une promesse (tenue si disponible, rejetée sinon) pour les pages qui préfèrent « await ».
    function need(n, cb) {
      const k = Math.ceil(n / CH);
      const p = new Promise((yes, no) => chunk(k, ok => { if (ok && n % CH > CH - 15 && k < MAX / CH) idle(() => chunk(k + 1)); cb && cb(ok); ok ? yes() : no(new Error('niveaux indisponibles')) }));
      p.catch(() => { }); return p;
    }
    const get = g => { const v = LS.get(K(g), null); return v && v.d ? v : { d: {}, c: 1 } };
    /* Saut de 10 niveaux (« +10 », proposé sur le prochain niveau à faire) : on tente directement le premier niveau
       de la dizaine suivante (23 → 31). v.t = { from, to } pendant la tentative. Réussi : les niveaux sautés sont
       marqués « passés » (v.s, sans étoiles, non comptés comme réussis) et le parcours reprend après. Échoué (partie
       perdue) ou abandonné (autre niveau choisi, ✕) : retour au niveau de départ. */
    const front = g => { const v = get(g), d = v.d, s = v.s || {}, N = total(g); let u = 1; while (u < N && (d[u] || s[u])) u++; return u };
    const trial = g => { const t = get(g).t; return t && t.to > front(g) ? t : null };
    const skipTo = n => Math.floor((n - 1) / 10) * 10 + 11;
    const stars = (g, n) => get(g).d[n] || 0;
    const count = g => Object.keys(get(g).d).length;
    const unlocked = g => { const t = trial(g); return t ? t.to : front(g) };
    const cur = g => Math.max(1, Math.min(Math.floor(+get(g).c) || 1, unlocked(g)));
    const setCur = (g, n) => { const v = get(g); v.c = n; if (v.t && v.t.to !== n) delete v.t; LS.set(K(g), v) };
    const startSkip = (g, n) => { const v = get(g), to = skipTo(n); if (to > total(g)) return 0; v.t = { from: n, to }; v.c = to; LS.set(K(g), v); return to };
    // Partie perdue (mine, plus de place, plus de vies) : pendant un saut, retour au niveau de départ.
    function fail(g) {
      const t = trial(g), v = get(g); if (!t || +v.c !== t.to) return false;
      delete v.t; v.c = t.from; LS.set(K(g), v);
      const m = document.createElement('div'); m.className = 'cg-skipmsg'; m.setAttribute('role', 'status');
      m.textContent = 'Saut raté : retour au niveau ' + t.from;
      m.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 14px);transform:translateX(-50%);z-index:90;background:var(--acc);color:var(--on-acc);font:600 16px var(--font);padding:12px 18px;border-radius:14px;box-shadow:0 6px 20px rgba(0,0,0,.4);white-space:nowrap';
      document.body.appendChild(m); setTimeout(() => location.reload(), 2200);
      return true;
    }
    // Niveau réussi : garde le meilleur nombre d'étoiles ; renvoie true si c'est la première réussite
    const done = (g, n, s) => {
      const v = get(g), first = !v.d[n]; v.d[n] = Math.max(v.d[n] || 0, Math.min(3, s || 1));
      if (v.t && v.t.to === n) { v.s = v.s || {}; for (let k = v.t.from; k < n; k++) if (!v.d[k]) v.s[k] = 1; delete v.t }
      LS.set(K(g), v); return first };
    let cssOn = false;
    function css() {
      if (cssOn) return; cssOn = true;
      const s = document.createElement('style');
      s.textContent = `.cg-lvp{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:rgba(10,12,15,.65);padding:12px}
.cg-lvp>div{background:var(--bg);border:1px solid var(--line);border-radius:16px;width:min(440px,100%);max-height:min(640px,92vh);display:flex;flex-direction:column;overflow:hidden;color:var(--ink)}
.cg-lvp header{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid var(--line);margin:0}
.cg-lvp header b{font-size:18px}.cg-lvp header span{color:var(--mute);font-size:14px}
.cg-lvp header button{background:var(--panel);border:0;color:var(--ink);border-radius:10px;min-width:40px;min-height:40px;font-size:18px;cursor:pointer}
.cg-lvp .bar{height:4px;background:var(--panel2)}.cg-lvp .bar i{display:block;height:100%;background:var(--acc)}
.cg-lvp .tb{display:flex;gap:6px;overflow-x:auto;padding:10px 14px 2px;-webkit-overflow-scrolling:touch;scrollbar-width:none;flex:none}.cg-lvp .tb::-webkit-scrollbar{display:none}
.cg-lvp .tb[hidden]{display:none}.cg-lvp .tb button{flex:none;background:var(--panel);border:0;border-radius:10px;min-height:36px;padding:0 12px;color:var(--ink);font:600 14px var(--font);cursor:pointer;white-space:nowrap}
.cg-lvp .tb button.on{background:var(--acc);color:var(--on-acc)}.cg-lvp .tb button.full:not(.on){color:var(--acc)}.cg-lvp .tb button:disabled{opacity:.35;cursor:default}
.cg-lvp .sc{overflow:auto;padding:4px 14px 14px;-webkit-overflow-scrolling:touch}
.cg-lvp h4{margin:14px 0 6px;font-size:13px;font-weight:600;color:var(--mute);text-transform:uppercase;letter-spacing:.04em}
.cg-lvp .g{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px}
.cg-lvp .g button{aspect-ratio:1;border:0;border-radius:11px;background:var(--panel);color:var(--ink);font:600 17px var(--font);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;cursor:pointer;padding:0}
.cg-lvp .g button small{font-size:10px;letter-spacing:1px;color:var(--acc);line-height:1}
.cg-lvp .g button.ok{background:var(--panel2)}
.cg-lvp .g button.nx{background:var(--acc);color:var(--on-acc)}.cg-lvp .g button.nx small{color:var(--on-acc)}
.cg-lvp .g button.cur{outline:2px solid var(--acc);outline-offset:2px}
.cg-lvp .g button:disabled{opacity:.35;cursor:default}`;
      document.head.appendChild(s);
    }
    /* Sélecteur de niveau. o : { title, cur (niveau en cours), onPick(n), section(n) → libellé du bloc de 10 niveaux commençant à n (ex. « 6×6 ») } */
    function pick(g, o) {
      o = o || {}; css();
      const N = total(g), v = get(g), u = front(g), tr = trial(g), c = o.cur || cur(g), nb = count(g), sk = v.s || {};
      const w = document.createElement('div'); w.className = 'cg-lvp'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
      let H = Math.ceil(Math.min(c, u) / CH); // centaine affichée
      const tabs = () => { let t = ''; for (let h = 1; h <= N / CH; h++) { const a = (h - 1) * CH + 1, lk = a > Math.max(u, tr ? tr.to : 0); let ok = 0; for (let n = a; n < a + CH; n++)if (v.d[n]) ok++; t += `<button data-h="${h}" class="${h === H ? 'on' : ''}${ok === CH ? ' full' : ''}"${lk ? ' disabled' : ''}>${a}–${a + CH - 1}</button>` } return t };
      function grid() {
        let h = ''; const A = (H - 1) * CH + 1;
        for (let a = A; a < A + CH; a += 10) {
          const lab = o.section && has(a) && has(a + 9) ? o.section(a) : '';
          h += `<h4>Niveaux ${a} à ${a + 9}${lab ? ' · ' + lab : ''}</h4><div class="g">`;
          for (let n = a; n < a + 10; n++) {
            const s = v.d[n] || 0, p = !s && sk[n], locked = n > u && !(tr && n === tr.to);
            h += `<button data-n="${n}" class="${s || p ? 'ok' : n === u || (tr && n === tr.to) ? 'nx' : ''}${n === c ? ' cur' : ''}" ${locked ? 'disabled aria-label="Niveau ' + n + ' verrouillé"' : 'aria-label="Niveau ' + n + (s ? ', réussi' : p ? ', sauté' : '') + '"'}>${n}${s ? `<small>${'★'.repeat(s)}</small>` : p ? '<small>»</small>' : ''}</button>`;
          }
          h += '</div>';
        }
        return h;
      }
      w.innerHTML = `<div><header><div><b>Niveaux · ${NAMES[g] || g}</b> <span>${nb}/${N} réussis</span></div><button class="x" aria-label="Fermer">✕</button></header><div class="bar"><i style="width:${nb / N * 100}%"></i></div><div class="tb"${N > CH ? '' : ' hidden'}>${tabs()}</div><div class="sc"></div></div>`;
      const sc = w.querySelector('.sc'), tb = w.querySelector('.tb');
      const show = (first) => {
        sc.innerHTML = grid(); tb.innerHTML = tabs();
        const on = tb.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
        const t = first && sc.querySelector(`button[data-n="${Math.min(c, u)}"]`); if (t) t.scrollIntoView({ block: 'center' }); else if (!first) sc.scrollTop = 0;
        // libellés de section : charge le paquet de la centaine affichée s'il manque
        const A = (H - 1) * CH + 1; if (o.section && !has(A)) { const h0 = H; chunk(H, ok => { if (ok && H === h0 && w.isConnected) { const y = sc.scrollTop; sc.innerHTML = grid(); sc.scrollTop = y } }) }
      };
      const close = () => { document.removeEventListener('keydown', onKey); w.remove(); o.onClose && o.onClose() };
      const onKey = e => { if (e.key === 'Escape') close() };
      document.addEventListener('keydown', onKey);
      w.onclick = e => {
        if (e.target === w || e.target.closest('.x')) return close();
        const t = e.target.closest('button[data-h]'); if (t) { if (!t.disabled) { H = +t.dataset.h; show(false) } return }
        const b = e.target.closest('button[data-n]'); if (!b || b.disabled) return;
        const n = +b.dataset.n; setCur(g, n); document.removeEventListener('keydown', onKey); w.remove(); o.onPick && o.onPick(n);
      };
      document.body.appendChild(w);
      show(true);
    }
    /* Barre de niveau commune, sous les onglets : ‹ [Niveau 12/100 · 6×6 · ★★] › — même place et même aspect partout.
       el : conteneur (vidé et rempli) ; o : { info (texte court : taille, coups…), onPick() (ouvre le sélecteur), onGo(n) } */
    function bar(g, el, n, o) {
      const N = total(g);
      if (!el) return; o = o || {}; el.classList.add('cg-lvbar'); el.hidden = false;
      const s = stars(g, n), u = unlocked(g), t = trial(g), inT = t && t.to === n, to = skipTo(n);
      // sur le prochain niveau à faire, « › » devient « +10 » (saut) ; pendant un saut, « ✕ » l'annule
      const canSkip = !t && !s && n === front(g) && to <= N;
      el.innerHTML = `<button class="pv" aria-label="${inT ? 'Annuler le saut' : 'Niveau précédent'}"${n <= 1 ? ' disabled' : ''}>‹</button>` +
        `<button class="pk" aria-label="Choisir un niveau"><b>Niveau ${n}<span>/${N}</span></b>${inT ? `<small class="sk">Saut depuis le ${t.from}</small>` : o.info ? `<small>${o.info}</small>` : ''}${s ? `<i>${'★'.repeat(s)}</i>` : ''}<em>▾</em></button>` +
        (inT ? `<button class="nx x" aria-label="Annuler le saut, revenir au niveau ${t.from}">✕</button>`
          : canSkip ? `<button class="nx sk" aria-label="Trop facile : sauter au niveau ${to}">+10</button>`
          : `<button class="nx" aria-label="Niveau suivant"${n >= u || n >= N ? ' disabled' : ''}>›</button>`);
      const back = () => { setCur(g, t.from); o.onGo && o.onGo(t.from) };
      el.querySelector('.pv').onclick = () => { if (inT) return back(); if (n > 1) { setCur(g, n - 1); o.onGo && o.onGo(n - 1) } };
      el.querySelector('.nx').onclick = () => {
        if (inT) return back();
        if (canSkip) { const k = startSkip(g, n); if (k) o.onGo && o.onGo(k); return }
        if (n < u && n < N) { setCur(g, n + 1); o.onGo && o.onGo(n + 1) } };
      el.querySelector('.pk').onclick = () => o.onPick ? o.onPick() : pick(g, { cur: n, onPick: o.onGo });
    }
    return { get N() { return GID ? total(GID) : MAX }, MAX, CH, total, get, stars, count, unlocked, cur, setCur, done, fail, trial, pick, bar, add, has, need };
  }
})();

/* ---------- Tutoriels interactifs (première ouverture, puis « Comment jouer ? ») ---------- */
(function () {
  const E = '#242b34', GOLD = '#e0a458', RED = '#c97b5a', BLUE = '#7fa2c9', GREEN = '#8fb89a';
  const ZL = [0, 1, 2, 3].map(i => Cogito.ZONES[i]), ZC = ZL.map(c => Cogito.tint(c)), K = '#161a1f'; // zones en pastel adouci, rois sombres, comme dans le jeu
  const ROIS_L = { 0: { f: ZC[0] }, 1: { f: ZC[1] }, 2: { f: ZC[2] }, 3: { f: ZC[3] }, a: { f: ZC[0], x: '♛', c: K }, b: { f: ZC[1], x: '♛', c: K }, c: { f: ZC[2], x: '♛', c: K }, d: { f: ZC[3], x: '♛', c: K } };
  const SUN = { f: '#2c343e', x: '●', c: '#e0a458' }, MOON = { f: '#2c343e', x: '■', c: '#b9c0c8' };
  const PX = { '.': { f: E }, '#': { f: GOLD }, x: { f: E, x: '✕', c: '#9aa3ad' } };
  const PXFILL = { f: GOLD };
  const MH = { f: '#2c343e' }, MF = { f: '#2c343e', x: '⚑', c: '#e0a458' }, MR = { f: '#161a1f' }, MN = (n, c) => ({ f: '#161a1f', x: String(n), c });
  const MLC = { '#': MH, F: MF, '.': MR, 1: MN(1, BLUE), 2: MN(2, GREEN) };
  const TNL = { '.': { f: E }, T: { f: E, x: '♣', c: GREEN } }, TNT = { f: E, x: '▲', c: GOLD }; // arbre vert, tente ambre
  const SD = n => ({ f: '#2c343e', x: String(n), c: '#e6e8eb' }), PN = n => ({ f: '#3a4452', x: String(n), c: '#e8ecef' });
  // Pas : [titre, texte, tâche facultative]. Tâche « tap » : toucher les bonnes cases ; « path » : tracer un chemin.
  const T = {
    pixels: [
      ['Le principe', 'Il faut noircir certaines cases pour faire apparaître un motif caché. Les nombres au bord de chaque ligne (et en haut de chaque colonne) donnent la longueur des groupes de cases noires, dans l’ordre, avec au moins une case vide entre deux groupes.'],
      ['Une ligne pleine', 'Ce « 5 » veut dire : un groupe de 5 cases noires, sur une ligne de 5 cases. Toute la ligne est donc noire. Touchez les 5 cases.',
        { g: ['.....'], L: PX, rc: ['5'], tg: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], put: PXFILL, ok: 'C’est ça. On commence toujours par les grands nombres.' }],
      ['Les cases sûres', '« 4 » sur 5 cases : le groupe commence en 1re ou en 2e case. Dans les deux cas, les trois cases du milieu sont noires. Touchez seulement les cases sûres.',
        { g: ['.....'], L: PX, rc: ['4'], tg: [[0, 1], [0, 2], [0, 3]], put: PXFILL, no: 'Pas sûr : cette case n’est noire que si le groupe est placé d’un côté.', ok: 'Exact : c’est la technique de base, le chevauchement.' }],
      ['Une seule place possible', '« 3 1 » : 3 cases, au moins une vide, puis 1 case. Ça fait 5 : il n’y a qu’une façon de les placer. Noircissez les 4 bonnes cases.',
        { g: ['.....'], L: PX, rc: ['3 1'], tg: [[0, 0], [0, 1], [0, 2], [0, 4]], put: PXFILL, no: 'Non : cette case sépare les deux groupes, elle reste vide.', ok: 'Parfait.' }],
      ['Une vraie grille (1/4)', 'Les lignes du haut et du bas valent « 5 » : remplissez-les entièrement.',
        { g: ['.....', '.....', '.....', '.....', '.....'], L: PX, rc: ['5', '1 1', '1 1 1', '1 1', '5'], cc: ['5', '1 1', '1 1 1', '1 1', '5'], tg: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [4, 0], [4, 1], [4, 2], [4, 3], [4, 4]], put: PXFILL, no: 'Commencez par les lignes marquées 5.', ok: 'Bien. Regardez maintenant les colonnes.' }],
      ['Une vraie grille (2/4)', 'Les colonnes de gauche et de droite valent aussi « 5 » : complétez-les.',
        { g: ['#####', '.....', '.....', '.....', '#####'], L: PX, rc: ['5', '1 1', '1 1 1', '1 1', '5'], cc: ['5', '1 1', '1 1 1', '1 1', '5'], tg: [[1, 0], [2, 0], [3, 0], [1, 4], [2, 4], [3, 4]], put: PXFILL, no: 'Regardez les colonnes marquées 5.', ok: 'On alterne ainsi entre lignes et colonnes.' }],
      ['Une vraie grille (3/4)', 'La ligne du milieu vaut « 1 1 1 » : ses deux bouts sont déjà noirs. Où est le troisième groupe ? Il doit être séparé des deux autres par une case vide.',
        { g: ['#####', '#...#', '#...#', '#...#', '#####'], L: PX, rc: ['5', '1 1', '1 1 1', '1 1', '5'], cc: ['5', '1 1', '1 1 1', '1 1', '5'], tg: [[2, 2]], put: PXFILL, no: 'Non : cette case toucherait un groupe déjà noir.', noF: 'Cette case est déjà noire : cherchez le troisième groupe.', ok: 'Oui, c’est la seule case possible.' }],
      ['Une vraie grille (4/4)', 'Les lignes « 1 1 » (2e et 4e) sont complètes : leurs autres cases sont forcément vides. Marquez-les d’une croix : la case est bloquée, impossible de la remplir par erreur. Dans le jeu : bouton « Vide (croix) » sous la grille, ou appui long.',
        { g: ['#####', '#...#', '#.#.#', '#...#', '#####'], L: PX, rc: ['5', '1 1', '1 1 1', '1 1', '5'], cc: ['5', '1 1', '1 1 1', '1 1', '5'], tg: [[1, 1], [1, 2], [1, 3], [3, 1], [3, 2], [3, 3]], put: PX.x, no: 'Cette case-là n’est pas dans les lignes 2 et 4.', ok: 'Grille résolue ! Dans le jeu, les grilles cachent des motifs variés (mosaïque, vagues, spirale…), et on peut toujours avancer sans deviner.' }],
      ['Dans le jeu', 'Touchez une case pour la noircir, glissez pour peindre plusieurs cases d’un coup. Les nombres d’une ligne terminée se grisent. Sur les grandes grilles, « Loupe » agrandit la grille ; pincez et glissez à deux doigts pour vous déplacer. « Indice » montre la prochaine déduction.']
    ],
    rois: [
      ['Le principe', 'Placez des rois : un seul par ligne, un seul par colonne et un seul par zone de couleur. Deux rois ne se touchent jamais, même en diagonale.'],
      ['À vous', 'Trois rois sont posés. Il en manque un, et une seule case respecte toutes les règles. Touchez-la.',
        { g: ['0a11', '021b', 'c233', '2333'], L: ROIS_L, tg: [[3, 2]], put: { f: ZC[3], x: '♛' }, no: 'Non : cette case partage une ligne, une colonne ou une zone avec un roi, ou elle en touche un.', ok: 'Bravo : dernière ligne, seule colonne libre, zone verte sans roi, et aucun contact.' }],
      ['Raisonner par zone', 'Le roi bleu bloque sa ligne, sa colonne et les cases qui le touchent. Du coup, la zone violette n’a plus qu’une case possible. Touchez-la.',
        { g: ['1120', 'b220', '1230', '3330'], L: ROIS_L, tg: [[0, 2]], put: { f: ZC[2], x: '♛' }, no: 'Pas dans la zone violette, ou bloquée par le roi bleu.', ok: 'C’est ça : quand une zone n’a plus qu’une place, le roi y va.' }],
      ['Dans le jeu', 'Un toucher pose un point (case exclue), un deuxième un roi : les cases qu’il bloque se marquent seules. Glissez pour poser plusieurs points. « Indice » explique la prochaine déduction, mais il est compté dans votre résultat.']
    ],
    rois2: [
      ['Le principe', 'Placez deux rois par ligne, deux par colonne et deux par zone de couleur. Deux rois ne se touchent jamais, même en diagonale.'],
      ['À vous', 'Cette ligne a déjà un roi. Le deuxième ne peut pas aller juste à côté de lui : il ne reste qu’une case. Touchez-la.',
        { g: ['1a12'], L: ROIS_L, tg: [[0, 3]], put: { f: ZC[2], x: '♛' }, no: 'Non : cette case touche le roi déjà posé.', ok: 'Bravo : deux rois dans la ligne, et ils ne se touchent pas.' }],
      ['Dans le jeu', 'Un toucher pose un point (case exclue), un deuxième un roi. Une ligne, une colonne ou une zone qui a ses deux rois se ferme seule. « Indice » explique la prochaine déduction, mais il est compté dans votre résultat. Les derniers niveaux demandent parfois de raisonner par l’absurde.']
    ],
    soleils: [
      ['Le principe', 'Remplissez la grille de ronds et de carrés : autant de chaque dans chaque ligne et chaque colonne, et jamais trois identiques côte à côte.'],
      ['Jamais trois pareils', 'Deux ronds se suivent : la case suivante ne peut pas être un rond. Et sur 4 cases il faut 2 carrés. Touchez les deux cases qui sont des carrés.',
        { g: ['SS..'], L: { S: SUN, '.': { f: '#2c343e' } }, tg: [[0, 2], [0, 3]], put: MOON, ok: 'Exact : ● ● ■ ■.' }],
      ['Entre deux ronds', 'Une case entre deux ronds doit être un carré, sinon trois ronds se suivraient. Touchez les cases de la première ligne qui sont des carrés.',
        { g: ['S.S.', 'M.M.'], L: { S: SUN, M: MOON, '.': { f: '#2c343e' } }, tg: [[0, 1], [0, 3]], put: MOON, no: 'Regardez la première ligne seulement.', ok: 'Oui : la 2e case est entre deux ronds, et la ligne a déjà ses 2 ronds.' }],
      ['Les signes', '« = » entre deux cases : elles sont identiques. « × » : elles sont opposées. Touchez une case pour alterner rond, carré et vide ; une erreur s’affiche en rouge après un court instant, le temps de passer du rond au carré.']
    ],
    fil: [
      ['Le principe', 'Tracez un seul chemin qui part du 1, passe par les numéros dans l’ordre et visite toutes les cases, une seule fois chacune.'],
      ['À vous', 'Touchez le 1, puis les cases voisines une par une. Pour revenir en arrière, touchez une case de votre chemin : il est coupé là. Il faut finir sur le 3 après avoir rempli les 9 cases.',
        { g: ['1.2', '...', '3..'], L: { 1: { f: '#e6e8eb', x: '1' }, 2: { f: '#e6e8eb', x: '2' }, 3: { f: '#e6e8eb', x: '3' }, '.': { f: E } }, mode: 'path', cps: [[0, 0], [0, 2], [2, 0]], col: GOLD, ok: 'Chemin complet ! Dans le jeu, on glisse le doigt au lieu de toucher case par case.' }],
      ['Dans le jeu', 'Glissez le doigt pour tracer. Repassez sur la case précédente pour effacer, ou touchez une case du chemin pour le couper là. Les murs épais ne se traversent pas.']
    ],
    liens: [
      ['Le principe', 'Reliez chaque paire de points de même couleur par un tube. Les tubes ne se croisent pas, et à la fin toutes les cases doivent être remplies.'],
      ['À vous', 'Le tube rouge est fait. Tracez le bleu : touchez un point bleu, puis les cases une par une jusqu’à l’autre, en remplissant toutes les cases vides. Touchez une case de votre tracé pour le couper là.',
        { g: ['rrr', 'b..', '..b'], L: { r: { f: RED }, b: { f: BLUE, x: '●', c: '#cfe0ff' }, '.': { f: E } }, mode: 'path', cps: [[1, 0], [2, 2]], col: BLUE, ok: 'Bravo : relié et tout rempli. Si le tube allait tout droit, deux cases resteraient vides.' }],
      ['Dans le jeu', 'Glissez depuis un point pour tracer son tube. Passer sur un autre tube le coupe. La grille est gagnée quand toutes les paires sont reliées et toutes les cases remplies.']
    ],
    blocs: [
      ['Le principe', 'Posez les pièces sur le plateau. Une ligne ou une colonne entièrement remplie disparaît et rapporte des points.'],
      ['À vous', 'Il manque deux cases à la ligne du milieu. Vous avez une pièce ■■ : touchez les deux cases où la poser pour compléter la ligne.',
        { g: ['.....', '.p...', 'ooo..', '.g...', 'gg...'], L: { '.': { f: E }, o: { f: '#d8c59a' }, p: { f: '#a69bcb' }, g: { f: '#8fb89a' } }, tg: [[2, 3], [2, 4]], put: { f: '#6fb3b0' }, clr: [2], no: 'Pas là : visez la ligne presque pleine.', ok: 'Ligne pleine : elle disparaît. Plusieurs lignes d’un coup, ou des éliminations enchaînées (combo), rapportent beaucoup plus.' }],
      ['Dans le jeu', 'Glissez les trois pièces du bas sur le plateau ; elles ne pivotent pas. Trois nouvelles arrivent quand elles sont toutes posées. La partie s’arrête quand plus aucune ne rentre. Le défi du jour donne la même suite de pièces à tout le monde.']
    ],
    parking: [
      ['Le principe', 'Faites sortir la voiture rouge par la sortie, à droite. Chaque véhicule glisse seulement dans le sens de sa longueur.'],
      ['À vous', 'La voiture rouge veut aller à droite. Quel véhicule lui barre la route ? Touchez-le.',
        { g: ['..y.', 'rry.', '....', '..bb'], L: { '.': { f: E }, r: { f: RED }, y: { f: '#e0a458' }, b: { f: '#43a862' } }, tg: [[0, 2], [1, 2]], any: true, grp: [[[0, 2], [1, 2]]], put: { f: '#e0a458', x: '↓', c: '#1c2127' }, no: 'Celui-là n’est pas sur le chemin de la voiture rouge.', noE: 'Case vide : touchez un véhicule.', ok: 'Oui, la voiture jaune. Verticale, elle ne peut que monter ou descendre : vers le haut elle bute contre le bord, il faut la descendre de deux cases… mais la voiture verte est dessous. On décale d’abord la verte à gauche : c’est tout le jeu.' }],
      ['Dans le jeu', 'Glissez les véhicules du doigt. Le nombre minimal de coups est affiché : 3 étoiles si vous l’atteignez, 2 jusqu’à 50 % de plus. « Indice » montre le meilleur coup suivant.']
    ],
    sorties: [
      ['Le principe', 'Faites sortir tous les blocs. Chacun glisse jusqu’à une porte de sa couleur, sur le bord du plateau. Les blocs ne pivotent pas et ne passent pas les uns par-dessus les autres.'],
      ['À vous', 'Le bloc bleu doit sortir par la porte bleue, en haut, mais le bloc ambre lui barre la route. Lequel faut-il déplacer d’abord ? Touchez-le.',
        { g: ['BB---', 'aa..-', 'bb..-', '....-', '....A'], L: { '-': { f: '#313a45' }, B: { f: BLUE, x: '▲', c: '#1c2127' }, A: { f: GOLD, x: '▶', c: '#1c2127' }, a: { f: GOLD }, b: { f: BLUE }, '.': { f: E } }, tg: [[1, 0], [1, 1]], any: true, grp: [[[1, 0], [1, 1]]], no: 'Pas celui-là : le bloc bleu est coincé tant que l’ambre est au-dessus de lui.', noE: 'Case vide : touchez un bloc.', ok: 'Oui. L’ambre glisse à droite, descend, puis sort par sa porte en bas à droite. Le bleu monte ensuite tout droit.' }],
      ['Assez large ?', 'Le bloc vert fait 3 cases de large. Laquelle des deux portes vertes peut le laisser passer ? Touchez-la.',
        { g: ['GG--', '....', 'ggg.', '....', '-GGG'], L: { '-': { f: '#313a45' }, G: { f: GREEN, x: '◆', c: '#1c2127' }, g: { f: GREEN }, '.': { f: E } }, tg: [[4, 1], [4, 2], [4, 3]], any: true, grp: [[[4, 1], [4, 2], [4, 3]]], no: 'Trop étroite : 2 cases pour un bloc de 3 de large.', noE: 'Touchez une porte (bande verte au bord).', ok: 'Oui, celle du bas fait 3 cases. Il faut d’abord glisser le bloc d’une case vers la droite pour qu’il soit bien en face, puis le descendre.' }],
      ['Dans le jeu', 'Glissez un bloc du doigt : il suit votre doigt case par case et sort dès qu’il pousse contre une porte de sa couleur assez large. Toucher un bloc qui peut sortir le fait sortir directement. Le nombre minimal de coups est affiché : 3 étoiles si vous l’atteignez. « Indice » montre le meilleur coup suivant.']
    ],
    sudoku: [
      ['Le principe', 'Remplissez la grille : chaque ligne, chaque colonne et chaque bloc (le cadre épais) contient chaque chiffre une seule fois. Ici la grille est petite, de 1 à 4 ; la vraie grille va de 1 à 9.'],
      ['Le chiffre manquant', 'Le bloc en haut à gauche contient déjà 1, 2 et 3. Il lui manque le 4 : touchez la case vide de ce bloc pour l’y poser.',
        { g: ['12..', '3...', '....', '....'], L: { 1: SD(1), 2: SD(2), 3: SD(3), '.': { f: E } }, tg: [[1, 1]], put: { f: '#2c343e', x: '4', c: GOLD }, no: 'Pas celle-ci : cherchez la case vide du bloc en haut à gauche.', ok: 'Oui : un bloc contient chaque chiffre une fois, et il manquait le 4.' }],
      ['Une seule place possible', 'Où peut aller le 1 dans la dernière ligne ? Il est déjà dans trois des quatre colonnes : une seule case reste possible. Touchez-la.',
        { g: ['.1..', '...1', '1...', '....'], L: { 1: SD(1), '.': { f: E } }, tg: [[3, 2]], put: { f: '#2c343e', x: '1', c: GOLD }, no: 'Non : le 1 est déjà dans la colonne de cette case. Cherchez la colonne qui n’en a pas.', ok: 'Exact : c’est la technique du « chiffre caché », la plus utile au Sudoku.' }],
      ['Dans le jeu', 'Touchez une case, puis un chiffre. Maintenez un chiffre appuyé pour le garder actif et remplir plusieurs cases. Le crayon « Notes » sert à noter les chiffres possibles ; « Indice » explique la prochaine déduction (il est compté dans votre résultat).']
    ],
    ponts: [
      ['Le principe', 'Chaque île porte un nombre : c’est le nombre de ponts qui doivent en partir. On relie les îles en ligne droite, par un ou deux ponts, sans jamais croiser un autre pont. À la fin, toutes les îles doivent former un seul ensemble. Dans le jeu, on glisse le doigt d’une île vers sa voisine : une fois pour un pont, deux fois pour un pont double, trois fois pour l’enlever.'],
      ['Une seule voisine', 'Ce 2 n’a qu’une voisine : tous ses ponts vont vers elle, donc deux ponts. Touchez les cases entre les deux îles pour tracer le pont double.',
        { g: ['2...2'], L: { '.': { f: E }, 2: PN(2) }, tg: [[0, 1], [0, 2], [0, 3]], put: { f: GOLD, x: '═', c: '#161a1f' }, no: 'Les ponts se tracent sur les cases vides entre les deux îles.', ok: 'Oui : une île qui n’a qu’une voisine lui envoie tous ses ponts (au plus deux).' }],
      ['Quatre voisines', 'Le 4 du centre a quatre voisines, qui sont toutes des 1 : chacune ne reçoit qu’un pont. Tracez les quatre ponts.',
        { g: ['..1..', '.....', '1.4.1', '.....', '..1..'], L: { '.': { f: E }, 1: PN(1), 4: PN(4) }, tg: [[1, 2], [2, 1], [2, 3], [3, 2]], put: { f: GOLD }, no: 'Seules les cases entre le 4 et ses voisines portent un pont.', ok: 'Parfait : un pont du 4 vers chaque 1, tout est complet et relié.' }],
      ['Ne pas isoler un groupe', 'Les deux 1 du haut ne peuvent pas être reliés entre eux : ils formeraient un groupe isolé, séparé des 2. Chaque 1 va donc vers le 2 en dessous, et les deux 2 se relient. Tracez les trois ponts.',
        { g: ['1.1', '...', '2.2'], L: { '.': { f: E }, 1: PN(1), 2: PN(2) }, tg: [[1, 0], [1, 2], [2, 1]], put: { f: GOLD }, no: 'Pas de pont entre les deux 1 : ils se retrouveraient seuls, séparés du reste.', ok: 'Exact. Toutes les îles sont reliées en un seul ensemble : c’est la règle d’or de ce jeu.' }]],
    tubes: [
      ['Le principe', 'Des tubes contiennent des doses de couleur mélangées. Touchez un tube, puis un autre : les doses de même couleur qui sont au sommet du premier sont versées dans le second. Le but : que chaque tube soit vide ou d’une seule couleur.'],
      ['Qui est versé ?', 'Touchez le tube de gauche pour le verser dans celui de droite. Quelles doses vont partir ? Touchez-les : ce sont toutes les doses de même couleur au sommet, tant qu’il y a de la place.',
        { g: ['b.', 'b.', 'rb', 'rr'], L: { b: { f: '#7fa2c9', x: '●', c: '#1c2127' }, r: { f: '#c97b5a', x: '■', c: '#1c2127' }, '.': { f: E } }, tg: [[0, 0], [1, 0]], put: { f: E, x: '↗', c: '#e0a458' }, no: 'Pas celle-ci : seules partent les doses du sommet qui ont la même couleur.', noE: 'Case vide : touchez les doses du tube de gauche.', ok: 'Oui : les deux bleus partent sur le bleu, le rouge reste. Le tube de droite avait 2 places libres, c’est juste assez.' }],
      ['Libérer le fond', 'Le tube de gauche cache du rouge sous un bleu. Versez le bleu sur l’autre bleu : touchez, dans le tube de droite, la case où il va arriver.',
        { g: ['b.', 'r.', 'r.', 'rb'], L: { b: { f: '#7fa2c9', x: '●', c: '#1c2127' }, r: { f: '#c97b5a', x: '■', c: '#1c2127' }, '.': { f: E } }, tg: [[2, 1]], put: { f: '#7fa2c9', x: '●', c: '#1c2127' }, no: 'Visez la première case libre du tube de droite, juste au-dessus du bleu.', ok: 'Voilà : le rouge est libéré. Les tubes vides sont vos meilleurs alliés.' }],
      ['Dans le jeu', 'Un petit symbole distingue chaque couleur. « Annuler » revient en arrière sans limite ; « Indice » explique le meilleur coup. Chaque niveau affiche un nombre de coups de référence : 3 étoiles si vous l’égalez.']
    ],
    lampes: [
      ['Le principe', 'Placez des ampoules sur les cases vides. Une ampoule éclaire toute sa ligne et toute sa colonne, jusqu’aux murs. Il faut éclairer toutes les cases vides, sans que deux ampoules se voient. Un nombre sur un mur dit combien d’ampoules le touchent, par un côté. Dans le jeu : un toucher pose une ampoule, un deuxième une croix (« pas d’ampoule ici »), un troisième efface.'],
      ['Un mur plein', 'Ce 4 touche quatre cases vides et il lui faut quatre ampoules : une sur chacune. Touchez les quatre cases.',
        { g: ['#.#', '.4.', '#.#'], L: { '.': { f: E }, '#': { f: '#3a4452' }, 4: PN(4) }, tg: [[0, 1], [1, 0], [1, 2], [2, 1]], put: SUN, no: 'Seules les quatre cases autour du 4 portent une ampoule.', ok: 'Oui : quand un mur a autant de cases libres que de nombre, toutes reçoivent une ampoule.' }],
      ['Une vraie grille', 'Le 3 est au bord : il n’a que trois voisines, donc trois ampoules. Le 0 n’en veut aucune à côté de lui. Terminez : touchez les cinq cases qui portent une ampoule, pour que tout soit éclairé.',
        { g: ['.....', '3..#.', '.....', '.#...', '##0.#'], L: { '.': { f: E }, '#': { f: '#3a4452' }, 3: PN(3), 0: PN(0) }, tg: [[0, 0], [1, 1], [1, 4], [2, 0], [3, 3]], put: SUN, no: 'Pas ici : cette ampoule ne servirait à rien, ou verrait une autre ampoule.', ok: 'Bravo : tout est éclairé, aucune ampoule n’en voit une autre, et chaque nombre est respecté.' }]],
    tentes: [
      ['Le principe', 'Plantez une tente à côté de chaque arbre (en haut, en bas, à gauche ou à droite). Chaque tente appartient à un seul arbre, et deux tentes ne se touchent jamais, même en diagonale. Les nombres en bord de grille donnent le nombre de tentes de chaque ligne et de chaque colonne.'],
      ['À vous : trois tentes', 'Les deux lignes du milieu valent 0 : les tentes des deux arbres du haut se plantent donc dans la ligne du haut, qui en attend 2. Le dernier arbre n’a ensuite de place que sur sa gauche. Touchez les trois cases où planter une tente.',
        { g: ['..T.', '...T', '....', '..T.'], L: TNL, rc: ['2', '0', '0', '1'], cc: ['0', '2', '0', '1'], tg: [[0, 1], [0, 3], [3, 1]], put: TNT, no: 'Pas ici : cette case ne touche aucun arbre, ou son nombre de ligne ou de colonne est à 0.', ok: 'Parfait : les deux tentes du haut ne se touchent pas, et chaque arbre a la sienne.' }],
      ['Raisonner avec les nombres', 'La 1re, la 3e et la 4e colonne valent 0, la 4e ligne aussi : il n’y a presque plus de choix. Il faut 2 tentes dans la 2e colonne et 2 dans la dernière. Touchez les quatre cases où planter une tente.',
        { g: ['..T..', '.....', 'T...T', '.....', '...T.'], L: TNL, rc: ['1', '1', '1', '0', '1'], cc: ['0', '2', '0', '0', '2'], tg: [[0, 1], [1, 4], [2, 1], [4, 4]], put: TNT, no: 'Pas ici : regardez les colonnes à 0, la ligne à 0 et les arbres qui ont déjà leur tente.', ok: 'Bravo. Quand une grille résiste, le bouton « Indice » explique la prochaine déduction.' }],
      ['Dans le jeu', 'Touchez une case pour y mettre de l’herbe (pas de tente ici), touchez encore pour planter une tente, encore pour effacer. Glissez le doigt pour poser plusieurs herbes d’un coup. Toucher le nombre d’une ligne ou d’une colonne complète remplit le reste en herbe ; un nombre se grise quand il est juste, et devient rouge s’il y a trop de tentes.']
    ],
    mines: [
      ['Le principe', 'Découvrez toutes les cases sans mine. Un chiffre indique combien de mines touchent la case (les 8 cases autour, diagonales comprises). On n’a jamais besoin de deviner : tout se déduit. Dans le jeu, le bouton « Révéler / Drapeau » choisit l’action du toucher ; un appui long fait l’autre.'],
      ['Une seule case possible', 'Ce 1 touche une seule case cachée : c’est forcément une mine. Touchez-la pour y poser un drapeau.',
        { g: ['.1#', '.11'], L: MLC, tg: [[0, 2]], put: MF, no: 'Cette case est déjà découverte : cherchez la case cachée.', ok: 'Oui : un chiffre qui a autant de cases cachées que de mines, c’est une mine partout.' }],
      ['Le drapeau suffit', 'Le 1 du bas touche déjà une mine (le drapeau). Ses autres voisines cachées sont donc sûres. Touchez la case sûre pour la révéler.',
        { g: ['F#.', '11.'], L: MLC, tg: [[0, 1]], put: MN(1, BLUE), no: 'Pas celle-ci : cherchez la case cachée sans drapeau.', ok: 'Exact. Dans le jeu, toucher un chiffre dont tous les drapeaux sont posés révèle d’un coup toutes ses voisines.' }],
      ['Comparer deux chiffres', 'Le 2 voit trois cases cachées, chaque 1 n’en voit que deux. Si la case du milieu était minée, chaque 1 serait déjà satisfait et le 2 n’aurait qu’une mine : impossible. Les mines sont donc aux deux bouts. Touchez la case sûre.',
        { g: ['###', '121'], L: MLC, tg: [[0, 1]], put: MN(2, GREEN), no: 'Non : cette case est l’une des deux mines. Cherchez la case du milieu.', ok: 'C’est le motif « 1-2-1 » : mines aux deux bouts, case du milieu sûre. « Indice » explique chaque déduction dans le jeu.' }]],
    sommes: [
      ['Le principe', 'Remplissez les cases blanches avec des chiffres de 1 à 9. Les nombres sur les bords sont des sommes : chaque suite de cases, en ligne (→) ou en colonne (↓), doit les atteindre. Dans une même suite, un chiffre ne se répète jamais.'],
      ['Une seule combinaison', 'Deux cases qui font 4 ne peuvent être que 1 + 3 (2 + 2 répéterait le 2) ; deux cases qui font 3, que 1 + 2. La case en haut à gauche est dans une suite qui fait 4 et dans une suite qui fait 3 : seul le 1 est commun. Même raisonnement en bas à droite. Touchez ces deux cases.',
        { g: ['..', '..'], L: { '.': { f: E } }, rc: ['→ 4', '→ 3'], cc: ['↓ 3', '↓ 4'], tg: [[0, 0], [1, 1]], put: { f: '#2c343e', x: '1', c: GOLD }, no: 'Pas celle-ci : elle peut encore prendre deux chiffres. Cherchez les deux cases où un seul chiffre est possible.', ok: 'Oui : 1 est le seul chiffre commun aux deux combinaisons. C’est la déduction de base.' }],
      ['Le reste par soustraction', 'Le 1 est posé. Dans la ligne du haut, la somme est 4 : quel chiffre manque pour compléter ? Touchez la case et posez-le.',
        { g: ['1.', '.1'], L: { 1: { f: '#2c343e', x: '1', c: '#e6e8eb' }, '.': { f: E } }, rc: ['→ 4', '→ 3'], cc: ['↓ 3', '↓ 4'], tg: [[0, 1]], put: { f: '#2c343e', x: '3', c: GOLD }, no: 'Pas celle-ci : regardez la ligne du haut (somme 4).', noF: 'Cette case est déjà remplie.', ok: 'Oui : 4 − 1 = 3. Et en bas à gauche, 3 − 1 = 2 : la grille est finie.' }],
      ['Dans le jeu', 'Touchez une case blanche : ses deux suites s’éclairent et les combinaisons encore possibles s’affichent sous la grille. Touchez un chiffre pour le poser ; le crayon « Notes » sert à noter les candidats. Un doublon ou une somme dépassée passe en rouge. « Indice » explique la prochaine déduction (il est compté dans votre résultat).']
    ],
    caisses: [
      ['Le principe', 'Poussez chaque caisse sur une cible (un anneau ambre). Le personnage pousse une seule caisse à la fois et ne peut jamais tirer : réfléchissez avant de pousser.'],
      ['Pousser', 'Le personnage (le rond blanc) pousse la caisse vers la droite, jusqu’à la cible. Touchez les deux cases que la caisse va occuper : la dernière est la cible.',
        { g: ['P$.o'], L: { P: { f: '#2c343e', x: '●', c: '#e6e8eb' }, $: { f: '#d8c59a', x: '▣', c: '#1c2127' }, o: { f: E, x: '◎', c: GOLD }, '.': { f: E } }, tg: [[0, 2], [0, 3]], put: { f: '#d8c59a', x: '▣', c: '#1c2127' }, no: 'Pas là : la caisse avance tout droit, dans le sens de la poussée.', ok: 'Voilà : deux poussées, et le personnage suit derrière la caisse. Il lui faut toujours de la place de l’autre côté pour pousser.' }],
      ['Les coins', 'Une de ces deux caisses est déjà perdue : elle ne pourra plus jamais bouger. Laquelle ? Touchez-la.',
        { g: ['#####', '#$..#', '#..$#', '#.o.#', '#####'], L: { '#': { f: '#313a45' }, $: { f: '#d8c59a', x: '▣', c: '#1c2127' }, o: { f: E, x: '◎', c: GOLD }, '.': { f: E } }, tg: [[1, 1]], put: { f: '#8a4a44', x: '✕', c: '#e6e8eb' }, no: 'Celle-ci peut encore être poussée vers la cible : cherchez celle qui n’a plus aucune issue.', noF: 'Touchez une caisse.', ok: 'Oui : coincée dans un coin, elle ne peut plus quitter le mur, et ce coin n’est pas une cible. Dans le jeu, une telle caisse devient rouge : touchez « Annuler ».' }],
      ['Dans le jeu', 'Glissez le doigt sur le plateau pour avancer (maintenez pour répéter), ou touchez une case libre pour y aller ; toucher une caisse voisine la pousse. Le nombre minimal de poussées est affiché : 3 étoiles si vous l’atteignez, 2 jusqu’à 25 % de plus. « Indice » montre la prochaine poussée (2 étoiles au plus).']
    ],
    bus: [
      ['Le principe', 'Des véhicules sont garés dans un parking. Touchez-en un : il sort tout droit dans le sens de sa flèche, si rien ne lui barre la route, et va attendre à la gare. Les passagers de la file montent dans les véhicules de leur couleur.'],
      ['Qui peut sortir ?', 'Un seul de ces quatre véhicules a la route libre jusqu’au bord. Lequel ? Touchez-le.',
        { g: ['a>.c', '...v', '^<b.', 'd...'], L: { '.': { f: E }, a: { f: BLUE }, '>': { f: BLUE, x: '›', c: '#1c2127' }, c: { f: GOLD }, v: { f: GOLD, x: '⌄', c: '#1c2127' }, b: { f: GREEN }, '<': { f: GREEN, x: '‹', c: '#1c2127' }, d: { f: '#c98a8a' }, '^': { f: '#c98a8a', x: '⌃', c: '#1c2127' } }, tg: [[0, 3], [1, 3]], any: true, grp: [[[0, 3], [1, 3]]], put: { f: '#7fb08a' }, no: 'Celui-ci est bloqué : un autre véhicule est sur sa route.', noE: 'Case vide : touchez un véhicule.', ok: 'Oui : sa route est libre jusqu’au bord. Une fois parti, il libère la voiture bleue, qui libère la rose, qui libère la verte.' }],
      ['La gare', 'Un véhicule sorti attend à la gare, qui n’a que 3 places (4 au début). Le passager en tête de file monte dans le premier véhicule de sa couleur ; un véhicule plein (4, 6 ou 8 places selon sa longueur) s’en va et libère sa place. Si la gare est pleine et que le passager de tête n’a pas de véhicule, la partie est bloquée : faites sortir les bons véhicules au bon moment.'],
      ['Garages et mystères', 'Un garage (case sombre, porte ambre) bloque le passage et contient quelques véhicules : dès que la place devant sa porte est libre, le suivant sort et s’y gare. Un véhicule gris « ? » cache sa couleur jusqu’à ce que sa route soit libre. Plus loin, seuls les premiers passagers de la file sont visibles.'],
      ['Dans le jeu', 'La file est affichée en haut, dans l’ordre (la tête est cerclée). « Annuler » revient en arrière sans limite, « Indice » montre un véhicule à faire sortir. 3 étoiles sans annuler ni indice, 2 avec un ou deux retours.']
    ],
    cube: [
      ['Le principe', 'Le cube est couvert de flèches. Touchez une flèche : elle avance dans le sens de sa pointe et quitte le cube. Il faut toutes les faire sortir.'],
      ['À vous', 'Voici une face vue de face. Touchez une flèche qui peut sortir sans rien heurter.',
        { g: ['....', '-->.', '|v^.', 'v...'], L: { '.': { f: E }, '|': { f: '#313a45', x: '│', c: '#e0a458' }, '-': { f: '#313a45', x: '–', c: '#e0a458' }, '>': { f: '#313a45', x: '➜', c: '#e0a458' }, v: { f: '#313a45', x: '↓', c: '#e0a458' }, '^': { f: '#313a45', x: '↑', c: '#e0a458' } }, tg: [[1, 0], [1, 1], [1, 2], [2, 0], [3, 0], [2, 1]], any: true, grp: [[[1, 0], [1, 1], [1, 2]], [[2, 0], [3, 0]]], put: { f: '#7fb08a' }, no: 'Celle-ci est bloquée : une autre flèche est sur son chemin. Dans le jeu, ça coûte une vie.', noE: 'Case vide : touchez une flèche.', ok: 'Oui, son chemin est libre jusqu’au bord. Une fois sortie, elle libère parfois le passage d’une autre.' }],
      ['Dans le jeu', 'Glissez pour tourner le cube, pincez (ou + et −) pour zoomer. Certaines flèches passent d’une face à l’autre : seule la pointe décide de la sortie. Une flèche qui bute coûte une vie.']
    ]
  };
  const id = (location.pathname.match(/\/(\w+)\/(?:index\.html)?$/) || [])[1];
  if (!T[id]) return;
  const css = `.tu{position:fixed;inset:0;z-index:50;display:grid;place-items:end center;background:rgba(10,12,15,.6)}
.tu>div{background:var(--panel);width:min(560px,100%);border-radius:22px 22px 0 0;padding:20px 18px calc(20px + env(safe-area-inset-bottom));max-height:92vh;overflow:auto}
.tu h2{font-size:28px;margin:0 0 6px;line-height:1.1}.tu p{margin:0 0 10px;color:var(--mute)}
.tu .ill{display:grid;place-items:center;background:#1c2127;border-radius:16px;padding:14px;margin:6px 0 10px}
.tu .tb{display:grid;gap:3px;width:min(100%,var(--w));user-select:none;-webkit-user-select:none}
.tu .tb b{display:grid;place-items:center;aspect-ratio:1;border-radius:6px;font-size:clamp(14px,5.5vw,26px);line-height:1;cursor:pointer;transition:transform .12s;color:#1c2127}
.tu .tb b.cl{background:transparent!important;color:#e6e8eb;font-size:15px;cursor:default;aspect-ratio:auto;min-height:20px;font-weight:600;white-space:pre-line;text-align:center}
.tu .tb b.rc{justify-items:end;padding-right:6px;aspect-ratio:auto}
.tu .tb b.bad{animation:tush .35s}.tu .tb b.pt{box-shadow:inset 0 0 0 3px #fff}
@keyframes tush{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
@media (orientation:landscape) and (max-height:600px){.tu{place-items:center;padding:8px}.tu>div{width:min(860px,100%);border-radius:22px;max-height:calc(100dvh - 16px);padding:16px max(18px,env(safe-area-inset-right)) 16px max(18px,env(safe-area-inset-left));display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:20px;align-content:center}.tu>div>*{grid-column:1}.tu>div>.ill{grid-column:2;grid-row:1/span 8;margin:0;align-self:center}.tu .tb{width:min(var(--w),calc(100dvh - 76px),46vw)}.tu h2{font-size:24px}}
.tu .msg{min-height:24px;margin:2px 0 8px;font-size:16px}.tu .msg.ok{color:#8fb89a}.tu .msg.no{color:#d9695f}
.tu .dots{display:flex;gap:6px;justify-content:center;margin:4px 0 12px}.tu .dots i{width:8px;height:8px;border-radius:50%;background:var(--panel2)}.tu .dots i.on{background:var(--ink)}
.tu .bt{display:grid;grid-template-columns:1fr 2fr;gap:8px}.tu button{font:inherit;border:0;border-radius:14px;min-height:48px;cursor:pointer}
.tu .nx{background:var(--ink);color:var(--bg);font-weight:600}.tu .nx.wait{opacity:.55}.tu .sk{background:transparent;color:var(--mute);border:1.5px solid var(--panel2)}
.tu .rules{color:var(--mute);font-size:16px}.tu .rules summary{display:none}
.cg-how{display:block;width:100%;margin-top:18px;background:transparent;border:1.5px solid var(--panel2)!important;border-radius:14px;min-height:46px;color:var(--ink)}
details.help{display:none!important}`;
  if (!document.querySelector('link[data-cg-font]')) {
    const lf = document.createElement('link'); lf.rel = 'stylesheet'; lf.dataset.cgFont = '1';
    lf.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap';
    (document.head || document.documentElement).appendChild(lf);
  }
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function board(task, root, msg, done) {
    const R = task.g.length, C = task.g[0].length, L = task.L;
    const cell = (r, c) => L[task.g[r][c]] || { f: E };
    const look = new Map(), path = [];
    let finished = false;
    const cols = (task.rc ? 1 : 0) + C, w = Math.min(300, C * 64 + (task.rc ? 70 : 0));
    root.style.setProperty('--w', w + 'px');
    root.style.gridTemplateColumns = (task.rc ? 'minmax(44px,auto) ' : '') + `repeat(${C},minmax(0,1fr))`;
    const draw = () => {
      let h = '';
      if (task.cc) { if (task.rc) h += '<b class="cl"></b>'; task.cc.forEach(x => h += `<b class="cl">${x.split(' ').join('\n')}</b>`) }
      for (let r = 0; r < R; r++) {
        if (task.rc) h += `<b class="cl rc">${String(task.rc[r]).split(' ').join('\u2002')}</b>`;
        for (let c = 0; c < C; c++) {
          const k = r * C + c, o = look.get(k) || cell(r, c), inP = path.includes(k);
          const f = inP && task.mode === 'path' && !/[0-9●]/.test(o.x || '') ? task.col : o.f;
          h += `<b data-k="${k}" class="${inP && k === path.at(-1) && !finished ? 'pt' : ''}" style="background:${f};${o.c ? 'color:' + o.c : ''}">${o.x || ''}</b>`;
        }
      }
      root.innerHTML = h;
    };
    const say = (t, cls) => { msg.textContent = t || ''; msg.className = 'msg ' + (cls || '') };
    const shake = k => { const el = root.querySelector(`[data-k="${k}"]`); if (el) { el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad') } };
    const tg = new Set((task.tg || []).map(([r, c]) => r * C + c));
    const got = new Set();
    root.onclick = e => {
      const b = e.target.closest('b[data-k]'); if (!b || finished) return;
      const k = +b.dataset.k, r = k / C | 0, c = k % C;
      if (task.mode === 'path') {
        // Liens : on peut partir de l'un ou l'autre point, comme dans le jeu
        if (!path.length && id === 'liens') { const e = task.cps.at(-1); if (k === e[0] * C + e[1]) task.cps.reverse() }
        const cps = task.cps.map(([a, b]) => a * C + b), free = k => !L[task.g[k / C | 0][k % C]] || task.g[k / C | 0][k % C] === '.' || cps.includes(k);
        if (!path.length) { if (k !== cps[0]) { say('Commencez par ' + (id === 'fil' ? 'le 1.' : 'le point de départ.'), 'no'); shake(k); return } path.push(k) }
        else if (k === path.at(-1)) path.pop();
        else if (path.includes(k)) path.length = path.indexOf(k) + 1; // comme dans le jeu : toucher une case du chemin le coupe là
        else {
          const l = path.at(-1), adj = Math.abs((l / C | 0) - r) + Math.abs(l % C - c) === 1;
          if (!adj || path.includes(k) || !free(k)) { say(!adj ? 'Une case voisine de la dernière, en haut, en bas, à gauche ou à droite.' : 'Case déjà prise.', 'no'); shake(k); return }
          // les numéros (ou le point d'arrivée) se prennent dans l'ordre
          const nx = cps.filter(x => !path.includes(x)), ci = cps.indexOf(k);
          if (ci >= 0 && k !== nx[0]) { say('Pas encore : passez d’abord par ' + (id === 'fil' ? 'le ' + (cps.indexOf(nx[0]) + 1) + '.' : 'toutes les autres cases.'), 'no'); shake(k); return }
          path.push(k);
        }
        say('');
        const freeN = R * C - task.g.join('').split('').filter((ch, i) => !free(i)).length;
        if (path.length && path.at(-1) === cps.at(-1)) {
          if (path.length === freeN) { finished = true; say(task.ok, 'ok'); done() }
          else say('Arrivé, mais il reste des cases vides : touchez une case de votre tracé pour le couper là, puis faites un détour.', 'no');
        }
        draw(); return;
      }
      if (tg.has(k)) {
        if (task.any) { const gr = (task.grp || []).map(g => g.map(([a, b]) => a * C + b)).find(g => g.includes(k)) || [k]; gr.forEach(x => look.set(x, task.put)); finished = true; say(task.ok, 'ok'); draw(); done(); return }
        if (got.has(k)) return;
        got.add(k); look.set(k, task.put); draw();
        if (got.size === tg.size) { finished = true; say(task.ok, 'ok'); done();
          if (task.clr) setTimeout(() => { task.clr.forEach(rr => { for (let cc = 0; cc < C; cc++) look.set(rr * C + cc, { f: E }) }); draw() }, 450) } else say('');
      } else if (!got.has(k)) { const ch = task.g[r][c]; say((ch === '#' && task.noF) || (task.noE && ch === '.' ? task.noE : task.no) || 'Pas celle-ci.', 'no'); draw(); shake(k) }
    };
    draw();
  }

  function open() {
    if (document.querySelector('.tu')) return; // déjà ouvert (ouverture auto + « Comment jouer ? »)
    const steps = T[id], det = document.querySelector('details.help');
    const all = steps.concat(det ? [['Toutes les règles', '<div class="rules">' + det.innerHTML + '</div>']] : []);
    let k = 0;
    const w = document.createElement('div'); w.className = 'tu'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    document.body.appendChild(w);
    const onKey = e => { if (e.key === 'Escape') close() }; document.addEventListener('keydown', onKey);
    const close = () => { document.removeEventListener('keydown', onKey); w.remove(); try { localStorage.setItem('cogito.tuto2.' + id, '1') } catch (e) { } Cogito.tutoOpen = false; dispatchEvent(new Event('cogito:tuto')) };
    Cogito.tutoOpen = true; dispatchEvent(new Event('cogito:tuto')); // les jeux mettent leur chrono en pause
    const show = () => {
      const [t, txt, task] = all[k], last = k === all.length - 1;
      w.innerHTML = `<div><h2>${t}</h2>${txt.startsWith('<') ? txt : `<p>${txt}</p>`}${task ? '<div class="ill"><div class="tb"></div></div><div class="msg"></div>' : ''}
<div class="dots">${all.map((_, i) => `<i class="${i === k ? 'on' : ''}"></i>`).join('')}</div>
<div class="bt"><button class="sk">${k ? 'Retour' : 'Passer'}</button><button class="nx${task ? ' wait' : ''}">${last ? 'À vous de jouer' : task ? 'Passer cet exercice' : 'Suivant'}</button></div></div>`;
      const nx = w.querySelector('.nx');
      if (task) board(task, w.querySelector('.tb'), w.querySelector('.msg'), () => { nx.classList.remove('wait'); nx.textContent = last ? 'À vous de jouer' : 'Suivant' });
      w.querySelector('.sk').onclick = () => { if (k) { k--; show() } else close() };
      const shownAt = Date.now(); // un double-tap sur « Suivant » ne doit pas sauter l'étape suivante
      nx.onclick = () => { if (Date.now() - shownAt < 350) return; if (last) close(); else { k++; show() } };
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
    let seen = false; try { seen = !!localStorage.getItem('cogito.tuto2.' + id) } catch (e) { }
    if (!seen) setTimeout(open, 300);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* ---------- Orientation ----------
   Android (app installée) : verrouillage natif en portrait (manifeste + screen.orientation.lock).
   iOS ne permet pas de verrouiller : en paysage sur téléphone, la page passe sur deux colonnes,
   les commandes à gauche et la grille à droite (à la hauteur de l'écran). */
(function () {
  'use strict';
  const lock = () => { try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('portrait'); if (p && p.catch) p.catch(() => { }) } catch (e) { } };
  lock();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) lock() });
  const Q = '(orientation:landscape) and (max-height:600px)';
  const st = document.createElement('style');
  st.textContent = `@media ${Q}{
html.cg-land body{padding:0!important}
html.cg-game main{display:grid!important;grid-template-columns:minmax(0,1fr) var(--cg-bw);grid-auto-flow:row dense;column-gap:16px;align-items:start;max-width:none!important;margin:0!important;padding:max(6px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left))!important}
html.cg-game main>*{grid-column:1;order:3}
html.cg-game main>#back,html.cg-game main>header{order:0}
html.cg-game main>#tray,html.cg-game main>.tools,html.cg-game main>.bar,html.cg-game main>.stat{order:1}
html.cg-game main>#tip,html.cg-game main>.pm{order:2}
html.cg-game main>#wrap{order:0}
html.cg-game main>#wrap{grid-column:2;grid-row:1/span 40;position:sticky;top:max(6px,env(safe-area-inset-top));width:var(--cg-bw);margin:0!important;align-self:start}
html.cg-game main>#back{margin-bottom:0}
html.cg-game header{padding-top:0}
html.cg-game h1{font-size:24px}
html.cg-game .tools{margin-top:4px}
html.cg-land:not(.cg-game) main{max-width:none!important;padding:16px max(16px,env(safe-area-inset-right)) 24px max(16px,env(safe-area-inset-left))!important}
html.cg-land:not(.cg-game) .g{grid-template-columns:repeat(2,minmax(0,1fr))}
}`;
  document.head.appendChild(st);
  const mq = matchMedia(Q);
  const upd = () => {
    const r = document.documentElement;
    r.classList.toggle('cg-game', !!document.getElementById('wrap'));
    r.classList.toggle('cg-land', mq.matches);
    // largeur de la grille : hauteur visible moins les marges (la grille est carrée dans la plupart des jeux)
    const pr = document.createElement('div'); pr.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)';
    document.documentElement.appendChild(pr); const cs = getComputedStyle(pr), ins = Math.max(6, parseFloat(cs.paddingTop) || 0) + Math.max(6, parseFloat(cs.paddingBottom) || 0); pr.remove();
    r.style.setProperty('--cg-bw', Math.floor(Math.min(innerHeight - ins, innerWidth * .6)) + 'px');
  };
  const first = () => { upd(); dispatchEvent(new Event('resize')) };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', first); else upd();
  mq.addEventListener ? mq.addEventListener('change', upd) : mq.addListener(upd);
  addEventListener('resize', upd);
})();
