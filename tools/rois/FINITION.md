# Rois — passe de finition

Seul `rois/index.html` a été modifié (+ ce compte rendu). Les 3 modes, les clés `localStorage`, les règles, le thème et le chargement des niveaux sont inchangés. Le cœur de génération n'est pas touché (seuls des champs ont été ajoutés aux étapes renvoyées par le solveur logique ; diff vérifié).

## Défauts trouvés
1. Indices : la case désignée n'était entourée que d'un trait fin, peu visible ; l'unité en cause (ligne/colonne/zone) n'était pas montrée pour les indices « un roi va ici » ni pour les déductions de groupes (niveaux 3 à 5) ; texte des groupes générique, sans dire quelle zone/ligne ; faute d'accord (K=2 : « ses rois s'y trouve »).
2. Le texte de l'indice ou de « Vérifier » restait affiché après un coup, alors que l'entourage avait disparu.
3. Aucune animation (pose, erreur, unité terminée, victoire).
4. **Bug tactile** : l'écran de victoire s'affichait pendant le geste ; le « clic » qui suit la dernière pose tombait alors sur un bouton (« Niveaux » / « Nouvelle grille »). Reproduit : ouverture involontaire du sélecteur de niveaux.
5. Zone d'astuce trop basse (52 px) : les commandes sautaient quand un indice faisait 3 lignes ; bloc d'étoiles vide sur la victoire hors niveaux ; boutons de difficulté serrés à 320 px.
6. Après victoire, les points restaient affichés autour des rois.

## Corrections
- Indices : case entourée en ambre + teinte pulsée deux fois ; unité en pointillés (`u`) pour les placements et les groupes ; phrases précises (une zone dans une seule ligne/colonne, n zones dans n lignes, n lignes dans n zones…) au singulier/pluriel et pour 1 ou 2 rois ; plus de texte résiduel (retiré au coup suivant). Compteur d'indices inchangé (chaque appui = 1 aide).
- Animations courtes (≤ 0,6 s), coupées par `prefers-reduced-motion` (règle globale existante) : pose (roi/point), secousse du roi en conflit, éclat de la ligne/colonne/zone qui vient d'être complétée, victoire (grille qui respire, rois qui pulsent, points effacés).
- Victoire différée de 0,5 s (protège du clic fantôme et laisse voir la grille terminée).
- `#tip` : 16 px, hauteur mini 76 px ; étoiles vides masquées ; boutons de difficulté à 14 px sous 360 px ; ligne ajoutée aux règles sur « Indice ».

## Vérifié
Aucune erreur console (hors police Google) en 390×844, 320×568, 844×390, thème clair ; pas de défilement horizontal ; cibles ≥ 44 px ; glisser (5 points) OK ; paysage : commandes à gauche, grille entière à droite. Parties gagnées en Du jour 12×12, Libre 1 et 2 rois, Niveaux 1, 150 (13×13), 950 (15×15), avec reprise après rechargement et passage au niveau suivant. Indices parcourus pas à pas jusqu'à la victoire (1 et 2 rois).

## Laissé, à signaler
- **Déterminisme des grilles du jour (existant, non touché)** : les générateurs trient avec `sort(()=>R()-.5)`, comparateur incohérent dont le résultat dépend du moteur JS. Mesuré : mêmes graines, grilles différentes entre Node et Chrome, et même entre deux appels successifs dans une même page Chrome (la 3ᵉ diffère). Les grilles du jour/archives ne sont donc pas garanties identiques d'un appareil à l'autre, et la comparaison octet à octet d'une archive avec la version d'origine est impossible (l'original diffère déjà de lui-même d'un chargement à l'autre). Correctif possible (mélange Fisher-Yates) : change toutes les grilles à venir ET passées → décision à prendre à part.
- Cases de 15×15 à ~24 px sur 390 px : inhérent, glisser compensé.

## Difficulté (solveur, 5 graines par palier, Node ; niveau max de raisonnement / étapes / étapes avancées ≥ 3)
| Palier | Mesures |
|---|---|
| 1 roi 12×12 | 4-5 / 24-68 / 1-3 |
| 1 roi 13×13 | 4-5 / 29-71 / 1-3 |
| 1 roi 14×14 | 4-5 / 31-106 / 1-4 |
| 1 roi 15×15 | 5 / 34-70 / 1-6 |
| 2 rois 9×9 | 4-5 / 41-52 / 1-2 |
| 2 rois 10×10 | 2-5 / 44-60 / 0-3 |
| 2 rois 11×11 | 6 / 61-84 / 2-38 (raisonnement par l'absurde) |
Constats : en 1 roi, les quatre paliers se distinguent surtout par la taille (niveau 4-5 partout, étapes très dispersées) ; Difficile et Légendaire se chevauchent. En 2 rois, Expert 10×10 a donné une grille de niveau 2 sur 5 (trop facile pour son palier), Légendaire 11×11 est nettement au-dessus. Rien modifié (consigne).
