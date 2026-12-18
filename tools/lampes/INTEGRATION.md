# Lampes (Akari / Light Up) — intégration

Fichiers du jeu : `lampes/index.html`, `lampes/levels.js`, `lampes/levels-2.js` … `lampes/levels-10.js`, `lampes/grilles.js` ; outils : `tools/lampes/{gen,check,lib}.js`.
Rien d’autre n’est modifié. Pas de commit. Ajouter `lampes: 'Lampes'` à l’objet `NAMES` de `cogito.js` (ligne `const NAMES = { rois: 'Rois', … }`) : il sert au titre du sélecteur de niveaux, aux défis du jour et aux statistiques (sans lui, le titre affiche l’identifiant `lampes`).

## 1. Accueil (`index.html` racine)

Entrée `GAMES` :

```js
 {href:'lampes/',name:'Lampes',desc:'Pose des ampoules pour éclairer toutes les cases : deux ampoules ne se voient jamais et chaque mur numéroté touche exactement ce nombre d’ampoules.',art:'lampes',rec:()=>{
   const L=['Facile 7×7','Moyen 8×8','Difficile 10×10','Expert 12×12'];try{for(let i=3;i>=0;i--){const v=+(localStorage.getItem('lampes.best.'+i)||0);if(v)return `Record ${L[i]} : ${Math.floor(v/60)}:${String(v%60).padStart(2,'0')}`}}catch(e){}return ''}},
```

Illustration `ART.lampes` (à ajouter dans l’objet `ART`) : grille 4×4, une ampoule ambre et son faisceau (cases éclairées teintées), deux murs numérotés satisfaits.

```js
lampes:'<svg viewBox="0 0 5 5" aria-hidden="true"><rect width="5" height="5" rx=".5" fill="#161a1f"/><rect x="0.55" y="0.55" width=".9" height=".9" rx=".12" fill="#242b34"/><rect x="1.55" y="0.55" width=".9" height=".9" rx=".12" fill="#4d463c"/><rect x="2.55" y="0.55" width=".9" height=".9" rx=".12" fill="#242b34"/><rect x="3.55" y="0.55" width=".9" height=".9" rx=".12" fill="#242b34"/><rect x="0.55" y="1.55" width=".9" height=".9" rx=".12" fill="#4d463c"/><rect x="1.55" y="1.55" width=".9" height=".9" rx=".12" fill="#4d463c"/><rect x="2.55" y="1.55" width=".9" height=".9" rx=".12" fill="#3a4452"/><rect x="3.55" y="1.55" width=".9" height=".9" rx=".12" fill="#242b34"/><rect x="0.55" y="2.55" width=".9" height=".9" rx=".12" fill="#242b34"/><rect x="1.55" y="2.55" width=".9" height=".9" rx=".12" fill="#4d463c"/><rect x="2.55" y="2.55" width=".9" height=".9" rx=".12" fill="#242b34"/><rect x="3.55" y="2.55" width=".9" height=".9" rx=".12" fill="#242b34"/><rect x="0.55" y="3.55" width=".9" height=".9" rx=".12" fill="#242b34"/><rect x="1.55" y="3.55" width=".9" height=".9" rx=".12" fill="#4d463c"/><rect x="2.55" y="3.55" width=".9" height=".9" rx=".12" fill="#242b34"/><rect x="3.55" y="3.55" width=".9" height=".9" rx=".12" fill="#3a4452"/><circle cx="1.5" cy="1.5" r=".44" fill="#e0a458" opacity=".3"/><circle cx="1.5" cy="1.5" r=".27" fill="#e0a458"/><g font-family="sans-serif" font-weight="700" font-size=".62" text-anchor="middle"><text x="2.5" y="1.72" fill="#e0a458">1</text><text x="3.5" y="3.72" fill="#e0a458">0</text></g></svg>'
```

## 2. Tutoriel (`T.lampes` dans `cogito.js`)

Format de l’objet `T`, 3 étapes dont 2 exercices interactifs (moteur `board()` existant : `g`, `L`, `tg`, `put`, `no`, `ok`). `E`, `PN`, `SUN` existent déjà dans la portée du bloc tutoriel. À placer par exemple juste avant `pixels: [`.
(Testé dans Chrome sans tête sur une copie de `cogito.js` : ouverture au premier affichage, exercice 1 (4 cases), exercice 2 (mauvaise case refusée avec message, puis les 5 ampoules), puis la page « Toutes les règles ».)

```js
    lampes: [
      ['Le principe', 'Placez des ampoules sur les cases vides. Une ampoule éclaire toute sa ligne et toute sa colonne, jusqu’aux murs. Il faut éclairer toutes les cases vides, sans que deux ampoules se voient. Un nombre sur un mur dit combien d’ampoules le touchent, par un côté. Dans le jeu : un toucher pose une ampoule, un deuxième une croix (« pas d’ampoule ici »), un troisième efface.'],
      ['Un mur plein', 'Ce 4 touche quatre cases vides et il lui faut quatre ampoules : une sur chacune. Touchez les quatre cases.',
        { g: ['#.#', '.4.', '#.#'], L: { '.': { f: E }, '#': { f: '#3a4452' }, 4: PN(4) }, tg: [[0, 1], [1, 0], [1, 2], [2, 1]], put: SUN, no: 'Seules les quatre cases autour du 4 portent une ampoule.', ok: 'Oui : quand un mur a autant de cases libres que de nombre, toutes reçoivent une ampoule.' }],
      ['Une vraie grille', 'Le 3 est au bord : il n’a que trois voisines, donc trois ampoules. Le 0 n’en veut aucune à côté de lui. Terminez : touchez les cinq cases qui portent une ampoule, pour que tout soit éclairé.',
        { g: ['.....', '3..#.', '.....', '.#...', '##0.#'], L: { '.': { f: E }, '#': { f: '#3a4452' }, 3: PN(3), 0: PN(0) }, tg: [[0, 0], [1, 1], [1, 4], [2, 0], [3, 3]], put: SUN, no: 'Pas ici : cette ampoule ne servirait à rien, ou verrait une autre ampoule.', ok: 'Bravo : tout est éclairé, aucune ampoule n’en voit une autre, et chaque nombre est respecté.' }]],
```

(La grille de l’étape 3 est le niveau 1 du jeu, à solution unique : les 5 ampoules sont exactement `tg`.)

## 3. README (section « Casse-tête »)

```md
- **Lampes** : dans l’esprit d’Akari (Light Up) — poser des ampoules sur une grille de cases blanches et de murs noirs : une ampoule éclaire sa ligne et sa colonne jusqu’aux murs, toutes les cases blanches doivent être éclairées, deux ampoules ne se voient jamais, et un mur numéroté touche exactement ce nombre d’ampoules.
  - Facile 7×7, Moyen 8×8, Difficile 10×10, Expert 12×12 (64 grilles par difficulté, générées et vérifiées hors ligne : `lampes/grilles.js`, 8 symétries en jeu)
  - Solution unique, trouvable sans deviner : murs saturés et cases à source unique, puis cases qui en verraient deux autres (exclusion par visibilité), puis hypothèse à un coup
  - Mode Niveaux : 1 000 niveaux de 5×5 à 12×12 en paquets de 100 chargés à la demande (`lampes/levels*.js`), difficulté mesurée croissante et lissée
  - Toucher pour poser une ampoule, puis une croix « pas d’ampoule ici », puis effacer ; glisser pour poser (ou effacer) des croix ; cases éclairées teintées, ampoules qui se voient en rouge, nombre ambre quand son mur est servi
  - Indices expliqués en français (les déductions « pas d’ampoule » sont marquées d’une croix ; compté dans le résultat, le record ne retient que les grilles sans indice), vérification, annulation, grille du jour, chronomètre et records
```

## 4. Cache (`sw.js`)

À ajouter à la liste `F` (puis changer le numéro de version `C`) :

```
'./lampes/','./lampes/index.html','./lampes/levels.js','./lampes/grilles.js'
```

Paquets de niveaux chargés à la demande (à part, comme pour les autres jeux à 1 000 niveaux) :

```
'./lampes/levels-2.js','./lampes/levels-3.js','./lampes/levels-4.js','./lampes/levels-5.js','./lampes/levels-6.js','./lampes/levels-7.js','./lampes/levels-8.js','./lampes/levels-9.js','./lampes/levels-10.js'
```

## 5. Tests et limites

- `node tools/lampes/gen.js` régénère `levels.js`, `levels-2…10.js` et `grilles.js` (graines fixes, reproductible ; ≈ 7 min sur une machine peu chargée, un seul processus). `node tools/lampes/check.js` (≈ 5 s) revérifie tout : format, résolution logique par le solveur embarqué, **unicité par recherche exhaustive indépendante** (et même solution que le solveur), absence de doublon (à symétrie près), tailles et difficulté croissantes sur les 1000 niveaux, 64 grilles par difficulté de la réserve et leurs 8 symétries, poids ; il affiche la courbe par dizaine de niveaux et sort en erreur (code 1) si une grille est invalide. Résultat : 1000 niveaux + 4×64 grilles valides ; paquets de 4,5 à 14,7 Ko, `grilles.js` 23,9 Ko.
- Solveur logique embarqué (`<script type="text/plain" id="core">`, extrait par les outils) : niveau 1 murs saturés (4, 0, nombre = cases libres, 3 au bord), case sombre n’ayant qu’une source possible ; niveau 2 exclusion par visibilité sur deux positions (coin/diagonale d’un 1, 2, 3, paires) ; niveau 3 exclusion sur 3 positions ou plus, et hypothèse à un coup dont les conséquences directes mènent à une contradiction ; niveau 4 hypothèse dont les conséquences utilisent aussi les techniques 2-3 (le générateur n’en a pas eu besoin : aucune grille ne l’exige). Difficulté mesurée = nombre d’étapes pondéré (directe 0,8 ; niveau 2 : 4 ; niveau 3 : 8 ou 10 + longueur de la chaîne ; niveau 4 : 16 +…).
- Courbe des niveaux (score moyen par dizaine) : 1-10 ≈ 3,9 (niveaux 1-20 : technique 1 seule, 5×5) ; ≈ 100 : 13,7 (7×7) ; ≈ 300 : 34,8 (8×8) ; ≈ 600 : 74 (10×10) ; 850-1000 : 126 → 200 (11×11 puis 12×12, hypothèses nombreuses). Tailles : 5×5 (1-24), 6×6 (25-70), 7×7 (71-140), 8×8 (141-300), 9×9 (301-450), 10×10 (451-650), 11×11 (651-850), 12×12 (851-1000). 14×14 non retenu (cases de 20 px à 320 px de large).
- Réserve : Facile = 7×7 niveau mesuré 1-2 ; Moyen = 8×8 niveau 2-3 ; Difficile = 10×10 niveau 3 ; Expert = 12×12 niveau 3, scores 110-217.
- Simulation hors navigateur : sur 506 grilles (niveaux et réserve), on applique les indices un par un jusqu’au bout exactement comme le jeu (marquage des croix déduites, pose des ampoules) : toujours terminé, jamais d’ampoule ni de croix contraire à la solution ; un indice demande au plus 20 ms.
- Chrome sans tête (Playwright, 390×844 tactile, service worker bloqué) : aucune erreur console propre au jeu ; les 3 modes ; niveau 1 puis niveau 100 → 101 (chargement du paquet 2 à la demande) et niveau 1000 joués jusqu’à l’écran de victoire (message de fin « 1 000 niveaux ») ; rejet simulé de `levels-3.js` (route en échec) : message « Ces niveaux n’ont pas pu être chargés… », pas d’erreur, nouvel essai au toucher de la barre de niveau qui réussit ; garde contre les courses (niveau 401 lent, bascule vers 400 : le résultat périmé est ignoré) ; toucher (ampoule → croix → vide), glisser pour poser puis effacer des croix (pas de défilement de page), annuler, Effacer, Vérifier, indices (6 types d’explication, surbrillance, croix posées automatiquement, ampoule/croix fausse signalée) ; parties complètes jouées à coups d’indices en Difficile et Expert ; reprise après rechargement (Libre) ; double toucher « Libre » ; paysage 844×390 (plateau entier à droite) ; 320×568 (aucun débordement, 12×12 lisible) ; thème clair vérifié sur capture.
- Limites : en 12×12 les cases font environ 28 px à 390 px de large (24 px à 320 px), sous les 44 px recommandés, comme Sudoku — la précision du toucher reste correcte sur capture mais pas testée au doigt ; l’erreur console « Failed to load resource » en sandbox vient de la police Google (`cogito.js`), pas du jeu ; à 320 px la barre de niveau de `cogito.js` coupe « /1000 » avec l’étoile (comportement commun aux jeux) ; la technique de niveau 4 est implémentée (hints/solveur) mais aucune grille ne l’exige ; le tutoriel n’est pas branché (testé sur une copie de `cogito.js`).
