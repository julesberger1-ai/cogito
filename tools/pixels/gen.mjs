// Générateur des niveaux 101–1000 de Pixels.
//   node tools/pixels/gen.mjs bench            -> efforts atteignables par famille et par taille
//   node tools/pixels/gen.mjs build A B out.json -> génère les niveaux A..B (inclus) dans out.json
//   node tools/pixels/gen.mjs write            -> assemble tools/pixels/out-*.json en pixels/lv/2.js … 10.js
// Le solveur de ligne et la mesure d'« effort » sont ceux du jeu (pixels/index.html).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FAMILIES, motif } from './motifs.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const html = fs.readFileSync(path.join(ROOT, 'pixels/index.html'), 'utf8');
const core = html.match(/<script type="text\/plain" id="core">([\s\S]*?)<\/script>/)[1];
const E = new Function(core + ';return{lineSolve,runsOf,cluesOf,rng}')();

// --- effort : copie conforme de pixels/index.html ---
function effort(n, rows, cols) {
  const st = new Int8Array(n * n).fill(-1); let cost = 0;
  const line = (isR, i) => { const ln = new Int8Array(n); for (let j = 0; j < n; j++)ln[j] = st[isR ? i * n + j : j * n + i]; return ln };
  while (st.includes(-1)) {
    let best = null;
    for (const isR of [1, 0]) for (let i = 0; i < n; i++) {
      const ln = line(isR, i), cl = isR ? rows[i] : cols[i], o = E.lineSolve(cl, ln); if (!o) return 1e9;
      let gain = 0, unk = 0; for (let j = 0; j < n; j++) { if (ln[j] === -1) { unk++; if (o[j] !== -1) gain++ } } if (!gain) continue;
      const sum = cl.reduce((a, b) => a + b, 0) + Math.max(cl.length - 1, 0), slack = n - sum;
      const d = (slack <= 0 ? 0 : Math.min(slack, 6) / 2) + (cl.length > 2 ? .5 * (cl.length - 2) : 0) + (unk < n ? .5 : 0);
      if (!best || d < best.d || (d === best.d && gain > best.gain)) best = { d, gain, isR, i, o }
    }
    if (!best) return 1e9; cost += 1 + best.d;
    for (let j = 0; j < n; j++)if (best.o[j] !== -1) st[best.isR ? best.i * n + j : j * n + best.i] = best.o[j]
  }
  return cost
}

// Résolution ligne par ligne jusqu'au point fixe ; renvoie l'état (−1 = indéterminé) ou null.
function solve(n, rows, cols) {
  const st = new Int8Array(n * n).fill(-1); let ch = true;
  while (ch) {
    ch = false;
    for (let r = 0; r < n; r++) { const ln = st.subarray(r * n, r * n + n).slice(), o = E.lineSolve(rows[r], ln); if (!o) return null; for (let c = 0; c < n; c++)if (o[c] !== -1 && st[r * n + c] === -1) { st[r * n + c] = o[c]; ch = true } }
    for (let c = 0; c < n; c++) { const ln = new Int8Array(n); for (let r = 0; r < n; r++)ln[r] = st[r * n + c]; const o = E.lineSolve(cols[c], ln); if (!o) return null; for (let r = 0; r < n; r++)if (o[r] !== -1 && st[r * n + c] === -1) { st[r * n + c] = o[r]; ch = true } }
  }
  return st;
}

const ORB = {
  none: (n, r, c) => [[r, c]],
  mir: (n, r, c) => [[r, c], [r, n - 1 - c]],
  quad: (n, r, c) => [[r, c], [r, n - 1 - c], [n - 1 - r, c], [n - 1 - r, n - 1 - c]],
  rot: (n, r, c) => [[r, c], [n - 1 - r, n - 1 - c]],
  rot4: (n, r, c) => [[r, c], [c, n - 1 - r], [n - 1 - r, n - 1 - c], [n - 1 - c, r]],
  d8: (n, r, c) => { const o = ORB.quad(n, r, c); return o.concat(o.map(([a, b]) => [b, a])); },
};

// Rend la grille résoluble par la logique des lignes (donc à solution unique) en retournant,
// avec leur symétrie, des cases que la logique ne trouve pas.
function repair(n, g, sym, R, maxIt) {
  const N = n * n, of = ORB[sym] || ORB.none;
  for (let it = 0; it < maxIt; it++) {
    let fix = false;
    for (let i = 0; i < n; i++) {
      let a = 0, b = 0; for (let j = 0; j < n; j++) { a += g[i * n + j]; b += g[j * n + i] }
      if (!a) { g[i * n + Math.floor(R() * n)] = 1; fix = true } if (!b) { g[Math.floor(R() * n) * n + i] = 1; fix = true }
    }
    const cl = E.cluesOf(n, g), st = solve(n, cl.rows, cl.cols);
    const un = []; for (let i = 0; i < N; i++)if (st[i] === -1) un.push(i);
    if (!un.length && !fix) return { g, cl, flips: it };
    if (!un.length) continue;
    for (let k = 1 + Math.floor(un.length / 30); k > 0; k--) { // plusieurs cases à la fois quand il en reste beaucoup
      const i = un[Math.floor(R() * un.length)], v = 1 - g[i];
      for (const [a, b] of of(n, i / n | 0, i % n)) g[a * n + b] = v;
    }
  }
  return null;
}

// Complexité : des zones en forme de taches (densité selon h) reçoivent une texture régulière
// (damier, rayures, pois) inversée par-dessus le motif, plus un peu de bruit. L'image reste lisible
// mais se découpe en beaucoup de petits blocs, ce qui allonge la résolution.
const TEX = [
  (r, c) => (r + c) % 2 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (r - c + 99) % 3 === 0,
  (r, c) => r % 2 === 0 && c % 2 === 0,
  (r, c) => r % 2 === 0,
  (r, c) => c % 2 === 0,
  (r, c) => (r % 4 < 2) !== (c % 4 < 2),
];
export const MODE = { tex: 1 };
function complexify(n, g, sym, R, h) {
  const of = ORB[sym] || ORB.none;
  if (MODE.tex && h > .05) {
    const t = TEX[Math.floor(R() * TEX.length)], N = n * n, m = new Uint8Array(N), d = .2 + .55 * h;
    for (let i = 0; i < N; i++) m[i] = R() < d ? 1 : 0;
    for (let k = 0; k < 2; k++) { const q = m.slice(); for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { let s = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const x = r + a, y = c + b; if (x >= 0 && y >= 0 && x < n && y < n) s += q[x * n + y]; } m[r * n + c] = s >= 5 ? 1 : 0; } }
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (m[r * n + c] && t(r, c)) { const o = of(n, r, c); if (o[0][0] === r && o[0][1] === c) for (const [a, b] of o) g[a * n + b] ^= 1; }
  }
  const p = (MODE.tex ? .08 : .32) * Math.pow(h, 1.3);
  if (p > 0) for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (R() < p / of(n, r, c).length) { const v = 1 - g[r * n + c]; for (const [a, b] of of(n, r, c)) g[a * n + b] = v; }
}

export const FAIL = { dens: 0, diff: 0, rep: 0 };
function attempt(fam, n, R, h) {
  const { g, sym } = motif(fam, n, R, h);
  complexify(n, g, sym, R, h);
  const orig = g.slice();
  const res = repair(n, g, sym, R, Math.floor(n * n * .4));
  if (!res) { FAIL.rep++; return null; }
  let s = 0, diff = 0; for (let i = 0; i < g.length; i++) { s += g[i]; diff += g[i] !== orig[i] ? 1 : 0 }
  const dens = s / g.length;
  if (dens < .25 || dens > .75) { FAIL.dens++; return null; }
  if (diff > g.length * .15) { FAIL.diff++; return null; } // l'image d'origine doit rester reconnaissable
  return { n, g: Array.from(g), rows: res.cl.rows, cols: res.cl.cols, e: effort(n, res.cl.rows, res.cl.cols), fam };
}

// --- courbe de difficulté ---
// Niveaux 101–1000 : effort cible en progression géométrique de 440 (fin des niveaux 1–100) à 800.
// Taille : la plus petite qui permet d'atteindre l'effort (≈ 1,6 n²), jusqu'à 3 de plus pour varier, maximum 20.
const L0 = 101, L1 = 1000, E0 = 440, E1 = 800;
export const target = l => E0 * Math.pow(E1 / E0, (l - L0) / (L1 - L0));
const minSize = l => Math.min(20, Math.max(12, Math.ceil(Math.sqrt(target(l) / 1.6))));

const FAMS = Object.keys(FAMILIES);

function bench() {
  const R = E.rng(12345);
  for (const n of (process.env.NS||"12,16,20").split(",").map(Number)) {
    const t0 = Date.now(); const out = [];
    for (const f of FAMS) {
      const es = [];
      for (let k = 0; k < 6; k++) { const a = attempt(f, n, R, k / 5); if (a) es.push(Math.round(a.e)); }
      if (es.length < 3) out.push('['+JSON.stringify(FAIL)+']'); FAIL.dens = FAIL.diff = FAIL.rep = 0;
      out.push(f + ':' + (es.length ? Math.min(...es) + '-' + Math.max(...es) + '(' + es.length + ')' : '—'));
    }
    console.log(n, ((Date.now() - t0) / 1000).toFixed(1) + 's', out.join(' '));
  }
}

function build(A, B, outFile) {
  const prev = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : {};
  const used = {}; FAMS.forEach(f => used[f] = 0);
  const recent = [];
  for (let l = A; l <= B; l++) {
    if (prev[l]) { used[prev[l].fam]++; recent.push(prev[l].fam); continue; }
    const R = E.rng(0x5eed0000 + l * 7919), T = target(l), tol = .05;
    const m0 = minSize(l), sizes = []; for (let n = m0; n <= Math.min(20, m0 + 3); n++) sizes.push(n);
    // familles candidates : les moins utilisées d'abord, sans répéter les 4 dernières
    const order = FAMS.filter(f => !recent.slice(-4).includes(f)).sort((a, b2) => used[a] - used[b2] + (R() - .5) * 3);
    // pour chaque famille (les moins utilisées d'abord) : recherche de la complexité h qui donne l'effort cible ;
    // parmi les 2 premiers candidats réussis, on garde le plus lisible (h le plus faible).
    let best = null; const ok = [];
    for (const fam of order) {
      const n = sizes[Math.floor(R() * sizes.length)];
      let lo = 0, hi = 1;
      for (let k = 0; k < 7; k++) {
        const h = k === 0 ? .15 : (lo + hi) / 2;
        const a = attempt(fam, n, R, h); if (!a) { if (k > 0) hi = h; continue; }
        const d = Math.abs(a.e / T - 1), c = { ...a, d, h };
        if (!best || d < best.d) best = c;
        if (d <= tol) { ok.push(c); break; }
        if (a.e < T) lo = h; else hi = h;
      }
      if (ok.length >= 2) break;
    }
    if (ok.length) best = ok.sort((x, y) => x.h - y.h)[0];
    if (!best || best.d > .2) { console.error('niveau', l, 'écart', best && best.d); }
    const name = FAMILIES[best.fam].names[Math.floor(R() * FAMILIES[best.fam].names.length)];
    prev[l] = { n: best.n, fam: best.fam, name, e: Math.round(best.e), h: +best.h.toFixed(2), sol: best.g.map(v => v ? '#' : '.').join('') };
    used[best.fam]++; recent.push(best.fam);
    if (l % 10 === 0) { fs.writeFileSync(outFile, JSON.stringify(prev)); console.log(l, best.n, best.fam, Math.round(best.e), '/', Math.round(T)); }
  }
  fs.writeFileSync(outFile, JSON.stringify(prev));
}

function write() {
  const dir = path.join(ROOT, 'tools/pixels');
  const all = {};
  for (const f of fs.readdirSync(dir).filter(f => /^out-.*\.json$/.test(f))) Object.assign(all, JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  for (let k = 2; k <= 10; k++) {
    const rows = [];
    for (let l = (k - 1) * 100 + 1; l <= k * 100; l++) { const v = all[l]; if (!v) throw new Error('niveau manquant ' + l); rows.push(JSON.stringify([v.n, v.name, v.sol])); }
    const head = `/* Pixels, niveaux ${(k - 1) * 100 + 1}–${k * 100} (généré par tools/pixels/gen.mjs). [taille, nom, solution] */\n`;
    fs.writeFileSync(path.join(ROOT, `pixels/lv/${k}.js`), head + `Cogito.levels.add(${k},[\n` + rows.join(',\n') + '\n]);\n');
  }
}

const [cmd, a, b, out] = process.argv.slice(2);
if (cmd === 'bench') bench();
else if (cmd === 'build') build(+a, +b, out);
else if (cmd === 'write') write();
