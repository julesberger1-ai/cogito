// Générateur de Tubes : écrit tubes/levels.js (100 niveaux) et tubes/grilles.js (POOL : 4 difficultés × 60).
// Usage : node tools/tubes/gen.js   (déterministe ; 2 threads ; quelques minutes)
const fs=require('fs'),path=require('path'),{Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const {ROOT,loadCore,fmt}=require('./lib.js');
const X=loadCore(),{rng,shuffle,beam,astar,movesOf,doMove,isWon,uni}=X;

// Niveaux : [couleurs, tubes vides, nombre de niveaux, coups de référence visés au premier niveau du palier, au dernier]
const GROUPS=[[2,1,4,3,5],[3,2,9,6,9],[4,2,10,10,16],[5,2,11,13,20],[6,2,12,16,24],[7,2,12,20,28],[8,2,13,23,32],[9,2,14,26,36],[10,2,15,29,39]];
// Du jour / Libre : [couleurs, 2 vides, visé min, visé max, essais de montée]
const POOLS=[[4,2,12,16,200],[6,2,18,23,250],[8,2,25,30,300],[10,2,35,40,500]];
const POOL_N=60;

const randomConfig=(C,E,R)=>{for(;;){const d=[];for(let c=0;c<C;c++)for(let k=0;k<CAPN;k++)d.push('abcdefghij'[c]);shuffle(d,R);
  const S=[];for(let i=0;i<C;i++)S.push(d.slice(i*CAPN,i*CAPN+CAPN).join(''));if(S.some(uni))continue;for(let e=0;e<E;e++)S.push('');return S}};
const CAPN=X.CAP;
// estimation rapide du nombre de coups (faisceau), -1 si pas de solution trouvée vite
function estimate(S){const b=beam(S,60,1);if(b)return b.length;const a=astar(S,{w:2,max:30000});return a.path?a.path.length:-1}
// couleurs renommées dans l’ordre d’apparition (a, b, c…) pour un format canonique
function canon(S){const m={};let n=0;return S.map(t=>[...t].map(x=>m[x]||(m[x]=String.fromCharCode(97+n++))).join(''))}
// Mesure de difficulté « culs-de-sac » : part des déviations de 3 coups au hasard qui allongent la meilleure solution (ou la rendent impossible)
function trap(S,par,R){let bad=0,dead=0;const N=24;
  for(let t=0;t<N;t++){let T=S;for(let k=0;k<3;k++){const mv=movesOf(T);if(!mv.length)break;const m=mv[R()*mv.length|0];T=doMove(T,m[0],m[1],m[2])}
    if(isWon(T))continue;const b=beam(T,100,1);if(!b){bad++;dead++}else if(b.length+3>par)bad++}
  return{trap:bad/N,dead:dead/N}}

function make(task){
  for(let att=0;att<8;att++){const R=rng(task.seed*131+att),C=task.C,E=task.E;let best=null;
    for(let t=0;t<80;t++){const S=randomConfig(C,E,R),p=estimate(S);if(p<0)continue;
      if(!best||Math.abs(p-task.target)<Math.abs(best.p-task.target))best={S,p};if(p===task.target)break}
    if(!best)continue;let S=best.S,p=best.p;
    // montée : on échange deux doses de deux tubes pour allonger la solution, jusqu’au nombre de coups visé
    for(let s=0;s<task.steps&&p<task.target;s++){const T=S.slice(),i=R()*C|0,j=R()*C|0;if(i===j)continue;
      const a=R()*CAPN|0,b=R()*CAPN|0,ti=[...T[i]],tj=[...T[j]];[ti[a],tj[b]]=[tj[b],ti[a]];T[i]=ti.join('');T[j]=tj.join('');
      if(T.some(x=>x&&uni(x)))continue;const q=estimate(T);if(q>=p){S=T;p=q}}
    const a=astar(S,{w:1,max:2e6});let par,exact=false;
    if(a.dead)continue;
    if(a.path){par=a.path.length;exact=true}
    else{par=1e9;for(const [W,sd] of [[1500,1],[1500,2],[1500,3]]){const b=beam(S,W,sd);if(b)par=Math.min(par,b.length)}if(par===1e9)continue}
    if(par<2*C-1)continue; // trop simple pour sa taille
    const tr=trap(S,par,R);
    return{S:canon(S),par,exact,trap:tr.trap,dead:tr.dead}}
  throw new Error('échec tâche '+JSON.stringify(task))}

if(!isMainThread){
  const out=[];for(const t of workerData.tasks)out.push({id:t.id,r:make(t)});
  parentPort.postMessage(out);
}else{
  const tasks=[];let id=0;
  GROUPS.forEach(([C,E,n,lo,hi],g)=>{for(let k=0;k<n;k++){const target=Math.round(lo+(hi-lo)*(n>1?k/(n-1):0));tasks.push({id:id++,kind:'L',g,C,E,target,steps:300,seed:1000+g*100+k})}});
  POOLS.forEach(([C,E,lo,hi,steps],l)=>{const R=rng(77+l);for(let k=0;k<POOL_N;k++){const target=lo+Math.floor(R()*(hi-lo+1));tasks.push({id:id++,kind:'P',l,C,E,target,steps,seed:5000+l*1000+k})}});
  const T0=Date.now(),NW=2,parts=[...Array(NW)].map(()=>[]);tasks.forEach((t,i)=>parts[i%NW].push(t));
  Promise.all(parts.map(ts=>new Promise((ok,ko)=>{const w=new Worker(__filename,{workerData:{tasks:ts}});w.on('message',ok);w.on('error',ko)}))).then(res=>{
    const R=[];res.flat().forEach(x=>R[x.id]=x.r);
    // niveaux : par palier, tri par nombre de coups puis par culs-de-sac
    const levels=[];GROUPS.forEach((_,g)=>{const L=tasks.filter(t=>t.kind==='L'&&t.g===g).map(t=>R[t.id]);L.sort((a,b)=>a.par-b.par||a.trap-b.trap);levels.push(...L)});
    const pool=POOLS.map((_,l)=>tasks.filter(t=>t.kind==='P'&&t.l===l).map(t=>R[t.id]));
    const dup=new Set();for(const r of[...levels,...pool.flat()]){const k=r.S.join(' ');if(dup.has(k))throw new Error('doublon '+k);dup.add(k)}
    fs.writeFileSync(path.join(ROOT,'tubes','levels.js'),'/* Tubes : 100 niveaux fixes — \'coups de référence|tubes\' (tubes séparés par un espace, du fond vers le sommet, une lettre a-j par couleur, - = tube vide). Générés et résolus hors ligne (tools/tubes/gen.js). */\nwindow.LEVELS=[\n'+levels.map(r=>JSON.stringify(fmt(r.par,r.S))).join(',\n')+'\n];\n');
    fs.writeFileSync(path.join(ROOT,'tubes','grilles.js'),'/* Tubes : configurations des modes Du jour et Libre, par difficulté (Facile 4, Moyen 6, Difficile 8, Expert 10 couleurs) — \'coups de référence|tubes\'. Générées et résolues hors ligne (tools/tubes/gen.js). */\nwindow.POOL=[\n'+pool.map(L=>'['+L.map(r=>JSON.stringify(fmt(r.par,r.S))).join(',')+']').join(',\n')+'\n];\n');
    const ex=[...levels,...pool.flat()].filter(r=>r.exact).length;
    console.log(`écrit : ${levels.length} niveaux, ${pool.map(p=>p.length).join('/')} grilles de POOL ; référence optimale prouvée : ${ex}/${levels.length+pool.flat().length} ; ${((Date.now()-T0)/1000).toFixed(0)} s`);
  }).catch(e=>{console.error(e);process.exit(1)});
}
