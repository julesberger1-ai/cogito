// Outils partagés : extrait le noyau (règles + solveur) embarqué dans bus/index.html, pour ne pas dupliquer le code
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','..');
const NAMES='CAPS,DX,DY,rng,shuffle,gv,parseL,fmtL,horiz,cellsOf,onLot,occOf,blockerOf,settle,init,clone,board,freeSlot,tapV,isWon,isLost,freeList,replay,keyS,solve';
function loadCore(){
  let src;const f=path.join(ROOT,'bus','index.html');
  if(fs.existsSync(f)){const m=fs.readFileSync(f,'utf8').match(/<script type="text\/plain" id="core">([\s\S]*?)<\/script>/);if(!m)throw new Error('bloc core introuvable dans bus/index.html');src=m[1]}
  else src=fs.readFileSync(path.join(__dirname,'core.js'),'utf8');
  return new Function(src+';return{'+NAMES+'}')();
}
module.exports={ROOT,loadCore};
