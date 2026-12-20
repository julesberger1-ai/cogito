const fs=require('fs'),E=require('./core.js');
for(const g of ['rois','rois2']){global.A=[];global.window={};global.Cogito={levels:{add:(k,a)=>{A[k]=a}}};
 for(const f of ['levels.js',...[2,3,4,5,6,7,8,9,10].map(k=>'lv/'+k+'.js')])eval(fs.readFileSync('/home/claude/cogito/'+g+'/'+f,'utf8'));
 const L=[].concat(...A.filter(Boolean));let bad=0;
 L.forEach((x,i)=>{const [K,n,z,q]=x;const reg=[...z].map(c=>parseInt(c,36));const Q=[];for(let j=0;j<q.length;j+=2)Q.push(parseInt(q.slice(j,j+2),36));
  if(reg.length!==n*n||Q.length!==n*K){bad++;console.log('len',g,i+1);return}
  const ns=K===1?E.solve(reg,n,2).length:E.K2.solve(reg,n,2,2).length;
  const R=K===1?E.logic(reg,n):E.K2.logic(reg,n,null,2,false);
  const okQ=R.ok&&Q.every(c=>R.st[c]===2);
  if(ns!==1||!okQ){bad++;console.log('bad',g,i+1,ns,R.ok)}});
 console.log(g,L.length,'bad',bad)}
