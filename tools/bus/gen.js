// Générateur de Bus : écrit bus/levels.js, bus/lv/2.js … lv/10.js (1000 niveaux) et bus/grilles.js (64 grilles par difficulté).
// Usage : nice -n 10 node tools/bus/gen.js            (déterministe, 2 threads ; quelques minutes)
//         node tools/bus/gen.js --levels | --pool      (une seule des deux parties)
// Difficulté mesurée exactement (toutes les positions) : D = -log10(réussite d'un joueur glouton) + ½·(-log10(réussite au hasard)).
const fs=require('fs'),path=require('path'),{Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const {ROOT}=require('./lib.js');

// Paliers de niveaux : [premier, dernier, w, h, n min, n max, couleurs min, max, places, D visé au début, à la fin]
const BANDS=[
  [1,10,4,4,3,4,2,2,4,0,0],
  [11,40,5,5,5,6,3,3,4,0,.3],
  [41,100,6,5,7,8,3,3,4,.2,.5],
  [101,200,6,6,9,10,4,4,4,.45,.8],
  [201,300,7,6,11,12,4,4,4,.8,1.2],
  [301,400,7,6,12,13,5,5,4,1.15,1.5],
  [401,500,7,7,14,15,5,5,4,1.45,1.8],
  [501,600,8,7,16,17,6,6,4,1.75,2.1],
  [601,700,8,7,18,19,6,6,4,2.05,2.4],
  [701,800,8,7,18,19,7,7,4,2.35,2.7],
  [801,900,8,7,18,19,6,7,3,2.65,3],
  [901,1000,8,7,19,20,7,7,3,2.95,3.4]];
// Difficultés des modes Du jour / Libre : [w,h,n min,n max,C,S, D min, D max]
const POOL=[[6,5,8,8,3,4,.1,.5],[7,6,12,12,4,4,.8,1.4],[8,7,16,17,6,4,1.6,2.3],[8,7,19,20,7,3,2.6,3.8]];

if(!isMainThread){
  const {make,X,exact,score}=require('./make.js');
  parentPort.on('message',({id,p,seed})=>{const R=X.rng(seed);let r=null;
    for(let t=0;t<6&&!r;t++){const m=make({...p,l3:.25,l4:p.w>=7?.08:0},R,10);if(!m)continue;const e=exact(m.L,2e5);if(!e)continue;r={s:X.fmtL(m.L),D:score(e),pg:e.pg,pr:e.pr,O:m.O}}
    parentPort.postMessage({id,r})});
  return;
}
const NW=+process.env.NW||2;
function runAll(jobs){return new Promise(done=>{const out=new Array(jobs.length);let next=0,fin=0;
  const ws=[...Array(NW)].map(()=>new Worker(__filename));
  const feed=w=>{if(next<jobs.length){const id=next++;w.postMessage({id,...jobs[id]})}};
  ws.forEach(w=>{w.on('message',({id,r})=>{out[id]=r;fin++;if(fin%200===0)process.stderr.write(fin+'/'+jobs.length+'\r');if(fin===jobs.length){ws.forEach(x=>x.terminate());done(out)}else feed(w)});feed(w)})})}
const pickRange=(a,b,R)=>a+Math.floor(R()*(b-a+1));
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// Choisit, parmi les candidats, ceux qui suivent au mieux les cibles (croissantes), puis les range par difficulté croissante.
// Candidats triés par difficulté ; pour chaque cible (croissante), le premier candidat non pris qui l'atteint (sinon le plus proche en dessous).
function assign(cands,targets){const c=cands.slice().sort((a,b)=>a.D-b.D),res=[];let j=0;
  targets.forEach((t,k)=>{const left=targets.length-k;let i=j;while(i<c.length-left&&c[i].D<t)i++;
    if(i>j&&c[i].D-t>t-c[i-1].D)i--;res.push(c[i]);j=i+1});
  return res}
const seen=new Set;
async function levels(){const R=rng(20261221),jobs=[];
  for(const b of BANDS){const nb=b[1]-b[0]+1,M=b[0]===1?nb*2:nb*9;
    for(let k=0;k<M;k++){const hard=Math.min(1,Math.max(0,(k/M)*1.1-.05+(R()-.5)*.2));
      jobs.push({band:b,p:{w:b[2],h:b[3],n:pickRange(b[4],b[5],R),C:pickRange(b[6],b[7],R),S:b[8],hard},seed:(R()*2**31)|0})}}
  const out=await runAll(jobs),L=[];
  for(const b of BANDS){const nb=b[1]-b[0]+1,c=[];out.forEach((r,i)=>{if(r&&jobs[i].band===b&&!seen.has(r.s)){c.push(r)}});
    const tg=[...Array(nb)].map((_,i)=>b[9]+(b[10]-b[9])*i/Math.max(1,nb-1)),a=assign(c,tg);a.forEach(x=>seen.add(x.s));L.push(...a);
    console.log(`niveaux ${b[0]}-${b[1]} ${b[2]}×${b[3]} : ${c.length} candidats, D ${a[0].D.toFixed(2)} → ${a[a.length-1].D.toFixed(2)} (visé ${b[9]} → ${b[10]})`)}
  fs.mkdirSync(path.join(ROOT,'bus','lv'),{recursive:true});
  for(let k=1;k<=10;k++){const part=L.slice((k-1)*100,k*100).map(x=>JSON.stringify(x.s)).join(',\n');
    const head=`/* Bus : niveaux ${(k-1)*100+1} à ${k*100} — "whS|véhicules|file" (parking w×h, S places à la gare ; véhicule = x y longueur sens(u r d l) couleur ; file en séries). Générés par tools/bus/gen.js, chacun résolu. */\n`;
    fs.writeFileSync(path.join(ROOT,'bus',k===1?'levels.js':'lv/'+k+'.js'),head+`Cogito.levels.add(${k},[\n${part}\n]);\n`)}
  fs.writeFileSync(path.join(__dirname,'levels-D.json'),JSON.stringify(L.map(x=>+x.D.toFixed(3))));}
async function pool(){const R=rng(777),jobs=[];
  POOL.forEach((p,l)=>{for(let k=0;k<600;k++)jobs.push({l,p:{w:p[0],h:p[1],n:pickRange(p[2],p[3],R),C:p[4],S:p[5],hard:l/3*.7+R()*.3},seed:(R()*2**31)|0})});
  const out=await runAll(jobs),P=[];
  POOL.forEach((p,l)=>{const c=out.filter((r,i)=>r&&jobs[i].l===l&&r.D>=p[6]&&r.D<=p[7]&&!seen.has(r.s)).slice(0,64);c.forEach(x=>seen.add(x.s));
    console.log(`grilles ${l} : ${c.length} (D ${Math.min(...c.map(x=>x.D)).toFixed(2)} → ${Math.max(...c.map(x=>x.D)).toFixed(2)})`);P.push(c.map(x=>x.s))});
  fs.writeFileSync(path.join(ROOT,'bus','grilles.js'),`/* Bus : grilles des modes Du jour et Libre, par difficulté (Facile, Moyen, Difficile, Expert). Générées et résolues hors ligne (tools/bus/gen.js). */\nwindow.POOL=[\n${P.map(a=>'['+a.map(s=>JSON.stringify(s)).join(',')+']').join(',\n')}\n];\n`)}
(async()=>{const a=process.argv.slice(2);const t=Date.now();
  if(!a.includes('--pool'))await levels();
  if(!a.includes('--levels'))await pool();
  console.log('terminé en',((Date.now()-t)/1000|0)+' s')})();
