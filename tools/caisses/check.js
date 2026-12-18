'use strict';
// Vérification complète : node tools/caisses/check.js [--fast]
// Recharge caisses/levels*.js et caisses/grilles.js, re-résout TOUT avec le solveur du jeu (A* exact) et contrôle :
// format, une seule zone de sol, autant de caisses que de cibles, nombre de poussées minimal annoncé (par), solution rejouée,
// doublons (à symétrie près), progression des 1000 niveaux, tailles, réserve Du jour/Libre, poids des fichiers.
const fs = require('fs'), path = require('path'), vm = require('vm');
const { E, canon, measure, mk } = require('./lib.js');
const DIR = path.join(__dirname, '..', '..', 'caisses');
let errors = 0;
const bad = m => { errors++; console.log('ERREUR : ' + m) };
// ---- chargement des fichiers de niveaux comme le fait le navigateur
const win = { LEVELS: null }, ctx = { window: win, Cogito: { levels: { add(k, a) { a.forEach((x, i) => win.LEVELS[(k - 1) * 100 + i] = x) } } } };
vm.createContext(ctx);
const size = {};
for (const f of ['levels.js', ...[2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => `lv/${k}.js`), 'grilles.js']) {
  const p = path.join(DIR, f); if (!fs.existsSync(p)) { bad('fichier manquant ' + f); continue }
  size[f] = fs.statSync(p).size; vm.runInContext(fs.readFileSync(p, 'utf8'), ctx);
}
const LV = win.LEVELS || [], POOL = win.POOL || [];
if (win.LEVELS_N !== undefined) bad('levels.js ne doit pas définir LEVELS_N (rangement lv/ : le total est 1000 par défaut)');
if (LV.length !== 1000 || LV.some(x => typeof x !== 'string')) bad('il faut 1000 niveaux (' + LV.length + ')');
if (POOL.length !== 4) bad('POOL doit contenir 4 difficultés');
Object.entries(size).forEach(([f, s]) => { if (f === 'grilles.js' ? s > 100e3 : s > 40e3) bad(`${f} trop lourd (${s} octets)`) });

// ---- vérification d’un niveau ; renvoie ses mesures
function verify(s, where, maxNodes) {
  const d = E.dec(s), rows = d.rows, h = rows.length, w = rows[0].length;
  if (!/^[#\-.$*@+]+$/.test(rows.join(''))) return bad(where + ' : caractères inconnus'), null;
  if (w > 10 || h > 10) bad(where + ` : salle ${w}×${h} > 10×10`);
  const L = mk(rows), nb = L.boxes.length, ng = L.goals.length, np = (rows.join('').match(/[@+]/g) || []).length;
  if (np !== 1) return bad(where + ' : il faut exactement un joueur'), null;
  if (nb !== ng || nb < 1 || nb > 6) return bad(where + ` : ${nb} caisses pour ${ng} cibles`), null;
  const occ = new Uint8Array(L.N); E.flood(L, occ, L.p); const reach = L.q.length;
  let floor = 0; for (let i = 0; i < L.N; i++) if (!L.wall[i]) floor++;
  if (reach !== floor) return bad(where + ' : sol non connexe'), null;
  if (L.boxes.every(c => L.goal[c])) return bad(where + ' : déjà résolu'), null;
  const r = E.solve(L, L.boxes, L.p, { maxNodes });
  if (!r.pushes) return bad(where + ' : non résolu (' + r.fail + ')'), null;
  if (r.pushes.length !== d.par) bad(where + ` : par annoncé ${d.par}, minimal trouvé ${r.pushes.length}`);
  // rejeu de la solution : le joueur doit pouvoir se placer derrière chaque caisse
  let bx = L.boxes.slice(), p = L.p;
  for (const [c, dir] of r.pushes) {
    const o = new Uint8Array(L.N); bx.forEach(b => o[b] = 1); E.flood(L, o, p);
    const stand = c - L.D[dir], t = c + L.D[dir];
    if (!L.q.includes(stand) || !bx.includes(c) || L.wall[t] || o[t]) return bad(where + ' : solution invalide'), null;
    bx[bx.indexOf(c)] = t; p = c;
  }
  if (!bx.every(c => L.goal[c])) return bad(where + ' : la solution ne termine pas'), null;
  const m = measure(L, { bx: L.boxes }, r); m.k = nb; m.w = w; m.h = h; m.F = floor; m.D = 4 * nb + .9 * m.par + 1.3 * m.changes + 1.6 * m.contra + 3 * Math.log2(1 + m.nodes) + .3 * floor;
  return m;
}
const t0 = Date.now(), maxNodes = 3e6, seen = new Map(), M = [];
LV.forEach((s, i) => {
  const m = verify(s, 'niveau ' + (i + 1), maxNodes); M.push(m);
  const cn = canon(E.dec(s).rows); if (seen.has(cn)) bad(`niveau ${i + 1} = doublon de ${seen.get(cn)}`); else seen.set(cn, 'niveau ' + (i + 1));
});
const PM = POOL.map((p, d) => p.map((s, i) => {
  const m = verify(s, `réserve ${['Facile', 'Moyen', 'Difficile', 'Expert'][d]} #${i + 1}`, maxNodes);
  const cn = canon(E.dec(s).rows); if (seen.has(cn)) bad(`réserve ${d}/${i} = doublon de ${seen.get(cn)}`); else seen.set(cn, `réserve ${d}/${i}`);
  return m;
}));
// ---- réserve : effectifs, nombre de caisses, tailles
const NAME = ['Facile', 'Moyen', 'Difficile', 'Expert'], KS = [[2], [3], [4], [5, 6]], MAXS = [7, 9, 9, 9];
PM.forEach((p, d) => {
  if (p.length < 60) bad(`réserve ${NAME[d]} : ${p.length} grilles (60 minimum)`);
  p.forEach((m, i) => { if (!m) return; if (!KS[d].includes(m.k)) bad(`réserve ${NAME[d]} #${i + 1} : ${m.k} caisses`); if (m.w > MAXS[d] || m.h > MAXS[d]) bad(`réserve ${NAME[d]} #${i + 1} : salle ${m.w}×${m.h}`) });
});
// ---- progression : tableau par dizaine
const avg = (a, f) => a.reduce((s, x) => s + f(x), 0) / a.length;
console.log('\nCourbe des 1000 niveaux (par dizaine : caisses · taille max · poussées min–moy–max · difficulté)');
const dec = [];
for (let i = 0; i < 1000; i += 10) {
  const g = M.slice(i, i + 10).filter(Boolean); if (!g.length) continue;
  const row = { k: avg(g, x => x.k), sz: Math.max(...g.map(x => Math.max(x.w, x.h))), pmin: Math.min(...g.map(x => x.par)), pavg: avg(g, x => x.par), pmax: Math.max(...g.map(x => x.par)), D: avg(g, x => x.D) };
  dec.push(row);
  if ((i / 10) % 5 === 0 || process.argv.includes('--all')) console.log(`${String(i + 1).padStart(4)}-${String(i + 10).padEnd(4)} caisses ${row.k.toFixed(1)}  ${row.sz}×${row.sz}  poussées ${String(row.pmin).padStart(3)}–${row.pavg.toFixed(0).padStart(3)}–${String(row.pmax).padStart(3)}  D ${row.D.toFixed(0)}`);
}
// nombre de caisses croissant, difficulté moyenne par dizaine croissante (tolérance 5 %)
for (let i = 1; i < dec.length; i++) if (dec[i].k < dec[i - 1].k - .31) bad(`dizaine ${i * 10 + 1} : nombre moyen de caisses en baisse (${dec[i - 1].k.toFixed(1)} → ${dec[i].k.toFixed(1)})`);
for (let i = 1; i < dec.length; i++) if (dec[i].D < dec[i - 1].D * .95) bad(`dizaine ${i * 10 + 1} : difficulté en baisse (${dec[i - 1].D.toFixed(0)} → ${dec[i].D.toFixed(0)})`);
for (let i = 10; i < dec.length; i += 10) if (dec[i].D < dec[i - 10].D) bad(`centaine ${i * 10 + 1} moins difficile que la précédente`);
console.log('\nRéserve Du jour / Libre :');
PM.forEach((p, d) => { const g = p.filter(Boolean); console.log(`  ${NAME[d].padEnd(9)} ${String(p.length).padStart(3)} grilles · caisses ${KS[d].join('-')} · poussées ${Math.min(...g.map(x => x.par))}–${avg(g, x => x.par).toFixed(0)}–${Math.max(...g.map(x => x.par))} · salle max ${Math.max(...g.map(x => Math.max(x.w, x.h)))}`) });
console.log('\nPoids : ' + Object.entries(size).map(([f, s]) => `${f} ${(s / 1024).toFixed(1)} Ko`).join(' · '));
console.log(`Durée : ${((Date.now() - t0) / 1000).toFixed(0)} s`);
if (errors) { console.log(`\n${errors} ERREUR(S)`); process.exit(1) }
console.log('\nOK : 1000 niveaux + réserve vérifiés (solvabilité prouvée, nombre minimal de poussées exact, aucun doublon).');
