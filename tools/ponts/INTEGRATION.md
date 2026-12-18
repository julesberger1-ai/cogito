# Ponts (Hashiwokakero) — intégration

Fichiers du jeu : `ponts/index.html`, `ponts/levels.js` + `ponts/levels-2.js … levels-10.js` (1 000 niveaux, voir `NOTES.md`), `ponts/grilles.js` ; outils : `tools/ponts/{gen,check,lib}.js`.
Rien d’autre n’est modifié. `Cogito.NAMES` contient déjà `ponts`.

## 1. Accueil (`index.html` racine)

Entrée `GAMES` :

```js
 {href:'ponts/',name:'Ponts',desc:'Relie les îles par des ponts, autant que leur nombre l’indique, sans les croiser, pour tout connecter.',art:'ponts',rec:()=>{
   const L=['Facile 7×7','Moyen 9×9','Difficile 11×11','Expert 13×13'];try{for(let i=3;i>=0;i--){const v=+(localStorage.getItem('ponts.best.'+i)||0);if(v)return `Record ${L[i]} : ${Math.floor(v/60)}:${String(v%60).padStart(2,'0')}`}}catch(e){}return ''}},
```

Illustration `ART.ponts` (à ajouter dans l’objet `ART`) :

```js
ponts:'<svg viewBox="0 0 5 5" aria-hidden="true"><rect width="5" height="5" rx=".5" fill="#161a1f"/><g stroke="#b9c0c8" stroke-width=".13" stroke-linecap="round" fill="none"><path d="M1 .88H4M1 1.12H4"/><path d="M1 1V4"/><path d="M4 1V3.9"/><path d="M1 4H3.9"/></g><g stroke="#4a5563" stroke-width=".08" fill="#242b34"><circle cx="1" cy="1" r=".52"/><circle cx="4" cy="1" r=".52"/><circle cx="1" cy="4" r=".52"/></g><circle cx="4" cy="4" r=".52" fill="#e0a458"/><g font-family="sans-serif" font-weight="700" font-size=".62" text-anchor="middle"><g fill="#d9dde2"><text x="1" y="1.22">3</text><text x="4" y="1.22">3</text><text x="1" y="4.22">2</text></g><text x="4" y="4.22" fill="#161a1f">2</text></g></svg>'
```

(Chaque île a le bon compte : 3 = 2+1, 3 = 2+1, 2 = 1+1, 2 = 1+1 ; l’île ambre est « complète ».)

## 2. Tutoriel (`T.ponts` dans `cogito.js`)

Format de l’objet `T`, 4 étapes dont 3 exercices interactifs (moteur `board()` existant : `g`, `L`, `tg`, `put`, `no`, `ok`).
À déclarer à côté des autres constantes du bloc : `const PN = n => ({ f: '#3a4452', x: String(n), c: '#e8ecef' });`

```js
    ponts: [
      ['Le principe', 'Chaque île porte un nombre : c’est le nombre de ponts qui doivent en partir. On relie les îles en ligne droite, par un ou deux ponts, sans jamais croiser un autre pont. À la fin, toutes les îles doivent former un seul ensemble. Dans le jeu, on glisse le doigt d’une île vers sa voisine : une fois pour un pont, deux fois pour un pont double, trois fois pour l’enlever.'],
      ['Une seule voisine', 'Ce 2 n’a qu’une voisine : tous ses ponts vont vers elle, donc deux ponts. Touchez les cases entre les deux îles pour tracer le pont double.',
        { g: ['2...2'], L: { '.': { f: E }, 2: PN(2) }, tg: [[0, 1], [0, 2], [0, 3]], put: { f: GOLD, x: '═', c: '#161a1f' }, no: 'Les ponts se tracent sur les cases vides entre les deux îles.', ok: 'Oui : une île qui n’a qu’une voisine lui envoie tous ses ponts (au plus deux).' }],
      ['Quatre voisines', 'Le 4 du centre a quatre voisines, qui sont toutes des 1 : chacune ne reçoit qu’un pont. Tracez les quatre ponts.',
        { g: ['..1..', '.....', '1.4.1', '.....', '..1..'], L: { '.': { f: E }, 1: PN(1), 4: PN(4) }, tg: [[1, 2], [2, 1], [2, 3], [3, 2]], put: { f: GOLD }, no: 'Seules les cases entre le 4 et ses voisines portent un pont.', ok: 'Parfait : un pont du 4 vers chaque 1, tout est complet et relié.' }],
      ['Ne pas isoler un groupe', 'Les deux 1 du haut ne peuvent pas être reliés entre eux : ils formeraient un groupe isolé, séparé des 2. Chaque 1 va donc vers le 2 en dessous, et les deux 2 se relient. Tracez les trois ponts.',
        { g: ['1.1', '...', '2.2'], L: { '.': { f: E }, 1: PN(1), 2: PN(2) }, tg: [[1, 0], [1, 2], [2, 1]], put: { f: GOLD }, no: 'Pas de pont entre les deux 1 : ils se retrouveraient seuls, séparés du reste.', ok: 'Exact. Toutes les îles sont reliées en un seul ensemble : c’est la règle d’or de ce jeu.' }]],
```

(`E`, `GOLD` existent déjà dans la portée du bloc tutoriel ; le chiffre `'2'`/`'1'` sert de clé de `L` : ce sont des caractères de `g`.)

## 3. README (section « Casse-tête »)

```md
- **Ponts** : dans l’esprit de Hashiwokakero — relier des îles numérotées par des ponts horizontaux ou verticaux (un ou deux entre deux îles, sans croisement) : le nombre d’une île est le nombre de ponts qui en partent, et toutes les îles doivent former un seul ensemble.
  - Facile 7×7, Moyen 9×9, Difficile 11×11, Expert 13×13 (60 à 64 grilles par difficulté, générées et vérifiées hors ligne : `ponts/grilles.js`, 8 symétries en jeu)
  - Solution unique, trouvable sans deviner : îles saturées, capacité des voisines, groupes qu’on ne doit pas isoler, puis (Expert) hypothèse à un coup
  - Mode Niveaux : 1 000 niveaux de 5×5 à 13×13 (paquets de 100 chargés à la demande), difficulté mesurée croissante
  - Glisser d’une île vers sa voisine (ou toucher un pont) pour tracer, doubler puis retirer un pont ; île ambre quand elle est complète, rouge si elle a trop de ponts
  - Indices expliqués (comptés dans le résultat ; le record ne retient que les grilles sans indice), vérification, annulation, grille du jour, chronomètre et records
```

## 4. Cache (`sw.js`)

À ajouter à la liste `F` (puis changer le numéro de version `C`) :

```
'./ponts/','./ponts/index.html','./ponts/levels.js','./ponts/levels-2.js','./ponts/levels-3.js','./ponts/levels-4.js','./ponts/levels-5.js','./ponts/levels-6.js','./ponts/levels-7.js','./ponts/levels-8.js','./ponts/levels-9.js','./ponts/levels-10.js','./ponts/grilles.js'
```

## 5. Tests et limites

- `node tools/ponts/gen.js` régénère les 10 fichiers de niveaux (≈ 7 min, graine fixe) ; `gen.js pool` régénère `grilles.js` (à ne PAS faire : les grilles du jour publiées en dépendent) ; `node tools/ponts/check.js` revérifie tout (unicité par recherche exhaustive + résolution logique, tableau par niveau, poids) et sort en erreur si une grille est invalide. Résultat : 100 niveaux + 4×64 grilles valides, 37,6 Ko pour `levels.js` + `grilles.js`.
- Solveur logique embarqué (`<script type="text/plain" id="core">`, extrait par les outils) : niveau 1 saturation / minimum forcé, 2 capacité des voisines et ponts bloqués, 3 groupes à ne pas isoler, 4 hypothèse à un coup. Mesuré : Facile niveau ≤ 2 ; Moyen 2-3 ; Difficile niveau 3 avec ≥ 2 étapes d’isolement ; Expert niveau 4 ; niveaux 1-5 = technique 1 seule, 4-5 îles ; difficulté des 100 niveaux croissante (vérifié par `check.js`).
- Test hors navigateur : à partir de chaque grille (niveaux et pool, 2 symétries chacune = 712 grilles), on applique les indices un par un jusqu’au bout : toujours terminé, aucun pont faux.
- Chrome sans tête (Playwright, 390×844 tactile) : aucune erreur console ; les 3 modes ; 100 niveaux enchaînés par script jusqu’au message de fin ; niveau 1 joué au geste (glisser) jusqu’à l’écran de victoire ; toucher île→île, toucher un pont (cycle 1-2-0) ; pont croisé refusé (secousse + message) ; annuler ; Vérifier ; indices (texte + surbrillance) ; reprise après rechargement (Libre) ; double toucher « Libre » ; archive `?d=` ; record ignoré avec indice ; étoiles ; paysage 844×390 (plateau entier à droite) ; 320×568 (rien ne déborde).
- Limites : 13×13 sur 320 px de large donne des îles d’environ 17 px (zones tactiles tolérantes : l’île la plus proche dans un rayon de 0,8 case, mais la précision reste plus juste que sur 390 px) ; l’erreur console « Failed to load resource » en sandbox vient de la police Google (`cogito.js`), pas du jeu ; le tutoriel n’a pas été testé dans le navigateur (non branché).
