// Génère lampes/levels.js … lv/10.js (1000 niveaux) et lampes/grilles.js (POOL : 4 difficultés × 64 grilles).
// Graines fixes : la sortie est reproductible. Usage : node tools/lampes/gen.js   (≈ 5 à 10 min, un seul processus)
// Chaque grille est résolue par le solveur logique embarqué dans index.html (donc solution unique, sans deviner) ; la difficulté est le « score » mesuré
// (nombre d'étapes pondéré par la technique : 1 directe, 2 case qui en verrait deux autres, 3 hypothèse à un coup…).
const fs=require('fs'),path=require('path');
const {make,scoreOf,lvlOf,rng,canon,ROOT}=require('./lib.js');
const R=rng(20261218);
// Tailles par paliers de niveaux, et courbe de difficulté visée (score mesuré) selon le niveau
const BANDS=[[5,1,24],[6,25,70],[7,71,140],[8,141,300],[9,301,450],[10,451,650],[11,651,850],[12,851,1000]];
const ANCH=[[1,3],[8,4.5],[24,8],[25,8.5],[70,12.5],[100,14],[140,18],[200,23],[300,32],[450,50],[600,75],[650,84],[850,125],[1000,200]];
const target=n=>{for(let i=1;i<ANCH.length;i++)if(n<=ANCH[i][0]){const[a,x]=ANCH[i-1],[b,y]=ANCH[i];return x*Math.pow(y/x,(n-a)/(b-a))}return ANCH[ANCH.length-1][1]};
// Réserve : 4 difficultés (taille, fenêtre de score)
const POOLS=[[7,10,17],[8,27,36],[10,60,90],[12,110,220]],PN=64;
const MULT={5:12,6:7,7:8,8:6,9:7,10:9,11:12,12:20}; // candidats acceptés par grille à choisir
const t0=Date.now(),seen=new Set();let cand={};
const CACHE=process.env.LAMPES_CACHE; // (développement) réserve de candidats mise en cache pour régler la sélection

const pick=(a,w)=>{let x=R()*w.reduce((s,y)=>s+y,0);for(let i=0;i<a.length;i++){x-=w[i];if(x<0)return a[i]}return a[a.length-1]};
if(CACHE&&fs.existsSync(CACHE))cand=JSON.parse(fs.readFileSync(CACHE,'utf8'));else{
for(const[n,a,b]of BANDS){
  const need=(b-a+1)*MULT[n]+(POOLS.find(p=>p[0]===n)?PN*4:0),L=cand[n]=[];let tries=0;
  while(L.length<need&&tries<need*10){tries++;
    // paramètres tirés au hasard : technique maximale, part de nombres conservés, densité des murs, longueur maximale d'un alignement
    const hard=n>=9||R()<.5,big=n>=10;
    const o=make(n,R,{cap:pick([1,2,3],big?[.05,.25,.7]:hard?[.15,.35,.5]:[.4,.4,.2]),keep:R()<.45?0:R()*.9,dens:.08+R()*.14,MR:pick([4,5,6,7],big?[.15,.3,.3,.25]:[.35,.3,.2,.15])});
    if(!o)continue;const c=canon(o.g);if(seen.has(c))continue;seen.add(c);
    L.push({g:o.g,sc:scoreOf(o.r.steps),L:lvlOf(o.r)})}
  L.sort((x,y)=>x.sc-y.sc);
  console.log(`${n}×${n} : ${L.length} candidats en ${tries} essais, score ${L[0].sc.toFixed(0)}–${L[L.length-1].sc.toFixed(0)} (médiane ${L[L.length>>1].sc.toFixed(0)}) [${((Date.now()-t0)/1000).toFixed(0)} s]`)}
if(CACHE)fs.writeFileSync(CACHE,JSON.stringify(cand))}
// Réserve d'abord (grilles réparties dans la fenêtre), puis niveaux dans ce qui reste
const POOL=POOLS.map(([n,lo,hi])=>{const L=cand[n].filter(c=>c.sc>=lo&&c.sc<=hi);
  if(L.length<PN)throw new Error(`réserve ${n}×${n} : seulement ${L.length} candidats dans [${lo},${hi}]`);
  const out=[];for(let j=0;j<PN;j++)out.push(L[Math.floor((j+.5)*L.length/PN)]);
  out.forEach(c=>{cand[n].splice(cand[n].indexOf(c),1)});
  // mélange déterministe : l'ordre n'a pas de sens de difficulté
  for(let i=out.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
  return out.map(c=>c.g)});
const LV=[];let floor=0;
for(const[n,a,b]of BANDS){const L=cand[n],m=b-a+1,ch=[],used=new Set();
  for(let k=0;k<m;k++){const t=target(a+k);let best=-1,bd=1e9;
    L.forEach((c,i)=>{if(used.has(i)||c.sc<floor)return;const d=Math.abs(Math.log(c.sc/t));if(d<bd){bd=d;best=i}});
    if(best<0)throw new Error(`niveaux ${n}×${n} : plus de candidat (score ≥ ${floor.toFixed(1)})`);used.add(best);ch.push(L[best])}
  ch.sort((x,y)=>x.sc-y.sc);floor=ch[ch.length-1].sc;ch.forEach(c=>LV.push(c))}
// Écriture
const q=a=>'['+a.map(g=>"'"+g+"'").join(',')+']';
for(let k=1;k<=10;k++){const a=LV.slice((k-1)*100,k*100).map(c=>c.g);
  const f=path.join(ROOT,k===1?'levels.js':`lv/${k}.js`);
  fs.writeFileSync(f,k===1
   ?`// Lampes : niveaux ${(k-1)*100+1} à ${k*100} (les suivants sont dans lv/2.js … lv/10.js, chargés à la demande).\n// Format d'une grille : « taille.cases » ; cases lues ligne par ligne : « . » case blanche, « # » mur sans nombre, « 0 » à « 4 » mur numéroté.\n// Fichier généré par tools/lampes/gen.js : ne pas modifier à la main.\nwindow.LEVELS=${q(a)};\n`
   :`// Lampes : niveaux ${(k-1)*100+1} à ${k*100} (généré par tools/lampes/gen.js)\nCogito.levels.add(${k},${q(a)});\n`)}
fs.writeFileSync(path.join(ROOT,'grilles.js'),`// Lampes : réserve de grilles pour « Du jour » et « Libre » : POOL[0..3] = Facile 7×7, Moyen 8×8, Difficile 10×10, Expert 12×12 (même format que levels.js).\n// Généré par tools/lampes/gen.js : ne pas modifier à la main.\nwindow.POOL=[\n${POOL.map(a=>q(a)).join(',\n')}\n];\n`);
console.log(`écrit ${LV.length} niveaux et ${POOL.map(a=>a.length)} grilles de réserve en ${((Date.now()-t0)/1000).toFixed(0)} s`);
