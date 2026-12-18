// Générateur de Tentes : écrit tentes/levels.js, lv/2…10.js (1000 niveaux) et tentes/grilles.js (POOL).
// Usage : node tools/tentes/gen.js   (déterministe, un seul processus ; quelques minutes)
// Principe : on tire des tentes qui ne se touchent pas, chacune avec « son » arbre voisin, on calcule les totaux, puis on déplace des arbres
// jusqu'à ce que le solveur logique (celui du jeu) trouve la solution sans deviner ; la difficulté est le score des étapes du solveur.
const fs=require('fs'),path=require('path');
const {core,count,ROOT}=require('./lib.js');
const {rng,parse,solve,lvlOf,scoreOf,canon}=core;
const R=rng(20261218);
const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
const t00=Date.now(),log=m=>console.log(((Date.now()-t00)/1000).toFixed(0).padStart(4)+'s',m);

// Tirage d'une disposition : tentes isolées + un arbre voisin distinct par tente
function raw(n,dens){const N=n*n,tent=[],blocked=new Uint8Array(N),T=Math.round(N*dens);
  const order=[...Array(N).keys()].map(i=>[R(),i]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
  for(const i of order){if(tent.length>=T)break;if(blocked[i])continue;tent.push(i);const r=i/n|0,c=i%n;
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const y=r+a,x=c+b;if(y>=0&&x>=0&&y<n&&x<n)blocked[y*n+x]=1}}
  const isT=new Uint8Array(N),used=new Uint8Array(N),tree=[];tent.forEach(i=>isT[i]=1);
  for(const t of tent){const r=t/n|0,c=t%n,o=[];
    for(const[a,b]of DIRS){const y=r+a,x=c+b,k=y*n+x;if(y>=0&&x>=0&&y<n&&x<n&&!isT[k]&&!used[k])o.push(k)}
    if(!o.length)return null;const k=o[R()*o.length|0];used[k]=1;tree.push(k)}
  return{n,tent,tree}}
function str(L){const n=L.n,rs=new Array(n).fill(0),cs=new Array(n).fill(0),cells=new Array(n*n).fill('.');
  L.tent.forEach(i=>{rs[i/n|0]++;cs[i%n]++});L.tree.forEach(i=>cells[i]='T');return n+':'+rs.join('')+':'+cs.join('')+':'+cells.join('')}
// Déplace l'arbre de la tente j vers un autre voisin libre (renvoie null si impossible)
function moveTree(L){const n=L.n,j=R()*L.tent.length|0,t=L.tent[j],r=t/n|0,c=t%n,o=[];
  for(const[a,b]of DIRS){const y=r+a,x=c+b,k=y*n+x;if(y>=0&&x>=0&&y<n&&x<n&&!L.tent.includes(k)&&!L.tree.includes(k))o.push(k)}
  if(!o.length)return null;const tree=L.tree.slice();tree[j]=o[R()*o.length|0];return{n,tent:L.tent,tree}}
const unknown=r=>r.S.reduce((a,v)=>a+(v===0),0);
// Candidate : disposition résolue par le solveur (niveaux 1 à 3 pour la montée, niveau 4 tenté ensuite si maxL = 4) ou null
function candidate(n,maxL,dens){let L;do L=raw(n,dens);while(!L);
  let g=str(L),r=solve(parse(g),3),u=unknown(r);
  for(let it=0;it<60&&u>0;it++){const M=moveTree(L);if(!M)continue;const g2=str(M),r2=solve(parse(g2),3),u2=unknown(r2);if(u2<=u){L=M;g=g2;r=r2;u=u2}}
  if(u&&maxL>=4&&u<=24)r=solve(parse(g),4),u=unknown(r);
  return u?null:{L,g,r,lvl:lvlOf(r),score:scoreOf(r)}}
// Durcissement : déplacements d'arbres qui gardent la grille résoluble et n'abaissent pas son score
function harden(c,maxL,iters){let cur=c;
  for(let it=0;it<iters;it++){const M=moveTree(cur.L);if(!M)continue;const g=str(M),r=solve(parse(g),maxL);if(!r.ok)continue;const s=scoreOf(r);if(s>=cur.score)cur={L:M,g,r,lvl:lvlOf(r),score:s}}
  return cur}

// ===== Paliers du mode Niveaux : taille, nombre de niveaux, score visé au début et à la fin du palier, niveau de technique maximal =====
const BANDS=[[5,30,5,14,2],[6,80,9,24,3],[7,120,14,33,3],[8,140,20,42,3],[9,130,27,58,3],[10,140,36,92,4],[11,120,52,118,4],[12,120,70,160,4],[13,120,92,250,4]];
// Pool : difficulté → [taille, nombre, score min, score max, niveau de technique min, niveau max]
const POOLS=[[6,70,9,17,1,2],[8,70,16,30,2,3],[10,70,32,75,3,4],[12,70,70,200,4,4]];
const NEED={};BANDS.forEach(b=>NEED[b[0]]=(NEED[b[0]]||0)+b[1]);POOLS.forEach(p=>NEED[p[0]]=(NEED[p[0]]||0)+p[1]);
const seen=new Set(),byN={};
for(const n of Object.keys(NEED).map(Number)){
  const cap=Math.max(...BANDS.filter(b=>b[0]===n).map(b=>b[4]),...POOLS.filter(p=>p[0]===n).map(p=>p[5])),C=[],want=Math.ceil(NEED[n]*(n>=10?3:4)),hard=n>=7;
  for(let tries=0;C.length<want&&tries<want*30;tries++){
    let c=candidate(n,cap,.14+R()*.12);if(!c)continue;
    if(hard&&R()<.6)c=harden(c,cap,n>=11?20:30);
    const k=canon(c.g);if(seen.has(k))continue;seen.add(k);C.push(c)}
  byN[n]=C;const sc=C.map(c=>c.score).sort((a,b)=>a-b);log(n+'×'+n+' : '+C.length+' candidats, scores '+sc[0]+' … '+sc[sc.length>>1]+' … '+sc[sc.length-1])}

// ===== Sélection des niveaux : pour chaque palier, les grilles de score le plus proche d'une rampe croissante =====
const used=new Set(),LEVELS=[];
for(const[n,m,s0,s1,cap]of BANDS){
  const pool=byN[n].filter(c=>c.lvl<=cap&&!used.has(c)),picks=[];
  for(let i=0;i<m;i++){const t=s0+(s1-s0)*Math.pow(i/(m-1||1),1.15);
    let b=null,bd=1e9;for(const c of pool){if(used.has(c))continue;const d=Math.abs(c.score-t)+R()*.3;if(d<bd){bd=d;b=c}}
    if(!b)throw new Error('pas assez de grilles '+n+'×'+n+' pour le palier ('+i+'/'+m+')');used.add(b);picks.push(b)}
  picks.sort((a,b)=>a.score-b.score||a.lvl-b.lvl);picks.forEach(c=>LEVELS.push(c.g));
  log('palier '+n+'×'+n+' : '+m+' niveaux, scores '+picks[0].score+' → '+picks[picks.length-1].score)}
if(LEVELS.length!==1000)throw new Error('niveaux : '+LEVELS.length);
// ===== Pool des modes Du jour / Libre =====
const POOL=POOLS.map(([n,m,lo,hi,l0,l1],d)=>{
  const c=byN[n].filter(c=>!used.has(c)&&c.score>=lo&&c.score<=hi&&c.lvl>=l0&&c.lvl<=l1);
  if(c.length<m)throw new Error('pool '+d+' : '+c.length+' grilles seulement');
  const out=c.map(x=>[R(),x]).sort((a,b)=>a[0]-b[0]).slice(0,m).map(a=>a[1].g);log('pool '+d+' : '+out.length);return out});

// ===== Contrôle avant écriture =====
let bad=0;[...LEVELS,...POOL.flat()].forEach(g=>{const r=solve(parse(g),4);if(!r.ok||count(g,2).n!==1)bad++});
if(bad)throw new Error(bad+' grilles invalides');
// ===== Écriture =====
const q=a=>'[\n'+a.map(g=>JSON.stringify(g)).join(',\n')+'\n]';
fs.writeFileSync(path.join(ROOT,'levels.js'),"/* Tentes : niveaux 1 à 100 sur 1000, « taille:lignes:colonnes:cases » (T arbre, . vide ; les totaux par ligne et par colonne sont des chiffres). Carrés de 5×5 à 13×13, difficulté croissante, mesurée par le solveur. Générés et vérifiés par tools/tentes/gen.js ; la solution est recalculée par le solveur au chargement. Niveaux 101 à 1000 : lv/2.js … lv/10.js, chargés à la demande. */\nwindow.LEVELS="+q(LEVELS.slice(0,100))+";\n");
for(let k=2;k<=10;k++)fs.writeFileSync(path.join(ROOT,'lv/'+k+'.js'),"/* Tentes : niveaux "+((k-1)*100+1)+" à "+k*100+" (même format que levels.js). */\nCogito.levels.add("+k+","+q(LEVELS.slice((k-1)*100,k*100))+");\n");
fs.writeFileSync(path.join(ROOT,'grilles.js'),"/* Tentes : grilles des modes Du jour et Libre, par difficulté (Facile 6×6, Moyen 8×8, Difficile 10×10, Expert 12×12), même format que levels.js ; générées et vérifiées hors ligne (tools/tentes/gen.js). */\nwindow.POOL=[\n"+POOL.map(q).join(',\n')+"\n];\n");
log('écrit : '+fs.readdirSync(ROOT).filter(f=>/^(levels|grilles)/.test(f)).map(f=>f+' '+(fs.statSync(path.join(ROOT,f)).size/1024).toFixed(1)+' Ko').join(', '));
