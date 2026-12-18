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
// clé canonique : insensible à la permutation des couleurs et à l'ordre des tubes (exacte jusqu'à 6 couleurs ; au-delà, couleurs renommées par ordre d'apparition)
function canonKey(T){const C=new Set(T.join('')).size,perms=[];
  if(C<=6){const go=(a,r)=>{if(!r.length)return perms.push(a);r.forEach((x,i)=>go([...a,x],r.filter((_,j)=>j!==i)))};go([],[...Array(C).keys()])}else perms.push([...Array(C).keys()]);
  let best=null;for(const p of perms){const k=T.map(t=>[...t].map(x=>String.fromCharCode(97+p[x.charCodeAt(0)-97])).join('')).sort().join(' ');if(best===null||k<best)best=k}return best}
module.exports={ROOT,loadCore,parse,fmt,canonKey};
