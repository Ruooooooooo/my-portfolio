'use strict'
const M=require('./QC.cjs'),{publish,Foundry}=require('./Release.cjs'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const load=f=>M.read(M.parse(fs.readFileSync(path.join(__dirname,f),'utf8'),1800000))
const A=load('Original.json'),B=load('Art/Clouds.json'),C=load('Art/Shift.json')
assert.deepEqual(A,load('Art/Roundtrip.json'))
assert.equal(M.audit(A).valid,true)
const a=Foundry.report(B,A,false)
assert.equal(a.release,true)
assert.deepEqual(a.faces,[832,992])
assert.deepEqual(a.parts.map(p=>p.checks),[15,15])
assert.deepEqual(M.audit(C).errors.map(e=>e.type).sort(),['pivot','seat'])
let trials=[]
function bad(type,fn){
  let q=M.clone(B)
  fn(q.parts[1],q)
  if(type==='schema')assert.throws(()=>M.audit(q))
  else {
    let r=M.audit(q)
    assert.equal(r.valid,false)
    assert.ok(r.errors.some(e=>e.type===type),type+' failed')
    assert.throws(()=>Foundry.fit(q,'__MIRA_ASSET__',true))
  }
  trials.push(type)
}
function remap(p,from,to){for(let i=3;i<p.tri.length;i+=4)if(p.tri[i]===from)p.tri[i]=to}
bad('mark',p=>remap(p,8,1))
bad('beam',p=>remap(p,4,7))
bad('beam',p=>{for(let j=0;j<p.tri.length;j+=4)
  if(p.tri[j+3]===4)[p.tri[j+1],p.tri[j+2]]=[p.tri[j+2],p.tri[j+1]]})
bad('trim',p=>remap(p,6,1))
bad('wrong',(p,q)=>remap(q.parts[0],2,8))
bad('area',p=>p.tri[1]=p.tri[0])
bad('budget',p=>{while(p.tri.length<2301*4)p.tri.push(...p.tri.slice(0,4))})
bad('sweep',p=>p.xyz[3*p.tri[0]]=900)
bad('low',p=>{const j=p.tri.findIndex((v,k)=>k%4===3&&v===8);p.xyz[p.tri[j-3]*3+1]=1450})
bad('schema',p=>p.tri[3]=12)
bad('schema',p=>p.tri[0]=-1)
bad('schema',p=>p.tri[1]=p.xyz.length/3)
bad('schema',p=>p.xyz[0]=.01)
bad('schema',(p,q)=>q.colors[0]='navy')
bad('schema',(p,q)=>q.parts.reverse())
bad('schema',(p,q)=>q.extra={})
for(const raw of ['{"v":2,"\\u0076":1}','{"v":3e1}','[3.01]','['.repeat(27)+']'.repeat(27)])assert.throws(()=>M.parse(raw))
let old=M.clone(B);old.colors[8]='#586062'
assert.equal(Foundry.report(old,A).release,false)
assert.equal(Foundry.report(old,A,true).release,true)
assert.throws(()=>Foundry.fit(old,'__MIRA_ASSET__ __MIRA_ASSET__',true))
assert.throws(()=>Foundry.fit(old,'__MIRA_ASSET__',false))
const map={seals:[1]},items=['house','Mirror0','Mirror1'].map(name=>({name}))
M.install(B,items,map)
assert.equal(items[0].faces,undefined)
assert.deepEqual(items.slice(1).map(n=>n.faces.length),[1464,1768])
for(let [ix,it] of items.slice(1).entries()){
 let p=B.parts[ix]
 for(let j=0;j<p.tri.length/4;j++){
    let row=it.faces[j],slot=p.tri[4*j+3]
    for(let d=0;d<9;d++){
       let idx=p.tri[4*j+Math.floor(d/3)]
       assert.equal(Math.round(row[d]*1000),p.xyz[3*idx+d%3])
    }
    assert.equal(row[9],B.colors[slot]);assert.equal(row[10],slot>=4&&slot<=6?10+ix:[3,8,9].includes(slot)?3:0)
 }
}
// 故意让第三个包失败，完整的前两份不应改变。
if(process.argv[2]){
 const dest=path.resolve(process.argv[2]),dir=f=>path.join(dest,f)
 fs.mkdirSync(dest)
 const show=folder=>['Game.html','MirrorPair.mira','Report.json','READY.txt'].map(f=>fs.readFileSync(path.join(folder,f),'utf8'))
 publish(path.join(__dirname,'Original.json'),dir('Old'))
 publish(path.join(__dirname,'Art/Clouds.json'),dir('Candidate'))
 const before=[show(dir('Old')),show(dir('Candidate'))]
 assert.throws(()=>publish(path.join(__dirname,'Art/Shift.json'),dir('Bad')))
 assert.equal(fs.existsSync(dir('Bad')),false)
 assert.throws(()=>publish(path.join(__dirname,'Original.json'),dir('Candidate')))
 assert.deepEqual([show(dir('Old')),show(dir('Candidate'))],before)
 assert.deepEqual(JSON.parse(before[0][1]),A)
 assert.deepEqual(JSON.parse(before[1][1]),B)
 assert.deepEqual(JSON.parse(before[1][2]),a)
}
console.log({positive:a.parts.map(p=>[p.id,p.points,p.faces,p.radius]),coordAndSlotFaces:3232,malformed:trials.length+4,shift:'pivot seat',review:'ok'})
