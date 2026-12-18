// Outils communs : extraction du solveur embarqué dans ponts/index.html + recherche exhaustive d'unicité
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','..','ponts');
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const m=html.match(/<script type="text\/plain" id="core">([\s\S]*?)<\/script>/);
if(!m)throw new Error('bloc core introuvable dans ponts/index.html');
const core=new Function(m[1]+';return{rng,parse,fresh,copy,needs,solve,lvlOf,sym,propagate}')();

// Recherche exhaustive (indépendante du solveur logique) : toutes les façons de choisir 0, 1 ou 2 ponts par liaison,
// sans croisement, avec le bon nombre de ponts par île, puis contrôle de connexité. Renvoie le nombre de solutions (max `lim`), ou -1 si trop long.
function count(P,lim=2,maxNodes=3e7){
  const E=P.E,ne=E.length,got=P.isl.map(()=>0),rem=P.isl.map((_,i)=>2*P.inc[i].length),v=new Array(ne).fill(0);
  let nodes=0,sols=0,sol=null;
  function conn(){const p=P.isl.map((_,i)=>i),f=x=>p[x]===x?x:(p[x]=f(p[x]));E.forEach((e,i)=>{if(v[i])p[f(e.a)]=f(e.b)});
    const r=f(0);return P.isl.every((_,i)=>f(i)===r)}
  function rec(e){
    if(sols>=lim||nodes>maxNodes)return;
    if(e===ne){if(conn()){sols++;if(!sol)sol=v.slice()}return}
    nodes++;const o=E[e];
    for(let x=0;x<=2;x++){
      if(x&&P.X[e].some(f=>f<e&&v[f]))break;
      got[o.a]+=x;got[o.b]+=x;rem[o.a]-=2;rem[o.b]-=2;v[e]=x;
      const k1=P.isl[o.a].k,k2=P.isl[o.b].k;
      if(got[o.a]<=k1&&got[o.b]<=k2&&got[o.a]+rem[o.a]>=k1&&got[o.b]+rem[o.b]>=k2)rec(e+1);
      got[o.a]-=x;got[o.b]-=x;rem[o.a]+=2;rem[o.b]+=2;v[e]=0}}
  // île sans aucune liaison possible : insoluble
  if(P.isl.some((o,i)=>!P.inc[i].length||rem[i]<o.k))return 0;
  rec(0);return nodes>maxNodes?-1:sols}
// Difficulté mesurée : îles + longueur de la déduction, pondérée par la technique la plus avancée utilisée
const scoreOf=(P,st)=>{const c=l=>st.filter(s=>s.l===l).length;return P.isl.length+st.length*.3+c(2)*1.2+c(3)*4+(c(4)?10+c(4)*3:0)};
module.exports={core,count,ROOT,scoreOf};
