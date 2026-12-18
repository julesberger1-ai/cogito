// Générateur de Tubes : écrit tubes/levels.js … lv/10.js (1000 niveaux, paquets de 100) ; chaque niveau est résolu par A* (optimum PROUVÉ).
// Usage : nice -n 10 node tools/tubes/gen.js     (déterministe, graines fixes ; 2 threads, NW=1 pour un seul ; quelques minutes)
//         node tools/tubes/gen.js --pool         (ANCIEN : régénère aussi tubes/grilles.js — NE PAS LE FAIRE : cela changerait les grilles du jour archivées)
const fs=require('fs'),path=require('path'),{Worker,isMainThread,parentPort,workerData}=require('worker_threads');
const {ROOT,loadCore,fmt,canonKey}=require('./lib.js');
const X=loadCore(),{rng,shuffle,beam,astar,movesOf,doMove,isWon,uni}=X;
const CAPN=X.CAP;

/* Formes de départ (capacité 4) : V0 = C tubes pleins + 2 vides ; V1 = C-1 pleins + 2 tubes à moitié remplis (2 doses) + 1 vide ;
   V2 = C pleins + 1 seul tube vide (marge minimale). Aucun tube de 2 doses ou plus n’est d’une seule couleur au départ. */
const shape=(C,V)=>V===0?[...Array(C).fill(4),0,0]:V===1?[...Array(C-1).fill(4),2,2,0]:[...Array(C).fill(4),0];
// Paliers : un par nombre de couleurs, [couleurs, nombre de niveaux, coups de référence visés au 1er niveau, au dernier, forme du dernier palier]. La cible monte
// linéairement ; le dernier niveau d’un palier = le premier du suivant (courbe continue, sans retour en arrière). Les plafonds ci-dessous sont ceux que le générateur
// atteint réellement (mesurés) : au-delà, les cibles ne sont plus tenues. Un niveau sur trois (dans la partie haute de chaque palier) est de forme V1 (tubes à moitié remplis) ; à 10 couleurs, un sur sept (cibles ≤ 35) est de forme V2 (un seul tube vide).
const TIERS=[[2,4,3,5,2],[3,12,6,9],[4,84,9,14],[5,100,14,18],[6,140,18,22],[7,140,22,26],[8,150,26,29],[9,120,29,33],[10,250,34,37]];
const CAPV1={4:14,5:18,6:21,7:25,8:29,9:33,10:36};
const variantOf=(C,V0,k,target)=>V0!==undefined?V0:C===10&&k%7===3&&target<=35?2:(k%3===2&&CAPV1[C]&&target>=CAPV1[C]-3&&target<=CAPV1[C]?1:0);

function randomShape(C,V,R){for(;;){const d=[];for(let c=0;c<C;c++)for(let k=0;k<CAPN;k++)d.push('abcdefghij'[c]);shuffle(d,R);let p=0;
  const S=shape(C,V).map(s=>{const t=d.slice(p,p+s).join('');p+=s;return t});if(S.some(t=>t.length>1&&uni(t)))continue;return S}}
// optimum exact (A*), -1 si l’espace est trop grand ou sans issue
const opt=(S,max)=>{const a=astar(S,{w:1,max:max||2e5});return a.path?a.path.length:-1};
function canon(S){const m={};let n=0;return S.map(t=>[...t].map(x=>m[x]||(m[x]=String.fromCharCode(97+n++))).join(''))}
// Difficulté « culs-de-sac » : part des déviations de 3 coups au hasard qui allongent la solution optimale (ou la rendent impossible)
function trap(S,par,R){let bad=0,dead=0;const N=32;
  for(let t=0;t<N;t++){let T=S;for(let k=0;k<3;k++){const mv=movesOf(T);if(!mv.length)break;const m=mv[R()*mv.length|0];T=doMove(T,m[0],m[1],m[2])}
    if(isWon(T))continue;const a=astar(T,{w:1,max:30000});let l;if(a.dead){bad++;dead++;continue}if(a.path)l=a.path.length;else{const b=beam(T,100,1);if(!b){bad++;dead++;continue}l=b.length}
    if(l+3>par)bad++}
  return{trap:bad/N,dead:dead/N}}

function makeLevel(task){
  const {C,V,target}=task;let keep=null;
  for(let att=0;att<(V===2?12:3);att++){const R=rng(task.seed*131+att);let S=null,p=-1;
    for(let t=0;t<(V===2?80:24);t++){const T=randomShape(C,V,R),q=opt(T,1e5);if(q<0)continue;if(!S||Math.abs(q-target)<Math.abs(p-target)){S=T;p=q}}
    if(!S)continue;
    // montée : on échange deux doses de deux tubes pour allonger la solution jusqu’à la cible (A* à chaque pas)
    for(let s=0;s<task.steps&&p<target;s++){const T=S.slice(),i=R()*T.length|0,j=R()*T.length|0;if(i===j||!T[i]||!T[j])continue;
      const a=R()*T[i].length|0,b=R()*T[j].length|0,ti=[...T[i]],tj=[...T[j]];[ti[a],tj[b]]=[tj[b],ti[a]];T[i]=ti.join('');T[j]=tj.join('');
      if(T.some(x=>x.length>1&&uni(x)))continue;const q=opt(T,1e5);if(q>=p){S=T;p=q}}
    if(p<2*C-1)continue;
    if(!keep||Math.abs(p-target)<Math.abs(keep.par-target))keep={S,par:p,R};
    if(p>=target)break}
  if(!keep)throw new Error('échec niveau '+JSON.stringify(task));
  const tr=trap(keep.S,keep.par,keep.R);
  return{S:canon(keep.S),par:keep.par,trap:tr.trap,dead:tr.dead,C,V}}

if(!isMainThread){
  const out=[];let i=0;for(const t of workerData.tasks){out.push({id:t.id,r:makeLevel(t)});if(++i%50===0)console.error('  … '+i+'/'+workerData.tasks.length+' (niveau '+t.id+')')}
  parentPort.postMessage(out);
}else if(process.argv.includes('--probe')){ // sonde : temps et résultat de 3 niveaux par palier (à l’échelle de la cible)
  TIERS.forEach(([C,n,lo,hi,V0],g)=>{for(const f of [0,.5,1]){const target=Math.round(lo+(hi-lo)*f),V=V0!==undefined?V0:f>=.5?1:0,t0=Date.now(),r=makeLevel({C,V,target,steps:C<=4?200:300,seed:777+g});console.log(`palier ${g} ${C}c V${V} cible ${target} -> ${r.par} trap ${r.trap.toFixed(2)} ${Date.now()-t0} ms`)}});
}else if(process.argv.includes('--pool')){
  console.log('--pool : voir tools/tubes/NOTES.md (ancien générateur du POOL, conservé dans l’historique) — refusé pour protéger les grilles du jour archivées.');process.exit(1);
}else{
  const tasks=[];let id=0;
  TIERS.forEach(([C,n,lo,hi,V0],g)=>{for(let k=0;k<n;k++){const target=Math.round(lo+(hi-lo)*(n>1?k/(n-1):0)),V=variantOf(C,V0,k,target);tasks.push({id:id++,g,C,V,target,steps:C<=4?200:300,seed:20000+g*1000+k})}});
  const T0=Date.now(),NW=+process.env.NW||2,parts=[...Array(NW)].map(()=>[]);tasks.forEach((t,i)=>parts[i%NW].push(t));
  Promise.all(parts.map(ts=>new Promise((ok,ko)=>{const w=new Worker(__filename,{workerData:{tasks:ts}});w.on('message',ok);w.on('error',ko)}))).then(res=>{
    const R=[];res.flat().forEach(x=>R[x.id]=x.r);
    // par palier : tri par nombre de coups puis par culs-de-sac
    const levels=[];TIERS.forEach((_,g)=>{const L=tasks.filter(t=>t.g===g).map(t=>R[t.id]);L.sort((a,b)=>a.par-b.par||a.trap-b.trap);levels.push(...L)});
    // doublons (à permutation des couleurs et des tubes près) : on retire une autre graine pour la même cible
    const seen=new Set();let redo=0;
    for(let i=0;i<levels.length;i++){let r=levels[i],k=canonKey(r.S);
      for(let a=1;seen.has(k)&&a<=40;a++){const t=tasks.find(t=>R[t.id]===r);r=makeLevel({...t,seed:t.seed+500000*a});R[t.id]=r;levels[i]=r;k=canonKey(r.S);redo++}
      if(seen.has(k))throw new Error('doublon irréductible '+r.S.join(' '));seen.add(k)}
    // après remplacement, l’ordre dans le palier doit rester trié
    let o=0;TIERS.forEach((_,g)=>{const n=tasks.filter(t=>t.g===g).length;const seg=levels.slice(o,o+n);seg.sort((a,b)=>a.par-b.par||a.trap-b.trap);seg.forEach((x,i)=>levels[o+i]=x);o+=n});
    if(redo)console.log(redo+' doublon(s) remplacé(s)');
    console.log('Mesure par centaine — coups de référence moyens / part de déviations de 3 coups qui allongent la solution (culs-de-sac) :');
    for(let k=0;k<10;k++){const L=levels.slice(k*100,k*100+100);console.log('  '+(k*100+1)+'-'+(k*100+100)+' : '+(L.reduce((a,r)=>a+r.par,0)/100).toFixed(1)+' coups, culs-de-sac '+(L.reduce((a,r)=>a+r.trap,0)/100).toFixed(2))}
    const HEAD=k=>'/* Tubes : niveaux '+((k-1)*100+1)+' à '+k*100+' — \'coups de référence|tubes\' (tubes séparés par un espace, du fond vers le sommet, une lettre a-j par couleur, - = tube vide ; coups de référence = optimum prouvé par A*). Générés par tools/tubes/gen.js. */\n';
    for(let k=1;k<=10;k++){const L=levels.slice((k-1)*100,k*100).map(r=>JSON.stringify(fmt(r.par,r.S))).join(',\n');
      fs.writeFileSync(path.join(ROOT,'tubes',k===1?'levels.js':'lv/'+k+'.js'),HEAD(k)+(k===1?'window.LEVELS=[\n':'Cogito.levels.add('+k+',[\n')+L+(k===1?'\n];\n':'\n]);\n'))}
    console.log(`écrit : ${levels.length} niveaux, ${((Date.now()-T0)/1000).toFixed(0)} s`);
  }).catch(e=>{console.error(e);process.exit(1)});
}
