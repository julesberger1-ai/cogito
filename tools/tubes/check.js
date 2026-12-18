// Vérifie tubes/levels.js et tubes/grilles.js : re-résout TOUT (A* optimal, sinon faisceau déterministe), rejoue chaque solution avec une
// simulation indépendante des règles, contrôle la composition, la progression et le poids. Sortie en erreur à la première anomalie.
const fs=require('fs'),path=require('path'),vm=require('vm');
const {ROOT,loadCore,parse}=require('./lib.js');
const X=loadCore(),{astar,beam}=X;
const load=(f,name)=>{const w={};vm.runInContext(fs.readFileSync(path.join(ROOT,'tubes',f),'utf8'),vm.createContext({window:w}));return w[name]};
const LEVELS=load('levels.js','LEVELS'),POOL=load('grilles.js','POOL');
let errs=0;const bad=m=>{errs++;console.log('ERREUR : '+m)};
// simulation indépendante : on verse tout le sommet monochrome dans la limite de la place
function replay(T,moves){T=T.slice();for(const[i,j,k]of moves){const a=T[i],b=T[j];if(!a||i===j)return false;const c=a[a.length-1];let r=0;while(r<a.length&&a[a.length-1-r]===c)r++;
    if(b&&b[b.length-1]!==c)return false;const n=Math.min(r,4-b.length);if(n!==k||n<1)return false;T[i]=a.slice(0,a.length-n);T[j]=b+a.slice(a.length-n)}
  return T.every(t=>t===''||(t.length===4&&[...t].every(x=>x===t[0])))}
function verify(label,q,expC,expE){
  const{par,T}=parse(q),C=new Set(T.join('')).size;
  if(expC&&C!==expC)bad(`${label} : ${C} couleurs au lieu de ${expC}`);
  if(T.filter(x=>!x).length!==expE)bad(`${label} : ${T.filter(x=>!x).length} tubes vides au lieu de ${expE}`);
  const cnt={};T.forEach(t=>{if(t.length!==0&&t.length!==4)bad(`${label} : tube de ${t.length} doses`);if(t&&[...t].every(x=>x===t[0]))bad(`${label} : tube déjà trié au départ`);[...t].forEach(x=>cnt[x]=(cnt[x]||0)+1)});
  for(let c=0;c<C;c++)if(cnt['abcdefghij'[c]]!==4)bad(`${label} : la couleur ${'abcdefghij'[c]} n’a pas 4 doses`);
  if(par<2*C-1)bad(`${label} : trop simple (${par} coups pour ${C} couleurs)`);
  const a=astar(T,{w:1,max:3e6});let best,exact=false;
  if(a.dead)bad(`${label} : configuration SANS ISSUE`);
  if(a.path){exact=true;best=a.path;if(!replay(T,a.path))bad(`${label} : solution rejouée invalide`)}
  else{for(const[W,sd]of[[1500,1],[1500,2],[1500,3]]){const b=beam(T,W,sd);if(b&&(!best||b.length<best.length))best=b}
    if(!best)bad(`${label} : aucune solution trouvée`);else if(!replay(T,best))bad(`${label} : solution rejouée invalide`)}
  if(best&&best.length!==par)bad(`${label} : référence ${par} ≠ ${best.length} recalculé${exact?' (optimal)':''}`);
  return{par,C,T,exact}}
console.log('Niveaux');console.log(' n  coul. tubes  réf. preuve');
if(LEVELS.length!==100)bad('il faut 100 niveaux, trouvé '+LEVELS.length);
let prev=null;const seen=new Set();let nExact=0;
LEVELS.forEach((q,i)=>{const n=i+1,C=new Set(parse(q).T.join('')).size,r=verify('niveau '+n,q,C,C===2?1:2);
  if(seen.has(q))bad('doublon niveau '+n);seen.add(q);nExact+=r.exact;
  if(prev&&(r.C<prev.C||(r.C===prev.C&&r.par<prev.par)))bad(`progression : niveau ${n} (${r.C} couleurs, ${r.par} coups) après (${prev.C}, ${prev.par})`);
  if(n<=5&&r.par>8)bad('niveau '+n+' trop dur pour un début');
  prev=r;console.log(String(n).padStart(3),String(r.C).padStart(5),String(r.T.length).padStart(5),String(r.par).padStart(5),r.exact?' optimal':' meilleure trouvée')});
console.log('\nPOOL (Du jour / Libre)');
const NAMES=['Facile','Moyen','Difficile','Expert'],CC=[4,6,8,10];let nPool=0;
if(POOL.length!==4)bad('POOL doit avoir 4 difficultés');
POOL.forEach((L,l)=>{if(L.length<60)bad(`${NAMES[l]} : ${L.length} grilles (<60)`);const pars=[];
  L.forEach((q,i)=>{const r=verify(`${NAMES[l]} #${i}`,q,CC[l],2);if(seen.has(q))bad(`doublon ${NAMES[l]} #${i}`);seen.add(q);pars.push(r.par);nExact+=r.exact;nPool++});
  console.log(`${NAMES[l].padEnd(10)} ${CC[l]} couleurs + 2 vides : ${L.length} grilles, référence ${Math.min(...pars)}–${Math.max(...pars)} (moy. ${(pars.reduce((a,b)=>a+b,0)/pars.length).toFixed(1)})`)});
const kb=(fs.statSync(path.join(ROOT,'tubes','levels.js')).size+fs.statSync(path.join(ROOT,'tubes','grilles.js')).size)/1024;
if(kb>=150)bad('poids '+kb.toFixed(1)+' Ko ≥ 150 Ko');
console.log(`\n${LEVELS.length} niveaux + ${nPool} grilles vérifiés ; référence optimale prouvée pour ${nExact}/${LEVELS.length+nPool} ; levels.js + grilles.js = ${kb.toFixed(1)} Ko`);
if(errs){console.log(errs+' erreur(s)');process.exit(1)}console.log('OK : tout est valide');
