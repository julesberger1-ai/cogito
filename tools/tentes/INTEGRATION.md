# Tentes (Tents and Trees) — intégration

Fichiers du jeu : `tentes/index.html`, `tentes/levels.js`, `tentes/levels-2.js` … `tentes/levels-10.js`, `tentes/grilles.js` ; outils : `tools/tentes/{gen,check,lib}.js`.
Rien d’autre n’est modifié. Il reste à ajouter `tentes: 'Tentes'` à l’objet `NAMES` de `cogito.js` (`const NAMES = { rois: 'Rois', … ponts: 'Ponts', tubes: 'Tubes' }`) pour le sélecteur de niveaux (« Niveaux · Tentes »).

## 1. Accueil (`index.html` racine)

Entrée `GAMES` :

```js
 {href:'tentes/',name:'Tentes',desc:'Plante une tente à côté de chaque arbre, sans que deux tentes se touchent, en suivant les nombres du bord de la grille.',art:'tentes',rec:()=>{
   const L=['Facile 6×6','Moyen 8×8','Difficile 10×10','Expert 12×12'];try{for(let i=3;i>=0;i--){const v=+(localStorage.getItem('tentes.best.'+i)||0);if(v)return `Record ${L[i]} : ${Math.floor(v/60)}:${String(v%60).padStart(2,'0')}`}}catch(e){}return ''}},
```

Illustration `ART.tentes` (à ajouter dans l’objet `ART`) :

```js
tentes:'<svg viewBox="0 0 5 5" aria-hidden="true"><rect width="5" height="5" rx=".5" fill="#161a1f"/><rect x="0.55" y="0.55" width=".9" height=".9" rx=".14" fill="#242b34"/><rect x="1.55" y="0.55" width=".9" height=".9" rx=".14" fill="#242b34"/><rect x="2.55" y="0.55" width=".9" height=".9" rx=".14" fill="#242b34"/><rect x="3.55" y="0.55" width=".9" height=".9" rx=".14" fill="#242b34"/><rect x="0.55" y="1.55" width=".9" height=".9" rx=".14" fill="#242b34"/><rect x="1.55" y="1.55" width=".9" height=".9" rx=".14" fill="#242b34"/><rect x="2.55" y="1.55" width=".9" height=".9" rx=".14" fill="#242b34"/><rect x="3.55" y="1.55" width=".9" height=".9" rx=".14" fill="#242b34"/><rect x="0.55" y="2.55" width=".9" height=".9" rx=".14" fill="#242b34"/><rect x="1.55" y="2.55" width=".9" height=".9" rx=".14" fill="#242b34"/><rect x="2.55" y="2.55" width=".9" height=".9" rx=".14" fill="#242b34"/><rect x="3.55" y="2.55" width=".9" height=".9" rx=".14" fill="#242b34"/><rect x="0.55" y="3.55" width=".9" height=".9" rx=".14" fill="#242b34"/><rect x="1.55" y="3.55" width=".9" height=".9" rx=".14" fill="#242b34"/><rect x="2.55" y="3.55" width=".9" height=".9" rx=".14" fill="#242b34"/><rect x="3.55" y="3.55" width=".9" height=".9" rx=".14" fill="#242b34"/><g fill="#8fb89a"><circle cx="2" cy="0.88" r=".26"/><circle cx="1.83" cy="1.05" r=".19"/><circle cx="2.17" cy="1.05" r=".19"/></g><rect x="1.96" y="1.1" width=".08" height=".24" rx=".03" fill="#9aa3ad"/><path d="M1 0.68 1.36 1.32H0.64Z" fill="#e0a458"/><path d="M1 1.02 1.11 1.32H0.89Z" fill="#161a1f"/><g fill="#8fb89a"><circle cx="4" cy="2.88" r=".26"/><circle cx="3.83" cy="3.05" r=".19"/><circle cx="4.17" cy="3.05" r=".19"/></g><rect x="3.96" y="3.1" width=".08" height=".24" rx=".03" fill="#9aa3ad"/><path d="M3 2.68 3.36 3.32H2.64Z" fill="#e0a458"/><path d="M3 3.02 3.11 3.32H2.89Z" fill="#161a1f"/></svg>'
```

## 2. Tutoriel (`T.tentes` dans `cogito.js`)

4 étapes dont 2 exercices interactifs (moteur `board()` existant : `g`, `L`, `rc`/`cc` pour les nombres en bord de grille, `tg`, `put`, `no`, `ok`).
À déclarer à côté des autres constantes du bloc (après `const PX…`) :

```js
const TNL = { '.': { f: E }, T: { f: E, x: '♣', c: GREEN } }, TNT = { f: E, x: '▲', c: GOLD }; // arbre vert, tente ambre
```

puis l’entrée, à placer avant `ponts:` :

```js
    tentes: [
      ['Le principe', 'Plantez une tente à côté de chaque arbre (en haut, en bas, à gauche ou à droite). Chaque tente appartient à un seul arbre, et deux tentes ne se touchent jamais, même en diagonale. Les nombres en bord de grille donnent le nombre de tentes de chaque ligne et de chaque colonne.'],
      ['À vous : trois tentes', 'Les deux lignes du milieu valent 0 : les tentes des deux arbres du haut se plantent donc dans la ligne du haut, qui en attend 2. Le dernier arbre n’a ensuite de place que sur sa gauche. Touchez les trois cases où planter une tente.',
        { g: ['..T.', '...T', '....', '..T.'], L: TNL, rc: ['2', '0', '0', '1'], cc: ['0', '2', '0', '1'], tg: [[0, 1], [0, 3], [3, 1]], put: TNT, no: 'Pas ici : cette case ne touche aucun arbre, ou son nombre de ligne ou de colonne est à 0.', ok: 'Parfait : les deux tentes du haut ne se touchent pas, et chaque arbre a la sienne.' }],
      ['Raisonner avec les nombres', 'La 1re, la 3e et la 4e colonne valent 0, la 4e ligne aussi : il n’y a presque plus de choix. Il faut 2 tentes dans la 2e colonne et 2 dans la dernière. Touchez les quatre cases où planter une tente.',
        { g: ['..T..', '.....', 'T...T', '.....', '...T.'], L: TNL, rc: ['1', '1', '1', '0', '1'], cc: ['0', '2', '0', '0', '2'], tg: [[0, 1], [1, 4], [2, 1], [4, 4]], put: TNT, no: 'Pas ici : regardez les colonnes à 0, la ligne à 0 et les arbres qui ont déjà leur tente.', ok: 'Bravo. Quand une grille résiste, le bouton « Indice » explique la prochaine déduction.' }],
      ['Dans le jeu', 'Touchez une case pour y mettre de l’herbe (pas de tente ici), touchez encore pour planter une tente, encore pour effacer. Glissez le doigt pour poser plusieurs herbes d’un coup. Toucher le nombre d’une ligne ou d’une colonne complète remplit le reste en herbe ; un nombre se grise quand il est juste, et devient rouge s’il y a trop de tentes.']
    ],
```

(Vérifié avec le vrai moteur : `cogito.js` copié et patché dans un dossier de test ; les deux exercices se terminent sur leur message `ok`, une case fausse affiche le message `no`.)

## 3. README (section « Casse-tête »)

```md
- **Tentes** : dans l’esprit de Tents and Trees — planter une tente à côté de chaque arbre (en haut, en bas, à gauche ou à droite), avec autant de tentes que d’arbres, sans que deux tentes se touchent (même en diagonale) et en respectant le nombre de tentes de chaque ligne et de chaque colonne, indiqué en bord de grille.
  - Facile 6×6, Moyen 8×8, Difficile 10×10, Expert 12×12 (70 grilles par difficulté, générées et vérifiées hors ligne : `tentes/grilles.js`, 8 symétries en jeu)
  - Solution unique, trouvable sans deviner : cases sans arbre, totaux des lignes, arbre à une seule place, comptage des places d’une ligne, arbres déjà servis, puis (Expert) hypothèse à un coup
  - Mode Niveaux : 1 000 niveaux de 5×5 à 13×13 chargés par paquets de 100 à la demande (`levels.js`, `levels-2.js` … `levels-10.js`), difficulté mesurée par le solveur et croissante
  - Toucher pour poser herbe puis tente, glisser pour peindre de l’herbe, toucher le nombre d’une ligne complète pour remplir le reste en herbe ; nombres grisés quand la ligne est juste, rouges si elle est dépassée ; tentes rouges si elles se touchent
  - Indices expliqués (comptés dans le résultat ; le record ne retient que les grilles sans indice), vérification, annulation, grille du jour, chronomètre et records
```

## 4. Cache (`sw.js`)

À ajouter à la liste `F` (puis changer le numéro de version `C`) :

```
'./tentes/','./tentes/index.html','./tentes/levels.js','./tentes/grilles.js'
```

Les 9 paquets de niveaux à la demande, à part :

```
'./tentes/levels-2.js','./tentes/levels-3.js','./tentes/levels-4.js','./tentes/levels-5.js','./tentes/levels-6.js','./tentes/levels-7.js','./tentes/levels-8.js','./tentes/levels-9.js','./tentes/levels-10.js'
```

## 5. Tests et limites

Contrôle hors ligne : `node tools/tentes/check.js` (≈ 10 s) revérifie les 1000 niveaux et les 280 grilles du pool : format, doublons (symétries comprises), résolution par le solveur embarqué, **solution unique par recherche exhaustive indépendante**, 7 symétries sur chaque grille du pool et sur un niveau sur dix, progression (taille croissante, score croissant dans un palier, niveaux 1-5 de technique 1 seulement), poids (paquets de 5,5 à 20 Ko, < 40 Ko ; `grilles.js` 31 Ko). Régénération : `node tools/tentes/gen.js` (≈ 1,5 min, déterministe).
Paliers : 5×5 (1-30), 6×6 (31-110), 7×7 (111-230), 8×8 (231-370), 9×9 (371-500), 10×10 (501-640), 11×11 (641-760), 12×12 (761-880), 13×13 (881-1000). Le score (étapes pondérées 1/2/4/12 selon la technique) croît dans chaque palier et repart plus bas au changement de taille (à score égal, une grille plus grande est déjà plus longue) ; la technique 4 (hypothèse à un coup) apparaît à partir du niveau ≈ 560.
Navigateur (Chrome sans tête, 390×844 tactile) : aucune erreur de page ; 3 modes ; toucher, glisser, annuler, effacer, indice, vérifier ; résolution complète par script des niveaux 1, 101 et 1000 (message de fin de jeu au 1000) et de 11 niveaux de 5×5 à 13×13 **en suivant uniquement les indices** (chaque indice désigne une tente juste, jusqu’à la victoire) ; reprise de la grille Libre et de la partie après rechargement ; double toucher sur « Libre » ; échec simulé de `levels-3.js` (service worker bloqué) : « Préparation… » puis message prévu dans `#tip`, pas de plantage, nouvel essai au toucher de ‹ / › ; sélecteur 701-800 avec paquet indisponible : pas d’erreur ; paysage 844×390 (plateau entier à droite) ; 320×568 (pas de débordement, chiffres ≥ 14 px).
Limites : les seules erreurs console observées sont celles du navigateur pour des ressources externes ou bloquées volontairement (police Google de `cogito.js` inaccessible dans l’environnement de test ; « Failed to load resource » du paquet bloqué). Sur 13×13 les cases font ≈ 25 px (inévitable sur téléphone, d’où le glisser pour l’herbe). La technique « énumération d’une ligne » est dans le solveur mais n’est jamais nécessaire sur les grilles générées (le comptage par groupes la rend redondante) : le niveau 3 se résume au suivi des arbres déjà servis. Les indices ne désignent que des tentes et signalent en croix pointillées l’herbe qu’ils déduisent en chemin (leur texte pour l’énumération n’a pas pu être exercé). La grille du jour est tirée dans `POOL` avec une symétrie dérivée de la date.
