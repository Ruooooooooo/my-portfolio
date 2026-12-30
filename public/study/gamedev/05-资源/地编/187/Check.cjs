const C=require('./Rules.cjs')
const assert=require('node:assert/strict')
let seed=63,times=0,passes=0
function val(a,b,step){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0
 return a+step*Math.floor(seed/4294967296*(1+Math.round((b-a)/step)))
}
// Independent check: integrate the run-up and brake by velocity trapezoids; search descending intersection.
function sample(q,steps){
 let v=0,x=-q.run,dt=1/6000,y=t=>q.launch*t-.5*q.g*t*t
 for(let i=0;i<100*q.frame;i++){let w=Math.min(q.cap,v+dt*q.acc);x+=(v+w)*.5*dt;v=w}
 if(x+q.r>1e-8)return false
 let l=q.launch/q.g,r=2
 if(y(l)<q.delta)return false
 for(let i=0;i<52;i++){
  let m=(l+r)*.5
  if(y(m)>q.delta)l=m
  else r=m
 }
 let end=x+v*l
 if(end<q.gap+q.r-1e-8||end+q.r>q.gap+q.depth+1e-8)return false
 for(let i=0;i<=steps;i++){
  let t=l*i/steps,h=y(t),u=x+v*t
  if(Math.abs(u-q.gap*.5)<q.r+.12&&h+q.height>q.beam+1e-8)return false
  if(u+q.r>q.gap&&h<q.delta-1e-8)return false
 }
 while(v>1e-10){
  let step=Math.min(dt,v/q.brake),w=Math.max(0,v-q.brake*step)
  end+=step*(v+w)*.5;v=w
 }
 return end+q.r<=q.gap+q.depth+1e-8
}
function test(q){
 const p=C.solve(q),pass=p.code==='ok'
 if(sample(q,2048)!==pass)assert.equal(sample(q,100000),pass,JSON.stringify({q,p}))
 times++;if(pass)passes++
}
for(let opt of [{},{beam:2.45},{gap:2.25},{brake:10},{delta:-.16}]){let q={...C.base,...opt};console.log(opt,C.window(q).spans);for(let [frame] of C.window(q).samples.entries())test({...q,frame})}
for(let i=0;i<13500;i++){
 let q={...C.base,run:val(1.2,4.8,.1),cap:val(3.2,6.4,.1),r:val(.15,.48,.01),gap:val(1,3.5,.05),depth:val(.75,4,.05),delta:val(-.65,.75,.01),brake:val(7,24,.5),beam:val(2.04,3.6,.01)}
 q.frame=val(0,Math.ceil(60*(q.run/q.cap+q.cap/24+.12)),1)
 test(q)
}
console.log({times,passes})
