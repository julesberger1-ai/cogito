# Cogito

Collection de casse-tête logiques, jouable dans le navigateur et installable sur téléphone (fonctionne hors-ligne).

## Pour toute l'app
- **Défis du jour** : chaque jeu a sa grille du jour (même grille pour tout le monde) ; l'accueil indique ceux qui sont faits.
- **Accueil** : grille compacte des jeux (ou liste détaillée, au choix dans les réglages), raccourcis « Reprendre » (dernier jeu ouvert) et « Défi du jour » (prochain défi à faire), total des étoiles ; après une grille du jour réussie, l'écran de victoire propose le défi suivant.
- **Sauvegarde** : Réglages → Exporter / Importer la progression dans un fichier (`Cogito.backup()` / `Cogito.restore()`).
- **Séries et statistiques** : jours consécutifs avec au moins une grille du jour résolue le jour même, parties, temps moyens et meilleurs temps par niveau.
- **Trois modes, identiques dans tous les jeux** : onglets « Du jour · Niveaux · Libre » juste sous le titre (✓ sur « Du jour » quand la grille du jour est faite). En Niveaux, une barre unique « ‹ Niveau n/1000 · taille · étoiles › » au même endroit ; en Du jour et Libre, les difficultés. Toucher « Libre » déjà actif pendant une partie demande un second toucher avant d'en lancer une nouvelle.
- **Mode Niveaux** : dans chaque jeu, 1000 niveaux fixes (100 pour Sudoku, Ponts et Tubes pour l'instant) (les mêmes pour tous) de difficulté croissante, générés à l'avance et vérifiés. Ils sont rangés par paquets de 100 (`<jeu>/levels.js` pour 1 à 100, `<jeu>/lv/2.js` à `lv/10.js` pour la suite) jamais téléchargés à l'ouverture : une fois la page chargée, le service worker récupère en fond les paquets qui lui manquent (cache `cogito-lv2`, conservé d'une version à l'autre ; changer ce nom si on régénère des paquets), si bien que les 1000 niveaux de chaque jeu sont jouables hors ligne. Un paquet manquant est aussi chargé à la demande. Le niveau suivant s'ouvre quand le précédent est réussi, 1 à 3 étoiles par niveau, sélecteur par centaines puis par blocs de 10, progression affichée sur l'accueil (API `Cogito.levels`).
- **Saut de 10 niveaux** : sur le prochain niveau à faire, le bouton « › » de la barre de niveau devient « +10 » : on tente directement le premier niveau de la dizaine suivante (23 → 31). Réussi, les niveaux sautés sont marqués « passés » (» dans la grille des niveaux, sans étoiles, non comptés comme réussis) et le parcours reprend après ; partie perdue (mine, plus de place, plus de vies) ou abandon (✕, ‹ ou autre niveau choisi) : retour au niveau de départ (`Cogito.levels.fail`, champs `t` et `s` de `cogito.lv.<jeu>`).
- **Classement entre joueurs** (Supabase, projet `cogito`) : pseudo choisi à la première victoire (écran de victoire) ou dans le panneau ; chaque partie gagnée **sans indice** est publiée (temps, ou score pour Blocs) : grilles du jour (le jour même uniquement), parties libres et niveaux. Envoi par file d'attente locale (`cogito.sendq`), repris au lancement suivant si l'on était hors ligne.
  - **Points** : chaque défi du jour réussi sans indice rapporte les points de sa difficulté (1 Facile, 2 Moyen, 3 Difficile, 4 Expert, 5 Maître, 6 Légendaire ; 2 pour le Cube du jour et le Défi du jour de Blocs ; barème dans la vue `rangs`), plus 1 point par joueur battu sur cette grille ; seule la première réussite du jour compte (le meilleur score pour Blocs). La semaine additionne les points du lundi au dimanche.
  - **Accueil** : carte « Classement » avec le rang du jour et l'écart avec le joueur visé (dernier état connu affiché tout de suite, puis mis à jour).
  - **Panneau** (Accueil → Classement), trois onglets. *Jour* : podium (marches proportionnelles aux points), ma position et le prochain défi à jouer, suite du classement, puis le détail jeu par jeu (qui mène, mes points, résultats par difficulté). *Semaine* : même classement cumulé et le joueur en tête chaque jour. *Records* (par jeu) : course aux niveaux réussis, meilleur résultat par difficulté en partie libre, classement d'un niveau choisi.
  - **Écran de victoire** : rang obtenu sur la grille, écart avec le premier (ou avance sur le deuxième) et points gagnés ; un toucher ouvre le classement (`#classement`, ou `#classement=<jeu>` pour les records d'un jeu).
  - **Records, vue Général** (par défaut, avant de choisir un jeu) : classement de tous les joueurs par étoiles totales, avec le nombre de niveaux réussis et de jeux ; vue `totaux` (meilleures étoiles par niveau, colonne `etoiles` de `scores`, envoyée avec chaque niveau et par le rattrapage).
  - **Niveaux réussis** : tous les niveaux réussis comptent, y compris ceux d'avant le classement : au premier lancement avec un pseudo, l'app envoie en une fois les niveaux déjà réussis (`Cogito.board`, rattrapage, drapeau `cogito.bd.bf` par jeu). Le temps vient du journal quand une réussite sans indice y figure ; sinon il est inconnu (valeur 9 999 999, ou 1 pour Blocs), affiché « — » et jamais classé. Un niveau réussi avec indice compte aussi, sans temps.
  - **Identité** : `cogito.device` (identifiant aléatoire, secret) est envoyé avec les scores et n'est jamais relu par l'app ; les classements désignent les joueurs par son empreinte publique `pid` (SHA-256 tronqué), si bien que personne ne peut publier à la place d'un autre. Le dernier pseudo publié fait foi partout (un changement de pseudo est publié tout de suite par une ligne témoin `game = 'pseudo'`).
  - **Base** : table `scores` (ajout public, lecture directe fermée, ni modification ni suppression) et vues en lecture publique `joueurs`, `classement` (résultat retenu par jeu, grille, jour et joueur), `rangs` (rang, points, nombre de joueurs), `points_jour`, `progression`. Le service worker laisse toujours passer ces requêtes vers le réseau. Code : `Cogito.board` dans `cogito.js`, panneau dans `index.html`.
  - Tous les jeux signalent désormais les indices utilisés à `Cogito.win` (`h`) : une partie aidée n'est pas publiée et ne compte pas comme meilleur temps dans les statistiques.
- **Archives** : calendrier pour rejouer les grilles du jour passées (`?d=AAAAMMJJ` sur la page d'un jeu).
- **Réglages** : thème automatique, sombre ou clair ; sons ; vibrations.
- **Tutoriel interactif** à la première ouverture de chaque jeu (petits exercices guidés à résoudre), à revoir avec « Comment jouer ? ».
- Le code commun est dans `cogito.js`.

## Casse-tête
- **Rois** : un roi par ligne, par colonne et par zone de couleur, sans que deux rois se touchent (même en diagonale).
  - Difficile 12×12, Expert 13×13, Maître 14×14, Légendaire 15×15
  - Grilles générées à solution unique, grille du jour, indices expliqués (comptés dans le résultat ; le record ne retient que les grilles sans indice), vérification, chronomètre et records
  - Mode Niveaux : 1000 grilles de 5×5 à 15×15 ; niveaux 1 à 62 inchangés, 63 à 1000 régénérés (taille croissante, et dans chaque taille difficulté mesurée croissante)
- **Deux rois** : la même règle avec deux rois par ligne, par colonne et par zone (dossier `rois2/`, clés `rois2.*`).
  - Difficile 9×9, Expert 10×10, Légendaire 11×11 (raisonnement par l'absurde parfois nécessaire, toujours sans deviner)
  - Mode Niveaux : 1000 grilles de 8×8 à 11×11 ; pas de raisonnement par l'absurde avant le niveau 561, puis de plus en plus d'hypothèses à faire
  - Difficulté mesurée par le solveur logique du jeu : étapes avancées pondérées (groupes de zones, hypothèses), chaque niveau vérifié à solution unique
- **Blocs** : poser des pièces sur un plateau 8×8 pour compléter lignes et colonnes (glisser-déposer).
  - Trois pièces à la fois, combos, bonus plateau vidé, record et partie sauvegardés automatiquement
  - Défi du jour : la même suite de pièces pour tout le monde, meilleur score du jour
  - Mode Niveaux : 1000 défis (objectif de points, pièces plus grosses, cases pré-remplies), chacun atteignable par un joueur automatique

- **Cube** : faire sortir toutes les flèches dessinées sur les faces d'un cube en 3D, sans qu'elles se bloquent.
  - Glisser pour tourner le cube, pincer (ou + / −) pour zoomer, toucher une flèche pour la lancer ; indice
  - Cube du jour : 10×10, 4 vies, le même pour tout le monde
  - Mode Niveaux : 1000 niveaux de 3×3 à 24×24 par face, 3 vies (difficulté = flèches bloquées au départ, toujours croissante)
  - Difficultés chronométrées avec record : Difficile 9×9 (3 vies), Expert 12×12 (4), Maître 15×15 (5), Légendaire 20×20 (5), Titan 25×25 (6)
  - Cubes toujours solubles (construits pour qu'un ordre de sortie existe)
  - Sur les grands cubes (9×9 et plus), environ un tiers des flèches passent d'une face à l'autre
- **Duo** : remplir la grille de ronds et de carrés, autant de chaque par ligne et par colonne, jamais trois identiques côte à côte ; les signes = et × relient des cases identiques ou opposées.
  - Facile 6×6, Difficile 6×6, Expert 8×8, Maître 10×10
  - Solution unique trouvable sans deviner, grille du jour, indices expliqués, erreurs signalées en direct, chronomètre et records
  - Mode Niveaux : 1000 grilles, 10×10 à partir du 100, déductions de plus en plus longues
- **Fil** : tracer un seul chemin qui relie les numéros dans l'ordre et passe par toutes les cases.
  - Facile 6×6, Moyen 7×7, Difficile 8×8 (murs), Expert 9×9 (une dizaine de numéros, davantage de murs)
  - Solution unique, grille du jour, indices, chronomètre et records
  - Mode Niveaux : 1000 niveaux de 5×5 à 11×11, moins de numéros et plus de murs au fil des niveaux
- **Pixels** : nonogramme (Picross) — noircir les cases d'après les indices des lignes et colonnes pour révéler un dessin.
  - Facile 7×7, Moyen 10×10, Difficile 12×12, Expert 15×15 : difficulté calibrée par l'effort de résolution estimé (≈ ×2 d'un palier au suivant)
  - Mode Niveaux : 1000 grilles de 5×5 à 20×20 (une taille par palier jusqu'au 100, puis 17×17 à 20×20, 35 familles de motifs : `tools/pixels/gen.mjs`), effort de résolution en hausse régulière d'un niveau à l'autre
  - Motifs variés (constellations, mosaïques, reflets, damiers…), tous vérifiés : solution unique trouvable ligne par ligne sans deviner
  - Marquage ×, grille du jour, indices, chronomètre et records
- **Parking** : dans l'esprit de Rush Hour — faire glisser voitures et camions pour faire sortir la voiture rouge.
  - Facile, Moyen, Difficile, Expert (selon le nombre minimal de coups)
  - Note sur 3 étoiles (3 à l'optimum, 2 jusqu'à 50 % de coups en plus), nombre de coups optimal affiché, indice (prochain coup optimal), annulation, chronomètre et records
  - Mode Niveaux : 1000 niveaux, 6×6 (1-100) puis 7×7 et 8×8, de 3 à 64 coups minimum
- **Liens** : dans l'esprit de Flow — relier chaque paire de couleurs sans croiser les tubes, en remplissant toute la grille.
  - Facile 6×6, Moyen 7×7, Difficile 8×8, Expert 10×10
  - Solution unique, grille du jour, indices, chronomètre et records
  - Mode Niveaux : 1000 niveaux de 5×5 à 11×11
- **Sorties** : dans l’esprit de Block Out — faire glisser chaque bloc de couleur jusqu’à une porte de sa couleur sur le bord du plateau ; les blocs ne pivotent pas et une porte trop étroite ne laisse pas passer un bloc trop large.
  - Facile 6×6, Moyen 6×6, Difficile 7×7, Expert 7×7 (selon le nombre de blocs à écarter avant de pouvoir tout sortir), murs à partir de Moyen
  - Grilles générées et résolues hors ligne (`sorties/grilles.js`), grille du jour, toucher un bloc libre le fait sortir
  - Mode Niveaux : 1000 niveaux du 4×4 au 7×7 (7×7 à partir du 101, jusqu'à 13 blocs et 4 murs)
  - Note sur 3 étoiles (3 à l’optimum, 2 jusqu’à +25 % de coups), indice (prochain coup optimal), annulation, chronomètre et records
- **Sudoku** : le classique — remplir la grille pour que chaque ligne, chaque colonne et chaque bloc contienne chaque chiffre une seule fois.
  - Du jour / Libre : 9×9 en Facile (chiffres uniques), Moyen (+ candidat unique), Difficile (+ pointage, paires) et Expert (+ paires/triplets cachés, triplets nus, X-Wing) ; donnés à symétrie centrale, jamais besoin de deviner
  - Grilles générées et vérifiées hors ligne (`sudoku/grilles.js`, 80 par difficulté), variées en jeu par permutation des chiffres, lignes, colonnes et transposition
  - Mode Niveaux : 1 000 niveaux, du 4×4 (1-10) au 6×6 (11-45) puis 9×9 (46-1000), difficulté mesurée par le solveur
  - Pavé de chiffres avec compteur restant, chiffre verrouillable (appui long), mode Notes (poser un chiffre retire le candidat des voisines), surbrillance des cases liées
  - Indice qui explique la technique (dernier chiffre, chiffre caché, case à candidat unique, pointage, paires, X-Wing…), vérification, annulation, chronomètre et records
- **Ponts** : dans l’esprit de Hashiwokakero — relier des îles numérotées par des ponts horizontaux ou verticaux (un ou deux entre deux îles, sans croisement) : le nombre d’une île est le nombre de ponts qui en partent, et toutes les îles doivent former un seul ensemble.
  - Facile 7×7, Moyen 9×9, Difficile 11×11, Expert 13×13 (60 à 64 grilles par difficulté, générées et vérifiées hors ligne : `ponts/grilles.js`, 8 symétries en jeu)
  - Solution unique, trouvable sans deviner : îles saturées, capacité des voisines, groupes qu’on ne doit pas isoler, puis (Expert) hypothèse à un coup
  - Mode Niveaux : 1 000 niveaux de 5×5 à 13×13, difficulté mesurée croissante
  - Glisser d’une île vers sa voisine (ou toucher un pont) pour tracer, doubler puis retirer un pont ; île ambre quand elle est complète, rouge si elle a trop de ponts
  - Indices expliqués (comptés dans le résultat ; le record ne retient que les grilles sans indice), vérification, annulation, grille du jour, chronomètre et records
- **Tubes** : dans l’esprit de Water Sort — verser les doses de couleur d’un tube à l’autre (toutes les doses identiques du sommet partent d’un coup, vers un tube vide ou une dose de même couleur, 4 doses par tube) jusqu’à ce que chaque tube soit vide ou d’une seule couleur.
  - Facile 4 couleurs, Moyen 6, Difficile 8, Expert 10 (toujours 2 tubes vides) ; chaque couleur a aussi un petit symbole (teintes proches, daltonisme)
  - Configurations générées et résolues hors ligne (`tubes/grilles.js`) : solvabilité prouvée et nombre de coups de référence **optimal prouvé** (A* admissible) ; Expert = configurations poussées vers les plus longues
  - Mode Niveaux : 1 000 niveaux de 2 à 10 couleurs, nombre de coups de référence en hausse régulière dans chaque palier
  - Note sur 3 étoiles (3 à la référence, 2 jusqu’à +25 % de coups, un indice limite à 2★), indice qui explique le meilleur coup (solveur embarqué), annulation illimitée, blocage détecté, grille du jour, chronomètre et records
- **Lampes** : dans l’esprit d’Akari (Light Up) — poser des ampoules sur une grille de cases blanches et de murs noirs : une ampoule éclaire sa ligne et sa colonne jusqu’aux murs, toutes les cases blanches doivent être éclairées, deux ampoules ne se voient jamais, et un mur numéroté touche exactement ce nombre d’ampoules.
  - Facile 7×7, Moyen 8×8, Difficile 10×10, Expert 12×12 (64 grilles par difficulté, générées et vérifiées hors ligne : `lampes/grilles.js`, 8 symétries en jeu)
  - Solution unique, trouvable sans deviner : murs saturés et cases à source unique, puis cases qui en verraient deux autres (exclusion par visibilité), puis hypothèse à un coup
  - Mode Niveaux : 1 000 niveaux de 5×5 à 12×12 en paquets de 100 chargés à la demande (`lampes/levels*.js`), difficulté mesurée croissante et lissée
  - Toucher pour poser une ampoule, puis une croix « pas d’ampoule ici », puis effacer ; glisser pour poser (ou effacer) des croix ; cases éclairées teintées, ampoules qui se voient en rouge, nombre ambre quand son mur est servi
  - Indices expliqués en français (les déductions « pas d’ampoule » sont marquées d’une croix ; compté dans le résultat, le record ne retient que les grilles sans indice), vérification, annulation, grille du jour, chronomètre et records- **Tentes** : dans l’esprit de Tents and Trees — planter une tente à côté de chaque arbre (en haut, en bas, à gauche ou à droite), avec autant de tentes que d’arbres, sans que deux tentes se touchent (même en diagonale) et en respectant le nombre de tentes de chaque ligne et de chaque colonne, indiqué en bord de grille.
  - Facile 6×6, Moyen 8×8, Difficile 10×10, Expert 12×12 (70 grilles par difficulté, générées et vérifiées hors ligne : `tentes/grilles.js`, 8 symétries en jeu)
  - Solution unique, trouvable sans deviner : cases sans arbre, totaux des lignes, arbre à une seule place, comptage des places d’une ligne, arbres déjà servis, puis (Expert) hypothèse à un coup
  - Mode Niveaux : 1 000 niveaux de 5×5 à 13×13 chargés par paquets de 100 à la demande (`levels.js`, `levels-2.js` … `levels-10.js`), difficulté mesurée par le solveur et croissante
  - Toucher pour poser herbe puis tente, glisser pour peindre de l’herbe, toucher le nombre d’une ligne complète pour remplir le reste en herbe ; nombres grisés quand la ligne est juste, rouges si elle est dépassée ; tentes rouges si elles se touchent
  - Indices expliqués (comptés dans le résultat ; le record ne retient que les grilles sans indice), vérification, annulation, grille du jour, chronomètre et records- **Mines** : un démineur sans hasard — révéler toutes les cases sans mine, d’après les chiffres qui comptent les mines voisines (diagonales comprises) ; chaque grille est fixée d’avance et se résout par déduction, sans jamais deviner, à partir d’une zone déjà ouverte.
  - Facile 8×8 (10 mines), Moyen 10×10 (18), Difficile 12×12 (30), Expert 14×14 (45) : 64 grilles par difficulté, générées et vérifiées hors ligne (`mines/grilles.js`, 8 symétries en jeu)
  - Solveur logique en trois techniques (comptage simple ; comparaison de deux chiffres voisins — 1-1, 1-2, 1-2-1… ; énumération des placements d’un groupe de chiffres avec décompte des mines restantes), qui mesure la difficulté et sert aux indices
  - Mode Niveaux : 1 000 niveaux de 5×5 à 14×14, difficulté mesurée croissante, rangés par paquets de 100 (`mines/levels-k.js`, chargés à la demande) ; étoiles : 3★ sans erreur ni indice
  - Bouton double Révéler / Drapeau sous la grille, appui long = l’autre action, toucher un chiffre dont les drapeaux sont posés révèle ses voisines ; révéler une mine n’arrête pas la partie : +30 s et une étoile en moins
  - Indices expliqués (comptés dans le résultat ; le record ne retient que les grilles sans erreur ni indice), annulation, grille du jour, chronomètre et records- **Sommes** : un kakuro — remplir les cases blanches avec des chiffres de 1 à 9 pour que chaque suite (ligne ou colonne) atteigne la somme inscrite dans la case noire qui la précède, sans répéter un chiffre dans une suite.
  - Du jour / Libre : Facile 6×6, Moyen 7×7, Difficile 9×9, Expert 10×10 ; solution unique, jamais besoin de deviner
  - Facile : sommes à combinaison unique et croisement de deux suites ; Moyen : + raisonnement sur les candidats de chaque suite ; Difficile / Expert : déductions enchaînées (chiffre obligé, paires, bornes)
  - Grilles générées et vérifiées hors ligne (`sommes/grilles.js`, 60 par difficulté), variées en jeu par transposition et complément (chiffre d → 10−d)
  - Mode Niveaux : 1000 grilles, du 4×4 au 10×10, difficulté mesurée par le solveur et croissante sur toute la longueur ; paquets de 100 chargés à la demande
  - Sélectionner une case affiche ses deux sommes et les combinaisons encore possibles ; pavé de chiffres (chiffres déjà posés dans les suites grisés), mode Notes, conflits signalés en rouge (doublon, somme dépassée, suite pleine fausse)
  - Indice qui explique la déduction (dernière case d’une suite, croisement de combinaisons, candidats, déduction enchaînée), vérification, annulation, chronomètre et records- **Caisses** : dans l’esprit de Sokoban — pousser toutes les caisses sur les cibles ; le personnage pousse une seule caisse à la fois et ne peut jamais tirer.
  - Facile 2 caisses (salle ≤ 7×7), Moyen 3, Difficile 4, Expert 5-6 (salle ≤ 9×9) ; plateau carré, personnage et caisses dessinés sur canvas
  - Niveaux et grilles **créés par le générateur** (jeu à l’envers depuis les cibles, puis solveur A* exact) : solvabilité prouvée et nombre de poussées de référence **minimal prouvé** ; niveaux triviaux (caisses poussées tout droit) et doublons à symétrie près écartés (`caisses/grilles.js`, 72 grilles par difficulté, variées en jeu par les 8 symétries du carré)
  - Mode Niveaux : 1000 niveaux de 1 à 6 caisses (salles de 4×4 à 9×9), difficulté mesurée (poussées, changements de caisse, poussées contre-intuitives, effort du solveur), paquets de 100 chargés à la demande
  - Commandes tactiles : glisser = un pas (maintenu = pas répétés), toucher une case libre = le personnage s’y rend par le plus court chemin, toucher une caisse voisine = la pousser
  - Note sur 3 étoiles (3 au minimum de poussées, 2 jusqu’à +25 %, un indice limite à 2★), impasses (caisse coincée) signalées en rouge, indice qui montre et explique la prochaine poussée (solveur embarqué ≈ 0,3 s) ou annonce une position bloquée, annulation illimitée, chronomètre et records
- **Bus** : dans l’esprit de Bus Fever — faire sortir les véhicules d’un grand parking embouteillé (chacun sort tout droit dans le sens de sa flèche, si sa route est libre jusqu’au bord) vers une gare de 3 places (4 dans les 50 premiers niveaux) ; le passager en tête de file monte dans le premier véhicule de sa couleur, un véhicule plein (4, 6 ou 8 places selon sa longueur) s’en va. Gare pleine sans véhicule pour la tête de file : partie bloquée.
  - Facile 4 couleurs (8×9, ~20 véhicules), Moyen 5 (9×10, ~28), Difficile 6 (10×11, ~34), Expert 7 (10×12, ~40) ; chaque couleur a aussi un petit symbole
  - Grilles générées hors ligne (`bus/grilles.js`, 64 par difficulté, variées en jeu par retournements et permutation des couleurs) : la file de passagers est construite en jouant un ordre de sortie avec les vraies règles, donc toujours soluble ; difficulté mesurée par parties simulées, surtout celles d’un joueur « malin » (il fait sortir le véhicule dont la couleur est demandée le plus tôt dans la file, ou celui qui le bloque) : les grilles retenues sont celles où cette stratégie échoue
  - Mode Niveaux : 1 000 niveaux du 5×5 (4 véhicules, 2 couleurs) au 10×12 (jusqu’à 42 véhicules, 7 couleurs), difficulté croissante (`tools/bus/gen.js`, vérification `tools/bus/check.js`)
  - Garages (case fixe qui bloque le passage ; leurs véhicules sortent un à un dès que la place devant la porte est libre, couleur connue à la sortie), véhicules mystère (couleur cachée tant que la route n’a pas été libre), file en partie cachée (seuls les premiers passagers visibles) ; un véhicule sorti d’un garage peut coincer le parking
  - Niveaux : garages dès le 21, mystères dès le 51, file en partie cachée dès le 101 (14 passagers visibles, puis 6 en fin de parcours) ; Du jour / Libre : 12, 10, 8 et 6 passagers visibles selon la difficulté
  - Plateau à hauteur variable en portrait (le parking prend toute la largeur), carré en paysage
  - Note sur 3 étoiles (3 sans retour en arrière ni indice, 2 jusqu’à deux retours ou indices), indice qui désigne un bon véhicule et explique pourquoi (solveur embarqué), annulation illimitée, grille du jour, chronomètre et records
## Installer sur le téléphone
Ouvrir https://julesberger1-ai.github.io/cogito/ puis :
- **iPhone (Safari)** : Partager → « Sur l'écran d'accueil »
- **Android (Chrome)** : menu ⋮ → « Installer l'application »

## Ajouter un casse-tête
1. Créer un dossier (ex. `sudoku/`) avec son `index.html`.
2. Ajouter une ligne dans `GAMES` de `index.html` (menu).
3. Charger `../cogito.js` dans son `<head>`, appeler `Cogito.win(...)` à la victoire et utiliser `Cogito.day()` pour la grille du jour ; ajouter ses étapes de tutoriel dans `cogito.js`.
4. Ajouter ses 1000 niveaux par paquets de 100 (`levels.js` puis `lv/2.js`… `lv/10.js`, chacun `Cogito.levels.add(k,[…])`, lus après `Cogito.levels.need(n, cb)`) et le mode Niveaux via `Cogito.levels` : onglets `<div class="cg-modes">` (boutons `data-cg="day|lv|free"`, dans cet ordre) juste après le header, barre `Cogito.levels.bar(jeu, #cgLv, n, {info, onPick, onGo})`, étoiles de victoire `Cogito.stars(s)`.
   Un jeu encore à 100 niveaux est listé dans `SHORT` (fonction `Levels()` de `cogito.js`) ; quand ses paquets `lv/2…10` sont prêts, le retirer de `SHORT` et l'ajouter à la liste des paquets à télécharger en fond dans `sw.js`.
5. Ajouter son nom à `NAMES` dans `cogito.js` (ordre de l'accueil).
6. Ajouter ses fichiers à la liste `F` de `sw.js` et changer le numéro de version du cache.
