// Générateur de grilles Mines (démineur sans hasard) : node tools/mines/gen.js [-q]
// Écrit mines/levels.js (niveaux 1-100), mines/lv/2.js … lv/10.js (101-1000) et mines/grilles.js (POOL).
// Principe : mines tirées au hasard, puis réparées (déplacement de mines dans la zone bloquée) jusqu'à ce que le solveur logique
// découvre toutes les cases sûres sans deviner ; une marche aléatoire déplace ensuite les mines pour approcher une difficulté visée.
const fs=require('fs'),path=require('path'),os=require('os');
const {core,ROOT}=require('./lib.js');
const {rng,NB,solve,opening,score,canon,enc,dec}=core;
const QUIET=process.argv.includes('-q');const log=(...a)=>QUIET||console.log(...a);
const cnt=(st,l)=>st.filter(s=>s.l===l).length;

// Une grille : renvoie {g,n,sc,s1,s2,s3,open} ou null. pred(res) : arrêt anticipé dès que la grille convient
function make(n,mc,target,maxL,R,iters,pred){
  const nb=NB(n),N=n*n,s=(R()*N)|0,forb=new Set([s,...nb[s]]);
  const cand=[];for(let i=0;i<N;i++)if(!forb.has(i))cand.push(i);
  for(let i=cand.length-1;i>0;i--){const j=R()*(i+1)|0;[cand[i],cand[j]]=[cand[j],cand[i]]}
  const M=new Uint8Array(N);cand.slice(0,mc).forEach(i=>M[i]=1);
  let cur=null;
  for(let it=0;it<iters;it++){
    const O=opening(n,M,[s]),r=solve(n,M,O,null,maxL);let a,b;
    if(r.ok){
      const sc=score(r.steps),res={M:M.slice(),O,sc,s1:cnt(r.steps,1),s2:cnt(r.steps,2),s3:cnt(r.steps,3),open:O.reduce((x,y)=>x+y,0),n,mc};
      if(pred&&pred(res))return res;
      if(!cur||Math.abs(sc-target)<=Math.abs(cur.sc-target))cur=res;else M.set(cur.M);
      // voisinage : déplace une mine vers une case proche
      const mi=[],ni=[];for(let i=0;i<N;i++)if(!forb.has(i)){if(M[i])mi.push(i);else ni.push(i)}
      a=mi[R()*mi.length|0];const ar=a/n|0,ac=a%n,near=ni.filter(i=>Math.abs((i/n|0)-ar)<=3&&Math.abs(i%n-ac)<=3);
      b=near.length?near[R()*near.length|0]:ni[R()*ni.length|0]}
    else{ // réparation : on déplace une mine de la zone bloquée vers une autre case de cette zone
      const U=[];for(let i=0;i<N;i++)if(!r.R[i]&&!r.K[i]&&!forb.has(i))U.push(i);
      const mi=U.filter(i=>M[i]),ni=U.filter(i=>!M[i]);if(!mi.length||!ni.length)break;
      a=mi[R()*mi.length|0];b=ni[R()*ni.length|0]}
    M[a]=0;M[b]=1}
  return pred?null:cur}
const toStr=r=>enc(r.n,r.M,r.O);
// Grille acceptable : pas trivial (ouverture géante)
const okOpen=r=>r.open<=(r.n<=6?.7:r.n<=8?.55:.5)*(r.n*r.n-r.mc)&&r.open>=4;

// Cache facultatif (développement) : --cache <fichier.json> évite de refaire les tirages d’un palier déjà calculé (mêmes graines → mêmes grilles)
const CF=process.argv.includes('--cache')?process.argv[process.argv.indexOf('--cache')+1]:null;
const CACHE=CF&&fs.existsSync(CF)?JSON.parse(fs.readFileSync(CF,'utf8')):{};
const saveCache=()=>{if(CF)fs.writeFileSync(CF,JSON.stringify(CACHE))};
const pack=r=>({g:toStr(r),sc:r.sc,s1:r.s1,s2:r.s2,s3:r.s3,open:r.open,n:r.n,mc:r.mc}),unpack=o=>{const d=dec(o.g);return Object.assign({},o,{M:d.M,O:d.O})};
const seen=new Set();
const fresh=r=>{const c=canon(toStr(r));if(seen.has(c))return false;seen.add(c);return true};

// ===== Niveaux : paliers de taille, courbe de difficulté visée T(niveau) =====
// [niveau de fin, taille, mines min, mines max, technique max]
const PAL=[[12,5,3,4,1],[30,6,4,7,1],[55,7,6,10,2],[100,8,8,12,2],[200,9,11,18,3],[300,10,14,22,3],[420,11,19,28,3],[620,12,25,35,3],[760,13,32,42,3],[1000,14,40,52,3]];
const ANCH=[[1,1],[12,1.8],[30,3],[55,4.8],[100,8],[200,14],[300,20],[420,28],[620,40],[760,52],[850,62],[1000,82]];
const T=i=>{for(let k=1;k<ANCH.length;k++)if(i<=ANCH[k][0]){const[a,x]=ANCH[k-1],[b,y]=ANCH[k];return x+(y-x)*(i-a)/(b-a)}return ANCH.at(-1)[1]};

function levels(){
  const out=[];let prevEnd=0,prevSc=0;
  PAL.forEach(([end,n,m1,m2,maxL],pi)=>{
    const need=end-prevEnd,a=prevEnd+1,R=rng(1000+pi),lo=T(a),hi=T(end);let pool=[];
    const want=Math.ceil(need*(n>=11?2:3)),ck='L'+pi+':'+[end,n,m1,m2,maxL,want,prevSc.toFixed(3)].join(',');let tries=0,t0=Date.now();
    if(CACHE[ck]){pool=CACHE[ck].map(unpack);pool.forEach(r=>seen.add(canon(toStr(r))))}
    else{
      while(pool.length<want&&tries<want*12){tries++;
        const f=R(),tg=lo+(hi-lo)*f,mc=Math.max(m1,Math.min(m2,Math.round(m1+(m2-m1)*(f+(R()-.5)*.5)))),r=make(n,mc,tg,maxL,R,n>=11?120:200);
        if(!r||!okOpen(r)||r.sc<prevSc||r.sc>hi+.6)continue;
        if(n<=6&&r.s3+r.s2>0&&maxL===1)continue;
        if(!fresh(r))continue;pool.push(r)}
      CACHE[ck]=pool.map(pack);saveCache()}
    // sélection par rang : candidates triées par difficulté ; au niveau i, la plus proche de la courbe, strictement après la précédente
    pool.sort((x,y)=>x.sc-y.sc);let last=-1;
    for(let i=a;i<=end;i++){const rest=end-i;let k=pool.findIndex(r=>r.sc>=T(i));if(k<0)k=pool.length-1;
      if(k>0&&Math.abs(pool[k-1].sc-T(i))<Math.abs(pool[k].sc-T(i)))k--;
      k=Math.min(Math.max(k,last+1),pool.length-1-rest);
      if(k<0||k<=last)throw new Error('palier '+n+'×'+n+' : plus assez de grilles au niveau '+i+' (candidates '+pool.length+')');
      last=k;out.push(pool[k]);prevSc=pool[k].sc}
    log('palier',n+'×'+n,'niveaux',a+'-'+end,'candidates',pool.length,CACHE[ck]&&!tries?'(cache)':'/'+tries+' essais',((Date.now()-t0)/1000).toFixed(0)+'s','score',out[a-1].sc.toFixed(1),'→',out[end-1].sc.toFixed(1));
    prevEnd=end});
  return out}

// ===== Réserve (Libre / Du jour) : 4 difficultés =====
const POOLDEF=[
  {n:8,mc:10,maxL:2,tg:[4,9],ok:r=>r.s3===0&&r.s2<=2&&r.sc>=3.5},
  {n:10,mc:18,maxL:2,tg:[14,30],ok:r=>r.s3===0&&r.s2>=3&&r.sc>=12},
  {n:12,mc:30,maxL:3,tg:[35,60],ok:r=>r.s3>=1&&r.s3<=2&&r.s2>=6},
  {n:14,mc:45,maxL:3,tg:[75,110],ok:r=>r.s3>=3}];
function pool(){
  return POOLDEF.map((d,di)=>{const R=rng(5000+di),ck='P'+di+':'+d.n+','+d.mc,a=[];let tries=0,t0=Date.now();
    if(CACHE[ck]){const c=CACHE[ck].map(unpack);c.forEach(r=>seen.add(canon(toStr(r))));log('réserve',d.n+'×'+d.n,c.length,'grilles (cache)');return c}
    while(a.length<64&&tries<20000){tries++;const tg=d.tg[0]+(d.tg[1]-d.tg[0])*R();
      const r=make(d.n,d.mc,tg,d.maxL,R,160,x=>d.ok(x)&&okOpen(x));
      if(!r||!fresh(r))continue;a.push(r)}
    if(a.length<60)throw new Error('réserve '+di+' : '+a.length+' grilles seulement');
    CACHE[ck]=a.map(pack);saveCache();
    log('réserve',d.n+'×'+d.n,a.length,'grilles',tries,'essais',((Date.now()-t0)/1000).toFixed(0)+'s');
    return a})}

function write(L,P){
  const q=a=>a.map(r=>JSON.stringify(toStr(r)));
  const head='// Niveaux de Mines. Format d’une grille : « taille.mines.ouvertes » — mines et cases découvertes au départ, en bitmaps hexadécimaux (case i, ligne par ligne : bit i%4 du chiffre i>>2). Générés et vérifiés par tools/mines/gen.js.\n';
  fs.writeFileSync(path.join(ROOT,'levels.js'),head+'window.LEVELS=[\n'+q(L.slice(0,100)).join(',\n')+'\n];\n');
  for(let k=2;k<=10;k++)fs.writeFileSync(path.join(ROOT,'lv/'+k+'.js'),'Cogito.levels.add('+k+',[\n'+q(L.slice((k-1)*100,k*100)).join(',\n')+'\n]);\n');
  fs.writeFileSync(path.join(ROOT,'grilles.js'),'// Réserve de grilles Mines (Libre / Du jour) : window.POOL[difficulté] = [\'taille.mines.ouvertes\', …]. Générées par tools/mines/gen.js.\nwindow.POOL=[\n'+P.map(a=>'['+q(a).join(',\n')+']').join(',\n')+'\n];\n')}
module.exports={make,okOpen};
if(require.main===module){const t0=Date.now();const P=pool();const L=levels();write(L,P);log('terminé en',((Date.now()-t0)/1000).toFixed(0)+'s')}
