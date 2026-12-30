const D=require('./Rules.cjs'),assert=require('node:assert/strict')
const near=(a,b,h=1e-8)=>assert.ok(Math.abs(a-b)<h,a+' '+b)
let count=0,mx=0,gains=0,largest=0
for(let vx of [1,2,6,10])for(let vy of [-3,0,1,3])for(let offset of [-.49,-.3,0,.3,.49])for(let mu of [0,.15,.35,1])for(let e of [0,.3,.9,1]){
 let s=D.hit({vx,vy,offset,mu,e,threshold:0})
 for(let i of [0,1])near(s.before.P[i],s.final.P[i])
 near(s.before.H,s.final.H);near(s.contact.K,s.final.K)
 assert.ok(s.jn>0&&Math.abs(s.jt)<=mu*s.jn+1e-8)
 near(s.goal,s.rel[0],1e-7)
 if(mu*s.jn>Math.abs(s.jt)+1e-7)near(s.rel[1],0)
 let x=D.hit({vx,vy,offset,mu,e,threshold:0,cap:true})
 if(s.contact.K>s.before.K+1e-8)gains++
 largest=Math.max(largest,s.contact.K-s.before.K)
 assert.ok(x.final.K<=x.before.K+1e-8&&x.rel[0]>=-1e-7&&Math.abs(x.jt)<=mu*x.jn+1e-8)
 near(x.final.H,x.before.H)
 for(let i of [0,1])near(x.before.P[i],x.final.P[i])
 mx=Math.max(mx,Math.abs(s.goal-s.rel[0]));count++
}
for(let h of [.10,.15,.3,.6,1,2,3])for(let n of [10,240,500]){
 let r=D.broad(n,h),brute=[]
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
   let a=r.hull[i],b=r.hull[j]
   if(a[0]<=b[2]&&a[1]<=b[3]&&b[0]<=a[2]&&b[1]<=a[3])brute.push(i*n+j)
 }
 assert.deepEqual(r.exact.sort((x,y)=>x-y),brute)
}
let r=D.barrier()
assert.equal(r.discrete,false);assert.equal(r.hit,true);near(r.end,.36)
near(D.hit({vy:0,offset:0}).jn,11.7)
near(D.spring().explicit.at(-1).E,.5*(10/9)**60)
assert.equal(gains,24)
console.log({count,gains,largest,mx,grids:21,energy:Object.values(D.spring()).map(r=>r.at(-1).E)})
