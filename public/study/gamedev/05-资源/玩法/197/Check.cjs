const {Courier:C,PatrolBT:B,CrossTalk:J}=require('./Rules.cjs'),assert=require('node:assert/strict')
// 不依赖高层规划的逐格搜索。把拿纸、摇轮放桥、交付都作为独立动作。
function costFrom(o){
 let q=[{p:C.loc.S,held:false,bridge:o.bridge,c:0}],seen=new Set()
 while(q.length){
  q.sort((a,b)=>a.c-b.c)
  let s=q.shift(),id=s.p+'_'+s.held+'_'+s.bridge
  if(seen.has(id))continue
  seen.add(id)
  if(s.p===C.loc.D&&s.held)return s.c+1
  if(s.p===C.loc.P&&!s.held)q.push({...s,c:s.c+1,held:true})
  if(s.p===C.loc.K&&!s.bridge)q.push({...s,c:s.c+1,bridge:true})
  for(let p of C.near(s.p,{...o,bridge:s.bridge}))q.push({...s,p,c:s.c+C.cost(p,o)})
 }
 return null
}
let paths=0,states=0,bt=0
for(let mud of [1,2,3,5,9])for(let bridge of [true,false])for(let top of [true,false])for(let bottom of [true,false])for(let bar of [-1,C.at(7,4),C.at(5,4)]){
 let o={...C.base,mud,bridge,top,bottom,bar}
 for(let p=0;p<C.w*C.h;p++)if(C.walk(p,o)){
  let a=C.find(p,C.loc.D,o,0),b=C.find(p,C.loc.D,o,1)
  assert.equal(a?.cost,b?.cost)
  if(a)assert.equal(b.cost,b.path.slice(1).reduce((v,p)=>v+C.cost(p,o),0))
  paths++
 }
 let s=C.begin(o),u=C.plan(s,o)
 assert.equal(u?.total??null,costFrom(o))
 if(u){
  for(let i=0;i<50&&!s.done;i++){
   let b=B.tick(s,o),d=C.decide(s,o)
   assert.equal(b.op,d.op);s=C.update(s,o);assert.equal(s.trace.at(-1).mode,b.mode)
   bt++
  }
  assert(s.done);assert.equal(s.spent,u.total)
 }
 states++
}
for(let p=0;p<C.w*C.h;p++)if(C.walk(p,C.base))for(let q of [14,15,40,42,-1]){
 let s={...C.begin(),p},o={...C.base,alarm:q}
 let d=C.decide(s,o),b=B.tick(s,o)
 assert.equal(d.seen,b.seen);assert.equal(d.op,b.op)
 bt++
}
assert(C.visible(53,14,C.base));assert(!C.visible(53,15,C.base))
assert.deepEqual(J.test('same')[2],[58,58]);assert.deepEqual(J.test('lock')[10],[57,58])
let path=J.test('both')
assert.equal(path.length,8)
for(let i=1;i<path.length;i++){
 let [p,q]=path[i],[a,b]=path[i-1]
 assert(J.ok(a,b,p,q));assert(C.len(p,a)<=1&&C.len(q,b)<=1)
}
console.log({paths,states,bt,dual:path.length-1})
