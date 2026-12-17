# Cogito

Collection de casse-tête logiques, jouable dans le navigateur et installable sur téléphone (fonctionne hors-ligne).

## Casse-tête
- **Rois** : un roi par ligne, par colonne et par zone de couleur, sans que deux rois se touchent (même en diagonale).
  - Mode 1 roi : Difficile 12×12, Expert 13×13, Maître 14×14, Légendaire 15×15
  - Mode 2 rois : Difficile 9×9, Expert 10×10, Légendaire 11×11 (raisonnement par l'absurde parfois nécessaire, toujours sans deviner)
  - Grilles générées à solution unique, grille du jour, indices expliqués, vérification, chronomètre et records
- **Blocs** : poser des pièces sur un plateau 8×8 pour compléter lignes et colonnes (glisser-déposer).
  - Trois pièces à la fois, combos, bonus plateau vidé, record et partie sauvegardés automatiquement

- **Cube** : faire sortir toutes les flèches dessinées sur les faces d'un cube en 3D, sans qu'elles se bloquent.
  - Glisser pour tourner le cube, pincer (ou + / −) pour zoomer, toucher une flèche pour la lancer ; indice
  - Mode Niveaux : 3×3 à 7×7 par face, 3 vies, progression sauvegardée
  - Difficultés chronométrées avec record : Difficile 9×9 (3 vies), Expert 12×12 (4), Maître 15×15 (5), Légendaire 20×20 (5), Titan 25×25 (6)
  - Cubes toujours solubles (construits pour qu'un ordre de sortie existe)
- **Soleils** : remplir la grille de soleils et de lunes, autant de chaque par ligne et par colonne, jamais trois identiques côte à côte ; les signes = et × relient des cases identiques ou opposées.
  - Facile 6×6, Difficile 6×6, Expert 8×8, Maître 10×10
  - Solution unique trouvable sans deviner, grille du jour, indices expliqués, erreurs signalées en direct, chronomètre et records
- **Fil** : tracer un seul chemin qui relie les numéros dans l'ordre et passe par toutes les cases.
  - Facile 6×6, Moyen 7×7, Difficile 8×8 (murs), Expert 9×9 (une dizaine de numéros, davantage de murs)
  - Solution unique, grille du jour, indices, chronomètre et records
- **Pixels** : nonogramme (Picross) — noircir les cases d'après les indices des lignes et colonnes pour révéler un dessin.
  - Facile 5×5, Moyen 10×10, Difficile 12×12, Expert 15×15
  - Solution unique trouvable ligne par ligne sans deviner, marquage ×, grille du jour, indices, chronomètre et records
- **Parking** : dans l'esprit de Rush Hour — faire glisser voitures et camions pour faire sortir la voiture rouge.
  - Facile, Moyen, Difficile, Expert (selon le nombre minimal de coups)
  - Nombre de coups optimal affiché, indice (prochain coup optimal), annulation, chronomètre et records
- **Liens** : dans l'esprit de Flow — relier chaque paire de couleurs sans croiser les tubes, en remplissant toute la grille.
  - Facile 5×5, Moyen 7×7, Difficile 8×8, Expert 10×10
  - Solution unique, grille du jour, indices, chronomètre et records

## Installer sur le téléphone
Ouvrir https://julesberger1-ai.github.io/cogito/ puis :
- **iPhone (Safari)** : Partager → « Sur l'écran d'accueil »
- **Android (Chrome)** : menu ⋮ → « Installer l'application »

## Ajouter un casse-tête
1. Créer un dossier (ex. `sudoku/`) avec son `index.html`.
2. Ajouter une ligne dans `GAMES` de `index.html` (menu).
3. Ajouter ses fichiers à la liste `F` de `sw.js` et changer le numéro de version du cache.
