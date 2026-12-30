const q=require('./Rules.cjs'),assert=require('node:assert/strict')
for(let opt of [{steps:0},{dry:false},{wet:false},{},{steps:64},{seed:9,steps:90,rain:.05,angle:12}]){
 let a=q.run(opt),b=q.budget(a)
 console.log(JSON.stringify(opt),JSON.stringify(Object.fromEntries(Object.entries(b).map(([k,v])=>[k,+v.toFixed(8)]))))
 assert(Math.abs(b.solidError)<1e-5 && Math.abs(b.waterError)<1e-5)
}
let a=q.run({}),dt=new DataView(q.raw(a)),err=0
for(let i=0;i<q.L;i++)err=Math.max(err,Math.abs(a.h[i]-dt.getUint16(i*2,true)/65535*80))
assert(err<=40/65535)
let m=q.obj(a).split('\n');assert.equal(m.filter(l=>l.startsWith('f ')).length,32768)
console.log('raw',dt.byteLength,err,'max error; faces 32768, sample',q.read(a,64,64))
let flat=q.create();flat.h.fill(12);flat.base.fill(11);flat.mask.fill(1);flat.river.fill(0)
for(let i=0;i<20;i++)q.tick(flat)
assert(flat.h.every(h=>h===12));assert(flat.flow.every(v=>v===0))
let closed=q.create();for(let i=0;i<20;i++)q.tick(closed,{wet:false,dry:false});assert.deepEqual(closed.h,closed.initial)
console.log('Stationary baselines passed')
