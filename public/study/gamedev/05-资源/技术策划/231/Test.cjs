const A=require('./Rules.cjs'),a=require('node:assert/strict')
for(let [id,s,w] of A.cases)a.deepEqual(A.trace(s).map(x=>x.on),w)
let i=0
for(let n=1;n<=30;n++)for(let pc of [1,2])for(let x of [0,4,15,24])for(let r of A.compare(n,pc,x)){
 const items=A.work(r.key,n,r.key==='scene'?0:x)
 a.equal(A.fit(items,pc,true).end,r.end)
 for(let p of r.rows){
  for(let k of p.prev)a.ok(r.rows.find(f=>f.id===k).end<=p.start)
  for(let peer of r.rows)if(peer!==p&&peer.seat===p.seat)a.ok(p.end<=peer.start||peer.end<=p.start)
 }
 a.ok(r.ideal<=r.end)
 i++
}
let jobs=A.work();jobs[0].prev.push('G')
a.throws(()=>A.fit(jobs))
console.log(i,'schedules and 4 fixtures')
