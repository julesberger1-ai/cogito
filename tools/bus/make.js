// Fabrication d'un niveau de Bus : parking (garages compris, toujours vidable), ordre de sortie choisi, puis file de passagers
// construite en jouant cet ordre avec les vraies règles (la solution existe donc par construction), et mesure de la difficulté.
const {loadCore}=require('./lib.js');
const X=loadCore(),{CAPS,rng,shuffle,gv,init,tapV,board,freeSlot,freeList,isWon,isLost,occOf,blockerOf,cellsOf,onLot,replay}=X;

// règles sans gare ni passagers : pour vider le parking ou tirer un ordre de sortie
const free=L=>({...L,S:L.V.length+1,Q:[]});
// Parking vidable : on fait sortir tant qu'un véhicule a la voie libre (les garages se vident au fur et à mesure)
function clearable(L){const F=free(L);let s=init(F);for(;;){const f=freeList(F,s);if(!f.length)break;s=tapV(F,s,f[0]).s}return s.out.every(Boolean)}
// p = {w,h,n,l3,l4, G: nombre de garages, gk: véhicules par garage (max), m: part de véhicules mystère}
function layout(p,R){
  for(let t=0;t<400;t++){const occ=new Int8Array(p.w*p.h),Gs=[],gveh=[];let bad=false;
    // garages : une case, une porte, une file de 2 à gk véhicules (surtout des voitures)
    for(let n=0;n<(p.G||0)&&!bad;n++){let ok=false;
      for(let a=0;a<60&&!ok;a++){const G={x:R()*p.w|0,y:R()*p.h|0,d:R()*4|0,ids:[]},k=2+(R()*((p.gk||3)-1)|0),ls=[];for(let j=0;j<k;j++)ls.push(R()<.8?2:3);
        const zone=cellsOf(gv(G,Math.max(...ls),0,n));
        if(occ[G.y*p.w+G.x]||zone.some(([x,y])=>x<0||y<0||x>=p.w||y>=p.h||occ[y*p.w+x]===1))continue;
        occ[G.y*p.w+G.x]=1;zone.forEach(([x,y])=>occ[y*p.w+x]=2);Gs.push(G);gveh.push(ls);ok=true}
      if(!ok)bad=true}
    if(bad)continue;
    const V=[];const mk=()=>{const L={w:p.w,h:p.h,V:V.slice(),G:Gs.map(G=>({...G,ids:[]}))};
      L.G.forEach((G,n)=>gveh[n].forEach(l=>{G.ids.push(L.V.length);L.V.push(gv(G,l,0,n))}));return L};
    let att=0;
    while(V.length<p.n&&att++<p.n*80){const u=R(),l=u<(p.l4||0)?4:u<(p.l4||0)+(p.l3||0)?3:2,hz=R()<.5;
      const x=R()*(hz?p.w-l+1:p.w)|0,y=R()*(hz?p.h:p.h-l+1)|0;if(x<0||y<0)continue;
      const v={x,y,l,d:hz?(R()<.5?1:3):(R()<.5?0:2),c:0,m:false},cs=cellsOf(v);if(cs.some(([a,b])=>occ[b*p.w+a]===1||occ[b*p.w+a]===3))continue;
      V.push(v);if(!clearable(mk())){V.pop();continue}cs.forEach(([a,b])=>occ[b*p.w+a]=3)}
    if(V.length===p.n){const L=mk();if(clearable(L))return L}}
  return null}
// ordre de sortie au hasard parmi les véhicules libres
function order(L,R){const F=free(L);let s=init(F);const O=[];
  for(;;){const f=freeList(F,s);if(!f.length)break;const i=f[R()*f.length|0];s=tapV(F,s,i).s;O.push(i)}
  return O.length===L.V.length?O:null}
const occN=s=>s.sl.filter(Boolean).length;
// File de passagers jouée sur l'ordre O. hard ∈ [0,1] : gare plus chargée et passagers bloquants qui attendent des véhicules plus enfouis.
function queue(L,O,hard,R){L.Q=[];let s=init(L);
  const push=c=>{L.Q.push(c);board(L,s)};
  const finish=k=>{const n0=occN(s),c=L.V[s.sl[k][0]].c;let g=0;while(occN(s)>=n0&&g++<20)push(c)}; // jusqu'au départ d'un véhicule
  for(let i=0;i<O.length;i++){const r=tapV(L,s,O[i]);if(!r.s)return false;s=r.s;
    if(s.qi<L.Q.length)continue;           // la tête de file attend toujours son véhicule
    const fut=O.slice(i+1);if(!fut.length)break;
    const t=Math.min(L.S-1,Math.max(0,Math.round((L.S-1)*(hard*.8+.2*R())+(R()-.5)*1.2)));
    while(occN(s)>t){const oc=s.sl.map((x,k)=>x?k:-1).filter(k=>k>=0);finish(oc[R()*oc.length|0])}
    let ex=R()*(1+hard*2)|0;while(ex-->0&&occN(s)){const oc=s.sl.map((x,k)=>x?k:-1).filter(k=>k>=0);push(L.V[s.sl[oc[R()*oc.length|0]][0]].c)}
    // passager bloquant : une couleur absente de la gare (avec place), dont le premier véhicule à venir arrivera avant que la gare soit pleine
    for(let g=0;g<50;g++){const fr=L.S-occN(s),cand=[];
      const room=new Set(s.sl.filter(Boolean).filter(t=>t[1]<CAPS[L.V[t[0]].l]).map(t=>L.V[t[0]].c));
      const seen=new Set;fut.forEach((v,j)=>{const c=L.V[v].c;if(seen.has(c))return;seen.add(c);if(!room.has(c)&&j+1<=fr)cand.push([c,j+1])});
      if(cand.length){cand.sort((a,b)=>b[1]-a[1]);const pick=R()<hard?cand[0]:cand[R()*cand.length|0];L.Q.push(pick[0]);board(L,s);if(s.qi===L.Q.length)return false;break}
      const oc=s.sl.map((x,k)=>x?k:-1).filter(k=>k>=0);if(!oc.length)return false;finish(oc[R()*oc.length|0])}
  }
  if(s.qi<L.Q.length)return false;
  for(let g=0;g<500&&occN(s);g++){const oc=s.sl.map((x,k)=>x?k:-1).filter(k=>k>=0);push(L.V[s.sl[oc[R()*oc.length|0]][0]].c)}
  return isWon(L,s)&&L.Q.length===L.V.reduce((a,v)=>a+CAPS[v.l],0)}
// p = {w,h,n,C (couleurs),S,K (passagers visibles, 0 = tous),l3,l4,G,gk,m,hard}
function make(p,R){
  for(let t=0;t<60;t++){const L=layout(p,R);if(!L)continue;L.S=p.S;L.K=p.K||0;
    const cs=[];for(let i=0;i<L.V.length;i++)cs.push(i%p.C);shuffle(cs,R);L.V.forEach((v,i)=>v.c=cs[i]);
    L.V.forEach(v=>{if(v.g===undefined&&R()<(p.m||0))v.m=true});
    const O=order(L,R);if(!O||!queue(L,O,p.hard,R))continue;
    const fin=replay(L,O);if(!fin||!isWon(L,fin))throw new Error('construction incohérente');
    return{L,O}}
  return null}
// Tirages : joueur glouton (prend un véhicule libre de la couleur de tête s'il y en a un) et joueur au hasard.
function mc(L,N,R){let og=0,orr=0;
  for(let t=0;t<N;t++)for(const gr of [1,0]){let s=init(L);
    for(;;){if(isWon(L,s)){gr?og++:orr++;break}if(isLost(L,s))break;const f=freeList(L,s),c=L.Q[s.qi],g=f.filter(i=>L.V[i].c===c),G=gr&&g.length?g:f;s=tapV(L,s,G[R()*G.length|0]).s}}
  return{pg:og/N,pr:orr/N}}
// Joueur « malin » (proche d'un humain attentif), qui ne voit que ce que voit le joueur (couleurs révélées, K premiers passagers) :
// pour chaque couleur, position dans la file du premier passager sans place dans les véhicules déjà à la gare ; fait sortir le véhicule
// libre demandé le plus tôt, ou celui qui barre la route d'un véhicule demandé (en remontant la chaîne). Sinon, un véhicule libre au hasard.
function smartPick(L,s,R){const room={};for(const t of s.sl)if(t){const v=L.V[t[0]];room[v.c]=(room[v.c]||0)+CAPS[v.l]-t[1]}
  const end=L.K?Math.min(L.Q.length,s.qi+L.K):L.Q.length,dem={};for(let q=s.qi;q<end;q++){const c=L.Q[q];if(room[c]>0)room[c]--;else if(dem[c]===undefined)dem[c]=q-s.qi}
  const g=occOf(L,s),val=new Map,NV=L.V.length;
  for(let i=0;i<NV;i++){if(!onLot(s,i)||!s.rv[i])continue;const d=dem[L.V[i].c];if(d===undefined)continue;
    let j=i,depth=0;while(depth<8){const b=blockerOf(L,g,j);if(b<0||b>=NV)break;j=b;depth++}
    if(blockerOf(L,g,j)>=0)continue;const v=d+depth*.5;if(!val.has(j)||v<val.get(j))val.set(j,v)}
  const f=freeList(L,s);if(!val.size)return f[R()*f.length|0];
  let best=1e9;for(const v of val.values())best=Math.min(best,v);const c=[...val].filter(([,v])=>v===best).map(([j])=>j);return c[R()*c.length|0]}
function smart(L,N,R){let ok=0,prog=0;const tot=L.V.length;
  for(let t=0;t<N;t++){let s=init(L),k=0;for(;;){if(isWon(L,s)){ok++;break}if(isLost(L,s))break;s=tapV(L,s,smartPick(L,s,R)).s;k++}prog+=k/tot}
  return{ps:ok/N,prog:prog/N}}
// Note de difficulté : surtout l'échec du joueur malin (et jusqu'où il va), puis glouton et hasard
function rate(L,R){const e=mc(L,150,R),m=smart(L,60,R),l=(p,N)=>-Math.log10((p*N+.5)/(N+1));
  return{D:2*l(m.ps,60)+3*(1-m.prog)+l(e.pg,150)+.5*l(e.pr,150),ps:m.ps}}
module.exports={X,clearable,layout,order,queue,make,mc,smart,smartPick,rate};
