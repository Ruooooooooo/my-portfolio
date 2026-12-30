const T=require('./Rules.cjs'),a=require('node:assert/strict')
let b=T.validate(T.make()),t=T.total(b.rows)
a.deepEqual(t,{demo:1,n:5,full:4,pass:2,stopped:1,gates:17,hits:12,wrong:1,miss:4,noCue:4})
let list=b.rows[1],raw=JSON.stringify(list),x=T.without(list,4)
a.deepEqual(T.truth(x),['到','到','到','到'])
a.equal(raw,JSON.stringify(list))
let count=0
for(let r of b.rows){
 a.equal(T.probes(r).filter(x=>x.dy!==null).length,r.q.gates)
 for(let [i,[f,k]] of r.z.edges.entries())if(k){
   let q=T.without(r,i)
   a.deepEqual(q.trail.slice(0,f+1),r.z.trail.slice(0,f+1));count++
 }
}
console.log(t,count,'counterfactuals')
