# Intégration du jeu Sommes (Kakuro, id `sommes`)

Fichiers du jeu : `sommes/index.html`, `sommes/levels.js` (niveaux 1-100, `LEVELS_N=1000`), `sommes/levels-2.js` … `sommes/levels-10.js` (paquets de 100, chargés à la demande par `Cogito.levels.need`), `sommes/grilles.js` (`window.POOL`). Outils : `tools/sommes/{gen,check,lib}.js` (`lib.js` extrait le solveur du bloc `<script type="text/plain" id="core">` de `sommes/index.html`).

## 1. Accueil (`index.html` racine) et `cogito.js`

Dans `cogito.js`, ajouter `sommes: 'Sommes'` à l’objet `NAMES` (titre du sélecteur de niveaux et des victoires). Aucune entrée dans `SHORT` : le jeu a 1000 niveaux.

Entrée à ajouter dans `GAMES` :

```js
 {href:'sommes/',name:'Sommes',desc:'Remplis les cases de chiffres de 1 à 9 pour que chaque suite atteigne la somme indiquée, sans répéter un chiffre. Combinaisons possibles affichées, notes, indices qui expliquent, du 4×4 au 10×10.',art:'sommes',rec:()=>{
   const L=['Facile 6×6','Moyen 7×7','Difficile 9×9','Expert 10×10'];try{for(let i=3;i>=0;i--){const v=+(localStorage.getItem('sommes.best.'+i)||0);if(v)return `Record ${L[i]} : ${Math.floor(v/60)}:${String(v%60).padStart(2,'0')}`}}catch(e){}return ''}},
```

Illustration, à ajouter dans l’objet `ART` (mini-kakuro 3×3 : case noire à diagonale avec ses deux sommes, deux chiffres dont un en ambre) :

```js
 sommes:(()=>{const S=1.3,P=1.4,O=.45,T='font-family="Inter,system-ui,sans-serif" font-weight="700"';
  let s='<svg viewBox="0 0 5 5" aria-hidden="true"><rect width="5" height="5" rx=".45" fill="#161a1f"/>';
  for(let r=0;r<3;r++)for(let c=0;c<3;c++){const x=O+c*P,y=O+r*P;
    if(r+c===0)s+=`<rect x="${x}" y="${y}" width="${S}" height="${S}" rx=".16" fill="#2c343e"/><path d="M${x+.08} ${y+.08}L${x+S-.08} ${y+S-.08}" stroke="#7d8793" stroke-width=".07" stroke-linecap="round"/><text x="${x+.16}" y="${y+S-.14}" font-size=".4" ${T} fill="#e6e8eb">7</text><text x="${x+S-.14}" y="${y+.42}" font-size=".4" ${T} fill="#e6e8eb" text-anchor="end">4</text>`;
    else s+=`<rect x="${x}" y="${y}" width="${S}" height="${S}" rx=".16" fill="#242b34"/>`}
  const t=(r,c,n,f)=>`<text x="${(O+c*P+S/2).toFixed(2)}" y="${(O+r*P+S/2+.03).toFixed(2)}" font-size=".85" ${T} text-anchor="middle" dominant-baseline="central" fill="${f}">${n}</text>`;
  return s+t(0,1,1,'#e6e8eb')+t(0,2,3,'#e0a458')+'</svg>'})()
```

## 2. Tutoriel (`cogito.js`, objet `T`)

À insérer dans `T` (par ex. avant `sudoku:`). Le moteur `board()` suffit : les sommes sont passées en `rc` (à gauche) et `cc` (en haut) ; exercices « toucher les bonnes cases » (`tg` + `put`). `E` et `GOLD` existent déjà dans l’IIFE des tutoriels.

```js
    sommes: [
      ['Le principe', 'Remplissez les cases blanches avec des chiffres de 1 à 9. Les nombres sur les bords sont des sommes : chaque suite de cases, en ligne (→) ou en colonne (↓), doit les atteindre. Dans une même suite, un chiffre ne se répète jamais.'],
      ['Une seule combinaison', 'Deux cases qui font 4 ne peuvent être que 1 + 3 (2 + 2 répéterait le 2) ; deux cases qui font 3, que 1 + 2. La case en haut à gauche est dans une suite qui fait 4 et dans une suite qui fait 3 : seul le 1 est commun. Même raisonnement en bas à droite. Touchez ces deux cases.',
        { g: ['..', '..'], L: { '.': { f: E } }, rc: ['→ 4', '→ 3'], cc: ['↓ 3', '↓ 4'], tg: [[0, 0], [1, 1]], put: { f: '#2c343e', x: '1', c: GOLD }, no: 'Pas celle-ci : elle peut encore prendre deux chiffres. Cherchez les deux cases où un seul chiffre est possible.', ok: 'Oui : 1 est le seul chiffre commun aux deux combinaisons. C’est la déduction de base.' }],
      ['Le reste par soustraction', 'Le 1 est posé. Dans la ligne du haut, la somme est 4 : quel chiffre manque pour compléter ? Touchez la case et posez-le.',
        { g: ['1.', '.1'], L: { 1: { f: '#2c343e', x: '1', c: '#e6e8eb' }, '.': { f: E } }, rc: ['→ 4', '→ 3'], cc: ['↓ 3', '↓ 4'], tg: [[0, 1]], put: { f: '#2c343e', x: '3', c: GOLD }, no: 'Pas celle-ci : regardez la ligne du haut (somme 4).', noF: 'Cette case est déjà remplie.', ok: 'Oui : 4 − 1 = 3. Et en bas à gauche, 3 − 1 = 2 : la grille est finie.' }],
      ['Dans le jeu', 'Touchez une case blanche : ses deux suites s’éclairent et les combinaisons encore possibles s’affichent sous la grille. Touchez un chiffre pour le poser ; le crayon « Notes » sert à noter les candidats. Un doublon ou une somme dépassée passe en rouge. « Indice » explique la prochaine déduction (il est compté dans votre résultat).']
    ],
```

Le jeu met son chrono en pause pendant le tutoriel (`Cogito.tutoOpen` / évènement `cogito:tuto`). Pour les tests, `localStorage['cogito.tuto2.sommes']='1'` l’évite.

## 3. README

```md
- **Sommes** : un kakuro — remplir les cases blanches avec des chiffres de 1 à 9 pour que chaque suite (ligne ou colonne) atteigne la somme inscrite dans la case noire qui la précède, sans répéter un chiffre dans une suite.
  - Du jour / Libre : Facile 6×6, Moyen 7×7, Difficile 9×9, Expert 10×10 ; solution unique, jamais besoin de deviner
  - Facile : sommes à combinaison unique et croisement de deux suites ; Moyen : + raisonnement sur les candidats de chaque suite ; Difficile / Expert : déductions enchaînées (chiffre obligé, paires, bornes)
  - Grilles générées et vérifiées hors ligne (`sommes/grilles.js`, 60 par difficulté), variées en jeu par transposition et complément (chiffre d → 10−d)
  - Mode Niveaux : 1000 grilles, du 4×4 au 10×10, difficulté mesurée par le solveur et croissante sur toute la longueur ; paquets de 100 chargés à la demande
  - Sélectionner une case affiche ses deux sommes et les combinaisons encore possibles ; pavé de chiffres (chiffres déjà posés dans les suites grisés), mode Notes, conflits signalés en rouge (doublon, somme dépassée, suite pleine fausse)
  - Indice qui explique la déduction (dernière case d’une suite, croisement de combinaisons, candidats, déduction enchaînée), vérification, annulation, chronomètre et records
```

## 4. Cache hors ligne (`sw.js`)

À ajouter à la liste `F` (et incrémenter la version du cache) :

```
'./sommes/','./sommes/index.html','./sommes/levels.js','./sommes/grilles.js'
```

Paquets de niveaux à part (ils ne sont pas préchargés à l’installation ; chargés à la demande, et en fond par `lvSync`) : `./sommes/levels-2.js`, `./sommes/levels-3.js`, `./sommes/levels-4.js`, `./sommes/levels-5.js`, `./sommes/levels-6.js`, `./sommes/levels-7.js`, `./sommes/levels-8.js`, `./sommes/levels-9.js`, `./sommes/levels-10.js`.
Attention : dans le `sw.js` actuel, `isLv` et `LVF` visent des chemins `<jeu>/lv/k.js` ; les paquets de ce jeu s’appellent `sommes/levels-k.js` (convention de la consigne commune) : adapter l’expression régulière (`/\/(?:lv\/|levels-)\d+\.js$/`) et la liste `LVF` si l’on veut le même traitement (cache à part, synchronisation en fond).

## 5. Tests effectués et limites

Tests :
- `node tools/sommes/check.js` : 1000 niveaux et 4×60 grilles du POOL rechargés depuis les fichiers : format, structure (suites de 2 à 9 cases, sommes possibles), solution unique (deux solveurs indépendants concordants), résolution logique complète sans deviner, solution retrouvée, tailles par palier (4×4 : 1-6, 5×5 : 7-30, 6×6 : 31-130, 7×7 : 131-330, 8×8 : 331-520, 9×9 : 521-760, 10×10 : 761-1000), niveaux 1-20 de technique 1 seule, score croissant dans chaque taille et par dizaine (tolérance 2 points) et par centaine, aucun doublon à symétrie près (niveaux et POOL confondus), niveaux mesurés des POOL (Facile : technique 1 ; Moyen : 2 ; Difficile : 2 ou 3 ; Expert : 3, au moins 3 chiffres de niveau 3), symétries du jeu (transposition, complément) conservant unicité, niveau et score, poids (paquets ≤ 16 Ko, `grilles.js` 25 Ko). Affiche la courbe par dizaine ; `--all` donne une ligne par niveau. Sortie en erreur au moindre défaut.
- `node tools/sommes/gen.js` rejoue la génération complète (graines fixes, ~11 min) et reproduit les fichiers à l’identique (`SOMMES_CACHE=<fichier>` met les sacs de grilles en cache pour réessayer le choix des niveaux en une seconde ; `SOMMES_OUT=<dossier>` change le dossier de sortie).
- Chrome sans tête (Playwright, 390×844 tactile, 844×390, 320×568, 360×640) : aucune erreur console du jeu (seule l’erreur réseau de la police Google, hors ligne dans l’environnement de test, comme pour les autres jeux) ; les 3 modes ; sélection avec combinaisons, pose, annulation, notes, effacement, Vérifier ; conflits rouges après 900 ms (doublon, somme dépassée) ; Libre armé (2e toucher) ; reprise après rechargement ; Du jour stable ; victoire par script (Du jour, niveau 101 en 3★, niveau 1000 avec message de fin) ; paquet `levels-3.js` bloqué (route en échec) : message « Ces niveaux n’ont pas pu être chargés… », pas d’erreur JavaScript, nouvel essai réussi au toucher suivant de la barre ; niveaux résolus uniquement en suivant « Indice » (tous les types d’indice vus : dernière case, croisement, candidats, déduction enchaînée avec notes) ; tutoriel ci-dessus rejoué avec une copie patchée de `cogito.js` (erreurs et réussites des deux exercices).
- Paysage 844×390 : le plateau est entier à droite (`#wrap`), pavé et outils à gauche ; 320 px : rien ne déborde (10×10 : sommes de 9 px).

Limites connues :
- Mini-notes des grilles 9×9 et 10×10 très petites (≈ 7 px) sur un écran de 320 px ; unités `cqh` (Safari ≥ 16, Chrome ≥ 105).
- Le plateau suit les couleurs du thème : cases blanches plus sombres que les cases à sommes (conforme à la fiche, inversé par rapport au Kakuro papier).
- Les candidats des indices sont recalculés à partir des seuls chiffres posés (les notes du joueur ne sont pas lues). Un indice « déduction enchaînée » écrit des notes dans les suites voisines (annulable) et compte comme un indice.
- Les 3 niveaux de technique du solveur (combinaisons / candidats / déductions enchaînées) sont plus grossiers que les noms Facile…Expert : les 90 premiers niveaux 6×6 ne dépassent presque jamais le niveau 2 ; la progression au-delà de 700 vient surtout de la taille et du nombre de déductions de niveau 3.
- Au passage 9×9 → 10×10 (niveau 761), le score moyen recule d’environ 1 point (aucune grille 10×10 plus facile n’était disponible) ; partout ailleurs la courbe ne redescend pas.
- 5×5 : peu de grilles de technique 1 (19 candidats) : les niveaux 7-20 sont des variantes proches ; pas de saisie par glisser ; clavier physique : chiffres et Retour arrière seulement.
