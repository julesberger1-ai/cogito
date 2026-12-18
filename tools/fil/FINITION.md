# Fil — passe de finition (18/12/2026)

## Défauts trouvés
- Indice muet : il ajoutait 1 à 4 cases avec « elles suivent la solution », sans dire pourquoi.
- Aucun retour visuel : pose d’une case, numéro atteint, erreur de « Vérifier » et victoire sans animation ; l’écran de victoire arrivait instantanément.
- Message « Il reste à remplir toutes les cases » ambigu après le dernier numéro.
- Indice sur un chemin fautif : la case fautive n’était pas montrée.
- Mesuré OK : cibles ≥ 44 px, pas de débordement à 320 px (scrollWidth = 320), paysage 844×390 (commandes à gauche, plateau à droite), thème clair lisible, glisser fiable (diagonales gérées).

## Corrections (fil/index.html uniquement)
- Indice expliqué (fonction `hintWhy`), une phrase, cases entourées en ambre : « Un seul passage », « Case à deux issues » (case non finale qui n’a plus que deux voisines libres, dont le bout du chemin), « Les autres voisines sont des impasses », « Le N est voisin », sinon « Aucune case imposée ici » avec la distance au prochain numéro (honnête, jamais de raisonnement inventé). Chemin fautif : la case fautive est entourée en rouge et le chemin raccourci avant elle. Comptage des indices inchangé.
- Animations canvas courtes, coupées par `prefers-reduced-motion` (matchMedia) : onde à la pose (260 ms), onde plus large sur un numéro atteint (450 ms), flash rouge discret sur la case fautive (700 ms), reflet qui parcourt le chemin à la victoire (0,9 s) avant l’écran « Bravo » (retardé de 0,75 s ; immédiat si animations réduites).
- Texte de fin de chemin reformulé.

## Laissé
- Génération inchangée (consigne). Les archives `?d=20261201` donnent des grilles identiques à l’original (4 paliers comparés). Remarque : `minimize()` est limitée par une échéance de 350 ms (`Date.now()`), donc sous forte charge CPU une grille Expert peut différer d’un essai à l’autre (vu une fois : 570 vs 568 caractères ; non reproduit ensuite). Les grilles déjà générées sont mises en cache localement, mais ce défaut potentiel est à noter pour NOTES.md (non modifié, hors périmètre).
- Page un peu plus haute que l’écran (défilement vertical) : commun à tous les jeux, géré par `cogito.js`.

## Difficulté (6 grilles par palier, solveur, nœuds DFS pour prouver l’unicité)
| Palier | numéros | murs | nœuds moy. | max |
|---|---|---|---|---|
| Facile 6×6 | 7,8 | 0 | 1 009 | 2 333 |
| Moyen 7×7 | 11,5 | 0 | 1 420 | 2 703 |
| Difficile 8×8 | 10,0 | 8 | 4 360 | 7 583 |
| Expert 9×9 | 11,3 | 13,8 | 7 885 | 12 295 |
Progressifs ; Facile→Moyen est le plus faible écart (×1,4) mais il s’y ajoute la taille. Pas de recalibrage.

## Tests
Parties jouées jusqu’à la victoire en Du jour, Libre, Niveaux 1, 150 (10×10) et 950 (11×11) ; reprise après rechargement ; archive identique ; animations réduites ; aucune erreur console hors police Google. Scripts et captures : /home/claude/tests-f-fil/.
