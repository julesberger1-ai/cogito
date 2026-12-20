const fs=require('fs');const {load,enc,pick}=require('./select.js');const R='/home/claude/cogito/';
global.window={};global.Cogito={levels:{add:(k,a)=>{(global.ALL=global.ALL||[])[k]=a}}};
eval(fs.readFileSync(R+'rois/levels.js','utf8'));const old=ALL[1];
// blocks: [pool, from, to, target(i)]
function build(blocks){const out=[];
 for(const [pool,a,b,T] of blocks){const P=pool.slice(),sel=[];
  for(let i=a;i<=b;i++){const t=T(i);let bj=0;for(let j=1;j<P.length;j++)if(Math.abs(P[j].d-t)<Math.abs(P[bj].d-t))bj=j;sel.push(P.splice(bj,1)[0])}
  sel.sort((x,y)=>x.d-y.d);out.push(...sel)}
 return out}
const lin=(a,b,x0,x1)=>i=>x0+(x1-x0)*(i-a)/(b-a);
const RT=i=>20+32*(i-63)/(1000-63);
const rois=build([[load('r11.jsonl'),63,120,i=>RT(i)],[load('r12.jsonl'),121,260,i=>RT(i)-3],[load('r13.jsonl'),261,460,i=>RT(i)-6],[load('r14.jsonl'),461,720,i=>RT(i)-9],[load('r15.jsonl'),721,1000,i=>RT(i)-12]]);
const le5=f=>load(f).filter(o=>o.lvl<=5),l6=f=>load(f).filter(o=>o.lvl===6);
const DT=i=>3+34*(i-1)/559;
const top=(p,k)=>p.slice().sort((x,y)=>x.d-y.d).slice(-k), low=(p,k)=>p.slice().sort((x,y)=>x.d-y.d).slice(0,k);
const deux=[].concat(build([[le5('d8.jsonl'),1,160,i=>DT(i)],[le5('d9.jsonl'),161,460,i=>DT(i)-4]]),top(le5('d10.jsonl'),100),low(l6('d10.jsonl'),180),pick(l6('d11.jsonl'),260,.35,1));
const R1=old.slice(0,62).concat(rois.map(enc)),R2=deux.map(enc);
console.log(R1.length,R2.length,new Set(R1.map(x=>x[2])).size,new Set(R2.map(x=>x[2])).size);
function write(dir,L,name){fs.mkdirSync(R+dir+'/lv',{recursive:true});
 for(let k=1;k<=10;k++){const a=L.slice((k-1)*100,k*100);
  const head=`// ${name} — niveaux ${(k-1)*100+1}–${k*100}${k===1?' (paquet 1 sur 10 ; 1000 niveaux au total, paquets suivants dans lv/2.js … lv/10.js)':''} : [rois par ligne/colonne/zone, taille, zones (base 36), rois (cases base 36 sur 2 car.), difficulté logique]\n`;
  fs.writeFileSync(R+dir+'/'+(k===1?'levels.js':'lv/'+k+'.js'),head+'Cogito.levels.add('+k+','+JSON.stringify(a)+');\n')}}
write('rois',R1,'Rois');write('rois2',R2,'Deux rois');
fs.writeFileSync('curve.json',JSON.stringify({rois:R1.map((x,i)=>i<62?null:rois[i-62].d),deux:deux.map(o=>o.d),rn:R1.map(x=>x[1]),dn:R2.map(x=>x[1]),rl:R1.map(x=>x[4]),dl:R2.map(x=>x[4]),r6:deux.map(o=>o.h[6])}));
