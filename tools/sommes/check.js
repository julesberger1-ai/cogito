// Vérifie sommes/levels*.js et sommes/grilles.js : format, solution unique, résolution logique sans deviner, difficulté mesurée,
// progression sur 1000 niveaux, doublons (à symétrie près), symétries du jeu, poids. Code de sortie 1 au moindre défaut.
// Usage : node tools/sommes/check.js [--all]  (--all : une ligne par niveau)
const fs=require('fs'),path=require('path'),vm=require('vm'),E=require('./lib.js');
const D=path.join(__dirname,'..','..','sommes'),ALL=process.argv.includes('--all');
let bad=0;const err=m=>{bad++;console.log('ERREUR :',m)};
// ---- chargement des fichiers comme le navigateur ----
const sb={window:{},Cogito:{levels:{add(k,a){const L=sb.window.LEVELS;a.forEach((x,i)=>L[(k-1)*100+i]=x);(sb.chunks=sb.chunks||{})[k]=a.length}}}};vm.createContext(sb);
const run=f=>{try{vm.runInContext(fs.readFileSync(path.join(D,f),'utf8'),sb)}catch(e){err(f+' : '+e.message)}};
run('levels.js');for(let k=2;k<=10;k++)run('lv/'+k+'.js');run('grilles.js');
const LEVELS=sb.window.LEVELS,POOL=sb.window.POOL;

if(!Array.isArray(LEVELS)||LEVELS.length!==1000)err('il faut 1000 niveaux, trouvé '+(LEVELS&&LEVELS.length));
for(let k=2;k<=10;k++)if((sb.chunks||{})[k]!==100)err('levels-'+k+'.js doit contenir 100 niveaux');
if(LEVELS.slice(0,100).length!==100)err('levels.js doit contenir 100 niveaux');
// ---- analyse d'une grille ----
function rate(str,tag){
  if(typeof str!=='string'||!/^(?:[4-9]|10);(?:\.|[0-9a-zA-Z]{2})+$/.test(str)){err(tag+' : format');return null}
  const P=E.dec(str);if(P.n*P.n!==P.N){err(tag+' : taille');return null}
  if(E.enc(P)!==str){err(tag+' : réencodage différent');return null}
  for(let i=0;i<P.n;i++)if(P.w[i]||P.w[i*P.n]){err(tag+' : la première ligne et la première colonne doivent être noires');return null}
  for(const i of P.cells)if(P.ro[i][0]<0||P.ro[i][1]<0){err(tag+' : case blanche '+i+' sans indice horizontal ou vertical');return null}
  for(const r of P.runs){if(r.c.length<2||r.c.length>9){err(tag+' : suite de '+r.c.length+' cases');return null}if(!E.combOf(r.c.length,r.s).length){err(tag+' : somme '+r.s+' impossible en '+r.c.length+' cases');return null}}
  const a=E.solveBT(P,2),b=E.solveG(P,2);
  if(a.length!==1||b.length!==1){err(tag+' : '+a.length+' solution(s)');return null}
  if(a[0].join()!==b[0].join()){err(tag+' : les deux solveurs divergent');return null}
  const g=E.grade(P,3);if(!g.ok){err(tag+' : non résoluble logiquement (sans deviner)');return null}
  if(g.st.join()!==a[0].join()){err(tag+' : la logique ne retrouve pas la solution');return null}
  return{P,n:P.n,wh:P.cells.length,runs:P.runs.length,maxRun:Math.max(...P.runs.map(r=>r.c.length)),lvl:g.lvl,sc:g.score,n3:g.n[3],n2:g.n[2]}}
// ---- niveaux ----
const BAND=n=>n<=6?4:n<=30?5:n<=130?6:n<=330?7:n<=520?8:n<=760?9:10;
console.log('NIVEAUX (par dizaine : niveaux · taille · niveau max · techniques [chiffres posés par niv.1/2/3] · score moyen · fourchette)');
const seen=new Map(),rows=[];let prevSz=0,prevSc={};
LEVELS.forEach((s,k)=>{const num=k+1,r=rate(s,'niveau '+num);if(!r)return;rows[k]=r;
  if(r.n!==BAND(num))err('niveau '+num+' : taille '+r.n+' au lieu de '+BAND(num));
  if(r.n<prevSz)err('niveau '+num+' : taille décroissante');prevSz=r.n;
  if(prevSc[r.n]!==undefined&&r.sc<prevSc[r.n]-1e-9)err('niveau '+num+' : moins difficile que le précédent de même taille');prevSc[r.n]=r.sc;
  const c=E.canon(s);if(seen.has(c))err('niveau '+num+' : doublon (à symétrie près) du niveau '+seen.get(c));else seen.set(c,num);
  if(num<=20&&r.lvl>1)err('niveau '+num+' : trop difficile pour l’initiation');
  if(ALL)console.log(String(num).padStart(4),r.n+'×'+r.n,'niv',r.lvl,'blanches',r.wh,'suites',r.runs,'score',r.sc.toFixed(1))});
const avgs=[];
for(let a=0;a<1000;a+=10){const R=rows.slice(a,a+10).filter(Boolean);if(R.length<10){continue}
  const av=R.reduce((x,r)=>x+r.sc,0)/R.length,mx=Math.max(...R.map(r=>r.lvl)),szs=[...new Set(R.map(r=>r.n))].map(n=>n+'×'+n).join('/');
  const t=[0,0,0,0];R.forEach(r=>{const g=E.grade(r.P,3);g.n.forEach((v,i)=>t[i]+=v)});avgs.push(av);
  console.log(String(a+1).padStart(4)+'-'+String(a+10).padEnd(4),szs.padEnd(7),'niv',mx,' ['+t.slice(1).map(x=>String(x).padStart(3)).join('/')+']','score',av.toFixed(1).padStart(6),' ',Math.min(...R.map(r=>r.sc)).toFixed(0)+'–'+Math.max(...R.map(r=>r.sc)).toFixed(0))}
for(let i=1;i<avgs.length;i++)if(avgs[i]<avgs[i-1]-2)err('courbe : la dizaine '+(i*10+1)+' est moins difficile que la précédente ('+avgs[i].toFixed(1)+' < '+avgs[i-1].toFixed(1)+')');
// lissage : moyenne par centaine strictement croissante
for(let h=1;h<10;h++){const f=a=>rows.slice(a,a+100).reduce((x,r)=>x+(r?r.sc:0),0)/100;if(f(h*100)<=f((h-1)*100))err('courbe : la centaine '+(h+1)+' n’est pas plus difficile que la précédente')}
// ---- POOL ----
const NAMES=['Facile','Moyen','Difficile','Expert'],SZ=[6,7,9,10];
console.log('\nPOOL');
if(!Array.isArray(POOL)||POOL.length!==4)err('POOL doit avoir 4 difficultés');
(POOL||[]).forEach((L,k)=>{if(L.length<60)err(NAMES[k]+' : '+L.length+' grilles (< 60)');
  const st={sc:[1e9,0],lv:[0,0,0,0],wh:[1e9,0]};
  L.forEach((s,i)=>{const tag=NAMES[k]+' #'+i,r=rate(s,tag);if(!r)return;
    if(r.n!==SZ[k])err(tag+' : taille '+r.n+' au lieu de '+SZ[k]);
    const c=E.canon(s);if(seen.has(c))err(tag+' : doublon (à symétrie près) de '+seen.get(c));else seen.set(c,tag);
    if(k===0&&r.lvl!==1)err(tag+' : Facile doit se résoudre au niveau 1 (mesuré '+r.lvl+')');
    if(k===0&&r.maxRun>6)err(tag+' : suite de '+r.maxRun+' cases en Facile');
    if(k===1&&r.lvl!==2)err(tag+' : Moyen doit demander le niveau 2 (mesuré '+r.lvl+')');
    if(k===2&&r.lvl<2)err(tag+' : Difficile doit demander au moins le niveau 2');
    if(k===3&&(r.lvl!==3||r.n3<3))err(tag+' : Expert doit demander plusieurs fois le niveau 3 (niv '+r.lvl+', '+r.n3+' chiffres)');
    st.sc=[Math.min(st.sc[0],r.sc),Math.max(st.sc[1],r.sc)];st.lv[r.lvl]++;st.wh=[Math.min(st.wh[0],r.wh),Math.max(st.wh[1],r.wh)];
    // les symétries du jeu (transposition, complément) doivent conserver validité, unicité et difficulté
    if(i%6===0)for(const[t,cc]of[[0,1],[1,0],[1,1]]){const v=E.tf(s,t,cc),q=rate(v,tag+' transformée '+t+cc);if(q&&(q.lvl!==r.lvl||Math.abs(q.sc-r.sc)>1e-6))err(tag+' : transformée '+t+cc+' de difficulté différente')}});
  console.log(NAMES[k].padEnd(10),String(L.length).padStart(2),'grilles '+SZ[k]+'×'+SZ[k],'· blanches',st.wh.join('-'),'· score',st.sc.map(x=>x.toFixed(0)).join('-'),'· niveaux 1/2/3 :',st.lv.slice(1).join('/'))});
// ---- poids ----
const sz=f=>fs.statSync(path.join(D,f)).size;
let tot=0;for(let k=1;k<=10;k++){const f=k===1?'levels.js':'lv/'+k+'.js',b=sz(f);tot+=b;if(b>=40*1024)err(f+' : '+(b/1024).toFixed(1)+' Ko (≥ 40 Ko)')}
console.log('\nPoids : levels.js '+(sz('levels.js')/1024).toFixed(1)+' Ko · 9 paquets levels-k.js (max '+Math.max(...[2,3,4,5,6,7,8,9,10].map(k=>sz('lv/'+k+'.js')/1024)).toFixed(1)+' Ko) · grilles.js '+(sz('grilles.js')/1024).toFixed(1)+' Ko');
if(sz('grilles.js')>=100*1024)err('grilles.js ≥ 100 Ko');
console.log(bad?'\n'+bad+' ERREUR(S)':'\nTout est valide : 1000 niveaux + '+POOL.reduce((a,l)=>a+l.length,0)+' grilles du POOL.');process.exit(bad?1:0);
