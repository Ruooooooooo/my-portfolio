const fs=require('node:fs'),path=require('node:path'),{fixFrame}=require('./Edge.cjs'),{COUNT}=require('../../physics.js')
const dir=process.argv[2]||'Run',A=require('node:assert/strict'),report=[]
for(let file of ['base','baseFix','baseEdge','tug','tugFix','tugEdge']){
 let src=fs.readFileSync(path.join(dir,file+'.bytes')),frames=[]
 A.equal(src.length,20+61*(COUNT*3+1)*4)
 for(let i=0,k=20;i<=60;i++){
   let yaw=src.readFloatLE(k);k+=4
   let p=Float32Array.from({length:COUNT*3},()=>{let n=src.readFloatLE(k);k+=4;A.ok(Number.isFinite(n));return n})
   frames.push({yaw,p})
 }
 let pt=0,center=0,mid=0,depth=0,worst=null
 for(let f=1;f<60;f++){
   let a=frames[f],b=frames[f+1],p=a.p.map((x,i)=>(x+b.p[i])/2)
   let points=[],r=fixFrame(p,(a.yaw+b.yaw)*.5,0,false,points)
   pt+=r.pt;center+=r.center;mid+=r.mid
   for(let h of points)if(h.depth>depth){depth=h.depth;worst={at:f+.5,...h}}
 }
 console.log(file,pt,center,mid,depth,worst?.at)
 report.push({file,pt,center,mid,depth,worst})
}
fs.writeFileSync(path.join(dir,'Between.json'),JSON.stringify(report,null,2),{flag:'wx'})
