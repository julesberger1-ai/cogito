// Générateur de Bus : écrit bus/levels.js, bus/lv/2.js … lv/10.js (1000 niveaux) et bus/grilles.js (64 grilles par difficulté).
// Usage : nice -n 10 node tools/bus/gen.js            (déterministe, 2 threads ; quelques minutes)
//         node tools/bus/gen.js --levels | --pool      (une seule des deux parties)
// Difficulté mesurée par parties simulées (voir rate dans make.js) : surtout un joueur « malin » qui suit la file, puis glouton et hasard.
const fs=require('fs'),path=require('path'),{Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const {ROOT}=require('./lib.js');

// Paliers de niveaux : [premier, dernier, w, h, n min, n max, couleurs, places]
const BANDS=[
  [1,10,5,5,4,6,2,4],
  [11,50,6,6,8,10,3,4],
  [51,100,6,7,11,13,3,3],
  [101,200,7,8,14,17,4,3],
  [201,300,8,8,17,20,4,3],
  [301,400,8,9,20,23,5,3],
  [401,500,9,9,23,26,5,3],
  [501,600,9,10,26,29,6,3],
  [601,700,9,11,29,32,6,3],
  [701,800,10,11,32,35,7,3],
  [801,900,10,12,35,38,7,3],
  [901,1000,10,12,38,42,7,3]];
// Difficulté visée au niveau n (mesure D de make.js), croissante sur les 1000 niveaux
const TGT=n=>n<=10?0:DMAX*Math.pow((n-10)/990,.7);let DMAX=0;
// Difficultés des modes Du jour / Libre : [w,h,n min,n max,C,S, quantile min, max de difficulté parmi les candidats]
const POOL=[[8,9,19,21,4,3,.35,.75],[9,10,26,29,5,3,.6,.92],[10,11,32,35,6,3,.75,1],[10,12,39,42,7,3,.88,1]];

if(!isMainThread){
  const {make,X,rate}=require('./make.js');
  parentPort.on('message',({id,p,seed})=>{const R=X.rng(seed);let r=null;
    for(let t=0;t<6&&!r;t++){const m=make({...p,l3:.25,l4:p.w>=7?.08:0},R,10);if(!m)continue;const e=rate(m.L,R);r={s:X.fmtL(m.L),D:e.D,ps:e.ps}}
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
// Pour chaque cible, le candidat non pris le plus proche ; puis rangement par difficulté croissante.
function assign(cands,targets){const used=new Set,res=[];
  for(const t of targets){let bi=-1,bd=1e9;cands.forEach((c,i)=>{if(!used.has(i)&&Math.abs(c.D-t)<bd){bd=Math.abs(c.D-t);bi=i}});used.add(bi);res.push(cands[bi])}
  return res.sort((a,b)=>a.D-b.D)}
const seen=new Set;
async function levels(){const R=rng(20261221),jobs=[];
  for(const b of BANDS){const nb=b[1]-b[0]+1,M=nb*8;
    for(let k=0;k<M;k++)jobs.push({band:b,p:{w:b[2],h:b[3],n:pickRange(b[4],b[5],R),C:b[6],S:b[7],hard:.5+.5*R()},seed:(R()*2**31)|0})}
  const out=await runAll(jobs),L=[];
  {const last=out.filter((r,i)=>r&&jobs[i].band===BANDS[BANDS.length-1]).map(r=>r.D).sort((a,b)=>a-b);DMAX=last[Math.floor(last.length*.9)];console.log('D visé au niveau 1000 :',DMAX.toFixed(2))}
  for(const b of BANDS){const nb=b[1]-b[0]+1,c=out.filter((r,i)=>r&&jobs[i].band===b&&!seen.has(r.s)).sort((x,y)=>x.D-y.D),a=[];
    // cibles sur une courbe globale croissante : pas de retour en arrière d'un palier à l'autre
    const u=assign(c,[...Array(nb)].map((_,i)=>TGT(b[0]+i)));u.forEach(x=>seen.add(x.s));L.push(...u);
    console.log(`niveaux ${b[0]}-${b[1]} ${b[2]}×${b[3]} : ${c.length} candidats, D ${u[0].D.toFixed(2)} → ${u[nb-1].D.toFixed(2)}, malin gagnant ${(u.reduce((a,x)=>a+x.ps,0)/nb*100).toFixed(0)} %`)}
  fs.mkdirSync(path.join(ROOT,'bus','lv'),{recursive:true});
  for(let k=1;k<=10;k++){const part=L.slice((k-1)*100,k*100).map(x=>JSON.stringify(x.s)).join(',\n');
    const head=`/* Bus : niveaux ${(k-1)*100+1} à ${k*100} — "whS|véhicules|file" (parking w×h en base 36, S places à la gare ; véhicule = x y longueur sens(u r d l) couleur ; file en séries). Générés par tools/bus/gen.js, chacun résolu. */\n`;
    fs.writeFileSync(path.join(ROOT,'bus',k===1?'levels.js':'lv/'+k+'.js'),head+`Cogito.levels.add(${k},[\n${part}\n]);\n`)}
  fs.writeFileSync(path.join(__dirname,'levels-D.json'),JSON.stringify(L.map(x=>+x.D.toFixed(3))));}
async function pool(){const R=rng(777),jobs=[];
  POOL.forEach((p,l)=>{for(let k=0;k<400;k++)jobs.push({l,p:{w:p[0],h:p[1],n:pickRange(p[2],p[3],R),C:p[4],S:p[5],hard:.5+.5*R()},seed:(R()*2**31)|0})});
  const out=await runAll(jobs),P=[];
  POOL.forEach((p,l)=>{const c=out.filter((r,i)=>r&&jobs[i].l===l&&!seen.has(r.s)).sort((x,y)=>x.D-y.D),hi=Math.ceil(p[7]*c.length),c2=c.slice(Math.max(0,Math.min(Math.floor(p[6]*c.length),hi-64)),hi);
    const sel=[];for(let i=0;i<64;i++)sel.push(c2[Math.floor(i*c2.length/64)]);sel.forEach(x=>seen.add(x.s));
    console.log(`grilles ${l} : ${sel.length} (D ${sel[0].D.toFixed(2)} → ${sel[63].D.toFixed(2)}, joueur malin gagnant en moyenne ${(sel.reduce((a,x)=>a+x.ps,0)/64*100).toFixed(0)} %)`);P.push(sel.map(x=>x.s))});
  fs.writeFileSync(path.join(ROOT,'bus','grilles.js'),`/* Bus : grilles des modes Du jour et Libre, par difficulté (Facile, Moyen, Difficile, Expert). Générées et résolues hors ligne (tools/bus/gen.js). */\nwindow.POOL=[\n${P.map(a=>'['+a.map(s=>JSON.stringify(s)).join(',')+']').join(',\n')}\n];\n`)}
(async()=>{const a=process.argv.slice(2);const t=Date.now();
  if(!a.includes('--pool'))await levels();
  if(!a.includes('--levels'))await pool();
  console.log('terminé en',((Date.now()-t)/1000|0)+' s')})();
