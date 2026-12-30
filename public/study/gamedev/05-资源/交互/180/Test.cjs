const {Glaze,Proposal}=require('./Rules.cjs'),assert=require('node:assert/strict')
let passed=[],blocked=0,attempts=0
for(let m=0;m<64;m++){
 let s=Glaze.make(),p=Proposal.build(s)
 p.items=s.rows.filter((x,i)=>m&1<<i).map(x=>({id:x.id,path:Glaze.order(x)}))
 let raw=JSON.stringify(p)
 if(Proposal.inspect(s,raw).allow){
   passed.push(m);assert.ok(Proposal.apply(s,raw))
   assert.throws(()=>Proposal.apply(s,raw));assert.equal(s.version,1)
   assert.ok(!Proposal.inspect(s,JSON.stringify(Proposal.build(s))).allow)
 }else{
   assert.throws(()=>Proposal.apply(s,raw))
   assert.deepEqual(s.rows,Glaze.start());blocked++
 }
 attempts++
}
assert.deepEqual(passed,[29])
console.log({attempts,blocked,passed})
