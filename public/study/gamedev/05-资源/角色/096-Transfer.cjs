// Node 18+. A low-res ellipsoid chart transfers normal vectors to face corners.
// Run next to Keeper.bytes. Writes a new mesh and refuses to overwrite a previous export.
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert")
const a=fs.readFileSync(path.join(__dirname,"Keeper.bytes")),b=Buffer.from(a)
const dst=path.join(__dirname,process.argv[2]||"096-Soft.bytes")
assert(dst.endsWith(".bytes") && path.dirname(dst)===__dirname && !fs.existsSync(dst))
const nv=a.readUInt32LE(0),ni=a.readUInt32LE(4)
assert(a.length===8+48*nv+4*ni)
let blend=Number(process.argv[3]??.83);assert(blend>=0&&blend<=1)
const size=[.62,.775,.594],ctr=[0,.365,.054]
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
const unit=v=>v.map(x=>x/Math.max(1e-10,Math.hypot(...v)))
const pi=Math.PI,N=22,M=18
function proxy(i,j){
  const a=(i/N-.5)*2*pi,b=(j/M-.5)*pi
  const n=[Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)]
  return unit(n.map((x,k)=>x/size[k]))
}
function transfer(p) {
  const s=unit(p.map((x,i)=>(x-ctr[i])/size[i]))
  // A radial correspondence to the parametric surface, not nearest Euclidean distance.
  const u=N*(.5+Math.atan2(s[0],s[2])/(2*pi)),v=M*(.5+Math.asin(Math.min(1,Math.max(-1,s[1])))/pi)
  const i=Math.min(N-1,Math.floor(u)),j=Math.min(M-1,Math.floor(v)),x=u-i,y=v-j
  let A,B,C,w
  if(x+y<=1){A=proxy(i,j);B=proxy(i+1,j);C=proxy(i,j+1);w=[1-x-y,x,y]}
  else {A=proxy(i+1,j+1);B=proxy(i,j+1);C=proxy(i+1,j);w=[x+y-1,1-x,1-y]}
  assert(Math.abs(w[0]+w[1]+w[2]-1)<1e-6)
  return unit(A.map((z,k)=>dot([z,B[k],C[k]],w)))
}
let count=0,skip=0,ang=[]
for(let k=0;k<nv;k++){
  let o=8+48*k,v=Array.from({length:12},(_,i)=>a.readFloatLE(o+4*i))
  let p=v.slice(0,3),n=v.slice(5,8)
  if(Math.round(v[8]*64)!==1||p[2]<=.16)continue
  let t=transfer(p)
  if(dot(n,t)<.12){skip++;continue}
  const r=Math.min(1,(p[2]-.16)/.25),weight=r*r*(3-2*r)*blend
  let out=unit(n.map((x,i)=>x*(1-weight)+t[i]*weight))
  assert(Math.abs(dot(out,out)-1)<1e-6 && dot(out,n)>0)
  ang.push(Math.acos(Math.min(1,dot(n,out)))*180/pi)
  out.forEach((x,j)=>b.writeFloatLE(x,o+20+j*4))
  count++
}
for(let i=0;i<a.length;i++)if(i<8||i>=8+48*nv||(i-8)%48<20||(i-8)%48>=32)assert(a[i]===b[i])
ang.sort((x,y)=>x-y)
console.log({nv,count,skip,median:ang[Math.floor(ang.length*.5)],p95:ang[Math.floor(ang.length*.95)],max:ang.at(-1)})
fs.writeFileSync(dst,b,{flag:"wx"})
