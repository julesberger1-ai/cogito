// Générateur de grilles « Sommes » (Kakuro) : node tools/sommes/gen.js  → écrit sommes/levels*.js et sommes/grilles.js
// Principe : plan de cases noires au hasard, remplissage aléatoire (plus ou moins « extrême » pour les grilles faciles),
// calcul des sommes, puis réparation : tant que la solution n'est pas unique, on noircit une case où deux solutions diffèrent.
// Chaque grille retenue est vérifiée par le solveur du jeu (unicité + résolution logique sans deviner) et notée.
const E=require('./lib.js');
const{rng,shuffle,PC}=E;
// Rend le plan valide : toute case blanche est dans une suite horizontale ET verticale d'au moins 2 cases, suites ≤ maxRun
function fix(n,w,maxRun,R){const N=n*n;
  for(let ch=true,g=0;ch&&g<200;g++){ch=false;
    for(let i=0;i<N;i++)if(w[i]){let a=i,b=i;while(w[a-1]&&a%n)a--;while(w[b+1]&&b%n<n-1)b++;
      let c=i,d=i;while(c-n>=0&&w[c-n])c-=n;while(d+n<N&&w[d+n])d+=n;
      if(b-a<1||(d-c)/n<1){w[i]=false;ch=true}}
    for(let i=0;i<N;i++)if(!w[i])for(const st of[1,n]){let j=i+st,k=0;const run=[];
      while(j<N&&w[j]&&(st>1||j%n>i%n)){run.push(j);j+=st}
      if(run.length>maxRun){const p=2+(R()*(run.length-3)|0);w[run[Math.min(p,run.length-3)]]=false;ch=true;break}}}
  return w}
// Plan valide ? (suites ≥ 2 et ≤ maxRun dans les deux sens)
function valid(n,w,maxRun){const N=n*n;
  for(let i=0;i<N;i++)if(w[i]){let a=i,b=i;while(w[a-1]&&a%n)a--;while(w[b+1]&&b%n<n-1)b++;
    let c=i,d=i;while(c-n>=0&&w[c-n])c-=n;while(d+n<N&&w[d+n])d+=n;
    const h=b-a+1,v=(d-c)/n+1;if(h<2||v<2||h>maxRun||v>maxRun)return false}
  return true}
// Plan : on part de tout blanc, puis on noircit au hasard les cases qui laissent le plan valide (jusqu'à la densité voulue)
function layout(n,R,o){const N=n*n,w=new Array(N).fill(false),inter=[];
  for(let r=1;r<n;r++)for(let c=1;c<n;c++){w[r*n+c]=true;inter.push(r*n+c)}
  const nb=Math.round(o.dens*inter.length);let b=0;
  // plan de départ : à défaut de suites ≤ maxRun, on coupe de force
  for(let g=0;g<400&&!valid(n,w,o.maxRun);g++){const k=inter[R()*inter.length|0];if(!w[k])continue;w[k]=false;fix(n,w,o.maxRun,R)}
  b=inter.filter(i=>!w[i]).length;
  shuffle(inter,R);
  for(const i of inter){if(b>=nb)break;if(!w[i])continue;w[i]=false;if(valid(n,w,o.maxRun))b++;else w[i]=true}
  return valid(n,w,o.maxRun)?w:null}
// Remplissage aléatoire : chiffres distincts dans chaque suite ; bias > 0 favorise les chiffres extrêmes (1, 2, 8, 9)
function fill(n,w,R,bias){const N=n*n,dig=new Array(N).fill(0),cs=[];for(let i=0;i<N;i++)if(w[i])cs.push(i);let nodes=0;
  const used=i=>{let m=0;for(let j=i-1;j>=0&&w[j]&&j%n<i%n;j--)m|=1<<dig[j]-1;for(let j=i-n;j>=0&&w[j];j-=n)m|=1<<dig[j]-1;return m};
  const rec=k=>{if(k===cs.length)return true;if(++nodes>20000)return false;const i=cs[k],u=used(i),ds=[];
    for(let d=1;d<=9;d++)if(!(u>>d-1&1))ds.push([R()+bias*(4-Math.abs(d-5))/4,d]);ds.sort((a,b)=>a[0]-b[0]);
    for(const[,d]of ds){dig[i]=d;if(rec(k+1))return true}dig[i]=0;return false};
  return rec(0)?dig:null}
// Chiffres interdits à la case x (déjà présents dans ses deux suites)
function usedAt(n,w,dig,x){let m=0;
  for(let j=x-1;j>=0&&w[j]&&j%n<x%n;j--)m|=1<<dig[j]-1;for(let j=x+1;j<(x/n|0)*n+n&&w[j];j++)m|=1<<dig[j]-1;
  for(let j=x-n;j>=0&&w[j];j-=n)m|=1<<dig[j]-1;for(let j=x+n;j<n*n&&w[j];j+=n)m|=1<<dig[j]-1;return m}
// Une grille unique et notée, ou null. Réparation : tant que deux solutions existent, on noircit (si le plan reste valide)
// ou on change le chiffre de quelques cases où elles diffèrent, puis on recalcule les sommes.
function make(n,o,R){const S=o.stat||{},F=k=>{S[k]=(S[k]||0)+1;return null};const w=layout(n,R,o);if(!w)return F('layout');const minW=o.minW||Math.round((n-1)*(n-1)*.5);
  if(w.filter(Boolean).length<minW)return F('minW0');
  const dig=fill(n,w,R,o.bias);if(!dig)return F('fill');
  let P=E.fromFill(n,w,dig),s=null;
  for(let it=0;it<=o.rep;it++){s=E.solveG(P,2,4000);if(s.over||s.length!==2)break;if(it===o.rep){s=null;F('rep');break}
    const df=P.cells.filter(i=>s[0][i]!==s[1][i]);if(!df.length)return null;
    for(let q=Math.max(1,Math.floor(df.length/3));q>0;q--){const x=df[R()*df.length|0];if(!w[x])continue;
      if(R()<o.pb){w[x]=false;if(!valid(n,w,o.maxRun)||w.filter(Boolean).length<minW){w[x]=true;continue}dig[x]=0}
      else{const bm=usedAt(n,w,dig,x),c=[];for(let d=1;d<=9;d++)if(d!==dig[x]&&!(bm>>d-1&1))c.push(d);if(c.length)dig[x]=c[R()*c.length|0]}}
    P=E.fromFill(n,w,dig)}
  if(!s||s.over||s.length!==1)return s&&s.over?F('over'):F('fail');
  const g=E.grade(P,3);if(!g.ok)return F('nolog');
  return{str:E.enc(P),lvl:g.lvl,score:g.score,n:g.n,wh:P.cells.length,runs:P.runs.length,maxRun:Math.max(...P.runs.map(r=>r.c.length))}}
module.exports={make,fix,valid,layout,fill};

// ======================= Programme principal =======================
if(require.main===module){
const fs=require('fs'),path=require('path'),OUT=process.env.SOMMES_OUT||path.join(__dirname,'..','..','sommes');
const T0=Date.now(),log=m=>console.error(((Date.now()-T0)/1000).toFixed(0).padStart(4)+' s  '+m);
// Niveaux : plages par taille (n = taille totale, bordure d'indices comprise) et fenêtre de rangs de difficulté retenue dans le sac de la taille
const BANDS=[{n:4,a:1,b:6,f:r=>r.lvl===1&&r.wh>=5,all:1},{n:5,a:7,b:20,f:r=>r.lvl===1},{n:5,a:21,b:30,f:r=>r.lvl<=2},{n:6,a:31,b:130},{n:7,a:131,b:330},{n:8,a:331,b:520},{n:9,a:521,b:760},{n:10,a:761,b:1000,all:1}];
// Sac de grilles par taille (nombre de grilles distinctes à produire) et paramètres de génération
const BAG={4:300,5:150,6:600,7:700,8:600,9:800,10:900};
const CFG={4:{dens:.5,minW:4,maxRun:3},5:{dens:.3,minW:8,maxRun:4},6:{dens:.3,maxRun:5},7:{dens:.3,maxRun:9},8:{dens:.34,maxRun:9},9:{dens:.34,maxRun:9},10:{dens:.34,maxRun:9}};
const CACHE=process.env.SOMMES_CACHE;let bags={};
if(CACHE&&fs.existsSync(CACHE))bags=JSON.parse(fs.readFileSync(CACHE,'utf8'));
for(const n of Object.keys(BAG)){if(bags[n])continue;
  const R=E.rng(20260000+n*7919),seen=new Set(),arr=[];let tries=0;
  while(arr.length<BAG[n]&&tries<BAG[n]*400){tries++;const r=make(+n,{...CFG[n],bias:1,rep:400,pb:.5},R);if(!r)continue;
    const c=E.canon(r.str);if(seen.has(c))continue;seen.add(c);arr.push(r)}
  bags[n]=arr;log(n+'×'+n+' : '+arr.length+' grilles distinctes ('+tries+' essais)')}
if(CACHE)fs.writeFileSync(CACHE,JSON.stringify(bags));
const cmp=(a,b)=>a.score-b.score||a.wh-b.wh||(a.str<b.str?-1:1);
const used=new Set();
// m grilles réparties régulièrement sur la fenêtre [a,b] (fractions des rangs) d'une liste triée
function spread(L,m,a,b){const lo=Math.floor(a*L.length),hi=Math.max(lo+1,Math.ceil(b*L.length)),W=L.slice(lo,hi);
  if(W.length<=m)return W.slice();const o=[];for(let i=0;i<m;i++)o.push(W[Math.round(i*(W.length-1)/(m-1))]);return o}
// Grilles Du jour / Libre : 60 par difficulté, réparties sur la gamme de la difficulté (choisies d'abord, les niveaux se servent ensuite)
const POOLS=[{n:6,f:r=>r.lvl===1},{n:7,f:r=>r.lvl===2&&r.score>=20&&r.score<=50},{n:9,f:r=>(r.lvl===2||r.lvl===3&&r.n[3]<=6)&&r.score>=45&&r.score<=95},{n:10,f:r=>r.lvl===3&&r.n[3]>=3&&r.score>=100&&r.score<=190}];
const POOL=POOLS.map((o,k)=>{let L=bags[o.n].filter(r=>!used.has(E.canon(r.str))&&o.f(r)).sort(cmp);
  if(L.length<60){log('ATTENTION pool '+k+' : '+L.length+' candidats seulement');throw new Error('pool trop petit')}
  const pk=spread(L,60,0,1);pk.forEach(r=>used.add(E.canon(r.str)));log('POOL '+['Facile','Moyen','Difficile','Expert'][k]+' : '+pk.length+' grilles');return pk});
// Niveaux : chaque palier de taille reprend là où le précédent s'est arrêté (score ≥ score maximal déjà atteint) et prend les grilles
// suivantes dans l'ordre de difficulté (une sur 1,3) ; le dernier palier (10×10) s'étend jusqu'aux plus difficiles. La courbe ne redescend donc jamais.
const LV=[];let lo=0;
for(const B of BANDS){const m=B.b-B.a+1;let L=bags[B.n].filter(r=>!used.has(E.canon(r.str))&&r.score>=lo&&(!B.f||B.f(r))).sort(cmp);
  if(L.length<m){ // pas assez de grilles au-dessus du score atteint : on prend les m plus difficiles de la taille (léger retrait possible)
    const all=bags[B.n].filter(r=>!used.has(E.canon(r.str))&&(!B.f||B.f(r))).sort(cmp);
    if(all.length<m)throw new Error('pas assez de grilles '+B.n+'×'+B.n+' (niveaux '+B.a+'-'+B.b+') : '+all.length+'/'+m);
    L=all.slice(all.length-m);log('ATTENTION '+B.n+'×'+B.n+' : '+m+' plus difficiles retenues (palier commencé à '+L[0].score.toFixed(0)+' au lieu de '+lo.toFixed(0)+')')}
  if(!B.all)L=L.slice(0,Math.min(L.length,Math.ceil(m*1.3)));
  const pick=spread(L,m,0,1);pick.sort(cmp);
  pick.forEach(r=>{used.add(E.canon(r.str));LV.push(r)});lo=Math.max(lo,pick[pick.length-1].score);
  log('niveaux '+B.a+'-'+B.b+' ('+B.n+'×'+B.n+') : scores '+pick[0].score.toFixed(0)+' à '+pick[pick.length-1].score.toFixed(0)+' (candidats : '+L.length+')')}
// Écriture
const H='/* Sommes (Kakuro) : niveaux « <taille>;<cases> » — case blanche « . », case noire = 2 caractères (somme vers le bas, somme vers la droite ; 0..9 a..z A..Z = 0..61). Les solutions sont recalculées au chargement. Généré par tools/sommes/gen.js */\n';
const arr=a=>'['+a.map(r=>JSON.stringify(r.str)).join(',')+']';
fs.writeFileSync(path.join(OUT,'levels.js'),H+'window.LEVELS='+arr(LV.slice(0,100))+';\n');
for(let k=2;k<=10;k++)fs.writeFileSync(path.join(OUT,'lv/'+k+'.js'),H+'Cogito.levels.add('+k+','+arr(LV.slice((k-1)*100,k*100))+');\n');
fs.writeFileSync(path.join(OUT,'grilles.js'),'/* Sommes : grilles des modes Du jour et Libre (Facile 6×6, Moyen 7×7, Difficile 9×9, Expert 10×10), 60 par difficulté. Même format que levels.js. Générées et vérifiées hors ligne par tools/sommes/gen.js. */\nwindow.POOL=['+POOL.map(L=>arr(L)).join(',\n')+'];\n');
log('écrit : levels.js, lv/2…10.js, grilles.js');
}
