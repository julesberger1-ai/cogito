// Générateur Sudoku : écrit sudoku/levels.js (100 niveaux) et sudoku/grilles.js (POOL : 80 grilles × 4 difficultés).
// Usage : node tools/sudoku/gen.js   (déterministe, quelques secondes)
const fs=require('fs'),path=require('path'),E=require('./lib.js');
const OUT=path.join(__dirname,'..','..','sudoku');
const R0=E.rng(20261218);
const rnd=(R,a,b)=>a+(R()*(b-a+1)|0);
const zeros=n=>new Array(n*n).fill(0);
const randSol=(n,R)=>E.solveBT(n,zeros(n),1,R)[0];
const cnt=g=>g.filter(Boolean).length;
// Retire les donnés par paires symétriques (rotation de 180°) tant que la grille reste résoluble au niveau L.
// o.min : nombre minimal de donnés ; o.stop : on s'arrête dès que le nombre est ≤ stop ; o.states : renvoie aussi chaque état intermédiaire.
function carve(n,sol,R,L,o){const N=n*n,g=sol.slice(),ord=[];for(let i=0;i<=(N-1)/2;i++)ord.push(i);E.shuffle(ord,R);const states=[];
  for(const i of ord){const j=N-1-i,c=cnt(g);if(o.stop&&c<=o.stop)break;if(c-(i===j?1:2)<(o.min||0))continue;
    const a=g[i],b=g[j];g[i]=g[j]=0;const r=E.run(n,g,L);
    if(!r.ok){g[i]=a;g[j]=b}else if(o.states)states.push({g:g.slice(),lvl:r.lvl,sc:E.score(n,g,r)})}
  const r=E.run(n,g,L);return{g,lvl:r.lvl,sc:E.score(n,g,r),states}}
const str=g=>g.join('');
// ---- POOL : 80 grilles par difficulté ----
const NP=80,POOL=[[],[],[],[]],seen=new Set();
const CFG=[
  {name:'Facile',L:1,ok:c=>c.lvl===1&&cnt(c.g)>=36,opt:R=>({min:36,stop:rnd(R,36,42)})},
  {name:'Moyen',L:2,ok:c=>c.lvl===2&&cnt(c.g)>=30&&cnt(c.g)<=34,opt:R=>({min:30,stop:rnd(R,30,34)})},
  {name:'Difficile',L:3,ok:c=>c.lvl===3,opt:R=>({min:20})},
  {name:'Expert',L:4,ok:c=>c.lvl===4,opt:R=>({min:17})}];
CFG.forEach((cf,k)=>{const R=E.rng(1000+k);let t=0;
  while(POOL[k].length<NP&&t<20000){t++;const c=carve(9,randSol(9,R),R,cf.L,cf.opt(R));const s=str(c.g);
    if(!cf.ok(c)||seen.has(s))continue;seen.add(s);POOL[k].push(s)}
  console.log(cf.name,POOL[k].length,'grilles en',t,'essais')});
// ---- Niveaux ----
// 9×9 : réserve équilibrée (Facile jusqu'à 52 donnés, Moyen, Difficile, Expert) triée par score, 78 niveaux répartis régulièrement.
const cand9=[];
CFG.forEach((cf,k)=>{const R=E.rng(5000+k);let t=0,got=0;
  while(got<70&&t<20000){t++;const o=cf.opt(R);if(k===0){o.stop=rnd(R,29,52);o.min=28}const c=carve(9,randSol(9,R),R,cf.L,{min:o.min,stop:o.stop});
    const s=str(c.g);if(!(k===0?c.lvl===1:cf.ok(c))||seen.has(s))continue;seen.add(s);cand9.push({g:c.g,sc:c.sc,lvl:c.lvl});got++}});
cand9.sort((a,b)=>a.sc-b.sc);
const pickRank=(arr,k)=>[...Array(k)].map((_,i)=>arr[Math.round(i*(arr.length-1)/(k-1))]);
// Petites tailles : tous les états intermédiaires de nombreuses descentes, retenus par score régulièrement espacé
function small(n,k,L,maxG,seed){const R=E.rng(seed),c=new Map();
  for(let t=0;t<120;t++){const r=carve(n,randSol(n,R),R,L,{states:true});r.states.concat([r]).forEach(s=>{if(cnt(s.g)<=maxG)c.set(str(s.g),{g:s.g,sc:s.sc,lvl:s.lvl})})}
  const a=[...c.values()].sort((p,q)=>p.sc-q.sc),lo=a[0].sc,hi=a[a.length-1].sc,used=new Set(),out=[];
  for(let i=0;i<k;i++){const tg=lo+(hi-lo)*i/(k-1);let b=-1,bd=1e9;a.forEach((x,j)=>{const d=Math.abs(x.sc-tg);if(!used.has(j)&&d<bd){bd=d;b=j}});used.add(b);out.push(a[b])}
  return out.sort((p,q)=>p.sc-q.sc)}
const L4=small(4,8,2,11,7001),L6=small(6,14,3,24,7002),L9=pickRank(cand9,78);
const LEVELS=[...L4.map(x=>'4.'+str(x.g)),...L6.map(x=>'6.'+str(x.g)),...L9.map(x=>'9.'+str(x.g))];
const head='/* Sudoku : 100 niveaux — « <taille>.<donnés> » (81/36/16 chiffres, 0 = case vide), du plus facile au plus difficile.\n   4×4 : 1-8 · 6×6 : 9-22 · 9×9 : 23-100. La solution est recalculée par le solveur au chargement. Généré par tools/sudoku/gen.js */\n';
fs.writeFileSync(path.join(OUT,'levels.js'),head+'window.LEVELS='+JSON.stringify(LEVELS)+';\n');
fs.writeFileSync(path.join(OUT,'grilles.js'),'/* Sudoku : grilles des modes Du jour et Libre, 9×9 par difficulté (Facile, Moyen, Difficile, Expert), 81 chiffres de donnés (0 = vide), symétrie centrale.\n   Générées et vérifiées hors ligne par tools/sudoku/gen.js. */\nwindow.POOL='+JSON.stringify(POOL).replace(/\],\[/g,'],\n[')+';\n');
console.log('écrit',LEVELS.length,'niveaux');
