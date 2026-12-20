const fs=require('fs');const W=[0,0,0.15,3,6,10,20];
const D=o=>o.h.reduce((a,c,i)=>a+c*W[i],0);
const load=f=>{const s=new Set();return fs.readFileSync(f,'utf8').trim().split('\n').map(JSON.parse).filter(o=>{const k=o.reg.join('');if(s.has(k))return false;s.add(k);return true}).map(o=>(o.d=D(o),o))};
const key=o=>o.reg.join('');
function pick(pool,len,qlo,qhi){ // evenly spaced quantiles in sorted pool, no repeats
 pool=pool.slice().sort((a,b)=>a.d-b.d);const out=[],used=new Set();
 for(let i=0;i<len;i++){let j=Math.round((qlo+(qhi-qlo)*i/Math.max(1,len-1))*(pool.length-1));
  while(used.has(j)&&j<pool.length-1)j++;while(used.has(j))j--;used.add(j);out.push(pool[j])}
 return out.sort((a,b)=>a.d-b.d)}
const b36=x=>x.toString(36),enc=o=>[o.K,o.n,o.reg.map(b36).join(''),o.q.slice().sort((a,b)=>a-b).map(i=>b36(i).padStart(2,'0')).join(''),o.lvl];
module.exports={load,pick,enc,D};
