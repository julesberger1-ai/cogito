# Ponts — 1 000 niveaux + passe de finition (18/12/2026)

## Partie A — 1 000 niveaux à la demande
- Fichiers : `ponts/levels.js` (niveaux 1-100, `window.LEVELS_N=1000;window.LEVELS=[…]`), `ponts/levels-2.js … levels-10.js` (`Cogito.levels.chunk(k,[…])`). Même format qu'avant : chaîne `'taille.cases'`. Poids : 4,6 · 6,4 · 7,9 · 9,1 · 10,6 · 12,3 · 13,1 · 14,9 · 16,7 · 17,4 Ko (tous < 40 Ko).
- `tools/ponts/gen.js` (déterministe, graine 31415, moteur/solveur extrait de `ponts/index.html` via `lib.js`, ≈ 7 min sur 1 cœur) : par palier de taille, tire des solutions aléatoires (densité, part de ponts doubles et de cycles variables), ne garde que les grilles à solution unique (recherche exhaustive) résolubles par déduction, puis place chaque niveau sur une courbe cible `fT(n)` (score = `scoreOf` : îles + longueur de déduction + technique la plus avancée). `grilles.js` n'est que LU (pas de doublon avec les grilles Du jour/Libre) ; `gen.js pool` le régénère (déconseillé).
- Courbe (score cible par repères) : n°1 ≈ 5 · 20 ≈ 10 · 100 ≈ 22 (= moyenne « Facile » du mode Libre) · 300 ≈ 42 (= « Moyen ») · 600 ≈ 76 (= « Difficile ») · 850 ≈ 115 (= « Expert ») · 1000 ≈ 150 (au-dessus de la moyenne Expert, max du pool 167). Écart max mesuré à la courbe : 0,4.
- Tailles par paliers sans retour : 5×5 (1-20), 6×6 (21-60), 7×7 (61-140), 8×8 (141-250), 9×9 (251-380), 10×10 (381-520), 11×11 (521-680), 12×12 (681-830), 13×13 (831-1000).
- Techniques introduites progressivement : 1-12 saturation seule ; jusqu'à 150 + capacité des voisines ; jusqu'à 350 + groupes à ne pas isoler ; ensuite hypothèse à un coup possible.
- `node tools/ponts/check.js` (≈ 3 s) recharge les 10 fichiers comme le jeu, revérifie les 1 000 niveaux + les 256 grilles du pool (unicité exhaustive, déduction sans deviner), exige : score non décroissant, taille non décroissante, moyennes par dizaine croissantes, aucun doublon (symétries comprises, niveaux et pool), technique autorisée par tranche, poids < 40 Ko/paquet ; sort en code 1 au moindre problème. `-d` affiche toutes les dizaines, `-v` chaque niveau. Résultat actuel : « Tout est valide ».
- Dans le jeu : `Cogito.levels.need(n)` avant tout accès ; écran d'attente (anneau + « Chargement des niveaux… ») ; en cas d'échec le message demandé s'affiche dans la zone de conseil avec un bouton « Réessayer » ; jeton anti-course (changement de niveau/mode pendant le chargement) ; préchargement silencieux du paquet suivant à 5 niveaux de la fin de la centaine ; « 1 000 » partout ; sélecteur par centaine (libellés de taille).
- Sauvegarde d'un niveau en cours (`ponts.p.L<n>`) : on y ajoute la grille (`g`) et une sauvegarde d'une autre grille est ignorée (les 100 anciens niveaux ont été remplacés). `cogito.lv.ponts` (étoiles) et toutes les autres clés sont inchangées.

## Partie B — finition
- Thème clair : chiffres et ponts étaient illisibles (encre sombre sur plateau sombre) → couleurs fixes claires sur le plateau.
- Retours visuels (coupés par `prefers-reduced-motion`) : pont tracé = trait qui se dessine (0,2 s) ; île qui devient complète = petit « pop » ; victoire : ponts en ambre + îles qui pulsent une fois ; erreur de croisement : secousse déjà existante.
- Indices : 703 indices joués de bout en bout sur 30 niveaux (1 → 1000) : aucun muet, aucun faux, toujours terminé. Redemander l'indice sans rien changer ne le compte plus qu'une fois ; message explicite si aucun pont n'est à ajouter.
- Tactile : glisser testé jusqu'à la victoire au 390×844 (niveau 1) et en 13×13 à 320×568 (niveau 1000) ; rien ne déborde à 320 px ; paysage 844×390 : plateau entier à droite, commandes à gauche (mise en page commune de `cogito.js`).
- Du jour/Libre : scores mesurés par difficulté (min / moyenne / max) Facile 13 / 22 / 31 · Moyen 30 / 43 / 59 · Difficile 57 / 76 / 93 · Expert 89 / 117 / 167 : paliers distincts et progressifs, rien modifié. `grilles.js` est octet pour octet identique ; les archives `?d=` (3 dates × 4 niveaux) donnent exactement les mêmes grilles qu'avant.
- Textes : règles à jour (1 000 niveaux).

## Fichiers à mettre en cache (`sw.js`, hors périmètre)
`./ponts/`, `./ponts/index.html`, `./ponts/levels.js`, `./ponts/levels-2.js` … `./ponts/levels-10.js`, `./ponts/grilles.js` (≈ 170 Ko au total ; on peut ne mettre en cache que `levels.js` + `grilles.js` et laisser les autres à la demande, mais hors ligne le joueur ne pourra pas dépasser le niveau 100).

## Limites connues / suggestions non réalisées
- 13×13 à 320 px : îles d'environ 17 px (zone tactile tolérante, mais précision moindre). Les niveaux 831-1000 sont tous en 13×13 ; aller au-delà de la difficulté Expert supposerait des grilles plus grandes (15×15), jugées trop petites sur téléphone.
- Les niveaux 1-12 n'ont que la technique 1 ; si l'on veut un rythme encore plus doux, repousser `maxLOf` dans `gen.js`.
- Le chrono du mode Niveaux ne compte pas le temps d'attente du chargement (il démarre après).
- Tutoriel de Ponts non retesté ici.
- Suggestion : un score de difficulté affiché (ex. points) dans la barre de niveau ; tri des dizaines par technique.
