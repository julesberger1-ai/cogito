# Intégration du jeu « Caisses » (id `caisses`, Sokoban)

Fichiers du jeu : `caisses/index.html`, `caisses/levels.js` (niveaux 1-100), `caisses/lv/2.js … lv/10.js` (niveaux 101-1000, chargés à la demande), `caisses/grilles.js` (réserve Du jour/Libre) ; outils : `tools/caisses/{gen,collect,lib,check}.js`.
Aucun autre fichier du dépôt n’a été modifié.

**Rangement des paquets** : le brief parlait de `levels-k.js` + `window.LEVELS_N`, mais `cogito.js` a entre-temps adopté `<jeu>/lv/k.js` + `Cogito.levels.add(k,[…])` (le rangement `levels-k.js` y est noté « transitoire »). Caisses suit donc le nouveau rangement : `levels.js` ne définit **pas** `LEVELS_N` (le total est 1000 par défaut), et les 9 paquets sont dans `caisses/lv/`.

## 1. Accueil (`index.html` racine)

À ajouter à la fin du tableau `GAMES` :

```js
 {href:'caisses/',name:'Caisses',desc:'Pousse les caisses sur les cibles, mais sans jamais pouvoir les tirer : un faux pas et c’est bloqué.',art:'caisses',rec:()=>{
   const L=['Facile','Moyen','Difficile','Expert'];try{for(let i=3;i>=0;i--){const v=+(localStorage.getItem('caisses.best.'+i)||0);if(v)return `Record ${L[i]} : ${Math.floor(v/60)}:${String(v%60).padStart(2,'0')}`}}catch(e){}return ''}},
```

Illustration, à ajouter dans l’objet `ART` (après `tubes`, en pensant à la virgule) :

```js
 caisses:(()=>{const WL=['#####','#...#','.....','.#.#.','#####'];
  let s='<svg viewBox="0 0 5 5" aria-hidden="true"><rect width="5" height="5" rx=".45" fill="#161a1f"/>';
  for(let r=0;r<5;r++)for(let c=0;c<5;c++)s+=`<rect x="${c+.07}" y="${r+.07}" width=".86" height=".86" rx=".16" fill="${WL[r][c]==='#'?'#313a45':'#242b34'}"/>`;
  s+='<circle cx="3.5" cy="2.5" r=".3" fill="none" stroke="#e0a458" stroke-width=".11"/>'
   +'<rect x="2.18" y="2.18" width=".64" height=".64" rx=".1" fill="#d8c59a"/><path d="M2.36 2.36l.28.28m0-.28l-.28.28" stroke="#161a1f" stroke-opacity=".3" stroke-width=".07" stroke-linecap="round"/>'
   +'<circle cx="1.5" cy="2.5" r=".33" fill="#e6e8eb"/><circle cx="1.52" cy="2.42" r=".05" fill="#161a1f"/><circle cx="1.52" cy="2.6" r=".05" fill="#161a1f"/>';
  return s+'</svg>'})(),
```

Autres endroits qui listent les jeux (hors de mon périmètre, à compléter par l’intégrateur) :
- `index.html` racine : tableau `G` des défis du jour → `['caisses','Caisses']` ;
- `cogito.js` : `Cogito.NAMES` → `caisses: 'Caisses'` (titre du sélecteur de niveaux, défi du jour suivant), et le tutoriel (§2) ;
- `sw.js` : voir §4 (le jeu est dans la liste des jeux à 1000 niveaux `LVF`).

## 2. Tutoriel (`cogito.js`, objet `T`)

4 étapes dont 2 exercices interactifs (`tg`/`put`), testés avec le moteur `board()` existant (copie de `cogito.js` servie en mémoire : aucun changement du moteur) :

```js
    caisses: [
      ['Le principe', 'Poussez chaque caisse sur une cible (un anneau ambre). Le personnage pousse une seule caisse à la fois et ne peut jamais tirer : réfléchissez avant de pousser.'],
      ['Pousser', 'Le personnage (le rond blanc) pousse la caisse vers la droite, jusqu’à la cible. Touchez les deux cases que la caisse va occuper : la dernière est la cible.',
        { g: ['P$.o'], L: { P: { f: '#2c343e', x: '●', c: '#e6e8eb' }, $: { f: '#d8c59a', x: '▣', c: '#1c2127' }, o: { f: E, x: '◎', c: GOLD }, '.': { f: E } }, tg: [[0, 2], [0, 3]], put: { f: '#d8c59a', x: '▣', c: '#1c2127' }, no: 'Pas là : la caisse avance tout droit, dans le sens de la poussée.', ok: 'Voilà : deux poussées, et le personnage suit derrière la caisse. Il lui faut toujours de la place de l’autre côté pour pousser.' }],
      ['Les coins', 'Une de ces deux caisses est déjà perdue : elle ne pourra plus jamais bouger. Laquelle ? Touchez-la.',
        { g: ['#####', '#$..#', '#..$#', '#.o.#', '#####'], L: { '#': { f: '#313a45' }, $: { f: '#d8c59a', x: '▣', c: '#1c2127' }, o: { f: E, x: '◎', c: GOLD }, '.': { f: E } }, tg: [[1, 1]], put: { f: '#8a4a44', x: '✕', c: '#e6e8eb' }, no: 'Celle-ci peut encore être poussée vers la cible : cherchez celle qui n’a plus aucune issue.', noF: 'Touchez une caisse.', ok: 'Oui : coincée dans un coin, elle ne peut plus quitter le mur, et ce coin n’est pas une cible. Dans le jeu, une telle caisse devient rouge : touchez « Annuler ».' }],
      ['Dans le jeu', 'Glissez le doigt sur le plateau pour avancer (maintenez pour répéter), ou touchez une case libre pour y aller ; toucher une caisse voisine la pousse. Le nombre minimal de poussées est affiché : 3 étoiles si vous l’atteignez, 2 jusqu’à 25 % de plus. « Indice » montre la prochaine poussée (2 étoiles au plus).']
    ],
```

Le jeu respecte `Cogito.tutoOpen` / `cogito:tuto` (chrono en pause) ; la clé `cogito.tuto2.caisses` est posée à la fermeture.

## 3. README

```md
- **Caisses** : dans l’esprit de Sokoban — pousser toutes les caisses sur les cibles ; le personnage pousse une seule caisse à la fois et ne peut jamais tirer.
  - Facile 2 caisses (salle ≤ 7×7), Moyen 3, Difficile 4, Expert 5-6 (salle ≤ 9×9) ; plateau carré, personnage et caisses dessinés sur canvas
  - Niveaux et grilles **créés par le générateur** (jeu à l’envers depuis les cibles, puis solveur A* exact) : solvabilité prouvée et nombre de poussées de référence **minimal prouvé** ; niveaux triviaux (caisses poussées tout droit) et doublons à symétrie près écartés (`caisses/grilles.js`, 72 grilles par difficulté, variées en jeu par les 8 symétries du carré)
  - Mode Niveaux : 1000 niveaux de 1 à 6 caisses (salles de 4×4 à 9×9), difficulté mesurée (poussées, changements de caisse, poussées contre-intuitives, effort du solveur), paquets de 100 chargés à la demande
  - Commandes tactiles : glisser = un pas (maintenu = pas répétés), toucher une case libre = le personnage s’y rend par le plus court chemin, toucher une caisse voisine = la pousser
  - Note sur 3 étoiles (3 au minimum de poussées, 2 jusqu’à +25 %, un indice limite à 2★), impasses (caisse coincée) signalées en rouge, indice qui montre et explique la prochaine poussée (solveur embarqué ≈ 0,3 s) ou annonce une position bloquée, annulation illimitée, chronomètre et records
```

## 4. Cache hors-ligne (`sw.js`)

Ajouter à la liste `F` (et incrémenter `C`) :

```
'./caisses/','./caisses/index.html','./caisses/levels.js','./caisses/grilles.js'
```

Les 9 paquets `caisses/lv/2.js … lv/10.js` ne sont **pas** préchargés à l’installation : ils sont servis par le cache à part `LV` à la demande. Ajouter `'caisses'` à la liste des jeux de `LVF` (`['rois','blocs',…,'sudoku','caisses']`) pour qu’ils soient téléchargés en fond quand la page est calme.

## 5. Tests effectués et limites

- `node tools/caisses/check.js` (≈ 30 s) : 1000 niveaux + 288 grilles (4 × 72) re-résolus avec le solveur du jeu : format, un seul joueur, autant de caisses que de cibles (1 à 6), sol connexe, salle ≤ 10×10, **nombre de poussées annoncé = minimum trouvé par A\*** pour les 1288 positions, solution rejouée par une simulation indépendante (le joueur doit pouvoir se placer derrière chaque caisse), aucun doublon à symétrie près (niveaux et réserve confondus), réserve ≥ 60 par difficulté avec le bon nombre de caisses et la bonne taille, poids (paquets 4-9 Ko, `grilles.js` 20 Ko), progression (courbe par dizaine ci-dessous). Sortie en erreur au moindre problème.
- Génération : `node tools/caisses/gen.js` (déterministe, graine fixe, un seul processus ; ≈ 14 min sur la machine partagée, ≈ 8 min de CPU) : `collect.js` fabrique ≈ 4 700 candidats (salle aléatoire par union de rectangles, cibles en amas, exploration à l’envers en faisceau depuis les cibles, 8 départs profonds résolus exactement) ; `gen.js` mesure, écarte les triviaux, puis attribue à chaque niveau n le candidat dont la difficulté est la plus proche d’une droite (14 → 138) avec le nombre de caisses attendu (1 → 6) et une taille de salle plafonnée par palier (4×4 jusqu’au niveau 10, 5×5 jusqu’à 30, 6×6 jusqu’à 70, 7×7 jusqu’à 160, 8×8 jusqu’à 300, 9×9 ensuite). `CAISSES_SAVE=f.json` / `CAISSES_CACHE=f.json` enregistrent / réutilisent le lot de candidats (régénération des fichiers en 1 s).
- Courbe obtenue (moyenne par dizaine) : niveau 1 : 1 caisse, 4×4, 2 poussées ; 100 : 2 caisses ≈ 5 poussées ; 300 : 3 caisses ≈ 12 ; 600 : 4 caisses ≈ 22 ; 850 : 5-6 caisses ≈ 27 ; 1000 : 6 caisses, 28-50 poussées (difficulté mesurée 15 → 145, croissante dans chaque dizaine puis d’une dizaine à la suivante à 5 % près).
- Chrome sans tête (Playwright, 390×844 tactile, `service_workers='block'` quand utile) : aucune erreur console (hors police Google) ; Du jour (résolution complète par script en jouant la solution optimale, victoire « n poussées (référence n) », record), Libre (reprise exacte après rechargement, second toucher « Libre »), Niveaux 1 → 2 (« Niveau suivant »), niveau 101 (chargement du paquet 2) et niveau 1000 (message de fin, pas de bouton suivant, « 1 000 niveaux »), rejet simulé de `lv/3.js` (message « Ces niveaux n’ont pas pu être chargés… », pas d’exception, nouvel essai réussi au toucher suivant de la barre), annuler (groupes de pas / une poussée), recommencer puis annuler, indice (≈ 0,2-0,4 s, y compris aux niveaux 900-1000 et depuis des positions écartées, « position bloquée » détectée en < 0,6 s), caisse coincée en rouge + message, glisser tactile réel (CDP : 1 pas par cellule, pas répétés en maintenant), toucher une case = déplacement, toucher une caisse voisine = poussée, archive `?d=20261201` identique à deux chargements, 320×568 (aucun débordement), 844×390 (plateau carré entier à droite, commandes à gauche), thème clair (plateau resté sombre), tutoriel (copie de `cogito.js` en mémoire).
- Limites : 3 boutons d’outils au lieu de 4 (Annuler, Recommencer, Indice : pas de « Vérifier » pertinent) sur une grille de 3 colonnes ; pas de « solution unique » (sans objet ici) ; la difficulté est une mesure du solveur (nombre de poussées, changements de caisse, effort), pas un test humain — les niveaux les plus durs (6 caisses, 28-50 poussées) sont des Sokoban de difficulté moyenne, pas des casse-tête d’expert ; les plus longues solutions optimales que le générateur sache prouver en temps raisonnable (≤ 40 000 nœuds A*) plafonnent vers 50 poussées ; un niveau déjà réussi peut être rejoué (comme dans Duo), le meilleur nombre d’étoiles est conservé ; l’indice en position écartée utilise une recherche pondérée (≤ 1,9 s au pire) : la poussée indiquée est bonne mais pas toujours optimale ; si l’indice annonce une position bloquée il n’est pas compté ; la reprise en mode Libre/Du jour rejoue la suite de déplacements enregistrée (`caisses.p.*`).
