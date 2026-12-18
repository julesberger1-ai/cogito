// Revérifie TOUTES les grilles (levels.js, lv/2…10.js, grilles.js) : format, solution unique (recherche exhaustive indépendante),
// résolution logique sans deviner, symétries, doublons, progression, poids. Sort en erreur (code 1) si une grille est invalide.
// Usage : node tools/tentes/check.js [-v]
const fs=require('fs'),path=require('path'),vm=require('vm');
const {core,count,ROOT}=require('./lib.js');
const {parse,solve,lvlOf,scoreOf,sym,canon}=core;
let bad=0;const err=m=>{bad++;if(bad<40)console.log('ERREUR',m)};
const run=f=>{const w={},Cogito={levels:{add:(k,a)=>{(w.CH=w.CH||{})[k]=a}}};vm.runInNewContext(fs.readFileSync(path.join(ROOT,f),'utf8'),{window:w,Cogito});return w};
const w1=run('levels.js');
let LV=(w1.LEVELS||[]).slice();if(LV.length!==100)err('levels.js : '+LV.length+' niveaux au lieu de 100');
for(let k=2;k<=10;k++){const a=run('lv/'+k+'.js').CH;if(!a||!a[k]||a[k].length!==100){err('levels-'+k+'.js : paquet incomplet');continue}LV=LV.concat(a[k])}
const POOL=run('grilles.js').POOL||[];
const seen=new Map();
function chk(g,tag,full){
  if(typeof g!=='string'||!/^\d+:\d+:\d+:[T.]+$/.test(g)){err(tag+' format');return null}
  const[sz,rs,cs,cells]=g.split(':'),n=+sz;
  if(n<5||n>13||rs.length!==n||cs.length!==n||cells.length!==n*n){err(tag+' dimensions');return null}
  const nt=[...cells].filter(c=>c==='T').length;
  if([...rs].reduce((a,b)=>a+ +b,0)!==nt||[...cs].reduce((a,b)=>a+ +b,0)!==nt){err(tag+' totaux ≠ nombre d’arbres');return null}
  const k=canon(g);if(seen.has(k))err(tag+' doublon de '+seen.get(k));else seen.set(k,tag);
  const P=parse(g),r=solve(P,4);
  if(!r.ok){err(tag+' non résolu par déduction');return null}
  const u=count(g,2);if(u.n!==1){err(tag+' solutions : '+u.n);return null}
  P.tr.forEach((_,t)=>{});
  if(r.S.some((v,i)=>(v===2)!==!!(u.sol&&u.sol[i]))){err(tag+' solution logique ≠ exhaustive');return null}
  if(full)for(let t=1;t<8;t++){const h=sym(g,t),r2=solve(parse(h),4);if(!r2.ok||count(h,2).n!==1){err(tag+' symétrie '+t+' invalide');break}}
  return{P,r,L:lvlOf(r),score:scoreOf(r),n}}
console.log('NIVEAUX — courbe par dizaine : n° · taille · score moyen · technique max · étapes par technique (1/2/3/4)');
let prevN=0,prevS=-1,rows=[],dec=[],t0=Date.now();
LV.forEach((g,i)=>{const m=chk(g,'niveau '+(i+1),i%10===0);if(!m)return;
  if(m.n<prevN)err('niveau '+(i+1)+' : taille décroissante');
  if(m.n===prevN&&m.score<prevS)err('niveau '+(i+1)+' : difficulté en baisse dans le palier ('+m.score+' < '+prevS+')');
  if(m.n>prevN){prevN=m.n;prevS=-1}prevS=Math.max(prevS,m.score);
  if(i<5&&m.L>1)err('niveau '+(i+1)+' : trop dur pour l’initiation');
  dec.push(m);
  if(dec.length===10){const c=l=>dec.reduce((a,x)=>a+x.r.steps.filter(s=>s.l===l).length,0),sz=[...new Set(dec.map(x=>x.n))].join('/');
    console.log(String(i-8).padStart(4)+'–'+String(i+1).padEnd(4),(sz+'×').padEnd(6),'score',(dec.reduce((a,x)=>a+x.score,0)/10).toFixed(1).padStart(6),' L'+Math.max(...dec.map(x=>x.L)),' ',[1,2,3,4].map(c).join('/'));dec=[]}});
if(LV.length!==1000)err('1000 niveaux attendus, '+LV.length);
const NM=['Facile','Moyen','Difficile','Expert'],SZ=[6,8,10,12];
console.log('\nPOOL');
if(POOL.length!==4)err('POOL doit contenir 4 difficultés');
POOL.forEach((a,d)=>{if(a.length<60)err(NM[d]+' : '+a.length+' grilles (<60)');
  const H={};let sc=0;a.forEach((g,i)=>{const m=chk(g,NM[d]+' #'+i,true);if(!m)return;H['L'+m.L]=(H['L'+m.L]||0)+1;sc+=m.score;if(m.n!==SZ[d])err(NM[d]+' #'+i+' taille '+m.n)});
  console.log(NM[d].padEnd(9),String(a.length).padStart(3),'grilles',SZ[d]+'×'+SZ[d],' score moyen',(sc/a.length).toFixed(1),' technique max',JSON.stringify(H))});
console.log('\nPoids :');let tot=0;
for(let k=1;k<=10;k++){const f=k===1?'levels.js':'lv/'+k+'.js',s=fs.statSync(path.join(ROOT,f)).size;tot+=s;if(s>40*1024)err(f+' > 40 Ko')}
const gs=fs.statSync(path.join(ROOT,'grilles.js')).size;if(gs>100*1024)err('grilles.js > 100 Ko');
console.log('  paquets de niveaux',(tot/1024).toFixed(1),'Ko au total (< 40 Ko chacun) ; grilles.js',(gs/1024).toFixed(1),'Ko');
console.log('Durée du contrôle :',((Date.now()-t0)/1000).toFixed(0),'s');
if(bad){console.log('\n'+bad+' erreur(s)');process.exit(1)}console.log('\nTout est valide : '+LV.length+' niveaux + '+POOL.reduce((a,b)=>a+b.length,0)+' grilles du pool, solution unique et déduction sans deviner.');
