// Outils partagés : extrait le noyau (règles + solveur) embarqué dans tubes/index.html, pour ne pas dupliquer le code
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','..');
function loadCore(){
  const html=fs.readFileSync(path.join(ROOT,'tubes','index.html'),'utf8');
  const m=html.match(/<script type="text\/plain" id="core">([\s\S]*?)<\/script>/);
  if(!m)throw new Error('bloc core introuvable dans tubes/index.html');
  return new Function(m[1]+';return{rng,shuffle,beam,astar,keyOf,isWon,hOf,movesOf,doMove,nPour,canMove,full,uni,CAP}')();
}
// "<par>|<tubes>" -> {par, T:[chaînes]}
function parse(q){const k=q.indexOf('|');return{par:+q.slice(0,k),T:q.slice(k+1).split(' ').map(x=>x==='-'?'':x)}}
const fmt=(par,T)=>par+'|'+T.map(x=>x||'-').join(' ');
module.exports={ROOT,loadCore,parse,fmt};
