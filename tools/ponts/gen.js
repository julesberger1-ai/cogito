// Générateur de grilles Hashi : node tools/ponts/gen.js [essai|niveaux|pool]
const fs=require('fs'),path=require('path');
const {core,count,ROOT,scoreOf}=require('./lib.js');
const {rng,parse,solve,lvlOf}=core;

// Solution aléatoire : arbre d'îles relié par des ponts, puis liaisons supplémentaires (cycles)
function makeSol(n,R,target,pDouble,pExtra){
  const cell=new Array(n*n).fill(0),isl=[],br=[]; // cell : 0 vide, 1 île, 2 pont
  const D=[[-1,0],[0,1],[1,0],[0,-1]],ok=(r,c)=>r>=0&&c>=0&&r<n&&c<n;
  const add=(r,c)=>{cell[r*n+c]=1;isl.push([r,c])};
  add(1+(R()*(n-2)|0),1+(R()*(n-2)|0));
  for(let t=0;t<n*n*40&&isl.length<target;t++){
    const [r,c]=isl[R()*isl.length|0],[dr,dc]=D[R()*4|0];let len=0,rr=r+dr,cc=c+dc;
    while(ok(rr,cc)&&!cell[rr*n+cc]){len++;rr+=dr;cc+=dc}
    if(len<2)continue;
    const d=2+(R()*(len-1)|0),nr=r+dr*d,nc=c+dc*d;
    // pas d'île collée à une autre
    if(D.some(([a,b])=>ok(nr+a,nc+b)&&cell[(nr+a)*n+nc+b]===1&&!(nr+a===r+dr*(d-1)&&nc+b===c+dc*(d-1))))continue;
    if(D.some(([a,b])=>ok(nr+a,nc+b)&&cell[(nr+a)*n+nc+b]===1))continue;
    for(let k=1;k<d;k++)cell[(r+dr*k)*n+c+dc*k]=2;
    add(nr,nc);br.push([r,c,nr,nc,R()<pDouble?2:1])}
  // liaisons supplémentaires entre îles alignées sans obstacle
  const at=new Map(isl.map(([r,c],i)=>[r*n+c,i]));
  for(const [r,c] of isl)for(const [dr,dc] of[[0,1],[1,0]]){
    let rr=r+dr,cc=c+dc,len=0;while(ok(rr,cc)&&!cell[rr*n+cc]){len++;rr+=dr;cc+=dc}
    if(len>=1&&ok(rr,cc)&&cell[rr*n+cc]===1&&R()<pExtra){
      for(let k=1;k<=len;k++)cell[(r+dr*k)*n+c+dc*k]=2;br.push([r,c,rr,cc,R()<pDouble?2:1])}}
  const k=new Array(n*n).fill(0);
  for(const [r1,c1,r2,c2,w] of br){k[r1*n+c1]+=w;k[r2*n+c2]+=w}
  if(k.some(x=>x>8))return null;
  return n+'.'+k.join('')}

// Évalue une grille : null si non valide (pas résoluble par déduction ou pas unique), sinon métriques
function evalG(g,maxL=4){
  const P=parse(g),r=solve(P,maxL);if(!r.ok)return null;
  const u=count(P,2);if(u!==1)return null;
  const st=r.steps,c=l=>st.filter(s=>s.l===l).length;
  return{g,n:P.n,isl:P.isl.length,L:lvlOf(r),s1:c(1),s2:c(2),s3:c(3),s4:c(4),steps:st.length,
    score:scoreOf(P,st)}}
module.exports={makeSol,evalG};

// Forme canonique (plus petite des 8 symétries) pour éviter les doublons
const canon=g=>{let b=g;for(let t=1;t<8;t++){const x=core.sym(g,t);if(x<b)b=x}return b};
// Tire des grilles valides de taille n qui satisfont ok(m), jusqu'à en avoir `want` (ou `max` essais)
function harvest(n,R,want,ok,dens,max,seen){const out=[];
  for(let i=0;i<max&&out.length<want;i++){
    const d=dens[0]+R()*(dens[1]-dens[0]),g=makeSol(n,R,Math.max(4,Math.round(n*n*d)),0.2+R()*0.3,0.3+R()*0.6);
    if(!g)continue;const cg=canon(g);if(seen.has(cg))continue;
    const m=evalG(g);if(!m||!ok(m))continue;seen.add(cg);out.push(m)}
  return out}
const POOLDEF=[ // difficultés Du jour / Libre
 {n:7,name:'Facile',ok:m=>m.L<=2&&m.isl/49>=.22&&m.isl/49<=.36},
 {n:9,name:'Moyen',ok:m=>m.L>=2&&m.L<=3&&m.s3<=1&&m.isl/81>=.22&&m.isl/81<=.36},
 {n:11,name:'Difficile',ok:m=>m.L===3&&m.s3>=2&&m.isl/121>=.22&&m.isl/121<=.36},
 {n:13,name:'Expert',ok:m=>m.L===4&&m.isl/169>=.22&&m.isl/169<=.36}];
const SIZES=[[5,10],[6,10],[7,10],[8,10],[9,12],[10,12],[11,12],[12,12],[13,12]]; // taille, nombre de niveaux
const head=f=>fs.readFileSync(f,'utf8');
function genPool(){const R=rng(2024),seen=new Set(),pool=[];
  for(const d of POOLDEF){const t0=Date.now();
    const a=harvest(d.n,R,64,d.ok,[.25,.34],200000,seen);
    console.log(d.name,d.n+'×'+d.n,a.length,'grilles',(Date.now()-t0)+'ms','îles moy',(a.reduce((s,m)=>s+m.isl,0)/a.length).toFixed(1));
    if(a.length<60)throw new Error('pas assez de grilles '+d.name);
    pool.push(a.map(m=>m.g))}
  return{pool,seen}}
function genLevels(seen){const R=rng(777),L=[];let prev=0;
  const SC=m=>m.score;
  SIZES.forEach(([n,cnt],j)=>{
    const dens=n===5?[.16,.28]:n===6?[.19,.3]:[.22,.33],t0=Date.now();
    const okf=n===5?(m=>m.L<=2&&m.isl>=4):(m=>m.isl>=Math.round(n*n*.2));
    const arr=harvest(n,R,n===5?80:n<9?200:320,okf,dens,100000,seen).sort((a,b)=>SC(a)-SC(b)),pick=[];
    if(n===5){ // niveaux 1-5 : très faciles (technique 1 seule, 4-5 îles) ; 6-10 : un peu plus riches
      const e=arr.filter(m=>m.L===1&&m.isl<=5),r=arr.filter(m=>m.L<=2&&m.isl>=5&&m.s2>=1);
      for(let i=0;i<5;i++)pick.push(e[Math.floor(i*(e.length-1)/4)]);
      for(let i=0;i<5;i++)pick.push(r[Math.floor(i*(r.length-1)/4)])}
    else{ // fenêtre de quantiles qui démarre juste au-dessus du palier précédent et monte avec la taille
      let q0=arr.findIndex(m=>SC(m)>=prev+.3);if(q0<0)q0=arr.length-1;
      const q1=Math.max(q0+cnt*2,Math.round((arr.length-1)*Math.min(1,.4+j*.075))),idx=new Set();
      for(let i=0;i<cnt;i++){let k=Math.min(arr.length-1,Math.round(q0+(q1-q0)*i/(cnt-1)));while(idx.has(k)&&k<arr.length-1)k++;idx.add(k);pick.push(arr[k])}}
    pick.sort((a,b)=>SC(a)-SC(b));prev=SC(pick[pick.length-1]);L.push(...pick);
    console.log('niveaux',n+'×'+n,arr.length,'candidats',(Date.now()-t0)+'ms')});
  return L.map(m=>m.g)}
if(require.main===module){
  const mode=process.argv[2]||'tout';
  if(mode==='essai'){
    const n=+process.argv[3]||9,N=+process.argv[4]||300,dens=+process.argv[5]||0.3,R=rng(12345),t0=Date.now(),H={};let good=0;
    for(let i=0;i<N;i++){const g=makeSol(n,R,Math.round(n*n*dens),0.35,0.5);if(!g)continue;const m=evalG(g);if(!m)continue;good++;const key='L'+m.L+(m.L===3?'/s3:'+Math.min(m.s3,6):'');H[key]=(H[key]||0)+1}
    console.log(n,'bonnes',good,'/',N,H,(Date.now()-t0)+'ms')}
  else{
    const t0=Date.now(),{pool,seen}=genPool(),lv=genLevels(seen);
    fs.writeFileSync(path.join(ROOT,'levels.js'),'/* Ponts : 100 niveaux fixes, \'taille.cases\' (0 vide, 1-8 île), carrés de 5×5 à 13×13, difficulté croissante. Générés et vérifiés par tools/ponts/gen.js ; la solution est recalculée par le solveur au chargement. */\nwindow.LEVELS=[\n'+lv.map(x=>JSON.stringify(x)).join(',\n')+'\n];\n');
    fs.writeFileSync(path.join(ROOT,'grilles.js'),'/* Ponts : grilles des modes Du jour et Libre, par difficulté (Facile 7×7, Moyen 9×9, Difficile 11×11, Expert 13×13), \'taille.cases\', générées et vérifiées hors ligne (tools/ponts/gen.js). */\nwindow.POOL=[\n'+pool.map(a=>'['+a.map(x=>JSON.stringify(x)).join(',')+']').join(',\n')+'\n];\n');
    console.log('écrit en',(Date.now()-t0)+'ms')}}
