const {Carry:C,Wayfinder:W}=require('./Rules.cjs'),assert=require('node:assert/strict')
let pairs=0,corners=0
for(let open of [false,true]){
 W.site(open,()=>{
  let floor=C.map.flatMap((t,y)=>[...t].map((s,x)=>!['#','~'].includes(s)?[x,y]:null).filter(Boolean))
  for(let a of floor)for(let b of floor){
   let los=W.trace(a,b,1.55,50),back=W.trace(b,a,1.55,50)
   assert.equal(los.reachable,back.reachable)
   for(let h of los.objects){
    if(Math.abs(h.start-h.end)<1e-7)corners++
    const center=(h.start+h.end)/2
    assert(Math.abs(a[0]+(b[0]-a[0])*center-h.X)<=.500000001)
    assert(Math.abs(a[1]+(b[1]-a[1])*center-h.Y)<=.500000001)
   }
   pairs++
  }
 })
 for(let k of [0,1,2]){
  let p=W.path(open,k),r=W.report(open,p,4,1.15),l=W.report(open,p,8,1.15),j=W.report(open,p,8,6.6)
  assert.equal(p.length-1,[[31,32,52],[31,32,38]][+open][k])
  assert.equal(j.first.G,0)
  for(let i=0;i<p.length;i++)for(let f in W.targets){
   if(r.states[i][f].reachable)assert(l.states[i][f].reachable)
   if(l.states[i][f].reachable)assert(j.states[i][f].reachable)
  }
  console.log(open,k,p.length-1,r.first)
 }
}
assert.equal(W.trace([6,8],[12,4],6.55,8).reachable,false)
assert.equal(W.trace([6,8],[12,4],6.6,8).reachable,true)
assert.equal(C.map[3][10],'#')
console.log({pairs,corners})
