// Charge le solveur embarqué dans sudoku/index.html (bloc <script type="text/plain" id="core">) : un seul code pour le jeu et les outils.
const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','..','sudoku','index.html'),'utf8');
const m=/<script type="text\/plain" id="core">([\s\S]*?)<\/script>/.exec(html);
if(!m)throw new Error('bloc core introuvable dans sudoku/index.html');
const E=new Function(m[1]+';return{rng,shuffle,geo,solveBT,mk,run,find,score,transform,PC,W}')();
// Plan des 1000 niveaux (partagé par gen.js et check.js)
E.NLV=1000;
E.SIZES=[[1,10,4],[11,45,6],[46,1000,9]];            // [premier, dernier, taille]
E.sizeOf=n=>E.SIZES.find(s=>n>=s[0]&&n<=s[1])[2];
// Bandes 9×9 : technique la plus difficile autorisée [min,max] (1 = chiffres uniques, 2 = + candidat unique, 3 = + pointage/paires, 4 = + paires cachées, triplets, X-Wing)
E.BANDS=[[46,159,1,1],[160,359,1,2],[360,719,3,3],[720,849,3,4],[850,1000,4,4]];
E.bandOf=n=>E.BANDS.find(b=>n>=b[0]&&n<=b[1]);
module.exports=E;
