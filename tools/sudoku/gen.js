// Générateur Sudoku (déterministe, graines fixes) : écrit sudoku/levels.js + lv/2.js … lv/10.js (1000 niveaux)
// et, avec --pool uniquement, sudoku/grilles.js (POOL des modes Du jour / Libre : à NE PAS régénérer, les grilles du jour en dépendent).
// Usage : nice -n 10 node tools/sudoku/gen.js [--pool]      (≈ 10 min ; SUDOKU_CACHE=fichier.json met les candidats en cache pour mettre la courbe au point)
const fs=require('fs'),path=require('path'),vm=require('vm'),E=require('./lib.js');
const OUT=path.join(__dirname,'..','..','sudoku');
const rnd=(R,a,b)=>a+(R()*(b-a+1)|0);
const zeros=n=>new Array(n*n).fill(0);
const randSol=(n,R)=>E.solveBT(n,zeros(n),1,R)[0];
const cnt=g=>g.filter(Boolean).length;
const str=g=>g.join('');
// Retire les donnés par paires symétriques (rotation de 180°) tant que la grille reste résoluble au niveau L.
// o.min : nombre minimal de donnés ; o.stop : on s'arrête dès que le nombre est ≤ stop ; o.states : renvoie aussi chaque état intermédiaire.
function carve(n,sol,R,L,o){const N=n*n,g=sol.slice(),ord=[];for(let i=0;i<=(N-1)/2;i++)ord.push(i);E.shuffle(ord,R);const states=[];
  for(const i of ord){const j=N-1-i,c=cnt(g);if(o.stop&&c<=o.stop)break;if(c-(i===j?1:2)<(o.min||0))continue;
    const a=g[i],b=g[j];g[i]=g[j]=0;const r=E.run(n,g,L);
    if(!r.ok){g[i]=a;g[j]=b}else if(o.states)states.push({g:g.slice(),lvl:r.lvl,sc:E.score(n,g,r)})}
  const r=E.run(n,g,L);return{g,lvl:r.lvl,sc:E.score(n,g,r),states}}
// Retrait « glouton » : à chaque étape, k retraits possibles sont essayés et on garde celui qui laisse la grille la plus difficile (score du solveur)
function carveHard(n,sol,R,L,k,min){const N=n*n,g=sol.slice(),pool=[];for(let i=0;i<=(N-1)/2;i++)pool.push(i);E.shuffle(pool,R);
  for(;;){let best=null,tn=0;
    for(let q=0;q<pool.length&&tn<k;q++){const i=pool[q],j=N-1-i;if(cnt(g)-(i===j?1:2)<min){pool.splice(q--,1);continue}
      const a=g[i],b=g[j];g[i]=g[j]=0;const r=E.run(n,g,L),sc=r.ok?E.score(n,g,r):0;g[i]=a;g[j]=b;
      if(!r.ok){pool.splice(q--,1);continue}tn++;if(!best||sc>best.sc)best={i,sc}}
    if(!best)break;g[best.i]=g[N-1-best.i]=0;pool.splice(pool.indexOf(best.i),1)}
  const r=E.run(n,g,L);return{g,lvl:r.lvl,sc:E.score(n,g,r)}}
const log=(...a)=>console.log(...a);
// ---- POOL (option --pool) : 80 grilles par difficulté, graines d'origine ----
const CFG=[
  {name:'Facile',L:1,ok:c=>c.lvl===1&&cnt(c.g)>=36,opt:R=>({min:36,stop:rnd(R,36,42)})},
  {name:'Moyen',L:2,ok:c=>c.lvl===2&&cnt(c.g)>=30&&cnt(c.g)<=34,opt:R=>({min:30,stop:rnd(R,30,34)})},
  {name:'Difficile',L:3,ok:c=>c.lvl===3,opt:R=>({min:20})},
  {name:'Expert',L:4,ok:c=>c.lvl===4,opt:R=>({min:17})}];
let POOL;
if(process.argv.includes('--pool')){
  const NP=80,seen=new Set();POOL=[[],[],[],[]];
  CFG.forEach((cf,k)=>{const R=E.rng(1000+k);let t=0;
    while(POOL[k].length<NP&&t<20000){t++;const c=carve(9,randSol(9,R),R,cf.L,cf.opt(R));const s=str(c.g);
      if(!cf.ok(c)||seen.has(s))continue;seen.add(s);POOL[k].push(s)}
    log(cf.name,POOL[k].length,'grilles en',t,'essais')});
  fs.writeFileSync(path.join(OUT,'grilles.js'),'/* Sudoku : grilles des modes Du jour et Libre, 9×9 par difficulté (Facile, Moyen, Difficile, Expert), 81 chiffres de donnés (0 = vide), symétrie centrale.\n   Générées et vérifiées hors ligne par tools/sudoku/gen.js --pool. */\nwindow.POOL='+JSON.stringify(POOL).replace(/\],\[/g,'],\n[')+';\n');
}else{const sb={window:{}};vm.runInContext(fs.readFileSync(path.join(OUT,'grilles.js'),'utf8'),vm.createContext(sb));POOL=sb.window.POOL}
const seen=new Set(POOL.flat()); // les grilles du jour / Libre ne servent pas de niveaux
// ---- Candidats 9×9 ----
function candidates(){
  const cf=process.env.SUDOKU_CACHE;if(cf&&fs.existsSync(cf))return JSON.parse(fs.readFileSync(cf,'utf8'));
  const C=[],add=c=>{const s=str(c.g);if(seen.has(s))return false;seen.add(s);C.push({g:s,sc:+c.sc.toFixed(1),lvl:c.lvl});return true};
  let t0=Date.now();
  // 1. chiffres uniques seulement, de 56 à 36 donnés (niveaux 46-150)
  {const R=E.rng(11);for(let t=0;t<3500;t++)add(carve(9,randSol(9,R),R,1,{min:30,stop:rnd(R,36,56)}))}
  log('  phase 1',C.length,Math.round((Date.now()-t0)/1000)+'s');
  // 1b. chiffres uniques seulement, moins de donnés (25 à 35) : grilles plus longues à parcourir
  {const R=E.rng(14);for(let t=0;t<3000;t++)add(carve(9,randSol(9,R),R,1,{min:22,stop:rnd(R,25,35)}))}
  log('  phase 1b',C.length,Math.round((Date.now()-t0)/1000)+'s');
  // 2. + candidat unique (30 à 44 donnés)
  {const R=E.rng(12);let got=0;for(let t=0;t<4000;t++){const c=carve(9,randSol(9,R),R,2,{min:28,stop:rnd(R,29,44)});if(c.lvl===2&&add(c))got++}}
  log('  phase 2',C.length,Math.round((Date.now()-t0)/1000)+'s');
  // 3. retrait glouton jusqu'au minimum : fournit les niveaux 3 (pointage, paires…) et 4 (paires cachées, triplets, X-Wing)
  {const R=E.rng(13);let n4=0;for(let t=0;t<45000&&n4<520;t++){const c=carveHard(9,randSol(9,R),R,4,4,17);if(c.lvl>=2&&add(c)&&c.lvl===4)n4++;
    if(t%2000===1999)log('  phase 3 :',t+1,'essais,',n4,'niveaux 4,',Math.round((Date.now()-t0)/1000)+'s')}}
  if(cf)fs.writeFileSync(cf,JSON.stringify(C));
  return C}
// ---- Petites tailles : états intermédiaires de nombreuses descentes, retenus par score régulièrement espacé ----
function small(n,k,L,maxG,seed){const R=E.rng(seed),c=new Map();
  for(let t=0;t<200;t++){const r=carve(n,randSol(n,R),R,L,{states:true});r.states.concat([r]).forEach(s=>{if(cnt(s.g)<=maxG&&s.lvl<=L)c.set(str(s.g),{g:s.g,sc:s.sc,lvl:s.lvl})})}
  const a=[...c.values()].sort((p,q)=>p.sc-q.sc),lo=a[0].sc,hi=a[a.length-1].sc,used=new Set(),out=[];
  for(let i=0;i<k;i++){const tg=lo+(hi-lo)*i/(k-1);let b=-1,bd=1e9;a.forEach((x,j)=>{const d=Math.abs(x.sc-tg);if(!used.has(j)&&d<bd){bd=d;b=j}});used.add(b);out.push(a[b])}
  return out.sort((p,q)=>p.sc-q.sc)}
// ---- Courbe cible (score du solveur) des niveaux 9×9 ----
const ANCH=[[46,32],[100,58],[160,67],[260,78],[360,88],[450,99],[600,113],[720,121],[849,128],[1000,168]];
const T=k=>{for(let i=1;i<ANCH.length;i++)if(k<=ANCH[i][0]){const[a,x]=ANCH[i-1],[b,y]=ANCH[i];return x+(y-x)*(k-a)/(b-a)}return ANCH[ANCH.length-1][1]};
const TOPSC=188; // au-delà, quelques grilles isolées feraient un saut brutal en fin de parcours : écartées
function pickAll(C){const res=new Array(E.NLV+1),taken=new Set();
  E.BANDS.forEach(b=>{const[a,z,lo,hi]=b,got=[];
    // pour chaque niveau, la grille libre la plus proche du score visé (dans la bande 720-849, le niveau 4 n'est préféré qu'à score égal : léger malus)
    for(let k=a;k<=z;k++){let best=null,bd=1e9;for(const c of C){if(taken.has(c)||c.lvl<lo||c.lvl>hi||c.sc>TOPSC)continue;const d=Math.abs(c.sc-T(k))+(hi>lo&&c.lvl===4?2:0);if(d<bd){bd=d;best=c}}
      if(!best)throw new Error('pas assez de candidats pour la bande '+a+'-'+z);taken.add(best);got.push(best)}
    got.sort((p,q)=>p.sc-q.sc);got.forEach((c,i)=>res[a+i]=c)});
  return res}
log('Candidats 9×9…');const C=candidates();
log(C.length,'candidats ; par niveau :',[1,2,3,4].map(l=>C.filter(c=>c.lvl===l).length).join(' / '));
const S9=pickAll(C);
log('Petites tailles…');
const L4=small(4,10,1,11,7001),L6=small(6,35,2,26,7002);
const LEVELS=[];
L4.forEach(x=>LEVELS.push('4.'+str(x.g)));L6.forEach(x=>LEVELS.push('6.'+str(x.g)));
for(let k=46;k<=E.NLV;k++)LEVELS.push('9.'+S9[k].g);
if(LEVELS.length!==E.NLV)throw new Error('nombre de niveaux : '+LEVELS.length);
const head=k=>k===1?'/* Sudoku : 1000 niveaux, 100 par fichier (levels.js = 1-100, levels-k.js = (k-1)×100+1 … k×100, chargés à la demande).\n   Un niveau = « <taille>.<donnés> » (16/36/81 chiffres, 0 = case vide), du plus facile au plus difficile.\n   4×4 : 1-10 · 6×6 : 11-45 · 9×9 : 46-1000. La solution est recalculée par le solveur au chargement. Généré par tools/sudoku/gen.js */\n'
  :'/* Sudoku : niveaux '+((k-1)*100+1)+' à '+k*100+'. Généré par tools/sudoku/gen.js */\n';
for(let k=1;k<=10;k++){const a=JSON.stringify(LEVELS.slice((k-1)*100,k*100));
  fs.writeFileSync(path.join(OUT,k===1?'levels.js':'lv/'+k+'.js'),head(k)+(k===1?'window.LEVELS='+a+';\n':'Cogito.levels.add('+k+','+a+');\n'))}
log('écrit',LEVELS.length,'niveaux');
