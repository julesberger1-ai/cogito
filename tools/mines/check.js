// Revérifie TOUTES les grilles : levels.js + lv/2…10.js (1000 niveaux) et grilles.js (POOL) ; sort en erreur (code 1) si une grille est invalide.
// Usage : node tools/mines/check.js [--deep]   (--deep : contrôle aussi, par une recherche exhaustive indépendante du solveur, que chaque déduction est bien forcée)
const fs=require('fs'),path=require('path'),vm=require('vm');
const {core,ROOT}=require('./lib.js');
const {dec,solve,opening,score,canon,numArr,NB}=core;
const DEEP=process.argv.includes('--deep');
let bad=0,deepOk=0,deepSkip=0;const err=m=>{bad++;if(bad<40)console.log('ERREUR',m)};
function load(f,Cogito){const w={};vm.runInNewContext(fs.readFileSync(path.join(ROOT,f),'utf8'),{window:w,Cogito});return w}
const chunks={};const CG={levels:{add:(k,a)=>chunks[k]=a}};
const w1=load('levels.js',CG);let LV=w1.LEVELS.slice();

for(let k=2;k<=10;k++){load('lv/'+k+'.js',CG);if(!chunks[k]||chunks[k].length!==100)err('levels-'+k+'.js : 100 niveaux attendus');else LV=LV.concat(chunks[k])}
const POOL=load('grilles.js',CG).POOL;
if(LV.length!==1000)err('niveaux : '+LV.length+' au lieu de 1000');
const cnt=(st,l)=>st.filter(s=>s.l===l).length;

// Recherche exhaustive indépendante : existe-t-il une disposition cohérente (chiffres découverts + nombre total de mines) où la case c vaut v ?
function exists(n,num,R,K,total,c,v,budget=3e6){
  const nb=NB(n),N=n*n,cs=[];
  for(let i=0;i<N;i++)if(R[i]&&num[i]>0){const u=nb[i].filter(j=>!R[j]&&!K[j]);cs.push({u,m:num[i]-nb[i].filter(j=>K[j]).length})}
  const cons=cs.filter(x=>x.u.length||x.m);const fr=[...new Set(cons.flatMap(x=>x.u))].sort((a,b)=>a-b);
  if(!fr.includes(c)){ // case hors frontière : libre tant que le total le permet — on ne sait pas trancher ici
    return null}
  const id=new Map(fr.map((j,i)=>[j,i])),of=fr.map(()=>[]);cons.forEach((x,k)=>x.u.forEach(j=>of[id.get(j)].push(k)));
  const got=cons.map(()=>0),un=cons.map(x=>x.u.length),val=new Int8Array(fr.length).fill(-1);
  const inter=[];let I=0;for(let i=0;i<N;i++)if(!R[i]&&!K[i]&&!id.has(i))I++;
  const rest=total-K.reduce((a,b)=>a+b,0);let nodes=0,found=false;
  const order=fr.map((_,i)=>i);
  (function rec(p,mines){
    if(found||nodes>budget)return;nodes++;
    if(p===order.length){const r=rest-mines;if(r>=0&&r<=I)found=true;return}
    const i=order[p],j=fr[i];
    for(const x of(j===c?[v]:[0,1])){
      let ok=true;for(const k of of[i]){got[k]+=x;un[k]--}
      for(const k of of[i])if(got[k]>cons[k].m||got[k]+un[k]<cons[k].m){ok=false;break}
      if(ok&&mines+x<=rest)rec(p+1,mines+x);
      for(const k of of[i]){got[k]-=x;un[k]++}}
  })(0,0);
  return nodes>budget?undefined:found}

function chk(g,tag,exp){
  if(!/^\d+\.[0-9a-f]+\.[0-9a-f]+$/.test(g)){err(tag+' format');return null}
  const{n,M,O}=dec(g),N=n*n,h=Math.ceil(N/4);
  if(g.split('.')[1].length!==h||g.split('.')[2].length!==h){err(tag+' longueur');return null}
  if(exp&&n!==exp.n)err(tag+' taille '+n+' au lieu de '+exp.n);
  const nm=M.reduce((a,b)=>a+b,0);if(exp&&exp.mc&&nm!==exp.mc)err(tag+' mines '+nm+' au lieu de '+exp.mc);
  if(nm<1||nm>=N)err(tag+' nombre de mines');
  for(let i=0;i<N;i++)if(O[i]&&M[i]){err(tag+' mine dans la zone ouverte');return null}
  const num=numArr(n,M),nb=NB(n);
  for(let i=0;i<N;i++)if(O[i]&&num[i]===0)for(const j of nb[i])if(!O[j]){err(tag+' zone ouverte incomplète (un 0 a une voisine cachée)');return null}
  if(!O.some(x=>x)){err(tag+' aucune case ouverte');return null}
  const r=solve(n,M,O,null,3);
  if(!r.ok){err(tag+' non résolu par déduction (il faudrait deviner)');return null}
  for(let i=0;i<N;i++)if(r.K[i]&&!M[i])err(tag+' mine déduite à tort');
  if(DEEP){const R=Uint8Array.from(O),K=new Uint8Array(N),tot=nm;
    // on rejoue les pas en découvrant les cases
    const R2=Uint8Array.from(O);let s=0;
    const sv=solve(n,M,O,null,3,true);
    // rejeu pas à pas : on refait solve avec until pour chaque état est coûteux ; on vérifie plutôt chaque pas de la solution complète
    let Rr=Uint8Array.from(O),Kk=new Uint8Array(N);
    for(const st of r.steps){
      for(const j of st.safe){const e=exists(n,num,Rr,Kk,tot,j,1);if(e===false)deepOk++;else if(e!==true)deepSkip++;if(e===true)err(tag+' déduction « sûre » non forcée (case '+j+')')}
      for(const j of st.mine){const e=exists(n,num,Rr,Kk,tot,j,0);if(e===false)deepOk++;else if(e!==true)deepSkip++;if(e===true)err(tag+' déduction « mine » non forcée (case '+j+')')}
      st.mine.forEach(j=>Kk[j]=1);
      const nn=NB(n);const stk=[...st.safe];while(stk.length){const x=stk.pop();if(Rr[x]||Kk[x])continue;Rr[x]=1;if(num[x]===0)for(const j of nn[x])if(!Rr[j])stk.push(j)}}}
  return{n,nm,open:O.reduce((a,b)=>a+b,0),st:r.steps,sc:score(r.steps),L:r.steps.reduce((m,s)=>Math.max(m,s.l),0)}}

console.log('NIVEAUX (courbe par dizaine : taille, mines, étapes 1/2/3 moyennes, difficulté mesurée min–max)');
let prev=-1,prevN=0;const seen=new Map(),rows=[];
LV.forEach((g,i)=>{const m=chk(g,'niveau '+(i+1));if(!m){rows.push(null);return}rows.push(m);
  if(m.sc<prev-1e-9)err('niveau '+(i+1)+' : difficulté en baisse ('+m.sc.toFixed(2)+' < '+prev.toFixed(2)+')');prev=m.sc;
  if(m.n<prevN)err('niveau '+(i+1)+' : taille décroissante');prevN=m.n;
  const c=canon(g);if(seen.has(c))err('niveau '+(i+1)+' identique (à symétrie près) au niveau '+seen.get(c));seen.set(c,i+1)});
if(LV[0]&&rows[0]&&(rows[0].n!==5||rows[0].L!==1))err('niveau 1 doit être un 5×5 sans technique avancée');
for(let i=0;i<20;i++)if(rows[i]&&rows[i].L>1)err('niveau '+(i+1)+' : initiation sans technique 1 seule');
for(let d=0;d<100;d++){const a=rows.slice(d*10,d*10+10).filter(Boolean);if(!a.length)continue;const av=f=>a.reduce((s,m)=>s+f(m),0)/a.length;
  console.log(String(d*10+1).padStart(4)+'-'+String(d*10+10).padEnd(5),(a[0].n+'×'+a[0].n+(a.at(-1).n!==a[0].n?'→'+a.at(-1).n:'')).padEnd(8),'mines',av(m=>m.nm).toFixed(0).padStart(2),'ouvert',av(m=>m.open).toFixed(0).padStart(3),
    'étapes',[1,2,3].map(l=>av(m=>cnt(m.st,l)).toFixed(0)).join('/').padEnd(9),'score',a[0].sc.toFixed(1).padStart(5)+' – '+a.at(-1).sc.toFixed(1).padStart(5),'  L'+Math.max(...a.map(m=>m.L)))}
// progression lissée : la moyenne par centaine doit croître
const avg=k=>{const a=rows.slice(k*100,k*100+100).filter(Boolean);return a.reduce((s,m)=>s+m.sc,0)/Math.max(a.length,1)};
for(let k=1;k<10;k++)if(avg(k)<=avg(k-1))err('moyenne de la centaine '+(k+1)+' pas supérieure à la précédente');
// pas de saut brutal : la difficulté ne grimpe pas de plus de 15 % de l’écart total entre deux niveaux voisins
rows.forEach((m,i)=>{if(i&&m&&rows[i-1]&&m.sc-rows[i-1].sc>12)err('niveau '+(i+1)+' : saut de difficulté '+(m.sc-rows[i-1].sc).toFixed(1))});

console.log('\nRÉSERVE (Libre / Du jour)');
const NM=['Facile','Moyen','Difficile','Expert'],EXP=[{n:8,mc:10},{n:10,mc:18},{n:12,mc:30},{n:14,mc:45}];
if(POOL.length!==4)err('POOL doit contenir 4 difficultés');
POOL.forEach((a,d)=>{if(a.length<60)err(NM[d]+' : '+a.length+' grilles (<60)');const H={};let sc=0,mn=1e9,mx=0,op=0;
  a.forEach((g,i)=>{const m=chk(g,NM[d]+' #'+i,EXP[d]);if(!m)return;H['L'+m.L]=(H['L'+m.L]||0)+1;sc+=m.sc;mn=Math.min(mn,m.sc);mx=Math.max(mx,m.sc);op+=m.open;
    const c=canon(g);if(seen.has(c))err(NM[d]+' #'+i+' en double');seen.set(c,NM[d]+i);
    if(d===0&&(m.L>2||cnt(m.st,2)>2))err(NM[d]+' #'+i+' trop difficile pour Facile');
    if(d===1&&(m.L!==2||cnt(m.st,2)<3))err(NM[d]+' #'+i+' pas Moyen');
    if(d===2&&cnt(m.st,3)<1)err(NM[d]+' #'+i+' pas Difficile');
    if(d===3&&cnt(m.st,3)<3)err(NM[d]+' #'+i+' pas Expert (technique 3 < 3 fois)')});
  console.log(NM[d].padEnd(9),a.length,'grilles',EXP[d].n+'×'+EXP[d].n,'difficulté mesurée',mn.toFixed(1)+' – '+mx.toFixed(1),'(moy. '+(sc/a.length).toFixed(1)+')','ouvert moy.',(op/a.length).toFixed(0),'plus avancée',JSON.stringify(H))});
let wt=fs.statSync(path.join(ROOT,'grilles.js')).size;console.log('\nPoids : grilles.js',(wt/1024).toFixed(1),'Ko ; levels.js',(fs.statSync(path.join(ROOT,'levels.js')).size/1024).toFixed(1),'Ko ; paquets',[2,3,4,5,6,7,8,9,10].map(k=>(fs.statSync(path.join(ROOT,'lv/'+k+'.js')).size/1024).toFixed(1)).join('/'),'Ko');
if(wt>100*1024)err('grilles.js > 100 Ko');
for(let k=1;k<=10;k++){const f=k===1?'levels.js':'lv/'+k+'.js';if(fs.statSync(path.join(ROOT,f)).size>40*1024)err(f+' > 40 Ko')}
if(bad){console.log('\n'+bad+' erreur(s)');process.exit(1)}console.log('\nTout est valide : 1000 niveaux + '+POOL.reduce((a,b)=>a+b.length,0)+' grilles de réserve résolus sans deviner'+(DEEP?' ('+deepOk+' déductions confirmées par recherche exhaustive, '+deepSkip+' non tranchées : cases hors frontière ou budget dépassé)':'')+'.');
