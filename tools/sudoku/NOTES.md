# Sudoku — passage à 1 000 niveaux et finition (id `sudoku`)

## Fichiers
- `sudoku/index.html` (jeu + solveur embarqué `#core`), `sudoku/levels.js` (niveaux 1-100, `LEVELS_N=1000`), `sudoku/levels-2.js … levels-10.js` (100 niveaux chacun, `Cogito.levels.chunk`), `sudoku/grilles.js` (POOL Du jour/Libre, **inchangé**).
- Outils : `tools/sudoku/lib.js` (charge le solveur du jeu + plan des niveaux), `gen.js`, `check.js`.
- **À mettre en cache (`sw.js`)** : `./sudoku/`, `./sudoku/index.html`, `./sudoku/levels.js`, `./sudoku/levels-2.js`, `./sudoku/levels-3.js`, `./sudoku/levels-4.js`, `./sudoku/levels-5.js`, `./sudoku/levels-6.js`, `./sudoku/levels-7.js`, `./sudoku/levels-8.js`, `./sudoku/levels-9.js`, `./sudoku/levels-10.js`, `./sudoku/grilles.js` (+ incrémenter la version du cache). Paquets : 6,6 Ko (levels.js) et 8,5 Ko chacun (< 40 Ko). Les mettre tous en cache rend les 1 000 niveaux jouables hors ligne (≈ 85 Ko) ; sinon `need()` échoue hors ligne et le jeu affiche le message prévu.
- README (hors périmètre, à adapter) : « Mode Niveaux : 1 000 niveaux, 4×4 (1-10), 6×6 (11-45), 9×9 (46-1000), difficulté mesurée par le solveur, chargés par centaines » ; idem `Cogito` README « 100 niveaux » pour ce jeu.

## Partie A — 1 000 niveaux
- Format inchangé : `"<taille>.<donnés>"` (4 / 6 / 9). Tailles par paliers : 4×4 = 1-10, 6×6 = 11-45, 9×9 = 46-1000 (aucun retour).
- `gen.js` (déterministe, graines fixes, ≈ 9 min en un seul processus Node, `nice -n 10`) : réutilise le solveur du jeu (`lib.js` lit le bloc `#core`). Candidats 9×9 : (1) chiffres uniques 36-56 donnés, (1b) 25-35 donnés, (2) +candidat unique, (3) retrait « glouton » (à chaque étape, 4 retraits testés, on garde le plus difficile) jusqu'à ~25 donnés, jusqu'à 520 grilles de niveau 4. Total 14 386 candidats, dont les grilles du jour/Libre sont exclues. Sélection par bande de techniques (`E.BANDS`) : pour chaque niveau, la grille libre dont le score est le plus proche d'une courbe cible (`ANCH`), puis tri par score dans la bande.
  `grilles.js` n'est réécrit que par `gen.js --pool` (ne pas le faire : les grilles du jour en dépendent). `SUDOKU_CACHE=fichier.json` met les candidats en cache pour régler la courbe sans tout régénérer. Vérifié : deux générations (avec / sans cache) donnent des fichiers identiques.
- `check.js` : recharge les 10 fichiers comme le navigateur, revérifie les 1 000 niveaux (solution unique par essais, résolution logique complète sans deviner, solution identique, taille, technique max dans la bande, pas de doublon ni de grille du jour, score non décroissant, moyennes par dizaine strictement croissantes, pas de recul > 3 sur 20 niveaux), contrôle le POOL, affiche la courbe, poids ; code 1 au moindre défaut. Dernier résultat : « Tout est valide : 1000 niveaux vérifiés ».
- Jeu : `Cogito.levels.need(n)` avant tout accès à `LEVELS[n-1]` ; état d'attente (plateau estompé, « Chargement du niveau n… », saisie bloquée) ; rejet → « Ces niveaux n’ont pas pu être chargés : vérifiez la connexion, puis réessayez. » + bouton « Réessayer » (nouvel essai possible, aucune exception) ; jeton `loadTok` contre les courses (changement de niveau / de mode pendant le chargement) ; préchargement du paquet suivant en fin de centaine ; textes « 1 000 » via `Cogito.levels.N`. Les parties en cours de mode Niveaux portent une empreinte (`gv`) des donnés : une sauvegarde d'un ancien niveau 1-100 (anciennes grilles) est ignorée au lieu d'être plaquée sur la nouvelle grille. `cogito.lv.sudoku` (étoiles par numéro) est intact.

### Courbe mesurée (score du solveur = somme des poids des techniques + 0,8 par case vide ; moyenne par dizaine)
| niveaux | taille | score | technique max |
|---|---|---|---|
| 1-10 | 4×4 | 11,6 | 1 |
| 11-45 | 6×6 | 14,8 → 35,6 | 1 |
| 46-60 | 9×9, ~54 donnés | 36,6 | 1 |
| 101-110 (≈ Facile du mode Libre : 56-68) | 9×9, 41 donnés | 58,8 | 1 |
| 201-210 | 33 donnés | 72,0 | 2 (candidat unique) |
| 301-310 (≈ Moyen : 72-86) | 28 donnés | 82,6 | 2 |
| 451-460 | | 99,5 | 3 (pointage, paires) |
| 601-610 (≈ Difficile : médiane 100) | | 113,4 | 3 |
| 801-810 | | 125,6 | 3 |
| 851-860 (début Expert) | | 129,7 | 4 (paires cachées, triplets, X-Wing) |
| 951-960 | | 157,2 | 4 |
| 991-1000 (≈ Expert : médiane 125, max POOL 174) | | 169,4 | 4 |
Pas entre dizaines 9×9 : min 0,39, max 4,84 (aucun palier plat : l'ancien « 43-61 trop proches » est réglé, 0,5 à 1,2 point par dizaine au début). Chaque niveau 4 est vérifié sans deviner.

## Partie B — finition
1. **Indices** : (a) ils lisent les notes : une élimination dont les cases n'ont déjà plus le candidat dans les notes du joueur est sautée (« Vos notes sont à jour. ») ; (b) une déduction par éliminations est annoncée « Étape i/k » et la suite s'obtient en rappuyant, **sans compter d'indice supplémentaire** (un indice = une case obtenue ; compté une seule fois par position, y compris « chiffre faux ») ; (c) textes adaptés quand la déduction s'appuie sur des retraits précédents (pas de « déjà dans la ligne… » inexact). 41 niveaux répartis sur 1-1000 résolus uniquement par indices (4×4, 6×6, 9×9, paires, triplets, X-Wing), aucun indice muet/faux.
2. **Retours visuels** : éclat bref de la ligne/colonne/bloc qui vient d'être complété sans conflit ; tremblement léger de la case en conflit quand il apparaît (rouge différé conservé) ; vague discrète de chiffres à la victoire + cadre ambre sur le plateau terminé (état « terminé » lisible) ; tout est coupé par `prefers-reduced-motion` (règle existante).
3. **Confort** : pavé de chiffres un peu plus large (écart 3 px, marges −6 px) ; bouton « Réessayer » ≥ 44 px ; rien ne déborde à 320 px ; paysage 844×390 : plateau entier à droite ; thème clair vérifié.
4. **Du jour / Libre** : mesure (80 grilles/palier) : Facile 56-68 (36-42 donnés, techniques 1), Moyen 72-86 (30-34 donnés, 1-2), Difficile 86-171 (médiane 100, technique 3), Expert 96-174 (médiane 125, technique 4). Paliers distincts par la technique requise et progressifs en médiane ; chevauchement de score Difficile/Expert dû à quelques grilles Difficile très pauvres en donnés. **Rien modifié** (grilles du jour intactes : `?d=20261201` donne exactement les mêmes 4 grilles que la version d'origine, comparé au code d'origine).
5. **Textes** : règles à jour (1 000 niveaux, indices et notes), apostrophes ’, vouvoiement.

## Limites connues / suggestions non réalisées
- Pavé 9 chiffres : ~39 × 58 px à 390 px de large (9 touches ne tiennent pas à 44 px de large) ; cases du 9×9 ≈ 37 px.
- Les chaînes d'indice peuvent aller jusqu'à 7 étapes aux niveaux Expert (suite d'éliminations successives du solveur) ; élaguer la chaîne aux seules étapes utiles serait un plus (non fait : demande de vérifier la justification de chaque étape restante).
- Le niveau 4 n'apparaît qu'à partir du niveau 850 (la bande 720-849 autorise 3 ou 4 mais préfère 3 à score égal). 4×4 / 6×6 : techniques de niveau 1 uniquement ; le score du 6×6 final (35) rejoint celui du premier 9×9 (32) sans l'égaler en finesse.
- Les indices ne modifient pas les notes (pas de « retirer ces candidats des notes » en un geste).
- Pas de saisie par glisser ; clavier physique : chiffres et Retour arrière.
- `INTEGRATION.md` §5 (limites de l'ancienne version) est périmé : cette note le remplace.
