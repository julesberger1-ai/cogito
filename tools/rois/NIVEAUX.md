# Niveaux Rois et Deux rois

- `core.js` : extraire le bloc `<script type="text/plain" id="core">` de `rois/index.html` (et exporter `genK, logicK, generate, K2, logic, solve`).
- `gen.js K n nombre graine sortie.jsonl '[[cible,essais,poids],…]'` : réserve de grilles uniques, mesurées par le solveur.
- `genpool.js n secondes D_min graine sortie.jsonl` : garde, pendant un temps donné, toutes les grilles 1 roi assez difficiles (réserves h12…h15 pour les tailles où les grilles dures sont rares).
- `build2.js` : choisit les grilles (Rois : niveaux 1–62 gardés, puis 11×11 (63–120), 12×12 (121–300), 13×13 (301–600), 14×14 (601–880), 15×15 (881–1000), difficulté visée croissante ; Deux rois : 8×8 → 11×11, hypothèses à partir du niveau 561), les trie par difficulté et écrit `levels.js` + `lv/k.js`.
- Difficulté = 0,15 × éliminations simples + 3/6/10 × groupes de 1/2/3-4 zones + 20 × hypothèses.
- `verify.js` : solution unique et résolution logique de chaque niveau.
- Après régénération, changer le nom du cache `LV` dans `sw.js`.
