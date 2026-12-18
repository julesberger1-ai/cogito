# Parking — passe de finition

## Défauts trouvés
- Indice : disait quoi déplacer mais jamais pourquoi.
- Indices non comptés en Du jour/Libre (étoiles plafonnées seulement en Niveaux), nombre d’indices invisible.
- Règles obsolètes (« de 3 coups à plus de 40 » ; méta-description 6×6 seulement).
- À 320 px, la ligne Coups/Optimum passerait sur deux lignes avec un compteur d’indices.
- 8×8 à 320 px : cases de ~36 px (< 44 px), non corrigeable sans changer la géométrie du plateau (laissé).
- Thème clair : le plateau reste sombre ; lisible, identité conservée (laissé).

## Corrections (parking/index.html uniquement)
- Indice expliqué en une phrase : « Ce véhicule barre la route de la voiture rouge », « Cela libère la place d’un camion vert » (véhicule suivant mis en pointillés, classe `hint2`) ou « La voie est libre ».
- Indices comptés dans tous les modes : compteur « Indices : n » (visible dès le premier), étoiles plafonnées à 2 puis 1 aussi en Du jour/Libre, mention dans l’écran de victoire. Stockage inchangé (`hn` déjà sauvegardé).
- Règles et méta-description à jour (3 à 64 coups, 6×6 à 8×8, indices comptés).
- Ligne de stats compacte à ≤ 360 px.
- Animations existantes (glissement, sortie de la rouge, pulsation) déjà coupées par `prefers-reduced-motion`.

## Non modifié
Génération, grilles du jour (cœur `#core` identique à l’original), `levels`, clés localStorage.

## Mesures de difficulté (25 grilles par palier, graines arbitraires)
Facile 5–9 (méd. 6) · Moyen 10–17 (méd. 16) · Difficile 19–29 (méd. 22) · Expert 30–44 (méd. 34).
Paliers bien séparés et croissants ; Facile tend vers le bas de sa plage (≈0,5 s/grille, générée aléatoirement), Moyen vers le haut. Aucun palier mal calibré : rien changé.
Niveaux : 101 → 44 coups, 500 → 46, 900 → 55, 1000 → 64, tous joués jusqu’au bout au doigt (CDP touch).

## Tests
Glisser tactile réel jusqu’à la victoire : Du jour (avec 2 indices), niveaux 101, 500, 900, 1000 ; aucune erreur console. Reprise après rechargement OK (indices restaurés). Archive `?d=20261201` : 4 paliers identiques à l’original (copie sur le port 8176). Pas de débordement à 320 px ; paysage 844×390 correct.
