const Q=require('./Rules.cjs'),assert=require('node:assert/strict')
let pairs=0,paths=0
function copy(ink,f,src){
 let x=Math.floor(+f[1]),vertical=f.startsWith('V'),added=0
 for(let p=0;p<25;p++)for(let q=0;q<25;q++){
  if(!(1<<p&ink)||src!==-1&&p!==src||1<<q&ink)continue
  let h=Math.floor(p/5),v=p%5,j=Math.floor(q/5),k=q%5
  if(vertical?h===j&&v+k+1===2*x:v===k&&h+j+1===2*x)added|=1<<q
 }
 return added
}
for(let f of Q.axes)for(let p=0;p<25;p++){
 let k=Q.reflect(p,f)
 if(k>=0)assert.equal(Q.reflect(k,f),p)
 assert.equal(Q.transfer(Q.bit(p),f),copy(1<<p,f,p));pairs++
}
for(let spec of Q.presets)for(let one of [false,true]){
 let s=Q.create(spec,one),r=Q.solve(s),min=10,pass=0
 function trace(t,d){
  if(t.end){
   if(t.end==='done'){min=Math.min(d,min);pass++}
   return
  }
  for(let q of Q.choices(t)){
   assert.equal(copy(t.ink,q.f,q.src),q.added);paths++
   trace(q.s,d+1)
  }
 }
 trace(s,0)
 assert.equal(r.path?.length||10,min)
 console.log(one?'single':'all',r.path?.map(Q.label),pass)
}
let start=Q.create(Q.presets[1]),a=Q.act(start,'V3').s
assert.equal(Q.solve(a).status,'none')
assert.equal(Q.act(a,'H3').s.end,'smear')
assert.equal(Q.solve(start,1).status,'unknown')
console.log('checked',pairs,paths)
