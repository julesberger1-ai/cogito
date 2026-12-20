const E=require('./core.js'),fs=require('fs');const W=[0,0,0.15,3,6,10,20];
const [n,secs,minD,seed0,out]=process.argv.slice(2).map((x,i)=>i<4?+x:x);
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const f=fs.openSync(out,'a');const R=rng(seed0),end=Date.now()+secs*1000;let cand=0,kept=0;
while(Date.now()<end){const q=E.randomQueens(n,R);if(!q)continue;const reg=E.growRegions(n,q,R);if(!reg||!E.makeUnique(reg,n,q,R,400))continue;
 const L=E.logic(reg,n);if(!L.ok)continue;cand++;const h=[0,0,0,0,0,0,0];L.steps.forEach(x=>h[x.l]++);const d=h.reduce((a,v,i)=>a+v*W[i],0);
 if(d<minD)continue;if(E.solve(reg,n,2).length!==1)continue;kept++;
 fs.writeSync(f,JSON.stringify({K:1,n,reg,q:q.map((c,r)=>r*n+c),lvl:L.lvl,st:L.steps.length,h})+'\n')}
console.log(n,'cand',cand,'kept',kept)
