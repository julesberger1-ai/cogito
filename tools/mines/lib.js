// Outils communs : extraction du solveur embarqué dans mines/index.html (le même code sert en jeu pour les indices)
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','..','mines');
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const m=html.match(/<script type="text\/plain" id="core">([\s\S]*?)<\/script>/);
if(!m)throw new Error('bloc core introuvable dans mines/index.html');
const core=new Function(m[1]+';return{rng,NB,dec,enc,sym,numArr,solve,lvlOf,opening,step,cons,score,canon}')();
module.exports={core,ROOT};
