const a=require('node:assert/strict'),H=require('./Rules.cjs'),path=require('node:path')
let n=0
for(let mode of Object.keys(H.labels)){
 const d=require('./'+mode+'.json'),z=H.replay(d)
 a.equal(H.stats(z).hits,4)
 console.log(mode,H.stats(z))
 for(let i=0;i<=608;i++){
  let x=H.clone(z,i)
  a.deepEqual(x.trail.at(-1),z.trail[i]);n++
 }
 for(let k of [140,300,600])a.deepEqual(H.replay(d,H.trial,{pan:k}).stamps,z.stamps)
}
for(let rate of [.04,.1,.15,.2,.25,.4]){
 let z=H.fresh({smooth:rate,wind:0})
 H.key(z,-1);H.advance(z,6);H.key(z,0)
 H.advance(z,602)
 a.ok(Math.abs(z.y-216)<1e-6)
}
console.log(n,'timeline prefixes verified')
