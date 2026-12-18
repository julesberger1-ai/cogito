# Liens — passe de finition

## Défauts trouvés
- L'indice traçait un lien entier sans l'expliquer (« le lien D est tracé… ») : aucune déduction, aucune case mise en évidence autre que le tracé.
- Zone de texte (#tip) trop courte pour un indice : les boutons descendaient de ~25 px à chaque indice.
- Écran de victoire : un bloc vide (#wStars, stylé comme la carte) laissait un grand trou en Du jour/Libre et gonflait la zone des étoiles en Niveaux.
- Texte de fin : « terminé les 100 niveaux » (1 000 maintenant).
- Voile « Génération… » à texte sombre sur fond sombre en thème clair.
- Aucune animation (lien terminé, victoire, vérification ratée).
- La vérification ratée coûtait une étoile sans que le texte le dise en mode Niveaux.

## Corrections (liens/index.html uniquement)
- Indice : choisit un lien non gênant par les tracés du joueur, de préférence déductible, et explique en une phrase : point n'ayant qu'une voisine utilisable, ou case n'ayant que deux voisines utilisables (cases entourées en blanc), sinon trajet unique. Lien tracé en doré, liens gênants raccourcis (signalé). Le compteur d'indices n'augmente plus si rien n'est à indiquer.
- Animations courtes (≤1 s) : éclat + anneau à la fin d'un lien, balayage lumineux à la victoire, anneau rouge sur la case fautive après « Vérifier ». Toutes coupées par `prefers-reduced-motion`.
- #tip à 66 px (3 lignes), victoire sans trou, voile lisible en thème clair, `-webkit-touch-callout:none` sur la grille, texte 1 000 niveaux, mention « Cela compte pour les étoiles » à la vérification ratée en Niveaux.
- Inchangés : règles, génération, grilles du jour, clés localStorage, chargement des niveaux.

## Tests
390×844, 320×568, 844×390, thème clair : pas de débordement (scrollWidth = 320), paysage OK (commandes à gauche, grille à droite). Parties gagnées au doigt en Du jour, Libre, Niveaux (niv. 1) ; niveau 950 (11×11) chargé, reprise après rechargement, indices enchaînés. Archives `?d=20261201` et `?d=20260315` : solutions des 4 difficultés identiques à la version d'origine. Aucune erreur console (hors police Google).

## Laissé / à noter
- Cases de 26 px en 11×11 à 320 px de large (inhérent à la taille de grille) ; le tracé suit le doigt cellule par cellule avec passage en L pour les diagonales, donc fiable.
- Le plateau reste sombre en thème clair (identique aux autres jeux, lisible).
- Le cache local de grilles (`liens.g1.*`) n'est pas touché.

## Difficulté (Du jour/Libre, 12 grilles par palier, solveur interne)
Paires moyennes : Facile 6,1 · Moyen 7,5 · Difficile 9,9 · Expert 14,9 (moins de paires = plus dur selon les règles, mais la taille croît 6→10, donc le palier monte). Toutes à solution unique, solveur < 10 ms. Paliers distincts et progressifs ; génération non modifiée.
