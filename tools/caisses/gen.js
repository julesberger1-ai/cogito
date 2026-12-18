'use strict';
// Générateur « Caisses » : node tools/caisses/gen.js
//  1. collect.js fabrique des milliers de niveaux candidats (jeu à l’envers + solveur exact, graine fixe)
//  2. on mesure la difficulté, on écarte les niveaux triviaux et les doublons (à symétrie près)
//  3. on répartit 1000 niveaux par nombre de caisses, difficulté croissante et lissée, puis la réserve Du jour/Libre
//  4. on écrit caisses/levels.js (niveaux 1-100), caisses/lv/2.js … lv/10.js (101-1000, chargés à la demande) et caisses/grilles.js
// Variables d’environnement : CAISSES_CACHE=<fichier.json> réutilise un lot de candidats déjà calculé (mise au point) ;
// CAISSES_SAVE=<fichier.json> enregistre le lot calculé.
const fs = require('fs'), path = require('path');
const { collect } = require('./collect.js'), { E, canon } = require('./lib.js');
const OUT = path.join(__dirname, '..', '..', 'caisses');
const POOLN = 72;                              // grilles Du jour/Libre par difficulté (≥ 60 exigées)

// Difficulté : nombre de caisses, longueur de la solution optimale, changements de caisse, poussées contre-intuitives,
// effort du solveur (nœuds), surface de la salle
const diff = c => 4 * c.k + .9 * c.par + 1.3 * c.changes + 1.6 * c.contra + 3 * Math.log2(1 + c.nodes) + .3 * c.F;

let cands;
if (process.env.CAISSES_CACHE) cands = JSON.parse(fs.readFileSync(process.env.CAISSES_CACHE, 'utf8'));
else cands = collect(20261218, s => console.log(s));
if (process.env.CAISSES_SAVE) fs.writeFileSync(process.env.CAISSES_SAVE, JSON.stringify(cands.map(c => ({ rows: c.rows, k: c.k, par: c.par, changes: c.changes, contra: c.contra, straight: c.straight, excess: c.excess, nodes: c.nodes, h0: c.h0, w: c.w, h: c.h, F: c.F }))));
cands.forEach(c => { c.D = diff(c); if (c.F == null) c.F = c.rows.join('').replace(/#/g, '').length });
// niveaux triviaux : chaque caisse poussée tout droit, sans détour ni contre-sens (toléré seulement pour 1 caisse, début de parcours)
const ok = c => c.k === 1 ? c.par >= 1 : (c.excess > 0 || c.contra > 0) && c.changes >= c.k - 1;
// Courbe de difficulté visée : linéaire sur les 1000 niveaux. Chaque niveau prend le candidat non utilisé dont la difficulté
// mesurée est la plus proche de la cible, avec une pénalité s’il s’écarte du nombre de caisses prévu pour ce niveau
// (1 caisse au début, 2 vers le niveau 100, 3 vers 300, 4 vers 600, 5-6 à partir de 850) ; taille de salle plafonnée par palier.
const DLO = 14, DHI = 138, target = n => DLO + (DHI - DLO) * (n - 1) / 999;
const KA = [[1, 1], [50, 1], [100, 2], [250, 2.6], [300, 3], [450, 3.5], [600, 4], [750, 4.6], [850, 5.2], [950, 5.9], [1000, 6]];
const kc = n => { for (let i = 1; i < KA.length; i++) if (n <= KA[i][0]) { const [a, x] = KA[i - 1], [b, y] = KA[i]; return x + (y - x) * (n - a) / (b - a) } return 6 };
const PEN = 10;
const cap = n => n <= 10 ? 4 : n <= 30 ? 5 : n <= 70 ? 6 : n <= 160 ? 7 : n <= 300 ? 8 : 9;
const used = new Set(), roomUse = new Map(), chosen = [];
const roomKey = c => c.rk || (c.rk = canon(c.rows.map(r => r.replace(/[^#]/g, '-'))));
const all = cands.filter(ok).sort((a, b) => a.D - b.D);
for (let n = 1; n <= 1000; n++) {
  const t = target(n), kk = kc(n);
  let lo = 0, hi = all.length; while (lo < hi) { const m = (lo + hi) >> 1; if (all[m].D < t) lo = m + 1; else hi = m }
  let best = null, bs = 1e9;
  for (const relax of [0, 1, 2]) {
    for (let d = 0; d < all.length; d++) {
      let live = false;
      for (const i of [lo + d, lo - 1 - d]) {
        const c = all[i]; if (!c) continue;
        if (Math.abs(c.D - t) < bs) live = true; else continue;
        if (used.has(c) || Math.max(c.w, c.h) > cap(n) + relax || (roomUse.get(roomKey(c)) || 0) >= 2) continue;
        const sc = Math.abs(c.D - t) + PEN * Math.abs(c.k - kk); if (sc < bs) { bs = sc; best = c }
      }
      if (!live) break;
    }
    if (best) break;
  }
  if (!best) throw new Error('plus de candidat pour le niveau ' + n);
  used.add(best); const rk = roomKey(best); roomUse.set(rk, (roomUse.get(rk) || 0) + 1); chosen.push(best);
}
// lissage final : dans chaque dizaine, ordre croissant de difficulté
for (let i = 0; i < chosen.length; i += 10) { const s = chosen.slice(i, i + 10).sort((a, b) => a.D - b.D); chosen.splice(i, 10, ...s) }

// ---- Réserve Du jour / Libre : candidats non utilisés, assez difficiles pour leur catégorie
const R = E.rng(777);
const poolCfg = [
  { ks: [2], max: 7 },   // Facile : 2 caisses, salle ≤ 7×7
  { ks: [3], max: 9 },   // Moyen
  { ks: [4], max: 9 },   // Difficile
  { ks: [5, 6], max: 9 } // Expert
];
const POOL = poolCfg.map(cfg => {
  let c = cands.filter(x => cfg.ks.includes(x.k) && !used.has(x) && ok(x) && x.rows.length <= cfg.max && x.rows[0].length <= cfg.max).sort((a, b) => a.D - b.D);
  // on écarte le quart le plus facile, on garde le reste (variété), en ordre d’échantillonnage régulier
  c = c.slice(Math.floor(c.length * .25));
  if (c.length < POOLN) console.warn('réserve courte', cfg.ks, c.length);
  const step = c.length / Math.min(POOLN, c.length), sel = [];
  for (let i = 0; i < Math.min(POOLN, c.length); i++) sel.push(c[Math.floor(i * step)]);
  return sel;
});

// ---- Position finale du joueur : case libre quelconque de sa zone (n’influe pas sur le nombre de poussées)
function place(c, rnd) {
  const rows = c.rows.map(r => r.replace(/[@+]/g, m => m === '+' ? '.' : '-'));
  const L = E.mk(c.rows), occ = new Uint8Array(L.N); L.boxes.forEach(b => occ[b] = 1);
  E.flood(L, occ, L.p); const zone = L.q.slice(); const q = zone[rnd() * zone.length | 0];
  const g = rows.map(r => [...r]), y = (q / L.W | 0) - 1, x = q % L.W - 1;
  g[y][x] = g[y][x] === '.' ? '+' : '@';
  return E.enc(g.map(r => r.join('')), c.par);
}
const fixed = chosen.map(c => place(c, R));
const POOLS = POOL.map(p => p.map(c => place(c, R)));

// ---- Écriture
const head = '/* Caisses : niveaux « poussées minimales|lignes séparées par / » (# mur, - sol, . cible, $ caisse, * caisse sur cible, @ joueur, + joueur sur cible). Générés et résolus hors ligne : tools/caisses/gen.js */\n';
const fmtArr = a => '[\n' + a.map(s => JSON.stringify(s)).join(',\n') + '\n]';
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(path.join(OUT, 'lv'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'levels.js'), head.replace('*/', '— niveaux 1 à 100 ; 101 à 1000 : lv/2.js … lv/10.js, chargés à la demande par Cogito.levels.need */') + 'window.LEVELS=' + fmtArr(fixed.slice(0, 100)) + ';\n');
for (let k = 2; k <= 10; k++) fs.writeFileSync(path.join(OUT, 'lv', `${k}.js`), head.replace('*/', `— niveaux ${(k - 1) * 100 + 1} à ${k * 100} */`) + `Cogito.levels.add(${k},` + fmtArr(fixed.slice((k - 1) * 100, k * 100)) + ');\n');
fs.writeFileSync(path.join(OUT, 'grilles.js'), '/* Caisses : réserve des modes Du jour et Libre, par difficulté (Facile, Moyen, Difficile, Expert) — « poussées minimales|grille ». Générée et résolue hors ligne : tools/caisses/gen.js */\nwindow.POOL=[\n' + POOLS.map(p => fmtArr(p)).join(',\n') + '\n];\n');
console.log('écrit : 1000 niveaux, réserve', POOLS.map(p => p.length).join('/'));
