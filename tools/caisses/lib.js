'use strict';
// Bibliothèque du générateur « Caisses » : salles, jeu à l’envers, mesures de difficulté.
// Le noyau (niveaux + solveur exact) est extrait de caisses/index.html : une seule copie du code.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(ROOT, 'caisses', 'index.html'), 'utf8');
const core = html.match(/<script type="text\/plain" id="core">([\s\S]*?)<\/script>/)[1];
const E = new Function(core + ';return{DIRS,rng,dec,enc,sym,mk,prep,hval,flood,blocked,frozen,lost,solve,walk}')();
const { mk, prep, flood, solve, hval } = E;

const CH = [0, 1, 2, 3];
// ---- Salles : union de rectangles reliés (pièces, alcôves, couloirs) ; renvoie des lignes '#' / '-' ou null
// o : {F:[min,max] nombre de cases libres, rw: taille max d’un rectangle}
function room(R, w, h, o) {
  const g = [...Array(h)].map(() => Array(w).fill('#')); let n = 0;
  const put = (x0, y0, rw, rh) => { for (let y = y0; y < y0 + rh && y < h; y++) for (let x = x0; x < x0 + rw && x < w; x++) if (g[y][x] === '#') { g[y][x] = '-'; n++ } };
  const target = o.F[0] + (R() * (o.F[1] - o.F[0] + 1) | 0);
  { const rw = 2 + (R() * (o.rw - 1) | 0), rh = 2 + (R() * (o.rw - 1) | 0); put(R() * (w - rw + 1) | 0, R() * (h - rh + 1) | 0, rw, rh) }
  for (let it = 0; it < 60 && n < target; it++) {
    const rw = 1 + (R() * o.rw | 0), rh = R() < .5 ? 1 + (R() * 2 | 0) : 1 + (R() * o.rw | 0), x0 = R() * (w - rw + 1) | 0, y0 = R() * (h - rh + 1) | 0;
    // doit toucher la salle existante (adjacent ou chevauchant) sans la recouvrir entièrement
    let touch = false, fresh = 0;
    for (let y = y0 - 1; y <= y0 + rh; y++) for (let x = x0 - 1; x <= x0 + rw; x++) {
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      const inside = x >= x0 && x < x0 + rw && y >= y0 && y < y0 + rh;
      if (inside) { if (g[y][x] === '#') fresh++ } else if (g[y][x] === '-' && (x >= x0 && x < x0 + rw || y >= y0 && y < y0 + rh)) touch = true;
    }
    if (touch && fresh >= 1 && n + fresh <= o.F[1]) put(x0, y0, rw, rh);
  }
  if (n < o.F[0]) return null;
  // la boîte englobante doit être pleine taille
  if (!g[0].includes('-') || !g[h - 1].includes('-') || !g.some(r => r[0] === '-') || !g.some(r => r[w - 1] === '-')) return null;
  // pas de case libre isolée en diagonale (connexité par arêtes)
  let s = -1; g.forEach((r, y) => r.forEach((c, x) => { if (c === '-' && s < 0) s = y * w + x }));
  const seen = new Set([s]), q = [s];
  for (let a = 0; a < q.length; a++) {
    const c = q[a], x = c % w, y = c / w | 0;
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
      const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h || g[yy][xx] !== '-') continue;
      const i = yy * w + xx; if (!seen.has(i)) { seen.add(i); q.push(i) }
    }
  }
  if (seen.size !== n) return null;
  return g.map(r => r.join(''));
}
// ---- Choix des cibles : amas compacts (comme un vrai entrepôt) ou dispersées
function pickGoals(R, L, k, compact) {
  const floor = []; for (let i = 0; i < L.N; i++) if (!L.wall[i]) floor.push(i);
  const goals = [floor[R() * floor.length | 0]];
  while (goals.length < k) {
    let c;
    if (R() < compact) { // voisine (distance ≤ 2) d’une cible déjà posée
      const b = goals[R() * goals.length | 0], near = floor.filter(f => !goals.includes(f) && Math.abs(f % L.W - b % L.W) + Math.abs((f / L.W | 0) - (b / L.W | 0)) <= 2);
      if (!near.length) continue; c = near[R() * near.length | 0];
    } else c = floor[R() * floor.length | 0];
    if (!goals.includes(c)) goals.push(c);
  }
  return goals;
}
// ---- Jeu à l’envers : exploration en faisceau depuis l’état « toutes les caisses sur cibles »
// Renvoie la liste des états {bx,p,d} atteints (d = nombre de tirages, majorant du nombre de poussées minimal)
function reverse(R, rows0, goals0, W, maxDepth) {
  const L0 = mk(rows0), goals = goals0, L = mk(withGoals(rows0, L0, goals)); prep(L);
  const { D, wall } = L, N = L.N, occ = L.occ, k = goals.length;
  const key = (bx, pn) => String.fromCharCode(...bx, pn);
  const bx0 = goals.slice().sort((a, b) => a - b);
  // joueur : plus petite case libre atteignable (toutes les positions sont équivalentes au départ)
  let free = -1; for (let i = 0; i < N; i++) if (!wall[i] && !bx0.includes(i)) { free = i; break }
  if (free < 0) return [];
  bx0.forEach(c => occ[c] = 1); const pn0 = flood(L, occ, free); bx0.forEach(c => occ[c] = 0);
  const seen = new Set([key(bx0, pn0)]), all = [{ bx: bx0, p: pn0, d: 0 }]; let layer = all.slice();
  const reach = new Uint8Array(N);
  for (let d = 1; d <= maxDepth && layer.length; d++) {
    const next = [];
    for (const st of layer) {
      st.bx.forEach(c => occ[c] = 1); flood(L, occ, st.p); reach.fill(0); for (const c of L.q) reach[c] = 1;
      for (let a = 0; a < k; a++) for (let dd = 0; dd < 4; dd++) {
        const t = st.bx[a], c = t - D[dd], s = c - D[dd];
        if (!reach[c] || wall[s] || occ[s]) continue;
        const nb = st.bx.slice(); nb[a] = c; nb.sort((x, y) => x - y);
        occ[t] = 0; occ[c] = 1; const pn = flood(L, occ, s); occ[c] = 0; occ[t] = 1;
        const kk = key(nb, pn); if (seen.has(kk)) continue; seen.add(kk);
        next.push({ bx: nb, p: pn, d });
      }
      st.bx.forEach(c => occ[c] = 0);
    }
    // faisceau : on garde W états au hasard, en favorisant ceux dont les caisses sont les plus éloignées des cibles
    if (next.length > W) {
      next.forEach(s => s.k = hval(L, s.bx) + R() * 3);
      next.sort((a, b) => b.k - a.k); next.length = W;
    }
    all.push(...next); layer = next;
  }
  return { L, all };
}
function withGoals(rows, L, goals) { const out = rows.map(r => [...r]); goals.forEach(c => { out[(c / L.W | 0) - 1][c % L.W - 1] = '.' }); return out.map(r => r.join('')) }
// ---- Rendu texte
function render(rows, L, bx, goals, p) {
  const out = rows.map(r => [...r]), W = L.W, at = i => [(i / W | 0) - 1, i % W - 1];
  goals.forEach(c => { const [y, x] = at(c); out[y][x] = '.' });
  bx.forEach(c => { const [y, x] = at(c); out[y][x] = out[y][x] === '.' ? '*' : '$' });
  { const [y, x] = at(p); out[y][x] = out[y][x] === '.' ? '+' : '@' }
  return out.map(r => r.join(''));
}
// ---- Mesures sur une solution : changements de caisse, poussées « contre-intuitives »
function measure(L, st, res) {
  prep(L); const D = L.D, pu = res.pushes; let changes = 0, contra = 0, straight = 0;
  for (let i = 0; i < pu.length; i++) {
    const [c, d] = pu[i], t = c + D[d];
    if (L.mind[t] >= L.mind[c]) contra++;
    if (i > 0) { const [c0, d0] = pu[i - 1]; if (c !== c0 + D[d0]) changes++; else if (d === d0) straight++ }
  }
  const h0 = hval(L, st.bx);
  return { par: pu.length, changes: changes, contra, straight, excess: pu.length - h0, nodes: res.nodes, h0 };
}
// ---- Forme canonique (8 symétries) pour détecter les doublons
function canon(rows) {
  let best = null; for (let k = 0; k < 8; k++) { const s = E.sym(rows, k).join('/'); if (best === null || s < best) best = s }
  return best;
}
// recadre : retire les murs inutiles en périphérie (la salle est déjà pleine taille)
// ---- Un candidat : salle + cibles + jeu à l’envers + essai de plusieurs départs, résolus exactement
// o : {F,rw,W (faisceau),depth,compact,tests,maxNodes}. Renvoie la liste des niveaux mesurés {rows,par,…}
function candidate(R, k, w, h, o) {
  let rows = null; for (let t = 0; t < 40 && !rows; t++) rows = room(R, w, h, o);
  if (!rows) return [];
  const L0 = mk(rows), goals = pickGoals(R, L0, k, o.compact);
  const { L, all } = reverse(R, rows, goals, o.W, o.depth);
  if (all.length < 3) return [];
  // départs proposés : les plus profonds, avec un peu de hasard
  all.sort((a, b) => (b.d + R() * 4) - (a.d + R() * 4));
  const out = [], tried = new Set();
  for (let i = 0; i < all.length && out.length < o.tests && i < o.tests * 3; i++) {
    const st = all[i]; if (st.d < 2) continue;
    const lv = render(rows, L0, st.bx, goals, st.p), key = lv.join('/'); if (tried.has(key)) continue; tried.add(key);
    const L2 = mk(lv), t = Date.now(), r = solve(L2, L2.boxes, L2.p, { maxNodes: o.maxNodes });
    if (!r.pushes) continue;
    const m = measure(L2, { bx: L2.boxes }, r); m.rows = lv; m.k = k; m.w = w; m.h = h; m.ms = Date.now() - t; out.push(m);
  }
  return out;
}
module.exports = { candidate, E, room, pickGoals, reverse, render, measure, canon, mk, solve };

