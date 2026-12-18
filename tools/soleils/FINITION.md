# Duo (soleils) — passe de finition

## Défauts trouvés
- Indices : le signe « = / × » et « trois identiques » parlaient de « sa voisine » sans la distinguer visuellement ; la case cible était aussi marquée comme case source (double contour) ; texte « ligne » peu clair.
- Le texte de l’indice restait affiché après avoir joué (périmé) ; le nombre d’indices n’était pas restauré après rechargement ni affiché à la victoire.
- Aucun retour sur une ligne/colonne terminée, victoire sans animation.
- Règles : l’erreur hachurée et « Vérifier » n’étaient pas expliqués.

## Corrections (soleils/index.html uniquement)
- Indices reformulés, cases sources en pointillés, cible en contour plein ; « half » et « line » plus explicites.
- Le texte d’aide revient à la consigne dès qu’on joue ; message « Résolu ! » à la victoire (Du jour/Libre).
- Animation courte (0,6 s) quand une ligne ou colonne est complète et sans erreur ; pulsation discrète du plateau à la victoire ; coupées par prefers-reduced-motion (règle globale existante).
- `hints` restauré depuis la sauvegarde (clé `h` déjà existante) ; victoire : « … avec N indice(s) ».
- Règles : ligne ajoutée sur les erreurs hachurées et « Vérifier ».

## Inchangé (volontairement)
- Générateur, graines, LVS, solveur : identiques à HEAD (vérifié par comparaison du bloc `core` et des graines) → archives `?d=` identiques. Clés localStorage inchangées. Chargement des niveaux inchangé.
- Cases de 34 px sur 10×10 à 390 px (27 px à 320 px) : la grille doit tenir à l’écran, impossible d’atteindre 44 px ; 6×6 et 8×8 ≥ 44 px à 390 px. Les boutons font ≥ 52 px.
- Paysage 844×390, thème clair, 320×568 : corrects (mise en page commune de cogito.js).
- README (hors périmètre) dit « 10×10 à partir du 100 » : en réalité 4×4 (1–10), 6×6 (11–45), 8×8 (46–75), 10×10 (dès le 76). Le texte d’aide du jeu est correct.

## Mesures de difficulté (10 grilles/palier, 5 pour Maître ; solveur logique)
| Palier | indices donnés | signes | étapes | étapes « ligne » (niv. 2) | génération |
|---|---|---|---|---|---|
| Facile 6×6 | 6,8 | 4,0 | 28 | 0 | 40 ms |
| Difficile 6×6 | 6,6 | 2,8 | 27 | 3,5 | 34 ms |
| Expert 8×8 | 11,5 | 4,5 | 46 | 5,8 | 68 ms |
| Maître 10×10 | 19,2 | 4,4 | 69 | 10,4 | 139 ms |
Paliers distincts et progressifs (technique de niveau 2 seulement dès Difficile, étapes croissantes). Toutes résolues logiquement, aucune étape fausse. Aucun changement nécessaire.

## Tests
Aucune erreur console. Victoire jouée dans Du jour, Libre (3 paliers), Niveaux (niveau 250 → 251, 10×10, suivant ouvert), archive ?d=20261201. Captures dans tests-f-soleils/.
