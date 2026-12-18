# Tubes — passage à 1 000 niveaux + finition (NOTES)

## Fichiers
`tubes/index.html`, `tubes/levels.js` (niv. 1-100, `window.LEVELS_N=1000;window.LEVELS=[…]`), `tubes/levels-2.js … levels-10.js` (`Cogito.levels.chunk(k,[…])`, 3 à 6 Ko chacun, total ≈ 49 Ko), `tubes/grilles.js` (INCHANGÉ), `tools/tubes/{gen,check,lib}.js`, ce fichier.
**À mettre en cache (sw.js, hors de mon périmètre)** : `./tubes/`, `./tubes/index.html`, `./tubes/levels.js`, `./tubes/levels-2.js` … `./tubes/levels-10.js` (9 fichiers), `./tubes/grilles.js` (+ incrémenter `C`). Sans cela, les paquets 2-10 ne sont pas disponibles hors ligne (le jeu l’annonce proprement, avec un bouton « Réessayer »).

## Partie A
- Format de niveau inchangé (`coups|tubes`, `-` = tube vide) ; moteur/solveur extrait de `index.html` par `lib.js` (pas de copie).
- `gen.js` (déterministe, graines fixes, ≈ 1,5 min en 2 threads) : 1 000 niveaux, **optimum prouvé par A\* pour les 1 000**, doublons éliminés à permutation des couleurs/tubes près. Ne régénère PAS `grilles.js` (grilles du jour archivées).
- Courbe : un palier par nombre de couleurs (2 → 10), cible de coups qui monte linéairement et continue d’un palier au suivant ; tri par (coups, culs-de-sac) dans le palier. Nouvelles formes de départ : V1 = tubes à moitié remplis (C-1 pleins + 2 tubes de 2 doses + 1 vide), 1 niveau sur 3 dans la partie haute de chaque palier ; V2 = un seul tube vide (10 couleurs, ≈ 1 niveau sur 7 dans les cibles ≤ 35). Les tubes de capacité 5 n’ont PAS été faits (le noyau partagé avec Du jour/Libre fixe la capacité à 4 ; risque de changer les archives).
- Mesure par centaine (coups de référence moyens / culs-de-sac = part des déviations de 3 coups qui allongent la solution) : 1-100 : 10,7 / 0,70 ; 101-200 : 16,0 / 0,67 ; 201-300 : 19,4 / 0,67 ; 301-400 : 22,3 / 0,66 ; 401-500 : 25,1 / 0,60 ; 501-600 : 27,4 / 0,64 ; 601-700 : 29,7 / 0,67 ; 701-800 : 33,2 / 0,65 ; 801-900 : 35,3 / 0,68 ; 901-1000 : 36,4 / 0,69. Repères : niv. 100 = 4 couleurs 13-14 coups (Facile du Libre : 12-16) ; 300 = 6 couleurs ≈ 21 (Moyen : 18-22) ; 600 = 8 couleurs ≈ 28 (Difficile : 25-30) ; 850-1000 = 10 couleurs 35-37 (Expert : 34-37).
- `check.js` : recharge les 10 fichiers, re-résout les 1 000 niveaux (A\* optimal obligatoire) + les 240 grilles du Libre, rejoue chaque solution par une simulation indépendante, contrôle composition/formes, doublons, taille (< 40 Ko/paquet), progression (couleurs puis coups croissants), moyennes par dizaine ; ≈ 4 s ; sort en erreur au moindre problème.
- Dans le jeu : `Cogito.levels.need(n)` avant tout accès, « Chargement des niveaux… », échec → message demandé + bouton « Réessayer » (aucune exception), jeton anti-course (changement de niveau/mode pendant le chargement), préchargement du paquet suivant à partir du niveau x90, textes « 1 000 niveaux ».
- Les 100 anciens niveaux sont remplacés (jeu publié le jour même) ; les étoiles `cogito.lv.tubes` restent valides par numéro.

## Partie B
- Indice : la phrase donne le nombre et la couleur des doses, les doses à verser sont cerclées dans le tube source (trait plein) et la destination est en pointillé ; nouveau cas « place limitée » (versement partiel).
- Retours : pulsation unique quand un tube se termine (coupée par `prefers-reduced-motion`) ; zone tactile des tubes élargie de 4 px de chaque côté (≥ 44 px même à 12 tubes en 320 px, tube visible 39 px).
- Un niveau réussi peut être rejoué (« Recommencer »), les étoiles gagnées sont conservées.
- Du jour / Libre : paliers mesurés (référence 12-16 / 18-22 / 25-30 / 34-37), distincts et progressifs → rien modifié. Archives `?d=` vérifiées identiques à la version d’origine (3 dates × 4 difficultés).
- Tests Playwright (390×844, 320×568, 844×390, thème clair) : aucune erreur console ; 3 modes ; victoire niv. 1 et 1000 (message de fin, sans « suivant ») ; 100→101 ; rejet de `levels-3.js` puis réessai ; course ; progression de 37 niveaux ; reprise après rechargement ; indice niv. 1000 ≈ 0,1 s.

## Limites / suggestions
- Les coups de référence plafonnent à 37-38 avec des tubes de capacité 4 : sur 850-1000 la difficulté monte surtout par les culs-de-sac et les formes V1/V2 (paliers de 2-3 valeurs de référence).
- Non fait : capacité 5, difficulté stockée par niveau, mention des 1 000 niveaux dans `README.md`/`INTEGRATION.md` (ce dernier est périmé sur le nombre de niveaux et les fichiers).
