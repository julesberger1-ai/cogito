const E=require('./core.js');const fs=require('fs');
const [K,n,count,seed0,out]=process.argv.slice(2,7).map((x,i)=>i<4?+x:x);
const plan=JSON.parse(process.argv[7]); // list of [target,tries,weight]
const W=plan.reduce((a,p)=>a+p[2],0);
let s=seed0,made=0;const f=fs.openSync(out,'a');
while(made<count){s=(s*1103515245+12345)>>>0;
 let r=(s%10000)/10000*W,pi=0;while(r>plan[pi][2]){r-=plan[pi][2];pi++}
 const [t,tr]=plan[pi];
 let p=K===1?E.generate(n,s,t,tr):E.K2.generate(n,s,t,tr,2);if(!p)continue;
 let q=K===1?p.q.map((c,r)=>r*n+c):p.q;
 const L=K===1?E.logic(p.reg,n):E.K2.logic(p.reg,n,null,2,false);
 if(!L.ok)continue;
 const h=[0,0,0,0,0,0,0];L.steps.forEach(x=>h[x.l]++);
 const ns=K===1?E.solve(p.reg,n,2).length:E.K2.solve(p.reg,n,2,2).length;if(ns!==1){console.error("nonunique");continue}
 fs.writeSync(f,JSON.stringify({K,n,reg:p.reg,q,lvl:L.lvl,st:L.steps.length,h})+'\n');made++}
