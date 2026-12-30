const F=require('./Rules.cjs'),A=require('node:assert/strict'),fs=require('node:fs')
let n=0
for(let i=0;i<3;i++)for(let trim of [false,true])for(let f=0;f<85;f++){
 let d=F.emit({...F.init,f,trim,tier:i},F.shot(1))
 A.ok(d.data.every(Number.isFinite)&&d.data.length%30===0)
 if(f===84)for(let k of ['ribbon','echo','core','ring','sparks'])A.equal(d.objects[k],0)
 n++
}
for(let last=-1;last<=72;last++)for(let block=1;block<20;block++){
 let events=[]
 for(let i=-1;i<84;i+=block)events.push(...F.advance(i,Math.min(84,i+block),last))
 A.equal(events.length,last<0||last>32?1:0)
}
for(let k of require('./Proof.json')){
 let d=F.emit(k.r.p,F.shot(k.r.p.shot))
 A.equal(d.data.length*4,k.r.upload);A.deepEqual(d.objects,k.r.objects)
 for(let a of [k.r.full,k.r.use]){
   A.equal(a.hist.reduce((s,v)=>s+v,0),a.area)
   A.equal(a.hist.reduce((s,v,i)=>s+v*i,0),a.lower)
 }
}
console.log(n,'3 tiers * 2 meshes * 85 ticks, presentations, and 45 readbacks')
