'use strict'
// node Clearance.cjs
// Reconstruct a prior wheel position by translating the relevant mesh triangles without changing the rule graph.
const {ray}=require('./Check.cjs'),{WharfGame:H,LaneArt:U,TidalLane:L}=require('./Rules.cjs')
const A=require('node:assert/strict'),s=U.make(H.base,0,2)
const [x,z]=L.pos('F')
let model=s.items.find(i=>i.name==='Quest_F')
// south wall. local horizontal points west, so negative local u is east. restrict to the relevant plate.
let group=model.faces.filter(f=>[0,3,6].every(i=>f[i+2]<z-1.66&&f[i+2]>z-1.98&&f[i]>x+.42))
function hit(a,h,delta=0){
  const p=[x+a+delta,h,z-9]
  return group.some(f=>ray(p,[0,0,9],f))
}
let result={}
for(let [name,delta] of [['before',.34],['after',0]]){
 let samples=[]
 for(let k=0;k<=130;k++)if(hit(k/100,1.16,delta))samples.push(k)
 result[name]={center:hit(0,1.16,delta),east31:hit(.31,1.16,delta),firstHitCm:samples[0],all:samples}
}
console.log(JSON.stringify(result,null,2))
A.equal(result.before.center,false)
A.equal(result.before.east31,true)
A.equal(result.after.east31,false)
