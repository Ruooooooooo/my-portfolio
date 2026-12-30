const assert=require('node:assert/strict'),fs=require('node:fs')
const {Review:R,FerryRecord:F,Carry:C}=require('./Rules.cjs')
let rec=R.samples().map(F.read),A=R.describe(rec[0]),B=R.describe(rec[0],5000),G=R.group(rec)
assert.deepEqual([A.info.t,A.info.n,A.info.raw,B.info.keep],[31,40,65000,43000])
assert.deepEqual(Object.values(B.map).map(v=>v[67]),[1,2,2,11000,1,3,0])
assert.equal(A.map.elapsed[67],33000)
assert.equal(G.bins.trap_B.firstWon,0)
assert.equal(G.bins.trap_B.lastWon,1)
assert.equal(G.bins.open_A.paid,2)
assert.equal(G.bins.open_B.paid,0)
assert.deepEqual(R.group([F.fresh()]).bins,{})
let invalid=[{...F.pack(rec[0]),game:0},...[[[0,'Z']],[[1,'T']],[[0,'D'],[100,'?'],[50,'U']],[[0,'x']],[[0,'??']]].map(log=>({...F.pack(rec[0]),log}))]
for(let d of invalid)assert.throws(()=>F.read(d))
let seed=98731
function rnd(n){seed=Math.imul(1664525,seed)+1013904223>>>0;return Math.floor(n*seed/4294967296)}
let count=0
for(let mode of C.modes)for(let z=0;z<90;z++){
 let r=F.fresh(mode,z%2?'A':'B'),ms=0
 for(let i=0;i<60;i++){
  let a=r.s.end?['Z']:[...C.acts,'?',...(r.stack.length?['Z']:[])]
  let key=a[rnd(a.length)]
  let q=F.push(r,key,ms);ms+=rnd(12050)
  let {info:t,map:m}=R.describe(r,5000),rows=r.rows
  assert.deepEqual(R.path(r,i+1,'stack'),[...r.stack,r.s])
  assert.deepEqual(R.path(r,i+1,'raw').at(-1),r.s)
  assert.equal(t.n,i+1)
  assert.equal(t.raw,q.ms)
  let dt=0
  for(let j=1;j<rows.length;j++)if(!rows[j-1].to.end)dt+=Math.min(5000,rows[j].ms-rows[j-1].ms)
  let sum=a=>a.reduce((x,y)=>x+y,0)
  assert.equal(sum(m.elapsed),dt)
  assert.equal(sum(m.visit),new Set([R.cell(C.start(mode)),...rows.map(v=>R.cell(v.to))]).size)
  assert.equal(sum(m.enter),rows.filter(v=>v.key!=='Z'&&R.cell(v.from)!==R.cell(v.to)).length)
  assert.equal(sum(m.hint)+sum(m.undo)+sum(m.bad),rows.filter(v=>v.key==='?'||v.key==='Z'||!v.ok).length)
  count++
 }
 assert.deepEqual(F.read(F.pack(r)),r)
}
console.log('verified',count,'prefixes',rec.length,'records')
if(process.argv.length>2){
 let raw=process.argv.slice(2).map(f=>F.read(JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''))))
 console.log(JSON.stringify(R.group(raw),null,2))
}
