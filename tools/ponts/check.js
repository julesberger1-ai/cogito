// Revérifie TOUTES les grilles de levels.js et grilles.js : solution unique (recherche exhaustive) + résolution logique sans deviner.
// Sort en erreur (code 1) si une grille est invalide. Usage : node tools/ponts/check.js [-v]
const fs=require('fs'),path=require('path'),vm=require('vm');
const {core,count,ROOT,scoreOf}=require('./lib.js');
const {parse,solve,lvlOf}=core;
const load=f=>{const w={};vm.runInNewContext(fs.readFileSync(path.join(ROOT,f),'utf8'),{window:w});return w};
const LV=load('levels.js').LEVELS,POOL=load('grilles.js').POOL;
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
if(LV.length!==100)err('levels.js : '+LV.length+' niveaux au lieu de 100');
console.log('NIVEAUX');console.log('n°  taille îles  niv  étapes(1/2/3/4)  score');
let prev=-1,prevN=0,seq=true;const seenG=new Set();
LV.forEach((g,i)=>{const m=chk(g,'niveau '+(i+1));if(!m)return;
  const c=l=>m.s.filter(s=>s.l===l).length,score=scoreOf(m.P,m.s);if(score<prev)err('niveau '+(i+1)+' : difficulté en baisse');prev=score;
  if(m.P.n<prevN)err('niveau '+(i+1)+' : taille décroissante');prevN=m.P.n;
  if(seenG.has(g))err('niveau '+(i+1)+' en double');seenG.add(g);
  if(process.argv.includes('-v')||i%1===0)console.log(String(i+1).padStart(3),' ',(m.P.n+'×'+m.P.n).padEnd(6),String(m.P.isl.length).padStart(3),'   L'+m.L,'  ',[c(1),c(2),c(3),c(4)].join('/').padEnd(10),score.toFixed(1))});
const NM=['Facile','Moyen','Difficile','Expert'];
console.log('\nPOOL');
if(POOL.length!==4)err('POOL doit contenir 4 difficultés');
POOL.forEach((a,d)=>{if(a.length<60)err(NM[d]+' : '+a.length+' grilles (<60)');
  const H={};let isl=0,cells=0;a.forEach((g,i)=>{const m=chk(g,NM[d]+' #'+i);if(!m)return;H['L'+m.L]=(H['L'+m.L]||0)+1;isl+=m.P.isl.length;cells+=m.P.n*m.P.n;
    if(m.P.n!==[7,9,11,13][d])err(NM[d]+' #'+i+' taille '+m.P.n)});
  console.log(NM[d].padEnd(9),a.length,'grilles',(Math.sqrt(cells/a.length)|0)+'²','îles/case',(isl/cells*100).toFixed(0)+'%','niveau mesuré',JSON.stringify(H))});
const w=fs.statSync(path.join(ROOT,'levels.js')).size+fs.statSync(path.join(ROOT,'grilles.js')).size;
console.log('\nPoids levels.js + grilles.js :',(w/1024).toFixed(1),'Ko');if(w>150*1024)err('poids > 150 Ko');
if(bad){console.log('\n'+bad+' erreur(s)');process.exit(1)}console.log('\nTout est valide.');
