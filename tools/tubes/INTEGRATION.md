# Intégration du jeu « Tubes » (id `tubes`)

Fichiers du jeu : `tubes/index.html`, `tubes/levels.js`, `tubes/grilles.js` ; outils : `tools/tubes/{gen,check,lib}.js`.
Aucun autre fichier du dépôt n’a été modifié.

## 1. Accueil (`index.html` racine)

À ajouter à la fin du tableau `GAMES` :

```js
 {href:'tubes/',name:'Tubes',desc:'Verse les doses de couleur d’un tube à l’autre jusqu’à ce que chaque tube n’en contienne plus qu’une.',art:'tubes',rec:()=>{
   const L=['Facile','Moyen','Difficile','Expert'];try{for(let i=3;i>=0;i--){const v=+(localStorage.getItem('tubes.best.'+i)||0);if(v)return `Record ${L[i]} : ${Math.floor(v/60)}:${String(v%60).padStart(2,'0')}`}}catch(e){}return ''}}
```

Illustration, à ajouter dans l’objet `ART` (après `sorties`, en pensant à la virgule) :

```js
 tubes:(()=>{const P=['#e0a458','#7fa2c9','#8fb89a','#c98a8a'],T=['0000','1231','2310','3'],X=[.34,1.5,2.66,3.82];
  let s='<svg viewBox="0 0 5 5" aria-hidden="true"><rect width="5" height="5" rx=".45" fill="#161a1f"/>';
  T.forEach((t,i)=>{const x=X[i]-.05,w=.9,y=.6,h=3.9;
    s+=`<path d="M${x} ${y}V${y+h-w/2}a${w/2} ${w/2} 0 0 0 ${w} 0V${y}" fill="#242b34" stroke="#313a45" stroke-width=".07" stroke-linecap="round"/>`;
    [...t].forEach((ch,k)=>{const yy=y+h-.1-(k+1)*.9;s+=`<rect x="${x+.09}" y="${yy+.07}" width="${w-.18}" height=".76" rx=".16" fill="${P[+ch]}"/>`})});
  return s+'</svg>'})()
```

Autres endroits qui listent les jeux (hors de mon périmètre, à compléter par l’intégrateur) :
- `index.html` racine : tableau `G` des défis du jour → `['tubes','Tubes']` ;
- `cogito.js` : `Cogito.NAMES` → `tubes: 'Tubes'` (titre du sélecteur de niveaux), et le tutoriel (§2).

## 2. Tutoriel (`cogito.js`, objet `T`)

4 étapes dont 2 exercices interactifs (`tg`/`put`), testés avec le moteur `board()` existant (aucune modification du moteur) :

```js
    tubes: [
      ['Le principe', 'Des tubes contiennent des doses de couleur mélangées. Touchez un tube, puis un autre : les doses de même couleur qui sont au sommet du premier sont versées dans le second. Le but : que chaque tube soit vide ou d’une seule couleur.'],
      ['Qui est versé ?', 'Touchez le tube de gauche pour le verser dans celui de droite. Quelles doses vont partir ? Touchez-les : ce sont toutes les doses de même couleur au sommet, tant qu’il y a de la place.',
        { g: ['b.', 'b.', 'rb', 'rr'], L: { b: { f: '#7fa2c9', x: '●', c: '#1c2127' }, r: { f: '#c97b5a', x: '■', c: '#1c2127' }, '.': { f: E } }, tg: [[0, 0], [1, 0]], put: { f: E, x: '↗', c: '#e0a458' }, no: 'Pas celle-ci : seules partent les doses du sommet qui ont la même couleur.', noE: 'Case vide : touchez les doses du tube de gauche.', ok: 'Oui : les deux bleus partent sur le bleu, le rouge reste. Le tube de droite avait 2 places libres, c’est juste assez.' }],
      ['Libérer le fond', 'Le tube de gauche cache du rouge sous un bleu. Versez le bleu sur l’autre bleu : touchez, dans le tube de droite, la case où il va arriver.',
        { g: ['b.', 'r.', 'r.', 'rb'], L: { b: { f: '#7fa2c9', x: '●', c: '#1c2127' }, r: { f: '#c97b5a', x: '■', c: '#1c2127' }, '.': { f: E } }, tg: [[2, 1]], put: { f: '#7fa2c9', x: '●', c: '#1c2127' }, no: 'Visez la première case libre du tube de droite, juste au-dessus du bleu.', ok: 'Voilà : le rouge est libéré. Les tubes vides sont vos meilleurs alliés.' }],
      ['Dans le jeu', 'Un petit symbole distingue chaque couleur. « Annuler » revient en arrière sans limite ; « Indice » explique le meilleur coup. Chaque niveau affiche un nombre de coups de référence : 3 étoiles si vous l’égalez.']
    ],
```

(Les constantes `E` du moteur sont utilisées telles quelles ; chaque exercice se termine par le message `ok`, le bouton « Suivant » se débloque.)
Le jeu respecte `Cogito.tutoOpen` / `cogito:tuto` (chrono en pause) ; la clé `cogito.tuto2.tubes` est posée à la fermeture.

## 3. README

```md
- **Tubes** : dans l’esprit de Water Sort — verser les doses de couleur d’un tube à l’autre (toutes les doses identiques du sommet partent d’un coup, vers un tube vide ou une dose de même couleur, 4 doses par tube) jusqu’à ce que chaque tube soit vide ou d’une seule couleur.
  - Facile 4 couleurs, Moyen 6, Difficile 8, Expert 10 (toujours 2 tubes vides) ; chaque couleur a aussi un petit symbole (teintes proches, daltonisme)
  - Configurations générées et résolues hors ligne (`tubes/grilles.js`) : solvabilité prouvée et nombre de coups de référence **optimal prouvé** (A* admissible) ; Expert = configurations poussées vers les plus longues
  - Mode Niveaux : 100 niveaux de 2 à 10 couleurs, nombre de coups de référence en hausse régulière dans chaque palier
  - Note sur 3 étoiles (3 à la référence, 2 jusqu’à +25 % de coups, un indice limite à 2★), indice qui explique le meilleur coup (solveur embarqué), annulation illimitée, blocage détecté, grille du jour, chronomètre et records
```

## 4. Cache hors-ligne (`sw.js`)

Ajouter à la liste `F` (et incrémenter `C`) :

```
'./tubes/','./tubes/index.html','./tubes/levels.js','./tubes/grilles.js'
```

## 5. Tests effectués et limites

- `node tools/tubes/check.js` : 100 niveaux + 240 grilles (4 × 60) re-résolus en ~1 s : composition (4 doses par couleur, 2 tubes vides, aucun tube trié au départ), solvabilité, référence recalculée **égale à l’optimum A\*** pour les 340 configurations, solution rejouée par une simulation indépendante des règles, progression (couleurs puis référence croissantes), absence de doublon, poids 15 Ko. Régénération : `node tools/tubes/gen.js` (déterministe, 2 threads, ≈ 5 min).
- Chrome sans tête (Playwright, 390×844 tactile) : aucune erreur console ; Du jour, Niveaux (niveaux 1-3, enchaînement via « Niveau suivant », niveau 100 avec message de fin sans bouton suivant, étoiles), Libre (changement de difficulté, reprise après rechargement, second toucher « Libre », record `tubes.best.0`), résolution complète par script en jouant la solution optimale (touchers réels), annuler, recommencer + annuler le recommencer, reprise du Du jour après rechargement, indice (source en trait plein, destination en pointillé, phrase explicative ; ≈ 0,15 s en Expert), blocage total détecté et annoncé, position sans issue annoncée par l’indice, paysage 844×390 (plateau carré entier à droite), 320×568 (aucun débordement, tubes ≥ 39 px avec 12 tubes), thème clair, tutoriel (injecté dans une copie de `cogito.js` en mémoire).
- Limites : l’ordre des paliers n’est pas strictement croissant en nombre de coups d’un palier au suivant (ex. 4 couleurs ≈ 15 coups → 5 couleurs ≈ 13), seulement à nombre de couleurs égal, comme demandé. La difficulté « culs-de-sac » est mesurée par le générateur (déviations aléatoires de 3 coups qui allongent la solution) mais n’est pas stockée. L’option « un seul tube vide + un tube à moitié vide » n’a pas été retenue. Un niveau réussi ne se rejoue pas (comme Duo). L’indice ne compte pas quand il annonce un blocage ; en cas de dépassement du temps imparti (~0,4 s) il invite à annuler quelques coups.
