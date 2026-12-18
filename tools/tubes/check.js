// Vérifie tubes/levels.js … lv/10.js (1000 niveaux) et tubes/grilles.js : re-résout TOUT (A* optimal, sinon faisceau déterministe), rejoue chaque solution avec une
// simulation indépendante des règles, contrôle la composition, la progression et le poids. Sortie en erreur à la première anomalie.
const fs=require('fs'),path=require('path'),vm=require('vm');
const {ROOT,loadCore,parse,canonKey}=require('./lib.js');
const X=loadCore(),{astar,beam}=X;
// charge levels.js + levels-2..10.js comme le navigateur (window + Cogito.levels.chunk)
const load=(f,name)=>{const w={};vm.runInContext(fs.readFileSync(path.join(ROOT,'tubes',f),'utf8'),vm.createContext({window:w}));return w[name]};
const win={},ctx=vm.createContext({window:win,Cogito:{levels:{add:(k,arr)=>{const L=win.LEVELS=win.LEVELS||[];arr.forEach((x,i)=>L[(k-1)*100+i]=x)}}}});
const sizes=[];for(let k=1;k<=10;k++){const f=path.join(ROOT,'tubes',k===1?'levels.js':'lv/'+k+'.js');sizes.push(fs.statSync(f).size);vm.runInContext(fs.readFileSync(f,'utf8'),ctx)}
const LEVELS=win.LEVELS,POOL=load('grilles.js','POOL');
let errs=0;const bad=m=>{errs++;console.log('ERREUR : '+m)};
// simulation indépendante : on verse tout le sommet monochrome dans la limite de la place
function replay(T,moves){T=T.slice();for(const[i,j,k]of moves){const a=T[i],b=T[j];if(!a||i===j)return false;const c=a[a.length-1];let r=0;while(r<a.length&&a[a.length-1-r]===c)r++;
    if(b&&b[b.length-1]!==c)return false;const n=Math.min(r,4-b.length);if(n!==k||n<1)return false;T[i]=a.slice(0,a.length-n);T[j]=b+a.slice(a.length-n)}
  return T.every(t=>t===''||(t.length===4&&[...t].every(x=>x===t[0])))}
// forme : 'tubes pleins/2 doses/vides' selon la variante ; renvoie la variante 0, 1, 2 ou -1
function variant(T,C){const L=T.map(t=>t.length),n4=L.filter(x=>x===4).length,n2=L.filter(x=>x===2).length,n0=L.filter(x=>x===0).length;
  if(n4===C&&n0===2&&T.length===C+2)return 0;if(n4===C-1&&n2===2&&n0===1&&T.length===C+2)return 1;if(n4===C&&n0===1&&T.length===C+1)return 2;return -1}
function verify(label,q,expC,okV,levelMode){
  const{par,T}=parse(q),C=new Set(T.join('')).size,V=variant(T,C);
  if(expC&&C!==expC)bad(`${label} : ${C} couleurs au lieu de ${expC}`);
  if(V<0||!okV(V))bad(`${label} : forme de tubes inattendue (${T.map(t=>t.length).join(',')})`);
  const cnt={};T.forEach(t=>{if(t.length>1&&[...t].every(x=>x===t[0]))bad(`${label} : tube déjà trié au départ`);[...t].forEach(x=>cnt[x]=(cnt[x]||0)+1)});
  for(let c=0;c<C;c++)if(cnt['abcdefghij'[c]]!==4)bad(`${label} : la couleur ${'abcdefghij'[c]} n’a pas 4 doses`);
  if(par<2*C-1)bad(`${label} : trop simple (${par} coups pour ${C} couleurs)`);
  const a=astar(T,{w:1,max:3e6});let best,exact=false;
  if(a.dead)bad(`${label} : configuration SANS ISSUE`);
  if(a.path){exact=true;best=a.path;if(!replay(T,a.path))bad(`${label} : solution rejouée invalide`)}
  else{if(levelMode)bad(`${label} : optimum non prouvé par A*`);for(const[W,sd]of[[1500,1],[1500,2],[1500,3]]){const b=beam(T,W,sd);if(b&&(!best||b.length<best.length))best=b}
    if(!best)bad(`${label} : aucune solution trouvée`);else if(!replay(T,best))bad(`${label} : solution rejouée invalide`)}
  if(best&&best.length!==par)bad(`${label} : référence ${par} ≠ ${best.length} recalculé${exact?' (optimal)':''}`);
  return{par,C,V,T,exact}}
console.log('Niveaux');
const N=1000;let nExact=0;const rows=[];
if(LEVELS.length!==N)bad('il faut '+N+' niveaux, trouvé '+LEVELS.length);

sizes.forEach((z,i)=>{if(z>=40*1024)bad(`paquet ${i+1} : ${(z/1024).toFixed(1)} Ko ≥ 40 Ko`)});
let prev=null;const seen=new Set();
LEVELS.forEach((q,i)=>{const n=i+1,C=new Set(parse(q).T.join('')).size,r=verify('niveau '+n,q,C,()=>true,true),ck=canonKey(r.T);
  if(seen.has(ck))bad('doublon niveau '+n);seen.add(ck);nExact+=r.exact;rows.push(r);
  if(prev&&r.C<prev.C)bad(`taille : niveau ${n} (${r.C} couleurs) après ${prev.C} couleurs`);
  if(prev&&r.C===prev.C&&r.V===prev.V&&r.par<prev.par)bad(`progression : niveau ${n} (${r.C} couleurs, ${r.par} coups) après ${prev.par} coups`);
  if(n<=5&&r.par>8)bad('niveau '+n+' trop dur pour un début');
  prev=r});
console.log('\nCourbe (moyenne par dizaine : niveaux, couleurs, tubes, coups de référence)');
let pm=0,line='';
for(let d=0;d<100;d++){const g=rows.slice(d*10,d*10+10);if(g.length<10)break;const m=g.reduce((a,r)=>a+r.par,0)/10,cs=[...new Set(g.map(r=>r.C))].join('-'),tb=[...new Set(g.map(r=>r.T.length))].join('-');
  line+=`${String(d*10+1).padStart(4)}-${String(d*10+10).padEnd(4)} ${cs.padEnd(5)} ${tb.padEnd(6)} ${m.toFixed(1).padStart(5)}${d%2?'\n':'   |'}`;
  if(m<pm-1)bad(`courbe : la moyenne de la dizaine ${d*10+1} (${m.toFixed(1)}) recule de plus d’un coup (${pm.toFixed(1)})`);pm=Math.max(pm,m)}
console.log(line);
const pr=[...new Set(rows.map(r=>r.C+'c/V'+r.V))].map(k=>{const g=rows.filter(r=>r.C+'c/V'+r.V===k);return`${k}:${g.length}n,${Math.min(...g.map(r=>r.par))}-${Math.max(...g.map(r=>r.par))}`});console.log('\nPaliers : '+pr.join('  '));
console.log('\nPOOL (Du jour / Libre)');
const NAMES=['Facile','Moyen','Difficile','Expert'],CC=[4,6,8,10];let nPool=0;
if(POOL.length!==4)bad('POOL doit avoir 4 difficultés');
POOL.forEach((L,l)=>{if(L.length<60)bad(`${NAMES[l]} : ${L.length} grilles (<60)`);const pars=[];
  L.forEach((q,i)=>{const r=verify(`${NAMES[l]} #${i}`,q,CC[l],v=>v===0,false);pars.push(r.par);nExact+=r.exact;nPool++});
  console.log(`${NAMES[l].padEnd(10)} ${CC[l]} couleurs + 2 vides : ${L.length} grilles, référence ${Math.min(...pars)}–${Math.max(...pars)} (moy. ${(pars.reduce((a,b)=>a+b,0)/pars.length).toFixed(1)})`)});
console.log(`\n${LEVELS.length} niveaux + ${nPool} grilles vérifiés ; optimum prouvé pour ${nExact}/${LEVELS.length+nPool} ; paquets : ${sizes.map(z=>(z/1024).toFixed(1)).join(' / ')} Ko ; grilles.js ${(fs.statSync(path.join(ROOT,'tubes','grilles.js')).size/1024).toFixed(1)} Ko`);
if(errs){console.log(errs+' erreur(s)');process.exit(1)}console.log('OK : tout est valide');
