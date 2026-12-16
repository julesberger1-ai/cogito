# Cogito

Collection de casse-tête logiques, jouable dans le navigateur et installable sur téléphone (fonctionne hors-ligne).

## Casse-tête
- **Rois** : un roi par ligne, par colonne et par zone de couleur, sans que deux rois se touchent (même en diagonale).
  - Mode 1 roi : Difficile 12×12, Expert 13×13, Maître 14×14, Légendaire 15×15
  - Mode 2 rois : Difficile 9×9, Expert 10×10, Légendaire 11×11
  - Grilles générées à solution unique, grille du jour, indices expliqués, vérification, chronomètre et records
- **Blocs** : poser des pièces sur un plateau 8×8 pour compléter lignes et colonnes (glisser-déposer).
  - Trois pièces à la fois, combos, bonus plateau vidé, record et partie sauvegardés automatiquement

- **Cube** : faire sortir toutes les flèches dessinées sur les faces d'un cube en 3D, sans qu'elles se bloquent.
  - Glisser pour tourner le cube, toucher une flèche pour la lancer ; 3 vies par niveau, indice, niveaux de plus en plus grands (3×3 à 7×7 par face)
  - Niveaux générés à partir de leur numéro (toujours solubles), progression sauvegardée

## Installer sur le téléphone
Ouvrir https://julesberger1-ai.github.io/cogito/ puis :
- **iPhone (Safari)** : Partager → « Sur l'écran d'accueil »
- **Android (Chrome)** : menu ⋮ → « Installer l'application »

## Ajouter un casse-tête
1. Créer un dossier (ex. `sudoku/`) avec son `index.html`.
2. Ajouter une ligne dans `GAMES` de `index.html` (menu).
3. Ajouter ses fichiers à la liste `F` de `sw.js` et changer le numéro de version du cache.
