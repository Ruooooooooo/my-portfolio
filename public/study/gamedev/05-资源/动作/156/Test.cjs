const M=require('./Rules.cjs'),A=require('node:assert/strict'),D=M.build(),near=(a,b)=>A.ok(Math.abs(a-b)<1e-8,a+' '+b)
A.equal(D.all.length,1020)
let c=structuredClone(D.clips[1])
for(let f of c.frames){
 const move=p=>M.rotate(p,1.7).map((v,i)=>v+[7.5,-4][i])
 f.a+=1.7;f.pos=move(f.pos);f.legs=f.legs.map(move)
}
for(let i=1;i<=60;i++){
 let a=M.vector(D.clips[1],i),b=M.vector(c,i)
 for(let k of Object.keys(a))a[k].forEach((x,j)=>near(x,b[k][j]))
}
A.throws(()=>M.vector(c,61));A.throws(()=>M.vector(c,0))
for(let [o,id,f] of [[{},'C1.2T60',30],[{turn:100,pose:.05,lock:false},'FreeT100',30],[{turn:100,omit:true},'C1.2Stop',10],[{stay:10},'C1.2T0',30],[{turn:0,speed:0},'C1.2Stop',30]]){
 let r=M.query(D,o),w=r.trials[0],z=M.preview(D,r,w)
 console.log(id,w.f,w.cost,z.rawGap,z.slip,z.goalError)
 A.equal(w.id,id);A.equal(w.f,f)
}
let n=0
for(let turn=-120;turn<=120;turn+=20)for(let speed of [0,.8,1.2,1.8,2.4])for(let frame of [1,30,60]){
 let r=M.query(D,{turn,speed,frame,plant:true,lock:true})
 let w=r.trials[0],v=M.preview(D,r,w)
 A.ok(r.trials.length>0&&r.trials.every((x,i)=>x.plant===r.cur.plant&&x.carry&&Number.isFinite(x.cost)&&(!i||x.cost>=r.trials[i-1].cost)))
 for(let j of [0,1]){
  for(let k of [0,1])near(v.corrected[0].legs[j][k],v.old[0].legs[j][k])
  A.deepEqual(v.corrected[6].legs[j],v.newSeq[6].legs[j])
 }
 n++
}
console.log(n,'saved conditions checked')
if(process.argv.includes('--dump'))require('node:fs').writeFileSync('PoseDB.json',JSON.stringify(D),{flag:'wx'})
