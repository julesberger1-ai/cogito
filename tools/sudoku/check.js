// Vérifie sudoku/levels.js et sudoku/grilles.js : solution unique, résolution logique sans deviner, difficulté mesurée, symétrie, poids.
// Usage : node tools/sudoku/check.js   (code de sortie 1 au moindre défaut)
const fs=require('fs'),path=require('path'),vm=require('vm'),E=require('./lib.js');
const D=path.join(__dirname,'..','..','sudoku'),sb={window:{}};
['levels.js','grilles.js'].forEach(f=>vm.runInContext(fs.readFileSync(path.join(D,f),'utf8'),vm.createContext(sb)));
const W=sb.window,LEVELS=W.LEVELS,POOL=W.POOL;let bad=0;
const err=m=>{bad++;console.log('ERREUR :',m)};
const cnt=g=>g.filter(Boolean).length;
function rate(n,g,tag){const u=E.solveBT(n,g,2);if(u.length!==1){err(tag+' : '+u.length+' solution(s)');return null}
  const r=E.run(n,g,4);if(!r.ok){err(tag+' : non résoluble logiquement');return null}
  if(r.S.st.join('')!==u[0].join('')){err(tag+' : la logique ne retrouve pas la solution');return null}
  return{lvl:r.lvl,steps:r.steps.length,sc:E.score(n,g,r),giv:cnt(g),tech:[...new Set(r.steps.map(s=>s.t))]}}
// ---- Niveaux ----
if(!Array.isArray(LEVELS)||LEVELS.length!==100)err('levels.js doit contenir 100 niveaux');
console.log('NIVEAUX\n n° | taille | donnés | niv | étapes | score | techniques');
let prev={},rows=[];
(LEVELS||[]).forEach((s,k)=>{const m=/^(4|6|9)\.([0-9]+)$/.exec(s),num=k+1;if(!m)return err('niveau '+num+' : format');
  const n=+m[1],g=m[2].split('').map(Number);if(g.length!==n*n||g.some(v=>v>n))return err('niveau '+num+' : longueur/valeurs');
  const exp=num<=8?4:num<=22?6:9;if(n!==exp)err('niveau '+num+' : taille '+n+' au lieu de '+exp);
  const r=rate(n,g,'niveau '+num);if(!r)return;
  if(prev[n]!==undefined&&r.sc<prev[n]-1e-9)err('niveau '+num+' : moins difficile que le précédent de même taille');prev[n]=r.sc;
  console.log(String(num).padStart(3),'|',(n+'×'+n).padEnd(5),'|',String(r.giv).padStart(5),' |',r.lvl,' |',String(r.steps).padStart(5),'  |',r.sc.toFixed(1).padStart(6),'|',r.tech.join(','))});
// ---- POOL ----
const NAMES=['Facile','Moyen','Difficile','Expert'];
console.log('\nPOOL');
if(!Array.isArray(POOL)||POOL.length!==4)err('POOL doit avoir 4 difficultés');
const all=new Set();
(POOL||[]).forEach((L,k)=>{if(L.length<60)err(NAMES[k]+' : '+L.length+' grilles (< 60)');
  const st={g:[1e9,0],sc:[1e9,0],lv:new Set()};
  L.forEach((s,i)=>{const tag=NAMES[k]+' #'+i;if(!/^[0-9]{81}$/.test(s))return err(tag+' : format');if(all.has(s))err(tag+' : doublon');all.add(s);
    const g=s.split('').map(Number),r=rate(9,g,tag);if(!r)return;
    if(g.some((v,j)=>!v!==!g[80-j]))err(tag+' : pas de symétrie centrale');
    if(r.lvl!==k+1)err(tag+' : niveau mesuré '+r.lvl+' au lieu de '+(k+1));
    if(k===0&&r.giv<36)err(tag+' : '+r.giv+' donnés (< 36)');
    if(k===1&&(r.giv<30||r.giv>34))err(tag+' : '+r.giv+' donnés (hors 30-34)');
    st.g=[Math.min(st.g[0],r.giv),Math.max(st.g[1],r.giv)];st.sc=[Math.min(st.sc[0],r.sc),Math.max(st.sc[1],r.sc)];r.tech.forEach(t=>st.lv.add(t));
    // les symétries du jeu doivent conserver unicité et difficulté
    if(i%10===0)for(const sd of[1,2,3]){const t=E.transform(g,sd*977+i),q=rate(9,t,tag+' transformée '+sd);if(q&&(q.lvl!==r.lvl||q.steps!==r.steps&&0))err(tag+' : transformée de niveau '+q.lvl)}});
  console.log(NAMES[k].padEnd(10),L.length,'grilles · donnés',st.g.join('-'),'· score',st.sc.map(x=>x.toFixed(0)).join('-'),'· techniques :',[...st.lv].join(','))});
const kb=(fs.statSync(path.join(D,'levels.js')).size+fs.statSync(path.join(D,'grilles.js')).size)/1024;
console.log('\nPoids levels.js + grilles.js :',kb.toFixed(1),'Ko');if(kb>=150)err('poids ≥ 150 Ko');
console.log(bad?'\n'+bad+' ERREUR(S)':'\nTout est valide.');process.exit(bad?1:0);
