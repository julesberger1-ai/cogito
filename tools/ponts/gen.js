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
const head=f=>fs.readFileSync(f,'utf8');
function genPool(){const R=rng(2024),seen=new Set(),pool=[];
  for(const d of POOLDEF){const t0=Date.now();
    const a=harvest(d.n,R,64,d.ok,[.25,.34],200000,seen);
    console.log(d.name,d.n+'×'+d.n,a.length,'grilles',(Date.now()-t0)+'ms','îles moy',(a.reduce((s,m)=>s+m.isl,0)/a.length).toFixed(1));
    if(a.length<60)throw new Error('pas assez de grilles '+d.name);
    pool.push(a.map(m=>m.g))}
  return{pool,seen}}

// ===== Niveaux : 1000 niveaux, courbe de difficulté mesurée (scoreOf) lissée sur toute la longueur =====
// Repères (score) : niveau 1 ≈ 5 ; 20 ≈ 10 ; ~100 ≈ Facile du mode Libre (22) ; ~300 ≈ Moyen (42) ; ~600 ≈ Difficile (76) ; 850 ≈ Expert (115) ; 1000 ≈ 150 (au-delà de la moyenne Expert)
const ANCH=[[1,5],[20,10],[100,22],[300,42],[600,76],[850,115],[1000,150]];
const fT=i=>{for(let k=1;k<ANCH.length;k++)if(i<=ANCH[k][0]){const[a,x]=ANCH[k-1],[b,y]=ANCH[k];return x+(y-x)*(i-a)/(b-a)}return ANCH[ANCH.length-1][1]};
const BANDS=[[5,20],[6,40],[7,80],[8,110],[9,130],[10,140],[11,160],[12,150],[13,170]]; // taille, nombre de niveaux (taille croissante par paliers)
// technique la plus avancée autorisée : niveaux 1-12 saturation seule, jusqu'à 150 voisines, jusqu'à 350 groupes isolés, ensuite hypothèse à un coup
const maxLOf=i=>i<=12?1:i<=150?2:i<=350?3:4;
const minIsl=n=>n===5?4:n===6?6:Math.round(n*n*.18);
function genLevels(seen){const R=rng(31415),L=[];let lo=1,prev=0;
  for(const[n,cnt]of BANDS){const hi=lo+cnt-1,t0=Date.now(),a0=fT(lo)-1.5,a1=fT(hi)+Math.max(3,fT(hi)*.06),cand=[];
    const bins=new Array(cnt).fill(0),bw=(fT(hi)-fT(lo)+.01)/cnt;let att=0;
    const full=()=>bins.every(x=>x>=3);
    while(att<400000&&cand.length<cnt*12&&!(cand.length>=cnt*3&&full())&&Date.now()-t0<150000){att++;
      const d=.15+R()*.24,g=makeSol(n,R,Math.max(4,Math.round(n*n*d)),.05+R()*.5,.2+R()*.8);
      if(!g)continue;const cg=canon(g);if(seen.has(cg))continue;
      const m=evalG(g);if(!m||m.isl<minIsl(n)||m.score<a0||m.score>a1)continue;
      seen.add(cg);cand.push(m);const b=Math.floor((m.score-fT(lo))/bw);if(b>=0&&b<cnt)bins[b]++}
    cand.sort((x,y)=>x.score-y.score);
    for(let i=lo;i<=hi;i++){const t=fT(i),ml=maxLOf(i);let best=-1,bd=1e9;
      for(let j=0;j<cand.length;j++){const m=cand[j];if(!m||m.score<prev||m.L>ml)continue;const d=Math.abs(m.score-t);if(d<bd){bd=d;best=j}else if(m.score>t)break}
      if(best<0)throw new Error('plus de candidat pour le niveau '+i+' ('+n+'×'+n+', cible '+t.toFixed(1)+', '+cand.length+' candidats)');
      const m=cand[best];cand[best]=null;prev=m.score;L.push(m)}
    console.log('niveaux',lo+'-'+hi,n+'×'+n,att,'essais',cand.length,'candidats',(Date.now()-t0)+'ms','score',L[lo-1].score.toFixed(1)+' → '+L[hi-1].score.toFixed(1));
    lo=hi+1}
  return L.map(m=>m.g)}
// Fichiers : levels.js (1-100, avec LEVELS_N) puis lv/2.js … lv/10.js (Cogito.levels.chunk)
function writeLevels(lv){
  const js=a=>a.map(x=>JSON.stringify(x)).join(',\n');
  lv.length===1000||(()=>{throw new Error('1000 niveaux attendus')})();
  for(let k=1;k<=10;k++){const a=lv.slice((k-1)*100,k*100),h='/* Ponts : niveaux '+((k-1)*100+1)+' à '+k*100+', \'taille.cases\' (0 vide, 1-8 île). Générés et vérifiés par tools/ponts/gen.js ; la solution est recalculée par le solveur au chargement. */\n';
    fs.writeFileSync(path.join(ROOT,k===1?'levels.js':'lv/'+k+'.js'),k===1?h+'window.LEVELS=[\n'+js(a)+'\n];\n':h+'Cogito.levels.add('+k+',[\n'+js(a)+'\n]);\n')}}
module.exports.fT=fT;module.exports.maxLOf=maxLOf;module.exports.BANDS=BANDS;
if(require.main===module){
  const mode=process.argv[2]||'niveaux';
  if(mode==='essai'){
    const n=+process.argv[3]||9,N=+process.argv[4]||300,dens=+process.argv[5]||0.3,R=rng(12345),t0=Date.now(),H={};let good=0;
    for(let i=0;i<N;i++){const g=makeSol(n,R,Math.round(n*n*dens),0.35,0.5);if(!g)continue;const m=evalG(g);if(!m)continue;good++;const key='L'+m.L+(m.L===3?'/s3:'+Math.min(m.s3,6):'');H[key]=(H[key]||0)+1}
    console.log(n,'bonnes',good,'/',N,H,(Date.now()-t0)+'ms')}
  else if(mode==='pool'){ // ATTENTION : régénère grilles.js (les grilles du jour publiées en dépendent) — ne pas lancer sans raison
    const{pool}=genPool();
    fs.writeFileSync(path.join(ROOT,'grilles.js'),'/* Ponts : grilles des modes Du jour et Libre, par difficulté (Facile 7×7, Moyen 9×9, Difficile 11×11, Expert 13×13), \'taille.cases\', générées et vérifiées hors ligne (tools/ponts/gen.js). */\nwindow.POOL=[\n'+pool.map(a=>'['+a.map(x=>JSON.stringify(x)).join(',')+']').join(',\n')+'\n];\n')}
  else{ // niveaux : grilles.js est lu (jamais réécrit) pour ne pas dupliquer une grille du mode Du jour / Libre
    const t0=Date.now(),w={};require('vm').runInNewContext(fs.readFileSync(path.join(ROOT,'grilles.js'),'utf8'),{window:w});
    const seen=new Set(w.POOL.flat().map(canon));writeLevels(genLevels(seen));console.log('écrit en',(Date.now()-t0)+'ms')}}
