'use strict';
// Phase 1 du générateur : fabrique un grand lot de candidats mesurés (graine fixe, un seul processus)
const L = require('./lib.js'), { E, candidate, canon } = L;
// Par nombre de caisses : [tailles min/max de la salle, cases libres, faisceau, profondeur, quota de candidats]
const PLAN = {
  1: { wh: [4, 7], F: [8, 28], W: 3000, depth: 60, want: 320, keep: 3 },
  2: { wh: [5, 8], F: [14, 36], W: 1500, depth: 60, want: 950, keep: 3 },
  3: { wh: [6, 9], F: [20, 44], W: 800, depth: 60, want: 1200, keep: 3 },
  4: { wh: [7, 9], F: [26, 50], W: 500, depth: 70, want: 1100, keep: 3 },
  5: { wh: [8, 9], F: [30, 54], W: 400, depth: 70, want: 700, keep: 3 },
  6: { wh: [8, 9], F: [34, 58], W: 300, depth: 80, want: 400, keep: 3 }
};
function collect(seed, log, scale) {
  const R = E.rng(seed), out = [], seen = new Set();
  for (const k of Object.keys(PLAN).map(Number)) {
    const P = PLAN[k], want = Math.round(P.want * (scale || 1)), t0 = Date.now(); let got = 0, rooms = 0;
    while (got < want && rooms < want * 40) {
      rooms++;
      const w = P.wh[0] + (R() * (P.wh[1] - P.wh[0] + 1) | 0), h = P.wh[0] + (R() * (P.wh[1] - P.wh[0] + 1) | 0);
      const lo = Math.max(P.F[0], Math.round(w * h * .35)), hi = Math.min(P.F[1], Math.round(w * h * .85));
      if (lo > hi) continue;
      const f0 = lo + (R() * (hi - lo + 1) | 0), f1 = Math.min(hi, f0 + 3 + (R() * 6 | 0));
      const cs = candidate(R, k, w, h, { F: [f0, f1], rw: 3 + (R() * 2 | 0), W: P.W, depth: P.depth, compact: .5 + R() * .5, tests: 8, maxNodes: 40000 })
        .filter(c => c.par >= (k === 1 ? 1 : 2)).sort((a, b) => b.par - a.par);
      let kept = 0;
      for (const c of cs) {
        if (kept >= P.keep) break; c.F = c.rows.join('').replace(/#/g, '').length;
        const cn = canon(c.rows); if (seen.has(cn)) continue; seen.add(cn); out.push(c); kept++; got++;
      }
    }
    if (log) log(`k=${k} : ${got} candidats, ${rooms} salles, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  }
  return out;
}
module.exports = { collect, PLAN };
// Utilisation directe (mise au point) : node tools/caisses/collect.js [échelle] [fichier.json] — écrit le lot de candidats
if (require.main === module) {
  const fs = require('fs'), t = Date.now();
  const out = collect(20261218, s => console.log(s), +process.argv[2] || 1);
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(out.map(c => ({ rows: c.rows, k: c.k, par: c.par, changes: c.changes, contra: c.contra, straight: c.straight, excess: c.excess, nodes: c.nodes, h0: c.h0, w: c.w, h: c.h, F: c.F }))));
  console.log('total', out.length, ((Date.now() - t) / 1000).toFixed(0), 's');
}
