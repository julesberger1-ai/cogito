// Familles de motifs pour les niveaux 101–1000 de Pixels (grilles carrées n×n, n de 12 à 20).
// Chaque famille dessine une image structurée (forme, scène ou motif) ; le paramètre h (0 à 1)
// règle sa complexité (détails, bruit, irrégularités), donc en pratique la difficulté.
// motif(n, R, h) renvoie { g: Uint8Array(n*n), sym: 'none'|'mir'|'quad'|'rot'|'rot4'|'d8' }.

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

function ctx(n, R) {
  const N = n * n, g = new Uint8Array(N);
  const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const set = (r, c, v = 1) => { if (r >= 0 && c >= 0 && r < n && c < n) g[r * n + c] = v; };
  const get = (r, c) => (r >= 0 && c >= 0 && r < n && c < n) ? g[r * n + c] : 0;
  const rect = (r0, c0, h, w, v = 1) => { for (let r = r0; r < r0 + h; r++) for (let c = c0; c < c0 + w; c++) set(r, c, v); };
  const noise = p => { for (let i = 0; i < N; i++) if (R() < p) g[i] ^= 1; };
  const each = f => { for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) f(r, c); };
  const fill = f => each((r, c) => { g[r * n + c] = f(r, c) ? 1 : 0; });
  // lissage (automate cellulaire) : donne des formes organiques
  const smooth = (k = 1, born = 5, keep = 4) => {
    for (let t = 0; t < k; t++) {
      const h = g.slice();
      each((r, c) => {
        let s = 0;
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (dr || dc) {
          const a = r + dr, b = c + dc; s += (a < 0 || b < 0 || a >= n || b >= n) ? 0 : h[a * n + b];
        }
        g[r * n + c] = h[r * n + c] ? (s >= keep ? 1 : 0) : (s >= born ? 1 : 0);
      });
    }
  };
  const mirrorH = () => each((r, c) => { if (c >= n / 2) g[r * n + c] = g[r * n + (n - 1 - c)]; });
  const mirrorV = () => each((r, c) => { if (r >= n / 2) g[r * n + c] = g[(n - 1 - r) * n + c]; });
  const line = (r0, c0, r1, c1, w = 1) => {
    const st = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0), 1);
    for (let i = 0; i <= st; i++) {
      const r = Math.round(r0 + (r1 - r0) * i / st), c = Math.round(c0 + (c1 - c0) * i / st);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) set(r + a, c + b);
    }
  };
  const disc = (cr, cc, rad, v = 1) => each((r, c) => { if ((r - cr) ** 2 + (c - cc) ** 2 <= rad * rad + .3) g[r * n + c] = v; });
  const ring = (cr, cc, rad, th = 1) => each((r, c) => { const d = Math.hypot(r - cr, c - cc); if (d <= rad + .5 && d > rad + .5 - th) g[r * n + c] = 1; });
  return { N, g, ri, set, get, rect, noise, each, fill, smooth, mirrorH, mirrorV, line, disc, ring };
}

// --- familles ---------------------------------------------------------------
// name : liste de noms possibles (un est tiré au hasard), f : dessin.
export const FAMILIES = {
  ville: { names: ['une ville', 'des gratte-ciel', 'une ville la nuit'], f(n, R, h, K) {
    const ground = K.ri(0, 1); let c = 0;
    while (c < n) {
      const w = K.ri(2, 4), top = K.ri(Math.floor(n * .15), Math.floor(n * .7));
      K.rect(top, c, n - top - ground, Math.min(w, n - c));
      // fenêtres
      if (w >= 3 && R() < .5 + h * .5) for (let r = top + 1; r < n - ground - 1; r += 2) for (let x = c + 1; x < c + w - 1; x++) if (R() < .4 + h * .4) K.set(r, x, 0);
      if (R() < .3) { K.set(top - 1, c + (w >> 1)); if (R() < .5) K.set(top - 2, c + (w >> 1)); }
      c += w + (R() < .35 ? 1 : 0);
    }
    if (ground) K.rect(n - 1, 0, 1, n);
    if (R() < .6) K.disc(K.ri(1, 3), K.ri(2, n - 3), K.ri(1, 2));
    return 'none';
  } },
  montagnes: { names: ['des montagnes', 'un paysage', 'des collines'], f(n, R, h, K) {
    let y = K.ri(n * .3, n * .6); const peaks = [];
    for (let c = 0; c < n; c++) { y = clamp(y + K.ri(-2, 2), 2, n - 3); peaks.push(y); }
    K.each((r, c) => { if (r >= peaks[c]) K.set(r, c); });
    // neige / sentiers
    for (let c = 0; c < n; c++) if (peaks[c] < n * .45 && R() < .4 + h * .4) K.set(peaks[c] + 1, c, 0);
    if (R() < .7) { const sr = K.ri(1, 3), sc = K.ri(2, n - 4), rr = K.ri(1, 2); K.disc(sr, sc, rr); }
    if (R() < h) for (let i = 0; i < n / 3; i++) K.set(K.ri(0, Math.floor(n * .3)), K.ri(0, n - 1));
    if (R() < .5) { const rr = n - K.ri(2, 3); for (let c = 0; c < n; c++) if ((c + rr) % 3 === 0) K.set(rr, c, 0); }
    return 'none';
  } },
  foret: { names: ['une forêt', 'des sapins', 'un bois'], f(n, R, h, K) {
    let c = K.ri(0, 1);
    while (c < n - 2) {
      const hh = K.ri(Math.floor(n * .35), Math.floor(n * .75)), w = Math.min(K.ri(2, 3), Math.floor((n - c - 1) / 2)), base = n - K.ri(1, 3);
      const top = base - hh;
      for (let r = top; r < base - 1; r++) { const k = Math.floor((r - top) * w / Math.max(1, hh - 2) + .5); for (let x = c + w - k; x <= c + w + k; x++) K.set(r, x); if (R() < h * .5 && r > top + 1) K.set(r, c + w + k, 0); }
      K.rect(base - 1, c + w, n - base + 1, 1);
      c += 2 * w + K.ri(1, 2);
    }
    if (R() < .5) K.rect(n - 1, 0, 1, n);
    return 'none';
  } },
  coeur: { names: ['un cœur', 'des cœurs'], f(n, R, h, K) {
    const m = R() < .5 ? 1 : 0, cnt = m ? 1 : 2 + (n >= 16 ? 1 : 0);
    const one = (cr, cc, s) => K.each((r, c) => { const x = (c - cc) / s, y = -(r - cr) / s + .25; if ((x * x + y * y - 1) ** 3 - x * x * y ** 3 <= 0) K.set(r, c); });
    if (m) one(n / 2 - .5, n / 2 - .5, n * .42);
    else for (let i = 0; i < cnt + 1; i++) one(K.ri(2, n - 3), K.ri(2, n - 3), K.ri(2, Math.floor(n / 4)));
    if (m && R() < .6) { // évidement
      const g2 = K.g.slice(); K.g.fill(0); one(n / 2 - .5, n / 2 - .5, n * .42); const inner = K.g.slice(); K.g.set(g2);
      K.g.fill(0); one(n / 2 - .5, n / 2 - .5, n * .42 - 2.2); for (let i = 0; i < K.N; i++) K.g[i] = inner[i] && !K.g[i] ? 1 : 0;
      if (R() < .7) one(n / 2 - .5, n / 2 - .5, n * .2);
    }
    K.noise(h * .05); return m ? 'mir' : 'none';
  } },
  etoile: { names: ['une étoile', 'un astre', 'des étoiles'], f(n, R, h, K) {
    const p = R() < .5 ? 5 : 4 + 2 * K.ri(0, 2), cr = (n - 1) / 2, cc = (n - 1) / 2, ro = n * .48, ri2 = ro * (.38 + R() * .15), rot = R() < .5 ? -Math.PI / 2 : 0;
    K.each((r, c) => {
      let a = Math.atan2(r - cr, c - cc) - rot; const d = Math.hypot(r - cr, c - cc);
      a = ((a % (2 * Math.PI / p)) + 2 * Math.PI / p) % (2 * Math.PI / p); const t = Math.abs(a / (2 * Math.PI / p) - .5) * 2; // 1 sur la pointe
      if (d <= ri2 + (ro - ri2) * t ** 1.5) K.set(r, c);
    });
    if (R() < .6) K.disc(cr, cc, ri2 * (.35 + h * .25), 0);
    if (R() < .4 + h * .3) for (let i = 0; i < 4 + n / 3; i++) { const r = K.ri(0, n - 1), c = K.ri(0, n - 1); if (!K.get(r - 1, c) && !K.get(r + 1, c) && !K.get(r, c - 1) && !K.get(r, c + 1)) K.set(r, c); }
    return 'none';
  } },
  lune: { names: ['une lune', 'un croissant', 'une nuit étoilée'], f(n, R, h, K) {
    const cr = n * (.35 + R() * .3), cc = n * (.35 + R() * .3), rad = n * (.28 + R() * .1);
    K.disc(cr, cc, rad); K.disc(cr - rad * .35, cc + rad * (R() < .5 ? .45 : -.45), rad * .9, 0);
    for (let i = 0; i < n * (.6 + h); i++) { const r = K.ri(0, n - 1), c = K.ri(0, n - 1); if (Math.hypot(r - cr, c - cc) > rad + 1.5) { K.set(r, c); if (R() < .3) { K.set(r - 1, c); K.set(r + 1, c); K.set(r, c - 1); K.set(r, c + 1); } } }
    return 'none';
  } },
  cible: { names: ['une cible', 'des ondes', 'des anneaux'], f(n, R, h, K) {
    const cr = (n - 1) / 2 + (R() < .5 ? 0 : K.ri(-3, 3)), cc = (n - 1) / 2 + (R() < .5 ? 0 : K.ri(-3, 3)), th = K.ri(1, 2), gap = K.ri(1, 2);
    const metric = K.ri(0, 2); // cercle, losange, carré arrondi
    K.fill((r, c) => { const dr = Math.abs(r - cr), dc = Math.abs(c - cc); const d = metric === 0 ? Math.hypot(dr, dc) : metric === 1 ? (dr + dc) * .75 : Math.max(dr, dc) * .85 + Math.min(dr, dc) * .25; return Math.floor(d + .5) % (th + gap) < th; });
    if (R() < h) { const k = K.ri(0, 3); K.each((r, c) => { if ((k === 0 && r === Math.round(cr)) || (k === 1 && c === Math.round(cc)) || (k === 2 && r - c === Math.round(cr - cc))) K.g[r * n + c] ^= 1; }); }
    K.noise(h * .04); return cr === (n - 1) / 2 && cc === (n - 1) / 2 ? 'quad' : 'none';
  } },
  flocon: { names: ['un flocon', 'une rosace', 'un vitrail'], f(n, R, h, K) {
    // motif à 8 symétries : on dessine un huitième puis on le recopie
    const d = .3 + R() * .25;
    K.each((r, c) => { if (c <= r && r < n / 2) K.set(r, c, R() < d ? 1 : 0); });
    K.smooth(R() < .5 ? 1 : 0, 4, 3);
    K.each((r, c) => { let a = Math.min(r, n - 1 - r), b = Math.min(c, n - 1 - c); if (b > a) [a, b] = [b, a]; K.g[r * n + c] = K.g[a * n + b]; });
    return 'd8';
  } },
  masque: { names: ['un masque', 'un robot', 'un envahisseur', 'un totem'], f(n, R, h, K) {
    const w = Math.ceil(n / 2), d = .42 + R() * .15;
    K.each((r, c) => { if (c < w) K.set(r, c, R() < d ? 1 : 0); });
    K.smooth(1 + K.ri(0, 1), 5, 3);
    K.mirrorH();
    // yeux
    if (R() < .8) { const er = K.ri(Math.floor(n * .2), Math.floor(n * .45)), ec = K.ri(2, Math.floor(n / 2) - 2), es = K.ri(1, 2); K.rect(er - 1, ec - 1, es + 2, es + 2); K.rect(er, ec, es, es, 0); K.rect(er - 1, n - ec - es - 1, es + 2, es + 2); K.rect(er, n - ec - es, es, es, 0); }
    K.noise(h * .04);
    return 'mir';
  } },
  creature: { names: ['une créature', 'un insecte', 'un papillon', 'un crabe'], f(n, R, h, K) {
    // corps central + pattes/ailes symétriques
    const cw = K.ri(1, 2), top = K.ri(1, 3), bot = n - K.ri(1, 3), mid = (n - 1) / 2;
    for (let r = top; r < bot; r++) for (let c = Math.ceil(mid - cw); c <= Math.floor(mid + cw); c++) K.set(r, c);
    const legs = K.ri(2, 4);
    for (let i = 0; i < legs; i++) {
      const r0 = top + 1 + Math.floor((bot - top - 2) * (i + .5) / legs), dr = K.ri(-3, 3), len = K.ri(Math.floor(n * .25), Math.floor(n * .45));
      K.line(r0, Math.floor(mid), clamp(r0 + dr, 0, n - 1), Math.floor(mid) - len);
      if (R() < .5) K.line(clamp(r0 + dr, 0, n - 1), Math.floor(mid) - len, clamp(r0 + dr + K.ri(-2, 2), 0, n - 1), Math.floor(mid) - len - K.ri(0, 2));
    }
    if (R() < .5) { const wr = K.ri(top, Math.floor(n / 2)), wl = K.ri(3, Math.floor(n * .4)); K.disc(wr + 2, mid - wl / 2 - 1, wl / 2); if (R() < .6) K.disc(wr + 2, mid - wl / 2 - 1, wl / 2 - 1.5, 0); }
    K.mirrorH(); K.noise(h * .03);
    return 'mir';
  } },
  iles: { names: ['un archipel', 'des îles', 'une carte', 'une grotte'], f(n, R, h, K) {
    const d = .42 + R() * .14; K.fill(() => R() < d);
    K.smooth(2 + K.ri(0, 2), 5, 4);
    if (R() < .4 + h * .4) for (let i = 0; i < 2 + n / 6; i++) K.set(K.ri(0, n - 1), K.ri(0, n - 1), R() < .5 ? 1 : 0);
    return 'none';
  } },
  riviere: { names: ['une rivière', 'un serpent', 'un chemin', 'un ruisseau'], f(n, R, h, K) {
    const paths = 1 + (R() < .5 ? 1 : 0) + (n >= 16 && R() < .5 ? 1 : 0);
    for (let p = 0; p < paths; p++) {
      let r = K.ri(0, n - 1), c = 0, dir = 0; const w = K.ri(1, 2);
      if (R() < .5) { // horizontal sinueux
        for (c = 0; c < n; c++) { for (let a = 0; a < w; a++) K.set(r + a, c); if (R() < .45) { const nr = clamp(r + (R() < .5 ? -1 : 1) * K.ri(1, 2), 0, n - w); for (let x = Math.min(r, nr); x <= Math.max(r, nr); x++) K.set(x, c); r = nr; } }
      } else { // marche aléatoire qui tourne
        r = K.ri(0, n - 1); c = K.ri(0, n - 1);
        for (let s = 0; s < n * (2 + h * 2); s++) { for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) K.set(r + a, c + b); if (R() < .3) dir = (dir + (R() < .5 ? 1 : 3)) % 4; const nr = r + [0, 1, 0, -1][dir], nc = c + [1, 0, -1, 0][dir]; if (nr < 0 || nc < 0 || nr > n - w || nc > n - w) dir = (dir + 2) % 4; else { r = nr; c = nc; } }
      }
    }
    if (R() < .5 + h * .3) for (let i = 0; i < n / 2; i++) { const r = K.ri(0, n - 1), c = K.ri(0, n - 1); if (!K.get(r, c)) K.set(r, c); }
    return 'none';
  } },
  briques: { names: ['un mur de briques', 'un pavage', 'un parquet'], f(n, R, h, K) {
    const bh = K.ri(1, 2), bw = K.ri(3, 5), mode = K.ri(0, 1);
    K.each((r, c) => {
      const row = Math.floor(r / (bh + 1)), inR = r % (bh + 1) < bh, off = mode ? (row % 2) * Math.floor((bw + 1) / 2) : (row % 3) * 2;
      K.set(r, c, inR && ((c + off) % (bw + 1) < bw) ? 1 : 0);
    });
    for (let i = 0; i < n * (.4 + h * 1.2); i++) { const r = K.ri(0, n - 1), c = K.ri(0, n - 1); K.g[r * n + c] ^= 1; }
    return 'none';
  } },
  escalier: { names: ['un escalier', 'des terrasses', 'une pyramide', 'des marches'], f(n, R, h, K) {
    const kind = K.ri(0, 2);
    if (kind === 0) { const s = K.ri(1, 3); K.fill((r, c) => Math.floor(c / s) >= Math.floor((n - 1 - r) / s)); }
    else if (kind === 1) { const s = K.ri(1, 2); K.fill((r, c) => Math.min(c, n - 1 - c) >= Math.floor((n - 1 - r) / s) * 1 - 1 && r >= n * .2); }
    else { let y = n - 1; for (let c = 0; c < n; c++) { if (c % K.ri(2, 4) === 0) y = clamp(y + K.ri(-3, 2), 1, n - 1); for (let r = y; r < n; r++) K.set(r, c); } }
    // fenêtres / creux
    for (let i = 0; i < n * (.3 + h); i++) { const r = K.ri(0, n - 1), c = K.ri(0, n - 1); if (K.get(r, c) && K.get(r - 1, c) && K.get(r + 1, c)) K.set(r, c, 0); }
    return 'none';
  } },
  chevrons: { names: ['des chevrons', 'des zigzags', 'des flèches'], f(n, R, h, K) {
    const p = K.ri(3, 6), w = K.ri(1, p - 1), amp = K.ri(2, 5), vert = R() < .5;
    K.fill((r, c) => { const a = vert ? c : r, b = vert ? r : c; const z = Math.abs(((b % (2 * amp)) + 2 * amp) % (2 * amp) - amp); return ((a + z) % p + p) % p < w; });
    K.noise(.02 + h * .06); return 'none';
  } },
  tissage: { names: ['un tissage', 'un tartan', 'un panier'], f(n, R, h, K) {
    const rs = Array.from({ length: n }, () => R() < .5 ? 1 : 0), cs = Array.from({ length: n }, () => R() < .5 ? 1 : 0), k = K.ri(2, 4);
    K.fill((r, c) => ((r + c) % k < k / 2) ? rs[r] : cs[c]);
    K.noise(h * .06); return 'none';
  } },
  truchet: { names: ['des arabesques', 'des méandres', 'un entrelacs'], f(n, R, h, K) {
    const t = K.ri(3, 4);
    for (let br = 0; br < n; br += t) for (let bc = 0; bc < n; bc += t) {
      const o = R() < .5;
      for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) {
        const x = o ? b : t - 1 - b, d1 = Math.hypot(a, x), d2 = Math.hypot(t - 1 - a, t - 1 - x), m = (t - 1) / 2;
        if (Math.abs(d1 - m) < .75 || Math.abs(d2 - m) < .75) K.set(br + a, bc + b);
      }
    }
    K.noise(h * .05); return 'none';
  } },
  des: { names: ['des dés', 'des dominos', 'des boutons'], f(n, R, h, K) {
    const s = R() < .5 ? 5 : 4, gap = 1, step = s + gap, off = Math.floor((n - Math.floor((n + gap) / step) * step + gap) / 2);
    const faces = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [0, 2], [2, 0], [2, 2]], 5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]], 6: [[0, 0], [1, 0], [2, 0], [0, 2], [1, 2], [2, 2]] };
    for (let br = off; br + s <= n; br += step) for (let bc = off; bc + s <= n; bc += step) {
      if (R() < .12 * h) continue;
      K.rect(br, bc, s, s); const f = faces[K.ri(1, 6)], q = s === 5 ? [1, 2, 3] : [0, 1.5, 3];
      for (const [a, b] of f) { const r = br + Math.round(q[a]), c = bc + Math.round(q[b]); K.set(r, c, 0); }
      if (s === 4) { K.set(br + 1, bc + 1, 0); K.set(br + 2, bc + 2, 0); }
    }
    return 'none';
  } },
  bulles: { names: ['des bulles', 'des pois', 'une écume'], f(n, R, h, K) {
    const cnt = Math.floor(n * n / 30 * (.7 + R() * .6));
    for (let i = 0; i < cnt; i++) { const rad = K.ri(1, Math.max(2, Math.floor(n / 6))), r = K.ri(0, n - 1), c = K.ri(0, n - 1); if (R() < .55) K.ring(r, c, rad); else K.disc(r, c, rad * .7); }
    K.noise(h * .04); return 'none';
  } },
  histogramme: { names: ['un histogramme', 'un égaliseur', 'un code-barres'], f(n, R, h, K) {
    const vert = R() < .7; let y = K.ri(2, n - 2);
    for (let i = 0; i < n; i++) {
      y = clamp(y + K.ri(-4, 4), 1, n - 1);
      for (let j = n - y; j < n; j++) vert ? K.set(j, i) : K.set(i, n - 1 - j);
      if (R() < .25) i++; // espace
    }
    // graduations / segments
    if (R() < .5 + h * .5) { const k = K.ri(2, 4); K.each((r, c) => { if ((vert ? r : c) % k === 0 && R() < .7) K.g[r * n + c] = 0; }); }
    return 'none';
  } },
  pluie: { names: ['la pluie', 'une averse', 'des confettis'], f(n, R, h, K) {
    const dr = 1, dc = R() < .5 ? 0 : (R() < .5 ? 1 : -1), len = K.ri(2, 4), cnt = Math.floor(n * n / (len * 4.5));
    for (let i = 0; i < cnt; i++) { let r = K.ri(-2, n - 1), c = K.ri(0, n - 1); for (let k = 0; k < len; k++) { K.set(r, c); r += dr; c += dc; } }
    if (R() < .6) { // nuage
      const cr = K.ri(0, 2), w = K.ri(Math.floor(n * .4), Math.floor(n * .8)), c0 = K.ri(0, n - w);
      for (let k = 0; k < 4; k++) K.disc(cr, c0 + w * k / 3, K.ri(1, 3));
    }
    K.noise(h * .04); return 'none';
  } },
  arlequin: { names: ['un arlequin', 'des losanges', 'un tapis'], f(n, R, h, K) {
    const s = K.ri(2, 4), inv = R() < .5;
    K.fill((r, c) => { const u = Math.floor((r + c) / s), v = Math.floor((r - c + 100 * s) / s); return ((u + v) % 2 === 0) !== inv; });
    if (R() < .6) K.each((r, c) => { if ((r + c) % s === 0 && (r - c) % s === 0) K.g[r * n + c] ^= 1; });
    K.noise(h * .05); return 'none';
  } },
  cellules: { names: ['des cellules', 'des écailles', 'un vitrail', 'une mosaïque'], f(n, R, h, K) {
    const pts = Array.from({ length: Math.floor(n * n / (14 + R() * 14)) }, () => [R() * n, R() * n, R() < .5]);
    const outline = R() < .55;
    K.each((r, c) => {
      let b1 = 1e9, b2 = 1e9, k = 0;
      pts.forEach((p, i) => { const d = (p[0] - r) ** 2 + (p[1] - c) ** 2; if (d < b1) { b2 = b1; b1 = d; k = i; } else if (d < b2) b2 = d; });
      K.set(r, c, outline ? (Math.sqrt(b2) - Math.sqrt(b1) < 1 ? 1 : 0) : (pts[k][2] ? 1 : 0));
    });
    K.noise(h * .04); return 'none';
  } },
  fleur: { names: ['une fleur', 'un bouquet', 'des tulipes', 'un tournesol'], f(n, R, h, K) {
    const cnt = n >= 16 ? K.ri(1, 3) : K.ri(1, 2);
    for (let i = 0; i < cnt; i++) {
      const cc = Math.floor(n * (i + .5) / cnt) + K.ri(-1, 1), top = K.ri(1, Math.floor(n * .35)), rad = Math.max(2, Math.floor(Math.min(n / (cnt * 2) - .5, n * .22)));
      const cr = top + rad, pet = K.ri(5, 8);
      K.each((r, c) => { const a = Math.atan2(r - cr, c - cc), d = Math.hypot(r - cr, c - cc); if (d <= rad * (.65 + .35 * Math.abs(Math.cos(a * pet / 2)))) K.set(r, c); });
      K.disc(cr, cc, rad * .35, R() < .6 ? 0 : 1);
      K.line(cr + rad, cc, n - 1, cc + K.ri(-1, 1));
      const lr = K.ri(cr + rad + 1, n - 2); if (lr < n - 1) { K.line(lr, cc, lr - 1, cc + 2); K.line(lr, cc, lr - 1, cc - 2); }
    }
    if (R() < .5) K.rect(n - 1, 0, 1, n);
    K.noise(h * .03); return 'none';
  } },
  bateau: { names: ['un voilier', 'un bateau', 'une régate'], f(n, R, h, K) {
    const sea = n - K.ri(2, 4), mc = K.ri(Math.floor(n * .35), Math.floor(n * .6)), top = K.ri(1, 2), hull = K.ri(2, 3);
    for (let r = top; r < sea - hull; r++) { const k = Math.floor((r - top) * .7); for (let c = mc - 1 - k; c < mc - 1; c++) K.set(r, c); const k2 = Math.floor((r - top) * .45); for (let c = mc + 1; c <= mc + 1 + k2; c++) K.set(r, c); }
    K.rect(top, mc, sea - top, 1);
    for (let r = 0; r < hull; r++) for (let c = Math.max(0, mc - Math.floor(n * .35) + r); c < Math.min(n, mc + Math.floor(n * .35) - r); c++) K.set(sea - hull + r, c);
    for (let r = sea; r < n; r++) for (let c = 0; c < n; c++) if ((c + r * 2) % 4 < 2) K.set(r, c);
    if (R() < .6) K.disc(K.ri(1, 3), R() < .5 ? K.ri(1, 3) : n - K.ri(2, 4), K.ri(1, 2));
    if (R() < .5) { K.line(1, K.ri(0, 3), 2, K.ri(4, 6)); }
    K.noise(h * .03); return 'none';
  } },
  maison: { names: ['une maison', 'un village', 'une rue'], f(n, R, h, K) {
    let c = K.ri(0, 1); const ground = n - 1;
    while (c < n - 3) {
      const w = Math.min(K.ri(5, 8), n - c), wall = K.ri(Math.floor(n * .2), Math.floor(n * .4)), roof = Math.ceil(w / 2), base = ground;
      const top = base - wall;
      K.rect(top, c, wall, w);
      for (let k = 0; k < roof; k++) for (let x = c + k; x < c + w - k; x++) K.set(top - 1 - k, x);
      // porte et fenêtre
      const dw = w >= 6 ? 2 : 1, dc = c + K.ri(1, w - 1 - dw); K.rect(base - 2 - (wall > 5 ? 1 : 0), dc, 3, dw, 0);
      if (wall >= 4) { const wc = dc > c + w / 2 ? c + 1 : c + w - 3; K.rect(top + 1, wc, 2, 2, 0); }
      if (R() < .4) K.rect(top - roof - 1, c + w - 2, 2, 1);
      c += w + K.ri(1, 2);
    }
    K.rect(ground, 0, 1, n);
    if (R() < .6) K.disc(K.ri(1, 2), K.ri(2, n - 3), K.ri(1, 2));
    K.noise(h * .03); return 'none';
  } },
  labyrinthe: { names: ['un labyrinthe', 'un dédale'], f(n, R, h, K) {
    const odd = n % 2 ? n : n - 1, m = (odd + 1) >> 1, vis = new Uint8Array(m * m), S = [[0, 0]]; vis[0] = 1; K.set(0, 0);
    while (S.length) {
      const [r, c] = S[S.length - 1], nb = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < m && b < m && !vis[a * m + b]);
      if (!nb.length) { S.pop(); continue; } const [a, b] = nb[Math.floor(R() * nb.length)]; vis[a * m + b] = 1; K.set(r + a, c + b); K.set(2 * a, 2 * b); S.push([a, b]);
    }
    if (odd < n) { for (let i = 0; i < n; i++) if (R() < .5) K.set(n - 1, i); }
    K.noise(h * .06); return 'none';
  } },
  spirale: { names: ['une spirale', 'un tourbillon', 'un escargot'], f(n, R, h, K) {
    const cr = (n - 1) / 2 + K.ri(-1, 1), cc = (n - 1) / 2 + K.ri(-1, 1), arms = K.ri(1, 2), tight = 2.2 + R() * 1.4, dir = R() < .5 ? 1 : -1;
    K.fill((r, c) => { const a = Math.atan2(r - cr, c - cc) * dir, d = Math.hypot(r - cr, c - cc); const ph = (d / tight - a * arms / (2 * Math.PI)) % 1; return ((ph + 1) % 1) < .5; });
    K.noise(h * .04); return arms === 2 && cr === (n - 1) / 2 && cc === (n - 1) / 2 ? 'none' : 'none';
  } },
  kaleido: { names: ['un kaléidoscope', 'un mandala', 'un ornement'], f(n, R, h, K) {
    const d = .32 + R() * .2, hf = Math.ceil(n / 2);
    K.each((r, c) => { if (r < hf && c < hf) K.set(r, c, R() < d ? 1 : 0); });
    if (R() < .7) K.smooth(1, 5, 3);
    K.mirrorH(); K.mirrorV(); return 'quad';
  } },
  moulinet: { names: ['un moulinet', 'une hélice', 'un pliage'], f(n, R, h, K) {
    const d = .35 + R() * .2, hf = Math.ceil(n / 2);
    K.each((r, c) => { if (r < hf && c < hf) K.set(r, c, R() < d ? 1 : 0); });
    if (R() < .7) K.smooth(1, 5, 3);
    K.each((r, c) => { if (r < hf && c < hf) { const v = K.g[r * n + c]; K.set(c, n - 1 - r, v); K.set(n - 1 - r, n - 1 - c, v); K.set(n - 1 - c, r, v); } });
    return 'rot4';
  } },
  fenetres: { names: ['des fenêtres', 'des cadres', 'un damier de cadres', 'des rectangles'], f(n, R, h, K) {
    const cnt = K.ri(4, 6 + Math.floor(n / 3));
    for (let i = 0; i < cnt; i++) {
      const hh = K.ri(3, Math.floor(n / 2)), ww = K.ri(3, Math.floor(n / 2)), r = K.ri(0, n - hh), c = K.ri(0, n - ww);
      if (R() < .5) { for (let a = r; a < r + hh; a++) for (let b = c; b < c + ww; b++) if (a === r || b === c || a === r + hh - 1 || b === c + ww - 1) K.g[a * n + b] ^= 1; }
      else for (let a = r; a < r + hh; a++) for (let b = c; b < c + ww; b++) K.g[a * n + b] ^= 1;
    }
    K.noise(h * .03); return 'none';
  } },
  vagues: { names: ['des vagues', 'une mer', 'des dunes'], f(n, R, h, K) {
    const per = K.ri(3, 5), amp = 1 + R() * 2.5, fr = .25 + R() * .45, ph = R() * 6, th = K.ri(1, 2);
    K.fill((r, c) => { const y = r + amp * Math.sin(c * fr + ph); return ((Math.floor(y) % per) + per) % per < th; });
    K.noise(.01 + h * .05); return 'none';
  } },
  fleche: { names: ['une flèche', 'des flèches', 'une boussole'], f(n, R, h, K) {
    const cnt = n >= 16 && R() < .5 ? 2 : 1;
    for (let i = 0; i < cnt; i++) {
      const L = Math.floor(n * (cnt === 1 ? .85 : .7)), r0 = cnt === 1 ? Math.floor(n / 2) : Math.floor(n * (i ? .72 : .28)), c0 = Math.floor((n - L) / 2), hw = K.ri(2, Math.floor(n / (cnt * 3)));
      const sw = K.ri(0, 1); K.rect(r0 - sw, c0, 2 * sw + 1, L - hw);
      for (let k = 0; k <= hw; k++) K.rect(r0 - (hw - k), c0 + L - hw - 1 + k, 2 * (hw - k) + 1, 1);
      if (R() < .6) for (let k = 0; k < 3; k++) { K.set(r0 - 1 - k, c0 + k); K.set(r0 + 1 + k, c0 + k); K.set(r0 - 1 - k, c0 + k + 2); K.set(r0 + 1 + k, c0 + k + 2); }
    }
    // rotation éventuelle
    const t = K.ri(0, 3); for (let k = 0; k < t; k++) { const h2 = K.g.slice(); K.each((r, c) => { K.g[r * n + c] = h2[(n - 1 - c) * n + r]; }); }
    K.noise(h * .04); return 'none';
  } },
  damier: { names: ['un damier', 'un échiquier', 'un quadrillage'], f(n, R, h, K) {
    const b = K.ri(1, 3), inv = R() < .5;
    K.fill((r, c) => ((Math.floor(r / b) + Math.floor(c / b)) % 2 === 0) !== inv);
    // pièces / irrégularités
    const k = Math.floor(n * (.6 + h * 1.6)); for (let i = 0; i < k; i++) { const r = K.ri(0, n - 1), c = K.ri(0, n - 1); K.g[r * n + c] ^= 1; }
    return 'none';
  } },
  constellation: { names: ['une constellation', 'un ciel', 'une galaxie'], f(n, R, h, K) {
    // étoiles reliées par des traits
    const pts = Array.from({ length: K.ri(5, 7 + Math.floor(n / 3)) }, () => [K.ri(0, n - 1), K.ri(0, n - 1)]);
    for (let i = 1; i < pts.length; i++) if (R() < .75) K.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
    for (const [r, c] of pts) { K.set(r, c); K.set(r - 1, c); K.set(r + 1, c); K.set(r, c - 1); K.set(r, c + 1); }
    for (let i = 0; i < n * (.5 + h); i++) K.set(K.ri(0, n - 1), K.ri(0, n - 1));
    return 'none';
  } },
};

export function motif(fam, n, R, h) {
  const K = ctx(n, R);
  const sym = FAMILIES[fam].f(n, R, h, K) || 'none';
  return { g: K.g, sym };
}
