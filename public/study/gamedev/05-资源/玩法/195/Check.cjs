const {NightDesk:N,Catalog:C,Press:P}=require('./Rules.cjs'),assert=require('node:assert/strict')
let pack=C.compile(C.sample).pack,n=0,heads=0
const pay=r=>r.trace.flatMap(q=>q.events).filter(e=>e.kind==='payout').length
for(let q of pack.sheets){
 let baseline=null
 for(let i=-1;i<4;i++){
  let r=N.begin(pack,q.id),program=N.example(q,i)
  for(let cmd of program){
   let a=N.dispatch(r,cmd);assert(a.ok)
   assert.deepEqual(r,N.load(N.pack(r)))
   assert.equal(r.s.wallet,r.s.paid?q.reward:0)
   assert.equal(pay(r),+r.s.paid)
   heads++
  }
  assert.equal(r.s.phase,'done')
  for(let c of [['skip'],['use'],['replace'],['walk','counter']])assert(!N.dispatch(r,c).ok)
  assert.equal(pay(r),1)
  let core={...r.s,n:0}
  if(!baseline)baseline=core
  assert.deepEqual(core,baseline)
  assert.deepEqual(r,N.load(N.pack(r)))
  n++
 }
}
let r=N.begin(pack,'tide')
assert(!N.dispatch(r,['use']).ok)
for(let c of [['walk','counter'],['use'],['walk','desk'],['fold','V3',-1],['fold','H3',-1]])N.dispatch(r,c)
assert.equal(r.s.phase,'smear');N.dispatch(r,['replace']);assert.equal(r.s.phase,'active')
let snap=N.pack(r);pack.sheets.find(q=>q.id==='tide').reward=61
assert.equal(N.load(snap).sheet.reward,3)
assert.equal(N.begin(pack,'tide').sheet.reward,61)
for(let cmd of [['walk','constructor'],['fold','V9',-1],['use',1],['grant',900],null])assert.throws(()=>N.dispatch(r,cmd))
let options=[['replace'],['tick'],['skip'],['use'],...Object.keys(N.spots).map(x=>['walk',x]),...P.axes.map(f=>['fold',f,-1])],k=0
for(let q of pack.sheets){
 let r=N.begin(pack,q.id)
 for(let cmd of N.example(q)){
  for(let c of options){
   let snap=JSON.stringify(r.s)
   let w=N.make(r.s,c,q);assert.equal(snap,JSON.stringify(r.s))
   if(!w.ok)assert.deepEqual(w.s,r.s)
   assert.equal(w.s.wallet,w.s.paid?q.reward:0)
   if(w.s.phase==='done')assert(w.s.paid)
   if(r.s.paid)assert(w.s.paid&&w.s.wallet===r.s.wallet)
   k++
  }
  N.dispatch(r,cmd)
 }
}
console.log({orders:n,prefixes:heads,extraCommands:k})
