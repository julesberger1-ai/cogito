// Revérifie TOUTES les grilles de levels*.js et grilles.js : solution unique (recherche exhaustive indépendante) + résolution logique sans deviner.
// Affiche la courbe de difficulté par dizaine de niveaux. Sort en erreur (code 1) si une grille est invalide. Usage : node tools/lampes/check.js [-v]
const fs=require('fs'),path=require('path'),vm=require('vm');
const {count,ROOT,scoreOf,canon,parse,solve,lvlOf,sym}=require('./lib.js');
const load=f=>{const w={Cogito:{levels:{add(k,a){const L=w.LEVELS=w.LEVELS||[];a.forEach((x,i)=>L[(k-1)*100+i]=x)}}}};vm.runInNewContext(fs.readFileSync(path.join(ROOT,f),'utf8'),{window:w,Cogito:w.Cogito});return w};
let bad=0;const err=m=>{bad++;if(bad<40)console.log('ERREUR',m)};
const w1=load('levels.js');
const LV=[...w1.LEVELS];
// les paquets suivants s'ajoutent à window.LEVELS (même objet, comme en jeu)
for(let k=2;k<=10;k++){const w={LEVELS:LV,Cogito:{levels:{add(kk,a){a.forEach((x,i)=>LV[(kk-1)*100+i]=x)}}}};vm.runInNewContext(fs.readFileSync(path.join(ROOT,`lv/${k}.js`),'utf8'),w)}
const POOL=load('grilles.js').POOL;
if(LV.length!==1000||LV.some(x=>typeof x!=='string'))err('il faut exactement 1000 niveaux ('+LV.length+')');
for(let k=1;k<=10;k++)if(LV.slice((k-1)*100,k*100).length!==100)err('paquet '+k+' incomplet');
const seen=new Map();
function chk(g,tag){
  if(!/^\d+\.[.#0-4]+$/.test(g)){err(tag+' format');return null}
  const n=+g.slice(0,g.indexOf('.')),cs=g.slice(g.indexOf('.')+1);if(cs.length!==n*n){err(tag+' longueur');return null}
  const P=parse(g);
  if(P.walls.length<1){err(tag+' aucun mur numéroté');return null}
  const r=solve(P,4);if(!r.ok){err(tag+' non résolu par déduction');return null}
  const u=count(P,2);if(u.n!==1){err(tag+' solutions : '+u.n);return null}
  // la solution logique doit être la solution unique
  if(r.S.some((x,i)=>(x===1?1:0)!==u.sol[i])){err(tag+' solution logique ≠ solution exhaustive');return null}
  const c=canon(g);if(seen.has(c))err(tag+' doublon de '+seen.get(c));else seen.set(c,tag);
  return{P,r,n,L:lvlOf(r),sc:scoreOf(r.steps),clues:P.walls.length,st:r.steps}}
const rows=[];let prevN=0,prevS=-1;
LV.forEach((g,i)=>{const m=chk(g,'niveau '+(i+1));if(!m)return;rows.push(m);
  if(m.n<prevN)err('niveau '+(i+1)+' : taille décroissante');prevN=m.n;
  if(m.sc<prevS-1e-9)err('niveau '+(i+1)+' : difficulté en baisse ('+m.sc.toFixed(1)+' < '+prevS.toFixed(1)+')');prevS=m.sc;
  if(process.argv.includes('-v'))console.log(String(i+1).padStart(4),(m.n+'×'+m.n).padEnd(6),'L'+m.L,m.sc.toFixed(1))});
console.log('NIVEAUX (par dizaine : taille, nombres, niveau maximal, étapes 1/2/3/4 en moyenne, score moyen)');
for(let a=0;a<rows.length;a+=10){const s=rows.slice(a,a+10),av=f=>s.reduce((x,m)=>x+f(m),0)/s.length,c=l=>av(m=>m.st.filter(t=>t.l===l).length).toFixed(0);
  const tail=a%100===0;
  console.log(`${String(a+1).padStart(4)}-${String(a+10).padEnd(4)} ${(s[0].n+'×'+s[0].n+(s[9].n!==s[0].n?'→'+s[9].n:'')).padEnd(9)} nombres ${av(m=>m.clues).toFixed(0).padStart(2)} L${Math.max(...s.map(m=>m.L))} ${[1,2,3,4].map(c).join('/').padEnd(9)} score ${av(m=>m.sc).toFixed(1).padStart(6)}${tail?'':''}`)}
const NM=['Facile','Moyen','Difficile','Expert'],SZ=[7,8,10,12];
console.log('\nRÉSERVE (POOL)');
if(!POOL||POOL.length!==4)err('POOL doit contenir 4 difficultés');
(POOL||[]).forEach((a,d)=>{if(a.length<60)err(NM[d]+' : '+a.length+' grilles (<60)');
  const H={};let sc=[];a.forEach((g,i)=>{const m=chk(g,NM[d]+' #'+i);if(!m)return;H['L'+m.L]=(H['L'+m.L]||0)+1;sc.push(m.sc);if(m.n!==SZ[d])err(NM[d]+' #'+i+' taille '+m.n)});
  sc.sort((x,y)=>x-y);console.log(NM[d].padEnd(9),String(a.length).padStart(3),'grilles',SZ[d]+'×'+SZ[d],'score',sc[0].toFixed(0)+'–'+sc[sc.length-1].toFixed(0),'(médiane '+sc[sc.length>>1].toFixed(0)+')','niveau mesuré',JSON.stringify(H))});
// les 8 symétries utilisées en jeu doivent donner des grilles tout aussi valides (réserve : toutes ; niveaux : pas de symétrie en jeu)
let symBad=0;(POOL||[]).forEach(a=>a.forEach(g=>{for(let t=1;t<8;t++)if(!solve(parse(sym(g,t)),4).ok)symBad++}));
if(symBad)err(symBad+' grilles de réserve invalides après symétrie');else console.log('Symétries : les 8 transformées des 256 grilles de réserve sont résolues par déduction');
let tot=0;const sz=f=>fs.statSync(path.join(ROOT,f)).size;
const files=['levels.js',...Array.from({length:9},(_,i)=>`lv/${i+2}.js`)];
files.forEach(f=>{const s=sz(f);if(s>40*1024)err(f+' > 40 Ko');tot+=s});
console.log('\nPoids : paquets de niveaux',files.map(f=>(sz(f)/1024).toFixed(1)).join('/'),'Ko ; grilles.js',(sz('grilles.js')/1024).toFixed(1),'Ko');
if(sz('grilles.js')>100*1024)err('grilles.js > 100 Ko');
if(bad){console.log('\n'+bad+' erreur(s)');process.exit(1)}console.log('\nTout est valide : '+(LV.length)+' niveaux + '+POOL.reduce((a,b)=>a+b.length,0)+' grilles de réserve, solution unique et résolution logique confirmées.');
