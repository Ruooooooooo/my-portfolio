const {PortFlow:F,Particles:P}=require('./Rules.cjs'),A=require('node:assert/strict'),fs=require('node:fs')
const near=(a,b,h=1e-9)=>A.ok(Math.abs(a-b)<h,a+' '+b)
const packed=t=>Array.from({length:t.n},(_,i)=>[t.u[i],t.v[i],t.smoke[i],t.p[i]])
let cases=[]
for(let [nx,ny,kind,rounds,frames]of [[48,48,'split',40,0],[48,48,'eddy',10,0],[48,48,'jet',40,1],[48,48,'jet',40,16],[37,29,'jet',13,7],[33,41,'jet',0,5],[48,48,'jet',40,60]]){
 let s=F.make(nx,ny,1/nx);s.init(kind);let start=packed(s),r
 if(!frames)r=s.project(rounds)
 else for(let k=0;k<frames;k++)r=s.step({rounds})
 near(r.before.mean,0);near(r.after.mean,0)
 A.ok(r.after.rms<=r.before.rms+1e-10)
 for(let i=0;i<nx;i++)near(s.v[(ny-1)*nx+i],0)
 for(let j=0;j<ny;j++)near(s.u[j*nx+nx-1],0)
 for(let x of s.smoke)A.ok(Number.isFinite(x)&&x>=0&&x<=1)
 console.log(nx,ny,kind,frames,r.before.rms,r.after.rms)
 cases.push({nx,ny,h:s.h,dt:1/30,kind,rounds,frames,start,end:packed(s)})
}
for(let at of [0,10,40,120]){
 let s=F.make();s.init('split');let r=s.project(at)
 near(r.pre[24*48+23],24);near(r.pre[24*48+24],-24)
 console.log('projection',at,r.before.rms,r.after.rms,F.metrics(r.curl).rms)
}
for(let name of ['spot','eddy']){
 let s=F.make();s.init(name)
 let initial=F.metrics(s.smoke)
 for(let i=0;i<60;i++)s.step({advect:false,inject:false,dissipation:0,rounds:40})
 let m=F.metrics(s.smoke)
 console.log(name,m.mean/initial.mean,m.max)
 near(m.mean/initial.mean,name==='eddy'?.8652246526071588:1,1e-6)
}
let n=0
for(let rate of [60,120,240,480])for(let H of [.06,.102,.15])for(let K of [0,32,96]){
 let s=P.make({H,K}),r=0
 for(let i=0;i<rate;i++){
   for(let q of [s.state.ax,s.state.ay])near(q.reduce((n,x)=>x+n,0),0,1e-7)
   s.step(1/rate);n++
   for(let p of s.points){A.ok(Number.isFinite(p.rho+p.x+p.y));r=Math.max(p.rho,r)}
 }
}
console.log(n,'particle steps')
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(cases),{flag:'wx'})
