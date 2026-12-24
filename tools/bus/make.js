// Fabrication d'un niveau de Bus : parking (toujours vidable), ordre de sortie choisi, puis file de passagers construite
// en jouant cet ordre avec les vraies règles (la solution existe donc par construction), et mesure de la difficulté.
const {loadCore}=require('./lib.js');
const X=loadCore(),{CAPS,rng,shuffle,init,tapV,board,freeSlot,freeList,isWon,isLost,occOf,blockerOf,cellsOf,replay}=X;

// Parking vidable : on retire tant qu'un véhicule a la voie libre
function clearable(L){const out=L.V.map(()=>0);let n=0,go=true;
  while(go){go=false;const g=occOf(L,out);for(let i=0;i<L.V.length;i++)if(!out[i]&&blockerOf(L,g,i)<0){out[i]=1;n++;go=true;break}}
  return n===L.V.length}
// p = {w,h,n,l3,l4} : n véhicules, part de véhicules de longueur 3 et 4
function layout(p,R){
  for(let t=0;t<400;t++){const L={w:p.w,h:p.h,V:[]},occ=new Int8Array(p.w*p.h);let att=0;
    while(L.V.length<p.n&&att++<p.n*80){const u=R(),l=u<(p.l4||0)?4:u<(p.l4||0)+(p.l3||0)?3:2,hz=R()<.5;
      const x=R()*(hz?p.w-l+1:p.w)|0,y=R()*(hz?p.h:p.h-l+1)|0;if(x<0||y<0)continue;
      const v={x,y,l,d:hz?(R()<.5?1:3):(R()<.5?0:2),c:0},cs=cellsOf(v);if(cs.some(([a,b])=>occ[b*p.w+a]))continue;
      L.V.push(v);if(!clearable(L)){L.V.pop();continue}cs.forEach(([a,b])=>occ[b*p.w+a]=1)}
    if(L.V.length===p.n)return L.V}
  return null}
// ordre de sortie au hasard parmi les véhicules libres
function order(L,R){const out=L.V.map(()=>0),O=[];
  while(O.length<L.V.length){const g=occOf(L,out),f=[];for(let i=0;i<L.V.length;i++)if(!out[i]&&blockerOf(L,g,i)<0)f.push(i);
    const i=f[R()*f.length|0];out[i]=1;O.push(i)}
  return O}
const occN=s=>s.sl.filter(Boolean).length;
// File de passagers jouée sur l'ordre O. hard ∈ [0,1] : gare plus chargée et passagers bloquants qui attendent des véhicules plus enfouis.
function queue(L,O,hard,R){L.Q=[];let s=init(L);
  const push=c=>{L.Q.push(c);board(L,s)};
  const finish=k=>{const n0=occN(s),c=L.V[s.sl[k][0]].c;let g=0;while(occN(s)>=n0&&g++<20)push(c)}; // jusqu'au départ d'un véhicule
  for(let i=0;i<O.length;i++){const r=tapV(L,s,O[i]);if(!r.s)return false;s=r.s;
    if(s.qi<L.Q.length)continue;           // la tête de file attend toujours son véhicule
    const fut=O.slice(i+1);if(!fut.length)break;
    // charge visée à la gare
    const t=Math.min(L.S-1,Math.max(0,Math.round((L.S-1)*(hard*.8+.2*R())+(R()-.5)*1.2)));
    while(occN(s)>t){const oc=s.sl.map((x,k)=>x?k:-1).filter(k=>k>=0);finish(oc[R()*oc.length|0])}
    // quelques passagers en plus (remplissage partiel)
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
// Difficulté : part des parties perdues en touchant au hasard un véhicule libre (N parties) → d = -log10(réussite)
function measure(L,N,R){let ok=0;
  for(let t=0;t<N;t++){let s=init(L);for(;;){if(isWon(L,s)){ok++;break}if(freeSlot(s)<0)break;const f=freeList(L,s);s=tapV(L,s,f[R()*f.length|0]).s}}
  return{p:ok/N,d:-Math.log10((ok+.5)/(N+1))}}
// p = {w,h,n,C (couleurs),S,l3,l4,hard}
function make(p,R,N){
  for(let t=0;t<60;t++){const V=layout(p,R);if(!V)continue;const L={w:p.w,h:p.h,S:p.S,V};
    // couleurs : chacune au moins une fois, réparties
    const cs=[];for(let i=0;i<V.length;i++)cs.push(i%p.C);shuffle(cs,R);V.forEach((v,i)=>v.c=cs[i]);
    const O=order(L,R);if(!queue(L,O,p.hard,R))continue;
    const fin=replay(L,O);if(!fin||!isWon(L,fin))throw new Error('construction incohérente');
    const m=measure(L,N||300,R);return{L,O,...m}}
  return null}
// Mesure exacte (programmation dynamique sur les positions) : réussite d'un joueur qui touche au hasard (pr) et d'un joueur
// « glouton » qui prend un véhicule de la couleur du passager en tête quand il y en a un de libre (pg). null si trop de positions.
function exact(L,lim){const M=new Map;let n=0;const{keyS}=X;
  function P(s){if(isWon(L,s))return[1,1];if(freeSlot(s)<0)return[0,0];const k=keyS(s),m=M.get(k);if(m)return m;if(++n>lim)throw 0;
    const f=freeList(L,s),c=L.Q[s.qi],gf=f.filter(i=>L.V[i].c===c),G=gf.length?gf:f;let a=0,b=0;
    for(const i of f){const r=P(tapV(L,s,i).s);a+=r[0];if(G.includes(i))b+=r[1]}
    const v=[a/f.length,b/G.length];M.set(k,v);return v}
  try{const[pr,pg]=P(init(L));return{pr,pg,n}}catch(e){return null}}
const lg=p=>-Math.log10(Math.max(p,1e-4));
// note de difficulté : surtout le joueur glouton (pièges), un peu le hasard (nombre de choix)
const score=e=>lg(e.pg)+.5*lg(e.pr);
// Mesure par tirages (grands parkings) : N parties d'un joueur glouton (prend un véhicule de la couleur de tête s'il y en a un de libre)
// et N d'un joueur au hasard ; prog = part moyenne des véhicules sortis par le glouton avant de bloquer.
// D = -log10(réussite glouton) + ½·(-log10(réussite hasard)) + 2·(1 - prog)
function mc(L,N,R){let og=0,orr=0,prog=0;const tot=L.V.length;
  for(let t=0;t<N;t++)for(const gr of [1,0]){let s=init(L),k=0;
    for(;;){if(isWon(L,s)){gr?og++:orr++;break}if(freeSlot(s)<0)break;const f=freeList(L,s),c=L.Q[s.qi],g=f.filter(i=>L.V[i].c===c),G=gr&&g.length?g:f;s=tapV(L,s,G[R()*G.length|0]).s;k++}
    if(gr)prog+=k/tot}
  const l=x=>-Math.log10((x+.5)/(N+1));return{pg:og/N,pr:orr/N,prog:prog/N,D:l(og)+.5*l(orr)+2*(1-prog/N)}}
// Joueur « malin » (proche d'un humain attentif) : calcule, pour chaque couleur, la position dans la file du premier passager
// qui ne trouvera pas de place dans les véhicules déjà à la gare ; fait sortir le véhicule libre dont la couleur est demandée le plus tôt,
// ou, si ce véhicule est coincé, celui qui lui barre la route (en remontant la chaîne). Égalités tirées au hasard.
function smartPick(L,s,R){const room={};for(const t of s.sl)if(t){const v=L.V[t[0]];room[v.c]=(room[v.c]||0)+CAPS[v.l]-t[1]}
  const dem={};for(let q=s.qi;q<L.Q.length;q++){const c=L.Q[q];if(room[c]>0)room[c]--;else if(dem[c]===undefined)dem[c]=q-s.qi}
  const g=occOf(L,s.out),val=new Map;
  for(let i=0;i<L.V.length;i++){if(s.out[i])continue;const d=dem[L.V[i].c];if(d===undefined)continue;
    let j=i,depth=0,seen=0;while(depth<8){const b=blockerOf(L,g,j);if(b<0)break;j=b;depth++}
    if(blockerOf(L,g,j)>=0)continue;const v=d+depth*.5;if(!val.has(j)||v<val.get(j))val.set(j,v)}
  const f=freeList(L,s);if(!val.size)return f[R()*f.length|0];
  let best=1e9;for(const v of val.values())best=Math.min(best,v);const c=[...val].filter(([,v])=>v===best).map(([j])=>j);return c[R()*c.length|0]}
function smart(L,N,R){let ok=0,prog=0;const tot=L.V.length;
  for(let t=0;t<N;t++){let s=init(L),k=0;for(;;){if(isWon(L,s)){ok++;break}if(freeSlot(s)<0)break;s=tapV(L,s,smartPick(L,s,R)).s;k++}prog+=k/tot}
  return{ps:ok/N,prog:prog/N}}
// Note de difficulté finale : surtout l'échec du joueur malin (et jusqu'où il va), puis glouton et hasard
function rate(L,R){const e=mc(L,150,R),m=smart(L,60,R),l=(p,N)=>-Math.log10((p*N+.5)/(N+1));
  return{D:2*l(m.ps,60)+3*(1-m.prog)+l(e.pg,150)+.5*l(e.pr,150),ps:m.ps}}
module.exports={X,clearable,layout,order,queue,measure,make,exact,score,lg,mc,smart,smartPick,rate};
