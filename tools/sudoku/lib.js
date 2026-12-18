// Charge le solveur embarqué dans sudoku/index.html (bloc <script type="text/plain" id="core">) : un seul code pour le jeu et les outils.
const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','..','sudoku','index.html'),'utf8');
const m=/<script type="text\/plain" id="core">([\s\S]*?)<\/script>/.exec(html);
if(!m)throw new Error('bloc core introuvable dans sudoku/index.html');
module.exports=new Function(m[1]+';return{rng,shuffle,geo,solveBT,mk,run,find,score,transform,PC,W}')();
