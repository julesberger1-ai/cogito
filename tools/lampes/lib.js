// Outils communs : extraction du solveur embarqué dans lampes/index.html, recherche exhaustive d'unicité, fabrication de grilles
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','..','lampes');
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const m=html.match(/<script type="text\/plain" id="core">([\s\S]*?)<\/script>/);
if(!m)throw new Error('bloc core introuvable dans lampes/index.html');
const core=new Function(m[1]+';return{rng,parse,fresh,solve,lvlOf,sym,lights,isDone,next,l1}')();
const {rng,parse,solve,lvlOf,sym}=core;

// Recherche exhaustive (indépendante du solveur logique) : énumère les façons d'éclairer la première case sombre,
// en interdisant au fil des branches les ampoules déjà essayées (chaque solution n'est comptée qu'une fois).
// Renvoie {n : nombre de solutions (max lim) ou -1 si trop long, sol : première solution trouvée (tableau 0/1)}.
function count(P,lim=2,maxNodes=2e7){
  const N=P.N,B=new Uint8Array(N),F=new Uint8Array(N),Lc=new Uint8Array(N),W=P.walls,wo=new Array(N).fill(null).map(()=>[]);
  W.forEach((o,q)=>o.nb.forEach(i=>wo[i].push(q)));
  const wb=W.map(()=>0),wf=W.map(o=>o.nb.length); // ampoules, cases encore possibles
  let nodes=0,sols=0,sol=null;
  const place=(c,d)=>{B[c]+=d;for(const q of wo[c])wb[q]+=d;for(const j of P.vis[c])Lc[j]+=d};
  const wok=q=>wb[q]<=W[q].k&&wb[q]+wf[q]>=W[q].k; // mur encore satisfiable
  function ban(c,d){F[c]+=d;for(const q of wo[c])wf[q]-=d}
  function rec(){
    if(sols>=lim||nodes>maxNodes)return;nodes++;
    let u=-1;for(let i=0;i<N;i++)if(P.w[i]&&!Lc[i]){u=i;break}
    if(u<0){if(W.every((o,q)=>wb[q]===o.k)){sols++;if(!sol)sol=Array.from(B)}return}
    const cs=P.vis[u].filter(c=>!F[c]&&!Lc[c]),banned=[];
    for(const c of cs){
      const sv=[];for(const j of P.vis[c])if(j!==c&&!F[j]){sv.push(j);ban(j,1)} // c reçoit une ampoule : les cases qu'elle voit n'en portent plus
      place(c,1);ban(c,1);
      let ok=true;for(const q of wo[c])if(!wok(q))ok=false;for(const j of sv)for(const q of wo[j])if(!wok(q))ok=false;
      if(ok)rec();
      ban(c,-1);place(c,-1);for(const j of sv)ban(j,-1);
      ban(c,1);banned.push(c); // les branches suivantes excluent c
      let ok2=true;for(const q of wo[c])if(!wok(q))ok2=false;if(!ok2)break}
    for(const c of banned)ban(c,-1)}
  rec();return{n:nodes>maxNodes?-1:sols,sol}}
// Forme canonique (minimum des 8 symétries) pour repérer les doublons
const canon=g=>{let b=g;for(let t=1;t<8;t++){const s=sym(g,t);if(s<b)b=s}return b};
// Difficulté mesurée : longueur de la déduction, pondérée par la technique utilisée
const scoreOf=st=>st.reduce((a,s)=>a+(s.t==='hyp'?(s.l===3?10:16)+s.log.length*.3:s.t==='ex'?(s.l===2?4:8):.8),0);

// ===== Fabrication =====
// Disposition : murs au hasard, puis on casse les alignements de cases blanches plus longs que MR
function layout(n,R,dens,MR){const w=new Array(n*n).fill(1);for(let i=0;i<n*n;i++)if(R()<dens)w[i]=0;
  for(let pass=0;pass<60;pass++){let ch=0;
    const fix=run=>{if(run.length>MR){w[run[1+Math.floor(R()*(run.length-2))]]=0;ch=1}};
    for(let r=0;r<n;r++){let run=[];for(let c=0;c<=n;c++){if(c<n&&w[r*n+c])run.push(r*n+c);else{fix(run);run=[]}}}
    for(let c=0;c<n;c++){let run=[];for(let r=0;r<=n;r++){if(r<n&&w[r*n+c])run.push(r*n+c);else{fix(run);run=[]}}}
    if(!ch)break}
  return w}
const shuffle=(a,R)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// Fabrique une grille de taille n : cap = technique maximale autorisée, keep = part minimale de murs gardant leur nombre, dens/MR = disposition.
// Renvoie {g, r (résolution), clues, walls} ou null si la grille pleinement numérotée n'est pas résoluble avec cap.
function make(n,R,{dens,MR,cap,keep}){
  const w=layout(n,R,dens,MR),g0=n+'.'+w.map(x=>x?'.':'#').join(''),P=parse(g0),N=n*n;
  if(w.filter(x=>!x).length<n)return null;
  // solution aléatoire : on éclaire les cases sombres une à une depuis une position tirée au hasard
  const S=new Uint8Array(N),L=new Uint8Array(N),ws=[];for(let i=0;i<N;i++)if(P.w[i])ws.push(i);shuffle(ws,R);
  for(const u of ws)if(!L[u]){const c=P.vis[u].filter(j=>!L[j]),b=c[Math.floor(R()*c.length)];S[b]=1;for(const j of P.vis[b])L[j]=1}
  const cs=g0.slice(g0.indexOf('.')+1).split(''),nums=[];
  for(let i=0;i<N;i++)if(!P.w[i]){const r=i/n|0,c=i%n;let k=0,any=0;
    for(const[dr,dc]of[[-1,0],[1,0],[0,-1],[0,1]]){const rr=r+dr,cc=c+dc;if(rr<0||cc<0||rr>=n||cc>=n)continue;const j=rr*n+cc;if(P.w[j]){any=1;if(S[j])k++}}
    if(any){cs[i]=''+k;nums.push(i)}}
  if(nums.length<3)return null;
  const gs=()=>n+'.'+cs.join('');
  if(!solve(parse(gs()),cap).ok)return null;
  const left0=nums.length,minC=Math.ceil(left0*keep);let left=left0;
  for(const i of shuffle(nums.slice(),R)){if(left<=minC)break;const old=cs[i];cs[i]='#';if(solve(parse(gs()),cap).ok)left--;else cs[i]=old}
  const g=gs(),r=solve(parse(g),cap);
  return{g,r,clues:left,walls:left0}}
module.exports={core,count,canon,scoreOf,make,ROOT,parse,solve,lvlOf,sym,rng};
