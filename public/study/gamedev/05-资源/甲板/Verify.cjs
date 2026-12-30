'use strict'
const J=require('./Jetty.cjs'),assert=require('node:assert/strict')
const eq=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<t,JSON.stringify([a,b]))
const vector=(a,b)=>{assert.equal(a.length,b.length);a.forEach((x,i)=>eq(x,b[i]))}
let a=[100,0],b=[60,80],d=[100,0],p=J.analyse(a,b,d)
vector(p.old,[1,.6]);vector(p.misplaced,[136,48]);eq(p.wrong,60)
eq(p.condition,2)
vector(J.analyse(a,b,[110,40]).solve,[.8,.5])
vector(J.analyse(a,b,[-40,80]).solve,[-1,1])
const collapsed=J.analyse(a,[200,0],[100,1])
eq(collapsed.rank,1);vector(collapsed.least,[.2,.4]);eq(collapsed.residual,1)
let last=J.protect(p)
for(let [a0,flag] of [[5,false],[3,true],[4,true],[5,true],[5.99,true],[6,false],[4,false],[0,true]]){
 last=J.protect(J.analyse(a,[0,a0],d),last)
 assert.equal(last.hold,flag)
 vector(last.uv,[1,0])
}
let systems=0,maxError=0
for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++)for(let l=-3;l<=3;l++){
 let a=[i,j],b=[k,l]
 for(let uv of [[-2,3],[.4,-.8]]){
    let d=J.point(a,b,uv),q=J.analyse(a,b,d)
    eq(q.hi*q.lo,Math.abs(i*l-j*k));eq(q.hi**2+q.lo**2,i*i+j*j+k*k+l*l)
    eq(q.residual,0)
    if(i*l!==j*k){
      vector(q.solve,uv)
      vector(q.rows.map(t=>J.dot(t,a)),[1,0]);vector(q.rows.map(t=>J.dot(t,b)),[0,1])
    }else assert.equal(q.solve,null)
    systems++
 }
}
let count=0,maxDrift=0
for(let angle of [12,25,35,55,67,82,90])for(let yaw of [-52,-7,0,23,48,60])for(let flat of [true,false]){
 let rig=J.rig(angle,flat,yaw)
 for(let x of [-3,-2,-1,0,1,2,3])for(let z of [-2,-1,0,1,2])for(let gp of [[.29,.78,.19],[0,.78,0],[-.49,.78,.4]]){
    let dest=[x,0,z],o=[-.95,0,1.17]
    let s=rig.project(J.add(dest,gp))
    let r=rig.drag(o,gp,s)
    assert.ok(!r.reason)
    vector(r.exact,dest)
    eq(r.error,0)
    if(flat||angle===90)eq(r.drift,0)
    maxDrift=Math.max(maxDrift,r.drift||0)
    maxError=Math.max(maxError,r.error)
    count++
 }
}
let rig=J.rig(0)
assert.equal(rig.intersect(rig.center).reason,'平行')
let up=J.rig(5)
assert.equal(up.intersect([430,-500]).reason,'背向')
assert.equal(up.drag([0,0,0],[0,.78,0],up.project([9,.78,0])).reason,'出界')
console.log({systems,count,maxError,maxDrift})
