// Exercise. Hold several outputs through the end. An order-independent set of IDs is
// passed as a string. 'LXS' keeps the result, the proof image and the scene depth.
const assert=require('node:assert/strict'),g=require('./Graph.js')()
const src=require('./Pier.js')(require('./Lamp.js')()),lab=require('./Expose.js')(src,{graph:g})
let compare=lab.run(g.schedule('C','LXS'),{share:false,capture:true})
for(let [hold,count] of [['LX',5],['LXS',6],['XL',5],['LXSL',6],['CXL',5]]){
 let plan=g.schedule('C',hold)
 let result=lab.run(plan)
 assert.equal(plan.peak,count)
 assert.equal(result.log,'ABCDEF')
 for(let key of 'C'+hold)assert.deepEqual(result.docs[key],compare.snap[key])
 assert.equal(plan.life.X.slot,plan.life.H.slot)
 console.log(hold,plan.usage,count)
}
assert.throws(()=>g.schedule('C','LY'),/unknown/)
