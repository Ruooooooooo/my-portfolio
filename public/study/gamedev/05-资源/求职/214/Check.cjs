const a=require('node:assert/strict'),fs=require('node:fs'),{Hoist:H,Quay}=require('./Rules.cjs')
const s=JSON.parse(fs.readFileSync(__dirname+'/Search.json','utf8')),cfg=s.pick
let pass=[]
for(let q of s.all){
 a.equal(q.minGap,Math.min(...q.rows.map(v=>v.gap)))
 a.equal(q.retain,Math.min(...q.rows.map(v=>v.retain)))
 if(q.retain>=.97)pass.push(q)
}
a.equal(s.all.length,48)
a.equal(pass.length,30)
a.equal(cfg.minGap,Math.max(...pass.map(q=>q.minGap)))
a.equal(s.verified.length,5)
let gpu=JSON.parse(fs.readFileSync(__dirname+'/Device.json','utf8'))
for(let i=0;i<3;i++)a.equal(gpu.median[i],gpu.rows.map(v=>v[i]).sort((x,y)=>x-y)[7])
for(let v of s.verified)a.equal(v.row.gap,v.row.wheel.median-v.row.plate.median)
for(let key of Object.keys(H.presets))for(let x of Object.values(H.params(H.presets[key])))if(Array.isArray(x))a.ok(x.every(Number.isFinite))
let scene=Quay.make({oil:[cfg.pos,cfg.height,4.92]})
a.equal(scene.count,15404)
console.log('accepted',pass.length,'min gap',cfg.minGap,'verified',s.verified.map(v=>v.row.gap),gpu.median)
