// Noyau du jeu « Sommes » (Kakuro) : extrait du bloc <script type="text/plain" id="core"> de sommes/index.html
// (le même code tourne dans le navigateur pour les indices, et ici pour générer et vérifier les grilles).
const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','..','sommes','index.html'),'utf8');
const m=/<script type="text\/plain" id="core">\n([\s\S]*?)<\/script>/.exec(html);
if(!m)throw new Error('bloc core introuvable dans sommes/index.html');
module.exports=new Function(m[1]+';return{rng,shuffle,PC,SM,ALPH,bits,COMB,combOf,su,build,dec,enc,fromFill,solveBT,solveG,gacRun,runState,cand1,pass,find,grade,tf,transform,canon,combList}')();
