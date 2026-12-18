// Outils communs : extraction du solveur embarqué dans tentes/index.html + dénombrement exhaustif indépendant
const fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..','..','tentes');
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const m=html.match(/<script type="text\/plain" id="core">([\s\S]*?)<\/script>/);
if(!m)throw new Error('bloc core introuvable dans tentes/index.html');
const core=new Function(m[1]+';return{rng,parse,fresh,solve,sym,canon,bad,lvlOf,scoreOf,find,apply}')();

// Recherche exhaustive (indépendante du solveur logique) : toutes les façons de poser des tentes (jamais voisines, y compris en diagonale)
// avec les bons totaux par ligne et par colonne, puis contrôle qu'on peut apparier chaque tente à un arbre voisin distinct.
// Renvoie le nombre de solutions (au plus `lim`) et la première trouvée.
function count(g,lim=2){const[sz,rs,cs,cells]=g.split(':'),n=+sz,K=[...rs].map(Number),Q=[...cs].map(Number);
  const tree=[...cells].map(c=>c==='T'),tent=new Array(n*n).fill(false),trees=[];tree.forEach((t,i)=>t&&trees.push(i));
  const can=tree.map((t,i)=>{if(t)return false;const r=i/n|0,c=i%n;return[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const y=r+a,x=c+b;return y>=0&&x>=0&&y<n&&x<n&&tree[y*n+x]})});
  const rc=new Array(n).fill(0),cc=new Array(n).fill(0);let sols=0,first=null;
  function match(){const nt=tent.filter(Boolean).length;if(nt!==trees.length)return false;
    const mt=new Array(n*n).fill(-1);
    const adj=i=>{const r=i/n|0,c=i%n,o=[];[[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{const y=r+a,x=c+b;if(y>=0&&x>=0&&y<n&&x<n&&tent[y*n+x])o.push(y*n+x)});return o};
    let vis;const aug=t=>{for(const c of adj(t))if(!vis[c]){vis[c]=1;if(mt[c]<0||aug(mt[c])){mt[c]=t;return true}}return false};
    for(const t of trees){vis={};if(!aug(t))return false}return true}
  function rec(i){if(sols>=lim)return;
    if(i===n*n){for(let c=0;c<n;c++)if(cc[c]!==Q[c])return;if(match()){sols++;if(!first)first=tent.slice()}return}
    const r=i/n|0,c=i%n;
    const nxt=()=>{if(c===n-1&&rc[r]!==K[r])return;rec(i+1)};
    if(can[i]&&rc[r]<K[r]&&cc[c]<Q[c]){
      const ok=!(c>0&&tent[i-1])&&!(r>0&&(tent[i-n]||(c>0&&tent[i-n-1])||(c<n-1&&tent[i-n+1])));
      if(ok){tent[i]=true;rc[r]++;cc[c]++;nxt();tent[i]=false;rc[r]--;cc[c]--}}
    if(n-1-r<Q[c]-cc[c])return; // la colonne ne pourrait plus atteindre son total
    nxt()}
  rec(0);return{n:sols,sol:first}}
module.exports={core,count,ROOT};
