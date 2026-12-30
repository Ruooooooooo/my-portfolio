const fs=require('node:fs'),{Kite:K,Sheets:A}=require('./Rules.cjs'),assert=require('node:assert/strict')
let d=A.validate(JSON.parse(fs.readFileSync(process.argv[2]||__dirname+'/Rehearsal.json')))
let u=A.create()
assert.deepEqual(A.test(u),[])
let frames=0
for(let j=0;j<d.shots.length;j++){
 let q=d.shots[j]
 for(let f=q.in;f<q.out;f++){
  let r=K.take(f,d.shots)
  assert.equal(r.i,j);assert.ok(r.C.eye.every(Number.isFinite))
  frames++
 }
}
assert.equal(frames,1440)
let count=0
for(let i=0;i<u.shots.length-1;i++){
 let a=u.shots[i],b=u.shots[i+1]
 for(let t=a.in;t<=b.out;t++){
  if(t-a.in<6||b.out-t<6){assert.throws(()=>A.shift(u,i,t));continue}
  let r=A.shift(u,i,t)
  assert.equal(A.idx(r,t-1),i);assert.equal(A.idx(r,t),i+1);count++
 }
}
let q=A.shift(u,9,1164)
assert.ok(A.test(q).some(row=>row.includes('F1152')))
let s=A.copy(u);s.shots[10].adjust.pan=1.45
assert.ok(A.test(s)[0].includes('redTip'))
console.log({frames,validCuts:count,checks:A.test(d)})
