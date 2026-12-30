const C=require('../../physics.js'),fs=require('node:fs'),path=require('node:path')
const {W,H,rx,rz,COUNT,rest}=C,A=require('node:assert/strict')
function fixFrame(p,yaw,passes=2,includeEdge=false,signals=null){
 const cs=Math.cos(yaw),sn=Math.sin(yaw)
 let largest=0
 function probe(ids,apply){
   let X=0,Y=0,Z=0,free=0
   for(let i of ids){
     X+=p[i*3];Y+=p[i*3+1];Z+=p[i*3+2]
     if(i>=W)free++
   }
   let n=ids.length,q=Math.floor(1000*Y/n)
   if(q<0||q>2380)return 0
   let x=(X*cs-Z*sn)/n,z=(X*sn+Z*cs)/n,r=Math.hypot(x/rx[q],z/rz[q])
   if(r>=1-1e-7)return 0
   let dx=r<=1e-7?-x:x*(1/r-1),dz=r<=1e-7?rz[q]-z:z*(1/r-1)
   if(free&&apply)for(let i of ids)if(i>=W){
      let u=n/free*1.001
      p[i*3]+=u*(cs*dx+sn*dz);p[i*3+2]+=u*(-sn*dx+cs*dz)
   }
   let depth=Math.hypot(dx,dz)
   if(signals&&!apply&&depth>1e-6)signals.push({p:[X/n,Y/n,Z/n],kind:n,indices:ids,depth})
   return depth
 }
 let max=0,center=0,pt=0,mid=0,midMax=0,peak=0
 function edge(a,b){
   let val=probe([a,b],false)
   if(val>1e-6){mid++;midMax=Math.max(midMax,val)}
   function len(p){return Math.hypot(p[3*a]-p[3*b],p[3*a+1]-p[3*b+1],p[3*a+2]-p[3*b+2])}
   peak=Math.max(peak,len(p)/len(rest)-1)
 }
 for(let j=0;j<=passes;j++){
   let work=j<passes
   for(let i=W+1;i<COUNT;i++)if(i%W){
     for(let nodes of [[i-W-1,i-1,i-W],[i-W,i-1,i]]){
       let x=probe(nodes,work)
       if(!work&&x>1e-6){center++;max=Math.max(max,x)}
     }
   }
   if(includeEdge&&work)for(let i=0;i<COUNT;i++){
      if(i>=W)probe([i,i-W],true)
      if(i%W)probe([i,i-1],true)
      if(i>=W&&i%W)probe([i-1,i-W],true)
   }
   for(let i=W;i<COUNT;i++){
     let x=probe([i],work)
     if(!work&&x>1e-6)pt++
   }
 }
 for(let i=0;i<COUNT;i++){if(i>=W)edge(i,i-W);if(i%W)edge(i,i-1)}
 return {pt,center,max,mid,midMax,peak}
}
function run(raw,passes,includeEdge=false){
 const B=Buffer.from(raw)
 A.equal(B.toString('ascii',0,4),'TC21');A.equal(B.readUInt32LE(4),W);A.equal(B.readUInt32LE(8),H);A.equal(B.readUInt32LE(12),61);A.equal(B.readUInt32LE(16),30)
 let offset=20,sum={pt:0,center:0,max:0,mid:0,midMax:0,peak:0,shift:0}
 for(let f=0;f<61;f++){
   let yaw=B.readFloatLE(offset);offset+=4
   let p=Float32Array.from({length:COUNT*3},(_,i)=>B.readFloatLE(offset+4*i)),old=p.slice()
   if(f>0){
     let r=fixFrame(p,yaw,passes,includeEdge)
     for(let k of ['pt','center','mid'])sum[k]+=r[k]
     for(let k of ['max','midMax','peak'])sum[k]=Math.max(sum[k],r[k])
   }
   for(let k=0;k<p.length;k+=3){
     if(k<W*3)A.deepEqual(p.slice(k,k+3),old.slice(k,k+3))
     sum.shift=Math.max(sum.shift,Math.hypot(p[k]-old[k],p[k+1]-old[k+1],p[k+2]-old[k+2]))
     for(let n=0;n<3;n++)B.writeFloatLE(p[k+n],offset+(k+n)*4)
   }
   offset+=COUNT*12
 }
 A.equal(offset,B.length)
 return {sum,B}
}
if(typeof module!=='undefined'&&require.main===module){
 let dir=process.argv[2]||'Run',reports=[]
 for(let k of ['base','tug']){
   let raw=fs.readFileSync(path.join(dir,k+'.bytes'))
   for(let j of [0,1,2,3,6]){
     let {sum,B}=run(raw,j,true);console.log(k,j,sum.center,sum.max,sum.mid,sum.peak,sum.shift)
     reports.push({name:k,passes:j,...sum})
     if(j===3)fs.writeFileSync(path.join(dir,k+'Edge.bytes'),B,{flag:'wx'})
   }
 }
 fs.writeFileSync(path.join(dir,'Edge.json'),JSON.stringify(reports,null,2),{flag:'wx'})
}
module.exports={fixFrame,run}
