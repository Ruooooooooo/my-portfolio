const assert=require('node:assert/strict'),fs=require('node:fs')
const {Stage:s}=require('./Rules.cjs'),shop='B1_2N1'
let baseline=s.zero(),a=s.cook(baseline)
assert(a.ready&&a.report.new.length===112)
let edited=s.paint(baseline,shop,2),b=s.cook(edited,a)
assert(b.ready&&b.report.same.length===111&&b.report.changed[0]===shop)
for(let t of b.plans)assert.equal(t===a.cache.get(t.id).h,t.id!==shop)
let x=structuredClone(edited);x.town.desired=14
let c=s.cook(x,b)
assert.equal(c.report.removed.length,28);assert.equal(c.report.changed.length,84);assert.throws(()=>s.bake(c))
let y=s.paint(x,shop,2),d=s.cook(y,c)
assert.equal(d.report.same.length,83);assert(d.ready)
let e=structuredClone(y);e.town.bridges=5;let f=s.cook(e,d)
assert(f.ready&&f.report.same.length===84&&f.town.route.cost===260)
e.town.bridges=0;assert(!s.cook(e,d).ready)
assert.throws(()=>s.parse({...y,revision:'delta/2.0'}))
assert.throws(()=>s.parse({...y,edits:y.edits.concat(y.edits)}))
assert.throws(()=>s.parse({...y,style:{...y.style,pitch:'0.46'}}))
console.log(c.report.conflicts)
let state=b,count=0
for(let i=0;i<128;i++){
 let next=structuredClone(state.input),p=state.town.lots[i%state.town.lots.length]
 if(i%11===2)next.town.desired=7+i%11+Math.floor(i/11)%8
 else if(i%17===4)next.style.lod=1-next.style.lod
 else if(i%7===4)next.town.bridges=1+i%7
 else next=s.paint(next,p.id,i%4)
 state=s.cook(next,state)
 let cold=s.cook(next)
 assert.deepEqual(state.plans,cold.plans)
 assert.deepEqual(state.report.conflicts,cold.report.conflicts)
 assert.deepEqual(state.ready,cold.ready);count++
}
let m=s.mesh(b)
for(let h of m.houses){
 assert.equal(h.xyz.length,h.rgb.length*3);assert.equal(h.tri.length%3,0)
 assert(h.tri.every(t=>Number.isInteger(t)&&t<h.rgb.length&&t>=0))
 assert(h.xyz.every(Number.isFinite))
}
console.log(count,'warm vs cold,',m.houses.length,'houses',JSON.stringify(m).length,'chars')
if(process.argv[2]){
 let dir=process.argv[2];fs.mkdirSync(dir,{recursive:true})
 for(let [name,data]of [['Edit.json',edited],['Change.json',x],['Reviewed.json',y],['Delta.quay',m],['Buildings.json',s.bake(b)]])
  fs.writeFileSync(dir+'/'+name,JSON.stringify(data),{flag:'wx'})
}
