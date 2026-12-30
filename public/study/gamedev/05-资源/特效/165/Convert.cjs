'use strict'
// Node 18+. Usage: node Convert.cjs baseFix.bytes NewFolder
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const png=require('./png.cjs'),{PortFlow}=require('./Flow.cjs')
if(process.argv.length!==4)throw Error('node Convert.cjs baseFix.bytes NewFolder')
const out=path.resolve(process.argv[3]),input=fs.readFileSync(process.argv[2])
if(input.subarray(0,4).toString()!=='TC21')throw Error('file header')
const [cols,rows,frames,fps]=[4,8,12,16].map(k=>input.readUInt32LE(k))
if(cols!==29||rows!==35||frames!==61||fps!==30)throw Error('use original 29 by 35 TC21 cache')
const n=cols*rows
if(input.length!==20+frames*(1+n*3)*4)throw Error('cache length')
let address=20
function next(){
 let v=input.readFloatLE(address);address+=4
 if(!Number.isFinite(v)||Math.abs(v)>25)throw Error('range')
 return v
}
let yaw=[],X=[],min=[Infinity,Infinity,Infinity],max=min.map(q=>-q)
for(let f=0;f<frames;f++){
 yaw.push(next())
 for(let i=0;i<n;i++)for(let j=0;j<3;j++){
   let x=next();X.push(x);min[j]=Math.min(x,min[j]);max[j]=Math.max(x,max[j])
 }
}
let span=max.map((v,j)=>v-min[j]||1)
assert.ok(n===1015&&X.length===frames*n*3)
let q8=new Uint8Array(X.length),qhi=new Uint8Array(X.length),qlo=new Uint8Array(X.length)
for(let i=0;i<X.length;i++){
 let u=(X[i]-min[i%3])/span[i%3]
 let q16=Math.round(u*65535);q8[i]=Math.round(255*u);qhi[i]=q16>>8;qlo[i]=q16&255
}
function sample(i,mode){
 let c=i%3
 let u=mode==='8'?q8[i]/255:(qhi[i]*256+qlo[i])/65535
 return min[c]+span[c]*u
}
function errors(mode,stride=1,offset=0){
 let all=[],sum=0,peak=-1,worst=-1
 for(let k=0;k<n*frames;k++){
   let f=Math.floor(k/n),x=(k%n+offset)%n
   let a=Math.floor(f/stride)*stride,b=Math.min(frames-1,a+stride),u=a===b?0:(f-a)/(b-a)
   let e=0
   for(let j=0;j<3;j++){
    let va=sample((a*n+x)*3+j,mode),vb=sample((b*n+x)*3+j,mode)
    let y=va+(vb-va)*u
    e+=(X[k*3+j]-y)**2
   }
   sum+=e;let mm=Math.sqrt(e)*1000
   all.push(mm);if(mm>peak){peak=mm;worst=k}
 }
 all.sort((a,b)=>a-b)
 return {mode,stride,offset,n:all.length,rmsMM:Math.sqrt(sum/all.length)*1000,
  p95MM:all[Math.ceil(all.length*.95)-1],maxMM:peak,worstFrame:Math.floor(worst/n),worstVertex:worst%n}
}
const reports=[errors('8'),errors('16'),errors('16',2),errors('16',1,1)]
for(let i of [0,1])assert.ok(reports[i].maxMM<=500*Math.hypot(...span)/[255,65535][i]+1e-7)
fs.mkdirSync(out)
function save(name,w,h,data){
 png(path.join(out,name),w,h,(x,y)=>{let j=(x+w*y)*3;return [data[j],data[j+1],data[j+2],255]})
}
save('P8.png',n,frames,q8);save('High.png',n,frames,qhi);save('Low.png',n,frames,qlo)
// Bake density rather than gamma-encoded smoke colour. Two copied edge texels per side.
let F=PortFlow.make(),sheets=[],dim=48,side=52,num=8
for(let f=0;f<61;f++){
 if(f>0)F.step()
 sheets.push(Float32Array.from(F.smoke))
}
let clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),byte=v=>Math.round(255*clamp(v,0,1))
function atlas(name,last,fn){
 png(path.join(out,name),num*side,num*side,(x,y)=>{
  let k=Math.min(last,Math.floor(y/side)*num+Math.floor(x/side))
  let i=clamp(x%side-2,0,47),j=clamp(y%side-2,0,47)
  let r=byte(fn(k,i,j));return [r,r,r,255]
 })
}
atlas('Smoke.png',60,(t,i,j)=>sheets[t][i+j*48])
// Teaching approximation only: revolve a 2D density around Y. Not a 3D fluid simulation.
let slice=new Float32Array(dim**3),nonzero=0
for(let k=0;k<dim;k++)for(let j=0;j<dim;j++)for(let i=0;i<dim;i++){
 let r=Math.hypot(k-23.5,i-23.5),y=j*48
 let a=clamp(Math.floor(23.5+r),0,47),b=47-a
 let v=r<23.5?.5*(sheets[45][a+y]+sheets[45][b+y]):0
 slice[k*2304+j*48+i]=v
 if(byte(v)>0)nonzero++
}
atlas('Volume.png',47,(k,i,j)=>slice[k*2304+j*48+i])
const manifest={version:1,units:'metre',cols,rows,frames,fps,min,max,span,vertexCount:n,firstFrame:'bottom',yawRadians:yaw,reports,
 vatBytes:n*frames*8,atlas:{num,side,content:48,border:2,firstTile:'bottom left',last:60,channels:'density copied into RGB',volumeSlices:48,nonzero}}
fs.writeFileSync(path.join(out,'Manifest.json'),JSON.stringify(manifest,null,2))
console.log(JSON.stringify({min,max,span,reports,nonzero},null,1))
