// Vérifie sudoku/levels.js + lv/2…10.js (1000 niveaux) et sudoku/grilles.js (POOL) : solution unique, résolution logique sans deviner,
// difficulté mesurée croissante et lisse, tailles, bandes de techniques, doublons, poids. Affiche la courbe (moyenne par dizaine).
// Usage : node tools/sudoku/check.js   (code de sortie 1 au moindre défaut)
const fs=require('fs'),path=require('path'),vm=require('vm'),E=require('./lib.js');
const D=path.join(__dirname,'..','..','sudoku');let bad=0;
const err=m=>{bad++;if(bad<=40)console.log('ERREUR :',m)};
const cnt=g=>g.filter(Boolean).length;
// ---- chargement des 10 fichiers comme le navigateur (levels.js puis Cogito.levels.chunk) ----
const sb={window:{},Cogito:null};sb.Cogito={levels:{add(k,arr){const L=sb.window.LEVELS;if(arr.length!==100)err('paquet '+k+' : '+arr.length+' niveaux');arr.forEach((x,i)=>L[(k-1)*100+i]=x)}}};
const ctx=vm.createContext(sb);let weight=[];
for(let k=1;k<=10;k++){const f=k===1?'levels.js':'lv/'+k+'.js',p=path.join(D,f);
  if(!fs.existsSync(p)){err(f+' absent');continue}const src=fs.readFileSync(p,'utf8');weight.push([f,src.length]);vm.runInContext(src,ctx)}
vm.runInContext(fs.readFileSync(path.join(D,'grilles.js'),'utf8'),ctx);
const W=sb.window,LEVELS=W.LEVELS,POOL=W.POOL;

if(!Array.isArray(LEVELS)||LEVELS.length!==1000)err('1000 niveaux attendus, '+(LEVELS&&LEVELS.length));
function rate(n,g,tag){const u=E.solveBT(n,g,2);if(u.length!==1){err(tag+' : '+u.length+' solution(s)');return null}
  const r=E.run(n,g,4);if(!r.ok){err(tag+' : non résoluble logiquement');return null}
  if(r.S.st.join('')!==u[0].join('')){err(tag+' : la logique ne retrouve pas la solution');return null}
  return{lvl:r.lvl,steps:r.steps.length,sc:E.score(n,g,r),giv:cnt(g),tech:[...new Set(r.steps.map(s=>s.t))]}}
// ---- Niveaux ----
const seen=new Set(),R=[null],poolSet=new Set((POOL||[]).flat());
(LEVELS||[]).forEach((s,k)=>{const num=k+1,m=/^(4|6|9)\.([0-9]+)$/.exec(s||'');if(!m){R.push(null);return err('niveau '+num+' : format')}
  const n=+m[1],g=m[2].split('').map(Number);if(g.length!==n*n||g.some(v=>v>n)){R.push(null);return err('niveau '+num+' : longueur/valeurs')}
  const exp=E.sizeOf(num);if(n!==exp)err('niveau '+num+' : taille '+n+' au lieu de '+exp);
  if(seen.has(s))err('niveau '+num+' : doublon');seen.add(s);if(n===9&&poolSet.has(m[2]))err('niveau '+num+' : identique à une grille du jour/Libre');
  const r=rate(n,g,'niveau '+num);R.push(r);if(!r)return;
  if(n===9){const b=E.bandOf(num);if(r.lvl<b[2]||r.lvl>b[3])err('niveau '+num+' : technique de niveau '+r.lvl+' hors de la bande '+b[2]+'-'+b[3])}});
// courbe : moyenne par dizaine, minimum/maximum de score, pas entre dizaines
console.log('COURBE (score du solveur ; moyenne par dizaine)\n  niveaux   | taille | donnés | score moy. | min–max | techniques max');
const means=[];
for(let a=1;a<=1000;a+=10){const rows=R.slice(a,a+10).filter(Boolean);if(rows.length<10)continue;
  const mean=rows.reduce((x,r)=>x+r.sc,0)/10,gv=rows.reduce((x,r)=>x+r.giv,0)/10;means.push(mean);
  if((a-1)%50===0||a<=50||a>=980)console.log(' ',(a+'–'+(a+9)).padEnd(9),'|',(E.sizeOf(a)+'×'+E.sizeOf(a)).padEnd(5),'|',gv.toFixed(1).padStart(6),' |',mean.toFixed(1).padStart(8),'  |',Math.min(...rows.map(r=>r.sc)).toFixed(0)+'–'+Math.max(...rows.map(r=>r.sc)).toFixed(0),'|',Math.max(...rows.map(r=>r.lvl)))}
// croissance : moyennes par dizaine strictement croissantes (hors changement de taille) ; pas régulier ; pas de recul local
let minStep=1e9,maxStep=0;
for(let i=1;i<means.length;i++){const a=i*10+1,d=means[i]-means[i-1];if(E.sizeOf(a)!==E.sizeOf(a-10))continue;if(a>=50){minStep=Math.min(minStep,d);maxStep=Math.max(maxStep,d)}
  const bnd=E.bandOf(a)!==E.bandOf(a-10);if(d<=(bnd?-1:0))err('dizaine '+a+' : la difficulté moyenne ne croît pas ('+d.toFixed(2)+')')}
console.log('\nPas entre dizaines (9×9) : min '+minStep.toFixed(2)+' · max '+maxStep.toFixed(2));
for(let k=2;k<=1000;k++){const p=R[k-1],q=R[k];if(!p||!q||E.sizeOf(k)!==E.sizeOf(k-1))continue;
  const b=E.bandOf(k),b0=E.bandOf(k-1);if(E.sizeOf(k)===9&&b!==b0)continue; // entre deux bandes : seule la croissance par dizaine compte
  if(q.sc<p.sc-1e-9)err('niveau '+k+' : moins difficile que le précédent ('+q.sc.toFixed(1)+' < '+p.sc.toFixed(1)+')')}
for(let k=21;k<=1000;k++){if(R[k]&&R[k-20]&&R[k].sc<R[k-20].sc-3)err('niveau '+k+' : recul de plus de 3 points sur 20 niveaux')}
// tailles par paliers : 4 puis 6 puis 9, sans retour
let last=0;for(let k=1;k<=1000;k++){const z=E.sizeOf(k);if(z<last)err('retour de taille au niveau '+k);last=z}
// ---- POOL (inchangé : contrôle de cohérence) ----
const NAMES=['Facile','Moyen','Difficile','Expert'];console.log('\nPOOL (Du jour / Libre)');
if(!Array.isArray(POOL)||POOL.length!==4)err('POOL doit avoir 4 difficultés');
const all=new Set();
(POOL||[]).forEach((L,k)=>{if(L.length<60)err(NAMES[k]+' : '+L.length+' grilles (< 60)');
  const st={g:[1e9,0],sc:[1e9,0],lv:new Set(),all:[]};
  L.forEach((s,i)=>{const tag=NAMES[k]+' #'+i;if(!/^[0-9]{81}$/.test(s))return err(tag+' : format');if(all.has(s))err(tag+' : doublon');all.add(s);
    const g=s.split('').map(Number),r=rate(9,g,tag);if(!r)return;
    if(g.some((v,j)=>!v!==!g[80-j]))err(tag+' : pas de symétrie centrale');
    if(r.lvl!==k+1)err(tag+' : niveau mesuré '+r.lvl+' au lieu de '+(k+1));
    if(k===0&&r.giv<36)err(tag+' : '+r.giv+' donnés (< 36)');
    if(k===1&&(r.giv<30||r.giv>34))err(tag+' : '+r.giv+' donnés (hors 30-34)');
    st.g=[Math.min(st.g[0],r.giv),Math.max(st.g[1],r.giv)];st.sc=[Math.min(st.sc[0],r.sc),Math.max(st.sc[1],r.sc)];st.all.push(r.sc);r.tech.forEach(t=>st.lv.add(t));
    if(i%10===0)for(const sd of[1,2,3]){const t=E.transform(g,sd*977+i),q=rate(9,t,tag+' transformée '+sd);if(q&&q.lvl!==r.lvl)err(tag+' : transformée de niveau '+q.lvl)}});
  const med=st.all.sort((a,b)=>a-b)[st.all.length>>1];
  console.log(NAMES[k].padEnd(10),L.length,'grilles · donnés',st.g.join('-'),'· score',st.sc.map(x=>x.toFixed(0)).join('-'),'(médiane '+med.toFixed(0)+') · techniques :',[...st.lv].join(','))});
const big=Math.max(...weight.map(w=>w[1]));
console.log('\nPoids des paquets : '+weight.map(w=>w[0].replace('levels','l').replace('.js','')+' '+(w[1]/1024).toFixed(1)).join(' · ')+' Ko (max '+(big/1024).toFixed(1)+' Ko) ; grilles.js '+(fs.statSync(path.join(D,'grilles.js')).size/1024).toFixed(1)+' Ko');
if(big>=40*1024)err('un paquet dépasse 40 Ko');
console.log(bad?'\n'+bad+' ERREUR(S)':'\nTout est valide : '+LEVELS.length+' niveaux vérifiés.');process.exit(bad?1:0);
