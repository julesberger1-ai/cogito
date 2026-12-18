// Revérifie TOUTES les grilles de levels.js et grilles.js : solution unique (recherche exhaustive) + résolution logique sans deviner.
// Sort en erreur (code 1) si une grille est invalide. Usage : node tools/ponts/check.js [-v]
const fs=require('fs'),path=require('path'),vm=require('vm');
const {core,count,ROOT,scoreOf}=require('./lib.js');
const {parse,solve,lvlOf}=core;
const load=(f,Cg)=>{const w={};vm.runInNewContext(fs.readFileSync(path.join(ROOT,f),'utf8'),{window:w,Cogito:Cg});return w};
const POOL=load('grilles.js').POOL;
// levels.js (1-100) puis lv/2.js … lv/10.js : on recharge les 10 fichiers comme le fait le jeu (window.LEVELS + Cogito.levels.chunk)
const W=load('levels.js'),LV=W.LEVELS||[];
const Cg={levels:{add:(k,arr)=>{arr.forEach((x,i)=>LV[(k-1)*100+i]=x)}}};
const KB=[];KB.push(fs.statSync(path.join(ROOT,'levels.js')).size);
for(let k=2;k<=10;k++){const f='lv/'+k+'.js';if(!fs.existsSync(path.join(ROOT,f))){console.log('ERREUR fichier manquant',f);process.exit(1)}
  const n0=LV.length;load(f,Cg);KB.push(fs.statSync(path.join(ROOT,f)).size);if(LV.length!==k*100)console.log('ERREUR',f,'ne donne pas les niveaux',(k-1)*100+1,'à',k*100)}

let bad=0;const err=m=>{bad++;console.log('ERREUR',m)};
function chk(g,tag){
  if(!/^\d+\.\d+$/.test(g)){err(tag+' format');return null}
  const[sz,cs]=g.split('.'),n=+sz;if(cs.length!==n*n){err(tag+' longueur');return null}
  if(/[9]/.test(cs)){err(tag+' chiffre >8');return null}
  const P=parse(g);
  if(P.isl.length<2){err(tag+' trop peu d’îles');return null}
  if(P.at.some((a,i)=>a>=0&&((i%n<n-1&&P.at[i+1]>=0)||(i+n<n*n&&P.at[i+n]>=0)))){err(tag+' îles adjacentes');return null}
  const r=solve(P,4);if(!r.ok){err(tag+' non résolu par déduction');return null}
  const u=count(P,2);if(u!==1){err(tag+' solutions : '+u);return null}
  // la solution logique doit être la solution unique
  const sol=r.S.lo;let okSol=true;
  const q=r.S;P.isl.forEach((o,i)=>{if(P.inc[i].reduce((s,e)=>s+q.lo[e],0)!==o.k)okSol=false});if(!okSol)err(tag+' somme');
  return{P,r,L:lvlOf(r),s:r.steps}}
const {fT,maxLOf}=require('./gen.js');
if(LV.length!==1000||LV.some(x=>x==null))err('levels : '+LV.length+' niveaux au lieu de 1000');
console.log('NIVEAUX (moyenne par dizaine)');console.log('niveaux      taille   îles   niv max  étapes 1/2/3/4   score moy  (cible)');
let prev=-1,prevN=0,seenG=new Set(),pc=new Set(POOL.flat().map(g=>canonG(g))),grp=[],worst=0;
function canonG(g){let b=g;for(let t=1;t<8;t++){const x=core.sym(g,t);if(x<b)b=x}return b}
const ST=[];
LV.forEach((g,i)=>{const m=chk(g,'niveau '+(i+1));if(!m)return;
  const score=scoreOf(m.P,m.s),c=l=>m.s.filter(s=>s.l===l).length;
  if(score<prev-1e-9)err('niveau '+(i+1)+' : difficulté en baisse ('+score.toFixed(1)+' < '+prev.toFixed(1)+')');prev=score;
  if(m.P.n<prevN)err('niveau '+(i+1)+' : taille décroissante');prevN=m.P.n;
  if(m.L>maxLOf(i+1))err('niveau '+(i+1)+' : technique L'+m.L+' trop tôt');
  const cg=canonG(g);if(seenG.has(cg))err('niveau '+(i+1)+' en double (symétrie comprise)');seenG.add(cg);
  if(pc.has(cg))err('niveau '+(i+1)+' identique à une grille du mode Du jour / Libre');
  worst=Math.max(worst,Math.abs(score-fT(i+1)));
  ST.push({i:i+1,n:m.P.n,isl:m.P.isl.length,L:m.L,c:[c(1),c(2),c(3),c(4)],score});
  if(process.argv.includes('-v'))console.log(String(i+1).padStart(4),m.P.n+'×'+m.P.n,m.P.isl.length,'L'+m.L,score.toFixed(1))});
for(let a=0;a<ST.length;a+=10){const g=ST.slice(a,a+10),av=f=>g.reduce((s,x)=>s+f(x),0)/g.length;
  if(a%50===0||process.argv.includes('-d'))console.log((a+1+'-'+(a+g.length)).padEnd(10),(g[0].n===g[g.length-1].n?g[0].n+'×'+g[0].n:g[0].n+'→'+g[g.length-1].n).padEnd(8),av(x=>x.isl).toFixed(1).padStart(6),'  L'+Math.max(...g.map(x=>x.L)),'   ',[1,2,3,4].map(k=>av(x=>x.c[k-1]).toFixed(0)).join('/').padEnd(10),av(x=>x.score).toFixed(1).padStart(8),'  ',(g.reduce((s,x)=>s+fT(x.i),0)/g.length).toFixed(1))}
{let pa=-1;for(let a=0;a+10<=ST.length;a+=10){const av=ST.slice(a,a+10).reduce((s,x)=>s+x.score,0)/10;if(av<pa)err('moyenne en baisse à la dizaine '+(a+1));pa=av}}
console.log('écart max à la courbe cible :',worst.toFixed(1));
KB.forEach((b,k)=>{if(b>40*1024)err('paquet '+(k+1)+' : '+(b/1024).toFixed(1)+' Ko > 40 Ko')});
console.log('Poids des paquets (Ko) :',KB.map(b=>(b/1024).toFixed(1)).join(' '));
const NM=['Facile','Moyen','Difficile','Expert'];
console.log('\nPOOL');
if(POOL.length!==4)err('POOL doit contenir 4 difficultés');
POOL.forEach((a,d)=>{if(a.length<60)err(NM[d]+' : '+a.length+' grilles (<60)');
  const H={};let isl=0,cells=0;a.forEach((g,i)=>{const m=chk(g,NM[d]+' #'+i);if(!m)return;H['L'+m.L]=(H['L'+m.L]||0)+1;isl+=m.P.isl.length;cells+=m.P.n*m.P.n;
    if(m.P.n!==[7,9,11,13][d])err(NM[d]+' #'+i+' taille '+m.P.n)});
  console.log(NM[d].padEnd(9),a.length,'grilles',(Math.sqrt(cells/a.length)|0)+'²','îles/case',(isl/cells*100).toFixed(0)+'%','niveau mesuré',JSON.stringify(H))});
console.log('\nPoids grilles.js :',(fs.statSync(path.join(ROOT,'grilles.js')).size/1024).toFixed(1),'Ko');
if(bad){console.log('\n'+bad+' erreur(s)');process.exit(1)}console.log('\nTout est valide.');
