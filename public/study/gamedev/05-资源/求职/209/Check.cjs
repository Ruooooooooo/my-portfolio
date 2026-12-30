const S=require('./Rules.cjs'),a=require('node:assert/strict'),modes=[0,1,2]
let n=0,err=[0,0,0],peak=0
for(let d of [.1,.23,.5,.8,.95])for(let x of [.017,.127,.25,.443,.633,.872,.964])for(let r of [[.5,.5],[.3,.45],[.05,1.23],[1.7,.24],[.71,.048],[.034,.084]]){
 let [u,v]=r,q=S.brute(x,d,u,v,256)
 for(let m of modes){
  let k=S.area(x,d,u,v,m)
  err[m]+=Math.abs(q-k)
  a.ok(k>=-1e-9&&k<=1+1e-9)
  if(m===2){
   peak=Math.max(peak,Math.abs(q-k))
   a.ok(Math.abs(S.area(x-12,d,u,-v,m)-k)<1e-10)
  }
 }
 n++
}
a.ok(peak<.005)
a.equal(S.area(.25,.5,.5,.5),.75)
a.equal(S.area(.25,.5,.5,.5,1),.5)
a.equal(S.area(.25,.5,.5,.5,0),1)
let probes=[[0.25,0.5,0.5,0.5],[0.18,0.38,0.3,0.45],[-0.3,0.35,0.45,0.22],[0.99,0.2,0.5,0],[0.12,0.7,1.7,0.16]]
let dx=probes.map(([r,d,a,b])=>modes.map(m=>S.area(r,d,a,b,m)))
console.log(JSON.stringify({n,mae:err.map(x=>x/n),peak,probes,dx},null,1))
