# Niveaux Rois et Deux rois

- `core.js` : extraire le bloc `<script type="text/plain" id="core">` de `rois/index.html` (et exporter `genK, logicK, generate, K2, logic, solve`).
- `gen.js K n nombre graine sortie.jsonl '[[cible,essais,poids],…]'` : réserve de grilles uniques, mesurées par le solveur.
- `build2.js` : choisit les grilles (Rois : niveaux 1–62 gardés, 63–1000 de 11×11 à 15×15 ; Deux rois : 8×8 → 11×11, hypothèses à partir du niveau 561), les trie par difficulté et écrit `levels.js` + `lv/k.js`.
- Difficulté = 0,15 × éliminations simples + 3/6/10 × groupes de 1/2/3-4 zones + 20 × hypothèses.
- `verify.js` : solution unique et résolution logique de chaque niveau.
- Après régénération, changer le nom du cache `LV` dans `sw.js`.
