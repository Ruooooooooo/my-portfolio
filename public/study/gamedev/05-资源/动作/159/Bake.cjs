const C=require('../../physics.js'),A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {Cloth,W,H,COUNT,rest,turn,rx,rz}=C
const length=(p,i,j)=>Math.hypot(p[3*i]-p[3*j],p[3*i+1]-p[3*j+1],p[3*i+2]-p[3*j+2])
const edges=[],faces=[]
for(let i=0;i<COUNT;i++){
 if(i>=W)edges.push([i,i-W,length(rest,i,i-W)])
 if(i%W)edges.push([i,i-1,length(rest,i,i-1)])
 if(i%W&&i>=W)faces.push([i-W-1,i-1,i-W],[i-W,i-1,i])
}
function run({rate=120,rounds=5,wind=0,tether=true,collision=true,grab=false}={},save=false){
 let h=1/rate,c=new Cloth();c.iterations=rounds;c.tether=tether;c.collision=collision
 let snapshots=[],numbers=[],worst={strain:-1},peakAtSample=0,sum=0,anchor=0,inner=0,maxPen=0,triangleIn=0,maxCenter=0
 let yawHistory=[],gripped=null
 let T=COUNT-W+14
 function snap(){if(save){snapshots.push(Float32Array.from(c.p));yawHistory.push(c.yaw)}}
 snap()
 for(let step=1;step<=rate*2;step++){
   let t=step*h,yaw=turn(t)
   if(grab&&t>=.5&&t<1){
     if(!c.grab){let target=c.begin(T);gripped=[target.x,target.y,target.z]}
     let u=(t-.50)/.5
     c.grab.x=gripped[0]+.32*Math.sin(u*Math.PI);c.grab.y=gripped[1]+.33*u;c.grab.z=gripped[2]+.19*u
   }
   if(t>=1)c.release()
   c.step(h,yaw,wind)
   let p=c.p,co=Math.cos(yaw),si=Math.sin(yaw)
   let stat=c.stats();A.ok(Number.isFinite(stat.mean))
   if(stat.peak>worst.strain){
     for(let [i,j,L]of edges){
       let strain=length(p,i,j)/L-1
       if(strain>worst.strain)worst={step,t,i,j,strain}
     }
   }
   for(let k=0;k<W*3;k+=3)anchor=Math.max(anchor,Math.abs(p[k]-co*rest[k]-si*rest[k+2]),Math.abs(p[k+1]-rest[k+1]),Math.abs(p[k+2]-co*rest[k+2]+si*rest[k]))
   if(step%(rate/30)!==0)continue
   function inside(X,y,Z){
     let n=Math.floor(y*1000)
     if(n<0||n>2380)return 0
     let x=X*co-Z*si,z=X*si+Z*co,q=Math.hypot(x/rx[n],z/rz[n])
     if(q>=1-1e-7)return 0
     return q<1e-10?rz[n]:Math.hypot(x,z)*(1/q-1)
   }
   let count=0,center=0
   for(let i=W*3;i<COUNT*3;i+=3){
      let r=inside(p[i],p[i+1],p[i+2]);if(r>0){count++;maxPen=Math.max(maxPen,r)}
   }
   for(let [a,b,d]of faces){
      function centroid(j){return (p[3*a+j]+p[3*b+j]+p[3*d+j])/3}
      let r=inside(centroid(0),centroid(1),centroid(2));if(r>0){center++;maxCenter=Math.max(maxCenter,r)}
   }
   inner+=count;triangleIn+=center
   peakAtSample=Math.max(peakAtSample,stat.peak);sum+=stat.mean
   numbers.push({t,yaw,peak:stat.peak,mean:stat.mean,count,center,tip:p[3*T]})
   snap()
 }
 let summary={rate,rounds,wind,tether,collision,grab,visits:rate*rounds*2*C.nc,mean:sum/60,peakAtSample,worst,anchor,inner,maxPen,triangleIn,maxCenter}
 return {summary,numbers,snapshots,yawHistory,faces}
}
function save(dir){
 fs.mkdirSync(dir)
 const put=(s,file)=>fs.writeFileSync(path.join(dir,s),file,{flag:'wx'})
 let stats=[]
 for(let [name,opts] of Object.entries({slow:{rate:30},medium:{rate:60},base:{},more:{rate:30,rounds:20},noLeash:{tether:false},inside:{collision:false},wind:{wind:.8},tug:{wind:.8,grab:true}})){
   let {summary:q,numbers:series,snapshots,yawHistory}=run(opts,name==='base'||name==='tug')
   stats.push({name,...q});A.ok(q.anchor<1e-12)
   if(q.collision)A.equal(q.inner,0)
   console.log(name,[q.mean,q.peakAtSample,q.worst.strain,q.maxPen,q.maxCenter].map(x=>x.toFixed(5)).join(' '),q.worst.step,q.worst.i,q.worst.j,q.inner,q.triangleIn)
   put(name+'.csv',[Object.keys(series[0]).join(','),...series.map(t=>Object.values(t).join(','))].join('\n'))
   if(snapshots.length){
     let raw=Buffer.alloc(20+snapshots.length*(3*COUNT+1)*4);raw.write('TC21')
     ;[W,H,snapshots.length,30].forEach((a,i)=>raw.writeUInt32LE(a,4+i*4))
     let at=20
     snapshots.forEach((v,f)=>{raw.writeFloatLE(yawHistory[f],at);at+=4;for(let q of v){raw.writeFloatLE(q,at);at+=4}})
     A.equal(at,raw.length);A.equal(snapshots.length,61);put(name+'.bytes',raw)
     let p=snapshots[18],lines=['# Tide motion. Frame 18. Y up. Meters.']
     for(let i=0;i<p.length;i+=3)lines.push('v '+p[i]+' '+p[i+1]+' '+p[i+2])
     for(let i=0;i<COUNT;i++)lines.push('vt '+(i%W)/(W-1)+' '+(1-Math.floor(i/W)/(H-1)))
     for(let f of faces)lines.push('f '+f.map(i=>(i+1)+'/'+(i+1)).join(' '))
     put(name+'18.obj',lines.join('\n')+'\n')
   }
 }
 put('Summary.json',JSON.stringify(stats,null,2))
}
module.exports={run}
if(require.main===module)save(process.argv[2]||'Run')
