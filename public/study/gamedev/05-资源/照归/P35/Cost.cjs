const {readFileSync}=require('node:fs'),{join}=require('node:path'),A=require('node:assert/strict')
const run=JSON.parse(readFileSync(join(__dirname,'Factorial.json'),'utf8'))
const median=v=>{
 let q=v.slice().sort((a,b)=>a-b),n=q.length
 return .5*(q[(n-1)>>1]+q[n>>1])
}
A.equal(run.length,4)
for(let pass of run){
 A.deepEqual(pass.map(item=>item.i).sort(),[0,1,2,3,4,5,6,7])
 for(let item of pass){
   A.equal(item.ms.length,21);A.equal(median(item.ms),item.p50)
   A.equal(item.p95,[...item.ms].sort((a,b)=>a-b)[19])
   A.equal(item.state,221);A.equal(item.bay,2)
   A.equal(item.frame.w,1920);A.equal(item.frame.h,1080)
   A.equal(item.frame.shadows,item.i&1?768:1792)
   A.equal(item.frame.reflections[0],item.i&2?480:960)
   A.equal(item.opts.compare,Number(!!(item.i&4)))
 }
}
for(let [bit,name] of [[1,'Shadow size'],[2,'Reflection size'],[4,'Shadow taps'],[7,'All']]){
 let diffs=run.flatMap(pass=>pass.filter(x=>!(x.i&bit)).map(x=>x.p50-pass.find(y=>y.i===(x.i|bit)).p50))
 console.log(name,'ms',median(diffs).toFixed(6),'positive',diffs.filter(x=>x>0).length,'of',diffs.length,'range',[Math.min(...diffs),Math.max(...diffs)])
}
