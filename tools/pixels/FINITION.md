# Pixels — passe de finition

Seul fichier de jeu modifié : `pixels/index.html`. Génération, grilles du jour, clés `localStorage` et chargement des niveaux inchangés (archive `?d=20261201` identique à l’original sur les 4 paliers : solution, indices, graine, nom).

## Défauts trouvés
1. **Indice vague** : « en essayant toutes les positions possibles… la case entourée est forcément pleine/vide » n’expliquait rien ; aucune case concernée mise en évidence hormis la case posée.
2. **Anneau de l’indice invisible** sur une case pleine (orange sur orange).
3. **Écran de victoire** : en Du jour/Libre, grand trou vide entre « Bravo ! » et le texte (le `div#wStars` vide héritait du fond et du padding de `#win div`).
4. Aucun retour visuel : pose, ligne terminée, victoire.
5. Aide (« Règles ») muette sur l’indice et la vérification.

## Corrections
- **Indices expliqués en une phrase**, choisie selon la déduction réelle (jamais de case fausse sur ~540 indices joués jusqu’à la victoire, 4 paliers) :
  recouvrement des blocs (« les blocs 2 3 tiennent au minimum en 6 cases sur 7… le bloc de 2 ne peut glisser que de 1 case, donc sa case centrale est pleine »), ligne imposée exactement, blocs déjà tous posés (reste vide), bloc complet (voisine vide), et, d’après les cases/croix déjà posées, bloc « ne peut commencer qu’entre les cases a et b » / « ne peut être qu’aux cases a à b » / « aucun bloc ne peut atteindre cette case (le bloc de 2 finit au plus tard en case 3 et le suivant ne commence pas avant la case 7) ». Les cases clés du raisonnement sont cernées d’un trait fin, la ligne/colonne est surlignée, la case forcée a un anneau clair. Repli générique très rare.
- Anneau de l’indice en couleur d’encre (visible sur case pleine).
- Animations courtes (canvas, coupées par `prefers-reduced-motion`) : pose d’une case (150 ms), éclat vert quand une ligne/colonne devient juste (650 ms), vague de rebond à la victoire (~300 ms par case, en diagonale).
- Victoire : `#wStars:empty{display:none}`.
- `aria-live="polite"` sur la zone de texte (indices, erreurs) ; aide complétée (Indice, Vérifier).
- `window.__pixels` expose aussi `G` et `V` (tests uniquement).

## Vérifié, rien à changer
- Cibles ≥ 44 px (boutons ; les cases de 15×15 restent petites par nature : Loupe et glisser les compensent). Aucun débordement horizontal à 320 px (4 paliers). Paysage 844×390 : plateau entier à droite, commandes à gauche. Thème clair lisible (le plateau reste sombre, comme dans les autres jeux).
- Parties jouées jusqu’à la victoire (glisser souris/tactile) : Du jour (7, 10, 15), Libre, niveau 523 (15×15), reprise après rechargement, mode mouvement réduit. Erreur : case entourée de rouge + barre oblique, message « Une case est fausse ». Zéro erreur console (hors police Google).

## Difficulté (Du jour / Libre) — mesure, rien modifié
Effort de résolution (joueur simulé), 24 dates à partir du 20261201 :
| palier | cible | min / méd / max | passes de lignes (méd) |
|---|---|---|---|
| Facile 7×7 | 45–65 | 45 / 53 / 65 | 4 |
| Moyen 10×10 | 95–125 | 95 / 113 / 125 | 5 |
| Difficile 12×12 | 185–240 | 186 / 212 / 238 | 7 |
| Expert 15×15 | 330–420 | 331 / 372 / 416 | 9 |
Toutes dans la cible (24/24), sans recouvrement, rapport ≈ ×2,1 / ×1,9 / ×1,75 : paliers bien distincts et progressifs. Niveaux (échantillon de 10 par paquet) : effort médian 107 (niv. 1–100, 5×5→15×15), 454, 477, 500, 524, 547, 571, 594, 616, 640 (paquets 2–10) : croissance régulière. L’Expert du jour (≈ 372) reste sous les niveaux ≥ 101 (≥ 441), ce qui est cohérent.

## Laissé et pourquoi
- Cases de 15×15 < 44 px (≈ 21 px à 390 px) : inhérent à la grille ; Loupe.
- Plateau sombre en thème clair : choix commun à l’app.
- Pas de `NOTES.md` créé (aucun doute à signaler).
