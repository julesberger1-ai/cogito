# Sorties — passe de finition

## Défauts trouvés
- **Toucher** : la boîte rectangulaire d'un bloc en L/T recouvrait les cases de ses voisins ; un toucher dans le creux d'un L attrapait le mauvais bloc (ou rien).
- **Indice** : ne disait pas ce que le coup apportait ; chaque appui sur « Indice » comptait +1 même sur la même position.
- **Retours** : un glisser sur un bloc entièrement coincé ne donnait aucun retour ; peu de retour à la pose et à la victoire.

## Corrections (sorties/index.html uniquement)
- Le bloc touché est celui qui occupe la case sous le doigt (`.blk{pointer-events:none}` + test par case sur `#blocks`).
- Indice : « Cela libère le bloc X » / « dégage le passage du bloc X » / « prépare la suite » (simulation de la position obtenue) ; indice de sortie reformulé ; un indice redemandé sur la même position n'est compté qu'une fois.
- Bloc coincé (glisser sans case voisine libre) : tremblement + message.
- Petit rebond à la pose, halo discret du plateau à la victoire (coupés par prefers-reduced-motion).
- Règles : précision sur l'indice.

## Vérifié
390×844, 320×568, 844×390, thème clair : aucun débordement horizontal, aucune erreur console (hors police Google) ; parties jouées jusqu'à la victoire en Du jour, Libre, Niveaux (n° 250) ; reprise après rechargement ; archives ?d=20261201/20261015/20260301 : grilles des 4 paliers identiques à la version d'origine.

## Laissé
- Cases 1×1 d'environ 36 px à 320 px en 7×7 (géométrie du plateau).
- En paysage la page défile légèrement (règles sous le plateau) ; plateau et commandes tiennent à l'écran.
- Un indice long (3-4 lignes) décale les boutons sous le texte.

## Difficulté (réserves Du jour/Libre, mesure sur grilles.js)
| Palier | grilles | blocs à écarter (min–méd–max) | coups optimaux (min–méd–max) | blocs moy. |
|---|---|---|---|---|
| Facile | 150 | 1–2–2 | 6–8–9 | 6,0 |
| Moyen | 150 | 3–4–4 | 9–11–13 | 7,4 |
| Difficile | 83 | 5–5–6 | 13–15–17 | 10,0 |
| Expert | 70 | 7–7–10 | 15–19–21 | 10,9 |
Paliers distincts et progressifs. Réserves Difficile/Expert plus petites (83/70) : le mode Libre y répète plus vite. Génération non modifiée.
