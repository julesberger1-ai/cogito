# Mines (démineur logique, sans hasard) — intégration

Fichiers du jeu : `mines/index.html`, `mines/levels.js` (niveaux 1-100), `mines/levels-2.js` … `mines/levels-10.js` (101-1000, chargés à la demande), `mines/grilles.js` (réserve Libre / Du jour) ; outils : `tools/mines/{gen,check,lib}.js`.
Rien d’autre n’est modifié.

**À faire dans `cogito.js` (obligatoire)** : ajouter `mines: 'Mines'` à la constante `NAMES` (en-tête du sélecteur de niveaux « Niveaux · Mines », sauvegarde/restauration des clés `mines.*`, ordre « jeu suivant »).

## 1. Accueil (`index.html` racine)

Entrée `GAMES` :

```js
 {href:'mines/',name:'Mines',desc:'Un démineur où l’on ne devine jamais : chaque chiffre te dit où sont les mines, à toi de les déduire.',art:'mines',rec:()=>{
   const L=['Facile 8×8','Moyen 10×10','Difficile 12×12','Expert 14×14'];try{for(let i=3;i>=0;i--){const v=+(localStorage.getItem('mines.best.'+i)||0);if(v)return `Record ${L[i]} : ${Math.floor(v/60)}:${String(v%60).padStart(2,'0')}`}}catch(e){}return ''}},
```

Illustration `ART.mines` (à ajouter dans l’objet `ART`) :

```js
mines:'<svg viewBox="0 0 5 5" aria-hidden="true"><rect width="5" height="5" rx=".5" fill="#161a1f"/><g stroke="#242b34" stroke-width=".05"><rect x=".6" y=".6" width="1.2" height="1.2" rx=".14" fill="#161a1f"/><rect x="1.9" y=".6" width="1.2" height="1.2" rx=".14" fill="#161a1f"/><rect x=".6" y="1.9" width="1.2" height="1.2" rx=".14" fill="#161a1f"/><rect x="1.9" y="1.9" width="1.2" height="1.2" rx=".14" fill="#161a1f"/></g><g fill="#242b34"><rect x="3.2" y=".6" width="1.2" height="1.2" rx=".14" fill="#2c343e"/><rect x="3.2" y="1.9" width="1.2" height="1.2" rx=".14" fill="#2c343e"/><rect x=".6" y="3.2" width="1.2" height="1.2" rx=".14" fill="#2c343e"/><rect x="1.9" y="3.2" width="1.2" height="1.2" rx=".14" fill="#2c343e"/><rect x="3.2" y="3.2" width="1.2" height="1.2" rx=".14" fill="#2c343e"/></g><path d="M1.05 3.45V4.15" stroke="#e0a458" stroke-width=".11" stroke-linecap="round"/><path d="M1.05 3.45L1.7 3.7L1.05 3.95Z" fill="#e0a458"/><g font-family="sans-serif" font-weight="700" font-size=".8" text-anchor="middle"><text x="1.2" y="1.52" fill="#7fa2c9">1</text><text x="2.5" y="1.52" fill="#8fb89a">2</text><text x="1.2" y="2.82" fill="#7fa2c9">1</text><text x="2.5" y="2.82" fill="#c98a8a">3</text></g></svg>'
```

(Quatre cases découvertes avec leurs chiffres, des cases cachées en relief, un drapeau ambre.)

## 2. Tutoriel (`T.mines` dans `cogito.js`)

Format de l’objet `T`, 4 étapes dont 3 exercices interactifs (moteur `board()` : `g`, `L`, `tg`, `put`, `no`, `ok`). `E`, `GOLD`, `BLUE`, `GREEN` existent déjà dans la portée du bloc tutoriel. À déclarer à côté des autres constantes du bloc :

```js
  const MH = { f: '#2c343e' }, MF = { f: '#2c343e', x: '⚑', c: '#e0a458' }, MR = { f: '#161a1f' }, MN = (n, c) => ({ f: '#161a1f', x: String(n), c });
  const MLC = { '#': MH, F: MF, '.': MR, 1: MN(1, BLUE), 2: MN(2, GREEN) };
```

```js
    mines: [
      ['Le principe', 'Découvrez toutes les cases sans mine. Un chiffre indique combien de mines touchent la case (les 8 cases autour, diagonales comprises). On n’a jamais besoin de deviner : tout se déduit. Dans le jeu, le bouton « Révéler / Drapeau » choisit l’action du toucher ; un appui long fait l’autre.'],
      ['Une seule case possible', 'Ce 1 touche une seule case cachée : c’est forcément une mine. Touchez-la pour y poser un drapeau.',
        { g: ['.1#', '.11'], L: MLC, tg: [[0, 2]], put: MF, no: 'Cette case est déjà découverte : cherchez la case cachée.', ok: 'Oui : un chiffre qui a autant de cases cachées que de mines, c’est une mine partout.' }],
      ['Le drapeau suffit', 'Le 1 du bas touche déjà une mine (le drapeau). Ses autres voisines cachées sont donc sûres. Touchez la case sûre pour la révéler.',
        { g: ['F#.', '11.'], L: MLC, tg: [[0, 1]], put: MN(1, BLUE), no: 'Pas celle-ci : cherchez la case cachée sans drapeau.', ok: 'Exact. Dans le jeu, toucher un chiffre dont tous les drapeaux sont posés révèle d’un coup toutes ses voisines.' }],
      ['Comparer deux chiffres', 'Le 2 voit trois cases cachées, chaque 1 n’en voit que deux. Si la case du milieu était minée, chaque 1 serait déjà satisfait et le 2 n’aurait qu’une mine : impossible. Les mines sont donc aux deux bouts. Touchez la case sûre.',
        { g: ['###', '121'], L: MLC, tg: [[0, 1]], put: MN(2, GREEN), no: 'Non : cette case est l’une des deux mines. Cherchez la case du milieu.', ok: 'C’est le motif « 1-2-1 » : mines aux deux bouts, case du milieu sûre. « Indice » explique chaque déduction dans le jeu.' }]],
```

## 3. README (section « Casse-tête »)

```md
- **Mines** : un démineur sans hasard — révéler toutes les cases sans mine, d’après les chiffres qui comptent les mines voisines (diagonales comprises) ; chaque grille est fixée d’avance et se résout par déduction, sans jamais deviner, à partir d’une zone déjà ouverte.
  - Facile 8×8 (10 mines), Moyen 10×10 (18), Difficile 12×12 (30), Expert 14×14 (45) : 64 grilles par difficulté, générées et vérifiées hors ligne (`mines/grilles.js`, 8 symétries en jeu)
  - Solveur logique en trois techniques (comptage simple ; comparaison de deux chiffres voisins — 1-1, 1-2, 1-2-1… ; énumération des placements d’un groupe de chiffres avec décompte des mines restantes), qui mesure la difficulté et sert aux indices
  - Mode Niveaux : 1 000 niveaux de 5×5 à 14×14, difficulté mesurée croissante, rangés par paquets de 100 (`mines/levels-k.js`, chargés à la demande) ; étoiles : 3★ sans erreur ni indice
  - Bouton double Révéler / Drapeau sous la grille, appui long = l’autre action, toucher un chiffre dont les drapeaux sont posés révèle ses voisines ; révéler une mine n’arrête pas la partie : +30 s et une étoile en moins
  - Indices expliqués (comptés dans le résultat ; le record ne retient que les grilles sans erreur ni indice), annulation, grille du jour, chronomètre et records
```

## 4. Cache (`sw.js`)

À ajouter à la liste `F` (puis changer le numéro de version `C`) :

```
'./mines/','./mines/index.html','./mines/levels.js','./mines/grilles.js'
```

et, à part (paquets de niveaux 101-1000, chargés à la demande par `Cogito.levels.need`) :

```
'./mines/levels-2.js','./mines/levels-3.js','./mines/levels-4.js','./mines/levels-5.js','./mines/levels-6.js','./mines/levels-7.js','./mines/levels-8.js','./mines/levels-9.js','./mines/levels-10.js'
```

## 5. Tests et limites

- `node tools/mines/gen.js` régénère les 11 fichiers de données (graines fixes, donc reproductible ; ≈ 15 min de calcul sur la machine partagée, en un seul processus ; option `--cache fichier.json` pour reprendre un calcul interrompu) ; `node tools/mines/check.js` revérifie tout (format, mines hors zone ouverte, zone ouverte fermée sous cascade, résolution complète par le solveur sans deviner, doublons à symétrie près, courbe par dizaine, poids) et sort en erreur si une grille est invalide ; `--deep` confirme en plus chaque déduction par une recherche exhaustive indépendante du solveur.
- Résultat : 1 000 niveaux + 4×64 grilles valides ; `check.js --deep` : 114 352 déductions confirmées, 0 fausse, 435 non tranchées (cases hors frontière ou budget dépassé). Poids : `grilles.js` 17,9 Ko, `levels.js` 3,5 Ko, paquets 4,8 à 10,6 Ko.
- Difficulté mesurée (pondération : technique 1 ×0,25, technique 2 ×2, technique 3 ×8) : de 1,3 (niveau 1, 5×5, 4 mines) à 82 (niveau 1000, 14×14) en croissance continue (jamais en baisse d’un niveau à l’autre, tailles par paliers 5-6-7-8-9-10-11-12-13-14) ; niveaux 1-60 en technique 1 seule ; technique 2 dès ~60 ; technique 3 dès ~190 (≈ 1 à 2 fois par grille aux niveaux 400-1000). Réserve : Facile = technique 1 (au plus 2 pas de technique 2), Moyen = technique 2 (≥ 3 pas), Difficile = technique 3 (1 ou 2 fois), Expert = technique 3 au moins 3 fois.
- Test automatisé de tous les indices : sur 32 grilles de la réserve (8 par difficulté, symétries tirées au hasard), enchaîner « Indice » + application de la déduction mène toujours à la victoire, sans erreur ni indice « nul » ; 18 types de messages relus.
- Chrome sans tête (Playwright, 390×844 tactile) : aucune erreur console ; les 3 modes ; niveau 1 joué au toucher jusqu’à l’écran de victoire ; niveau 101 (paquet chargé à la demande) et niveau 1000 joués jusqu’au message de fin ; rejet simulé de `levels-3.js` (route en échec) → « Niveau indisponible » + message propre dans `#tip` + bouton « Réessayer » qui fonctionne une fois le réseau revenu ; toucher / appui long dans les deux modes, accord (toucher un chiffre), drapeau protégé en mode Révéler, indice « drapeau mal placé », mine révélée (+30 s, marque, compteur), annuler, reprise après rechargement (Niveaux et Libre), double toucher « Libre », archive du jour ; paysage 844×390 (plateau entier à droite, bascule Révéler / Drapeau en tête de la colonne de gauche) ; 320×568 (rien ne déborde).
- Limites : 14×14 sur 320 px de large donne des cases d’environ 21 px (sous les 44 px recommandés : le jeu mise sur l’appui long et l’accord pour limiter les fausses manœuvres) ; en niveaux 850-1000 la technique 3 est requise 1 à 3 fois par grille (la réserve Expert, plus ciblée, l’exige ≥ 3 fois) ; le solveur n’énumère que des groupes de ≤ 16 inconnues (au-delà, pas de déduction par cas : les grilles retenues n’en ont pas besoin) ; l’erreur console « Failed to load resource » en sandbox vient de la police Google (`cogito.js`), pas du jeu.
