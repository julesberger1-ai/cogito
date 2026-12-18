# Cube — passe de finition

## Défauts trouvés
- Indice muet : la flèche clignotait 2,4 s sans explication, et le cube pouvait tourner même quand une flèche libre était déjà visible ; clignotement peu visible sur les gros cubes.
- Erreur : seulement un flash rouge de 0,5 s, pas de message.
- Règles en tutoiement (« Fais glisser », « tu perds »), « Nouvelle grille ? » au lieu de « cube », « Il restait 1 flèches ».
- Barre à 3 boutons (Du jour/Libre) : « Nouveau cube » passait sur 2 lignes, « Recommencer » touchait le bord.
- Animations JS (inertie, secousse, envol, rotation de l’indice) ignoraient `prefers-reduced-motion`.
- Performances : chaque flèche était tracée séparément avec beaucoup d’allocations (Titan ≈ 15 images/s avec CPU ralenti ×4).

## Corrections (cube/index.html uniquement)
- Indice : message dans un bandeau superposé au plateau (visible aussi à 320 px et en paysage, sans décaler le plateau), « Cette flèche est libre : rien ne gêne sa pointe. N sont libres en tout. » (+ « Étoiles : ★★ au maximum. » au premier indice en mode Niveaux) ; halo autour de la flèche pendant 3,5 s ; flèche déjà visible préférée (le cube ne tourne que si nécessaire).
- Erreur : bandeau « Bloquée par une autre flèche. Il vous reste N vie(s). » en plus du flash rouge (les deux flèches).
- Mouvement réduit : pas d’inertie, rotation instantanée, pas de secousse, envol remplacé par un fondu de 0,2 s, indice fixe.
- Performance : toutes les flèches au repos tracées en un seul chemin, projection sans allocation, points des cases sans allocation, résolution du canvas plafonnée à ×2 dès 15×15. Mesure (CPU ×4, rotation au doigt) : Titan médiane 67 → 33 ms/image, 15×15 67 → 17 ms. Rotation/zoom/pincement inchangés.
- Textes : vouvoiement, « Nouveau cube ? », pluriel, ligne « Indice » ajoutée aux règles (1 000 niveaux déjà indiqués).
- Boutons de la barre à 3 : police 15 px (14 px sous 340 px).

## Vérifié
390×844, 320×568, 844×390, thème clair : pas de débordement, pas d’erreur console ; victoire jouée dans Du jour, Libre, niveau 1 et niveau 150 ; reprise après rechargement ; archives `?d=20261201` et `?d=20250315` identiques à l’original (même liste de flèches). Génération non modifiée.

## Mesures de difficulté (4 graines par taille, solveur par « vagues » de flèches libres)
| Taille | flèches | libres au départ | vagues |
|---|---|---|---|
| 9×9 | 79–92 | 42–56 (≈62 %) | 4–6 |
| 10×10 (jour) | 98–102 | 58–64 (≈60 %) | 4–8 |
| 12×12 | 128–146 | 69–76 (≈52 %) | 5–9 |
| 15×15 | 183–205 | 79–100 (≈45 %) | 5–10 |
| 20×20 | 311–316 | 112–121 (≈37 %) | 8–12 |
| 25×25 | 422–432 | 124–141 (≈31 %) | 8–11 |
Paliers distincts et progressifs (nombre de flèches, part de flèches libres en baisse) ; le nombre de vagues est bruité. Génération de Titan : 150–280 ms (écran « Construction » affiché).

## Laissé
- Le plateau reste petit dans le canvas portrait (marge autour du cube) : le cadrage est calé sur la diagonale du cube, le changer toucherait au zoom/pan.
- À 320 px en mode Libre, le plateau dépasse du bas de l’écran (défilement de la page hors du canvas) : dépend de l’en-tête commun.
- Thème clair : faces du cube restent sombres (couleur `cell2` fixe), lisible.
