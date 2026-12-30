const a=require('node:assert/strict'),S=require('./Rules.cjs')
let seed=98;function next(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32}
let n=0
for(let mode of ['field','ratio','balanced','dirty']){
 let d=S.mock(mode),v=S.analyze(d),base=v.arms
 for(let i=0;i<60;i++){
  for(let j=d.events.length-1;j>0;j--){let k=Math.floor(next()*(j+1));[d.events[k],d.events[j]]=[d.events[j],d.events[k]]}
  let q=S.analyze(d)
  a.deepEqual(q.arms,base)
  for(let z of q.arms)for(let s of [z.total,z.fresh,z.old])a.ok(s.counts.every((x,j)=>!j||x<=s.counts[j-1]))
  n++
 }
}
let d=S.mock(),v=S.analyze(d),x=S.analyze(S.mock('dirty'))
a.deepEqual(v.arms.map(z=>z.total.counts),[[100,100,62,48,32],[100,100,48,37,25]])
a.equal(x.issues.dup,2);a.deepEqual(x.issues.double,['B2']);a.equal(x.issues.conflicts.length,1)
a.equal(x.issues.broken.length,4)
a.equal(S.analyze(S.mock('ratio')).arms[1].value,null)
for(let i=0;i<=100;i++){
 let z=S.analyze(d,i/100).arms
 a.ok(Math.abs(z[1].value-z[0].value-.1)<1e-9)
}
a.throws(()=>S.analyze({}))
console.log('OK',n,'permutations +101 weights')
