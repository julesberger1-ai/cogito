# Intégration du jeu Sudoku (id `sudoku`)

> **Mise à jour : le jeu compte désormais 1 000 niveaux (`sudoku/levels.js` + `levels-2.js … levels-10.js`) et les limites listées en §5 ont été traitées. Voir `NOTES.md` (liste des fichiers à mettre en cache, courbe, limites actuelles). Le reste de ce document (accueil, tutoriel, README) reste valable, sauf « 100 niveaux ».**

Fichiers du jeu : `sudoku/index.html`, `sudoku/levels.js`, `sudoku/grilles.js`. Outils : `tools/sudoku/{gen,check,lib}.js`.
`Cogito.NAMES` connaît déjà `sudoku` ; aucune modification de `cogito.js` n’est nécessaire hors tutoriel.

## 1. Accueil (`index.html` racine)

Entrée à ajouter dans `GAMES` :

```js
 {href:'sudoku/',name:'Sudoku',desc:'Remplis la grille : chaque chiffre une seule fois par ligne, colonne et bloc. Notes, indices qui expliquent, du 4×4 au 9×9.',art:'sudoku',rec:()=>{
   const L=['Facile','Moyen','Difficile','Expert'];try{for(let i=3;i>=0;i--){const v=+(localStorage.getItem('sudoku.best.'+i)||0);if(v)return `Record ${L[i]} : ${Math.floor(v/60)}:${String(v%60).padStart(2,'0')}`}}catch(e){}return ''}}
```

Illustration, à ajouter dans l’objet `ART` (même forme que `soleils`) :

```js
sudoku:(()=>{const G=['1.3.','.4.2','2.4.','.3.1'],S=.95,P=.99,B=.1,O=(5-(4*S+3*.04+B))/2;
  let s='<svg viewBox="0 0 5 5" aria-hidden="true"><rect width="5" height="5" rx=".45" fill="#161a1f"/>';
  G.forEach((row,r)=>[...row].forEach((ch,c)=>{const x=O+c*P+(c>1?B:0),y=O+r*P+(r>1?B:0);
    s+=`<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${S}" height="${S}" rx=".14" fill="${ch==='.'?'#242b34':'#2c343e'}"/>`;
    if(ch!=='.')s+=`<text x="${(x+S/2).toFixed(2)}" y="${(y+S/2+.01).toFixed(2)}" font-size=".72" font-weight="700" font-family="Inter,system-ui,sans-serif" text-anchor="middle" dominant-baseline="central" fill="#e6e8eb">${ch}</text>`}));
  const x=O+1*P,y=O;
  return s+`<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${S}" height="${S}" rx=".14" fill="#242b34"/><text x="${(x+S/2).toFixed(2)}" y="${(y+S/2+.01).toFixed(2)}" font-size=".72" font-weight="700" font-family="Inter,system-ui,sans-serif" text-anchor="middle" dominant-baseline="central" fill="#e0a458">2</text></svg>`})()
```

## 2. Tutoriel (`cogito.js`, objet `T`)

À insérer dans `T` (par ex. avant `fil:`). Le moteur `board()` suffit : exercices « toucher la bonne case » (`tg` + `put`). L’aide `SD` est à ajouter à côté de `SUN`/`MOON` (constantes de l’IIFE des tutoriels, qui utilise déjà `E` et `GOLD`) :

```js
  const SD = n => ({ f: '#2c343e', x: String(n), c: '#e6e8eb' });
```

```js
    sudoku: [
      ['Le principe', 'Remplissez la grille : chaque ligne, chaque colonne et chaque bloc (le cadre épais) contient chaque chiffre une seule fois. Ici la grille est petite, de 1 à 4 ; la vraie grille va de 1 à 9.'],
      ['Le chiffre manquant', 'Le bloc en haut à gauche contient déjà 1, 2 et 3. Il lui manque le 4 : touchez la case vide de ce bloc pour l’y poser.',
        { g: ['12..', '3...', '....', '....'], L: { 1: SD(1), 2: SD(2), 3: SD(3), '.': { f: E } }, tg: [[1, 1]], put: { f: '#2c343e', x: '4', c: GOLD }, no: 'Pas celle-ci : cherchez la case vide du bloc en haut à gauche.', ok: 'Oui : un bloc contient chaque chiffre une fois, et il manquait le 4.' }],
      ['Une seule place possible', 'Où peut aller le 1 dans la dernière ligne ? Il est déjà dans trois des quatre colonnes : une seule case reste possible. Touchez-la.',
        { g: ['.1..', '...1', '1...', '....'], L: { 1: SD(1), '.': { f: E } }, tg: [[3, 2]], put: { f: '#2c343e', x: '1', c: GOLD }, no: 'Non : le 1 est déjà dans la colonne de cette case. Cherchez la colonne qui n’en a pas.', ok: 'Exact : c’est la technique du « chiffre caché », la plus utile au Sudoku.' }],
      ['Dans le jeu', 'Touchez une case, puis un chiffre. Maintenez un chiffre appuyé pour le garder actif et remplir plusieurs cases. Le crayon « Notes » sert à noter les chiffres possibles ; « Indice » explique la prochaine déduction (il est compté dans votre résultat).']
    ],
```

Le jeu met son chrono en pause pendant le tutoriel (`Cogito.tutoOpen` / évènement `cogito:tuto`). Pour les tests, `localStorage['cogito.tuto2.sudoku']='1'` l’évite.

## 3. README

```md
- **Sudoku** : le classique — remplir la grille pour que chaque ligne, chaque colonne et chaque bloc contienne chaque chiffre une seule fois.
  - Du jour / Libre : 9×9 en Facile (chiffres uniques), Moyen (+ candidat unique), Difficile (+ pointage, paires) et Expert (+ paires/triplets cachés, triplets nus, X-Wing) ; donnés à symétrie centrale, jamais besoin de deviner
  - Grilles générées et vérifiées hors ligne (`sudoku/grilles.js`, 80 par difficulté), variées en jeu par permutation des chiffres, lignes, colonnes et transposition
  - Mode Niveaux : 100 niveaux, du 4×4 (1-8) au 6×6 (9-22) puis 9×9 (23-100), difficulté mesurée par le solveur
  - Pavé de chiffres avec compteur restant, chiffre verrouillable (appui long), mode Notes (poser un chiffre retire le candidat des voisines), surbrillance des cases liées
  - Indice qui explique la technique (dernier chiffre, chiffre caché, case à candidat unique, pointage, paires, X-Wing…), vérification, annulation, chronomètre et records
```

## 4. Cache hors ligne (`sw.js`)

À ajouter à la liste `F` (et incrémenter la version du cache) :

```
'./sudoku/','./sudoku/index.html','./sudoku/levels.js','./sudoku/grilles.js'
```

## 5. Tests effectués et limites

Tests :
- `node tools/sudoku/check.js` : 100 niveaux (8 en 4×4, 14 en 6×6, 78 en 9×9) et 4×80 grilles du POOL : solution unique (solveur par essais), résolution logique complète sans deviner, solution identique, niveau mesuré conforme (Facile ≥ 36 donnés, Moyen 30-34, Difficile/Expert exigeant au moins une technique de leur niveau), symétrie centrale, absence de doublon, transformations du jeu (échantillon) conservant unicité et difficulté, difficulté non décroissante dans chaque taille, poids 34 Ko. Sortie en erreur au moindre défaut.
- Chrome sans tête (Playwright, 390×844 tactile, 844×390, 320×568, 360×640, thème clair) : aucune erreur console du jeu ; les 3 modes ; pose/annulation (un seul « Annuler » rétablit chiffre + notes voisines) ; notes ; chiffre verrouillé (appui long) ; case donnée protégée ; conflit rouge différé ; Vérifier ; Libre armé (2e toucher) ; reprise après rechargement (Libre) ; Du jour stable ; victoire par script (Facile, avec record) ; niveaux 1, 9, 23, 76, 84, 99, 100 résolus uniquement en suivant « Indice » jusqu’à l’écran de victoire ; les 78 niveaux 9×9 parcourus en entier par les indices (toutes les techniques : candidat caché, unique, pointage, réduction, paire, triplet, paire cachée, X-Wing) sans indice faux ni blocage ; tutoriel proposé ci-dessus rejoué avec une copie patchée de `cogito.js`.
- Paysage : le plateau est entier à droite (`#wrap`), pavé et outils à gauche ; 320 px : rien ne déborde.

Limites connues :
- Niveaux 4×4 et 6×6 : uniquement des techniques de niveau 1 (ils servent d’initiation) ; la difficulté monte par la baisse du nombre de donnés.
- Les niveaux 43-61 (Moyen) ont des scores très proches : la progression y est lente (surtout le nombre de cases à déduire).
- Un indice sur une élimination demande plusieurs appuis pour atteindre la case qui en découle (chaque appui compte comme un indice).
- Les candidats des indices sont recalculés à partir des seuls chiffres posés : les notes du joueur ne sont pas lues.
- Les mini-notes des cases 9×9 sont petites (~11 px) sur un écran de 320 px ; unités `cqh` (Safari ≥ 16, Chrome ≥ 105).
- Pas de saisie par glisser ; clavier physique : chiffres et Retour arrière seulement.
