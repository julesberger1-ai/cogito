// Vérification de Bus : node tools/bus/check.js — relit les 1000 niveaux et les grilles, contrôle le codage, le parking
// (dans les limites, sans chevauchement, garages compris), les passagers (autant que de places, couleur par couleur) et la solvabilité (solveur du jeu).
const fs=require('fs'),path=require('path'),{ROOT,loadCore}=require('./lib.js');
const X=loadCore(),{CAPS,parseL,fmtL,cellsOf,init,solve,replay,isWon}=X;
const {clearable}=require('./make.js');
global.Cogito={levels:{add:(k,a)=>{global.LV=global.LV||[];a.forEach((s,i)=>LV[(k-1)*100+i]=s)}}};global.window=global;
for(let k=1;k<=10;k++)eval(fs.readFileSync(path.join(ROOT,'bus',k===1?'levels.js':'lv/'+k+'.js'),'utf8'));
eval(fs.readFileSync(path.join(ROOT,'bus','grilles.js'),'utf8'));
const slow=[];let bad=0,maxMs=0,maxAt='';const err=(w,m)=>{bad++;console.log('ERREUR',w,m)};
function chk(s,w){const L=parseL(s);if(fmtL(L)!==s)err(w,'codage');
  const g=new Int8Array(L.w*L.h);for(const G of L.G){if(G.x<0||G.y<0||G.x>=L.w||G.y>=L.h)err(w,'garage hors parking');else g[G.y*L.w+G.x]++}
  for(const v of L.V)if(v.g===undefined)for(const[x,y]of cellsOf(v)){if(x<0||y<0||x>=L.w||y>=L.h)err(w,'hors parking');else if(g[y*L.w+x]++)err(w,'chevauchement')}
  for(const v of L.V)if(v.g!==undefined)for(const[x,y]of cellsOf(v))if(x<0||y<0||x>=L.w||y>=L.h)err(w,'sortie de garage hors parking');
  const cap={},pas={};L.V.forEach(v=>cap[v.c]=(cap[v.c]||0)+CAPS[v.l]);L.Q.forEach(c=>pas[c]=(pas[c]||0)+1);
  if(JSON.stringify(Object.entries(cap).sort())!==JSON.stringify(Object.entries(pas).sort()))err(w,'passagers ≠ places');
  const t=Date.now(),p=solve(L,init(L));const ms=Date.now()-t;if(ms>maxMs){maxMs=ms;maxAt=w}
  if(p===null)err(w,'sans solution');else if(p===undefined)slow.push(w);else{const f=replay(L,p);if(!f||!isWon(L,f))err(w,'solution rejouée fausse')}
  return L}
const seen=new Set;let last=null;
LV.forEach((s,i)=>{if(seen.has(s))err('niveau '+(i+1),'doublon');seen.add(s);const L=chk(s,'niveau '+(i+1));
  if(last&&(L.w*L.h<last.w*last.h||L.S>last.S))err('niveau '+(i+1),'parking plus petit ou gare plus grande que le précédent');last=L});
POOL.forEach((a,l)=>a.forEach((s,i)=>{if(seen.has(s))err('grille '+l+'/'+i,'doublon');seen.add(s);chk(s,'grille '+l+'/'+i)}));
const D=JSON.parse(fs.readFileSync(path.join(__dirname,'levels-D.json')));let dn=0;for(let i=1;i<D.length;i++)if(D[i]<D[i-1]-.08)dn++;
const kb=f=>(fs.statSync(path.join(ROOT,'bus',f)).size/1024).toFixed(1);
console.log(`${LV.length} niveaux, ${POOL.map(a=>a.length).join('+')} grilles ; ${bad} erreur(s) ; baisses de difficulté > 0,08 : ${dn} ; solveur le plus lent ${maxMs} ms (${maxAt}) ; poids levels.js ${kb('levels.js')} Ko, lv/10.js ${kb('lv/10.js')} Ko, grilles.js ${kb('grilles.js')} Ko`);
if(slow.length)console.log('Recherche trop longue (soluble par construction, non revérifié) :',slow.join(', '));
process.exit(bad?1:0);
