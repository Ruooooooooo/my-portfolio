const S=require('./Rules.cjs'),assert=require('node:assert/strict')
function run(o,n=120){const m=S.make(o);m.seek(n);return m}
let a=run({})
assert.deepEqual(a.records,run({}).records)
assert.equal(a.stats().peak,65);assert.equal(a.stats().impacts,48);assert.equal(a.stats().accepted,144)
assert.equal(a.stats().live,0)
const p=a.log.find(e=>e.id===1)
assert.equal(p.tick,44);assert.ok(Math.abs(p.time-.359918)<1e-6)
assert.deepEqual(a.records.filter(q=>q.parent===1).map(q=>q.id),[-65,-66])
for(let hz of [60,100,120,240]){
 let f=run({hz,total:0,rate:25,emitSteps:hz},hz)
 assert.equal(f.stats().root,25);assert.equal(f.stats().credit,0)
 let obj=run({hz},hz)
 console.log(hz,obj.log.find(e=>e.id===1).time,obj.stats().peak)
}
for(let k=1;k<=40;k++){
 let m=run({seed:k,cap:20+k,total:26,kids:k%6}),r=m.stats()
 assert.equal(r.accepted+r.failed,r.root+r.impacts*(k%6));assert.ok(r.peak<=20+k)
 assert.equal(new Set(m.log.map(e=>e.id)).size,m.log.length)
 assert.equal(r.accepted,m.log.length+r.live)
 for(let p of m.records){
   let q=m.log.find(e=>e.id===p.id)
   assert.ok(q.time>=p.born&&q.time<=p.born+p.life+1e-8)
   if(q.kind==='hit')assert.equal(q.point[2],0)
   if(p.parent!==null)assert.ok(p.parent>0&&p.id<0)
 }
}
let low=run({kids:5,cap:48})
assert.equal(low.stats().failed,162)
console.log('40 seeds / replay / capacity / events pass')
