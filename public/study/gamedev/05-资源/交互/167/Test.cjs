// Keep beside Rules.cjs. Only this finite, single-seat example is checked.
const assert=require('node:assert/strict'),b=require('./Rules.cjs')
let tested=0,states=0
for(let v of [1,2])for(let fault of ['before','after','none']){
 let queue=[b.setup(fault,v)],seen=new Set()
 while(queue.length){
  let s=queue.shift()
  let hash=JSON.stringify([s.server,s.client,s.faultUsed])
  if(seen.has(hash))continue
  states++;seen.add(hash)
  if(s.actions.length>=9)continue
  for(let name of b.events){
   let r=b.apply(s,name),a=r.server
   tested++
   assert.ok(b.check(r))
   if(['restore','timeout','back','reopen'].includes(name))assert.deepEqual(a,s.server)
   if(name==='retry'&&s.server.pass)assert.equal(s.server.charge,a.charge)
   if(a.pass?.state==='used')assert.equal(a.stock,1)
   if(a.pass?.state==='returned')assert.equal(a.stock,2)
   if(s.server.closed)assert.deepEqual(a,s.server)
   if(a.pass?.state==='held')assert.ok(!a.closed&&a.stock===1)
   queue.push(r)
  }
 }
}
console.log(states+' reached states; '+tested+' transitions checked; bound = 9 actions')
