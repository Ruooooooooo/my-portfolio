const assert=require('node:assert/strict'),{ReturnLight:H,LightRun:R,Kite:K}=require('./River.js')
let ensure=assert.ok,details=[],a=H.blank(),z=H.blank()
for(let [index,c] of H.bays.entries()){
 let r=H.table(c)
 assert.deepEqual([r.total,r.count,r.bonus,r.best.path.length,r.plus.path.length],[[4,1,1,1,1],[32,8,4,2,3],[256,8,6,4,6]][index])
 const s=new Set(),checks=[]
 for(let i=0;i<2**c.gears.length;i++){
    let path=c.gears.map((_,j)=>j).filter(j=>H.bit(i,j)),state=H.state(c,path)
    ensure(!s.has(state));s.add(state)
    const t=H.cast(c,state)
    for(let [j,id] of t.hits.entries()){
       let d=K.norm(K.sub(t.pts[j+1],t.pts[j])),n=K.norm([1,H.bit(state,id)?-1:1]),e=K.sub(d,K.mul(n,2*K.dot(d,n)))
       let o=K.norm(K.sub(t.pts[j+2],t.pts[j+1]))
       ensure(Math.hypot(...K.sub(o,e))<1e-6)
    }
    let m=H.table(c,state)
    ensure(m.plus&&m.best)
    let out=H.cast(c,H.state({...c,state},m.plus.path))
    ensure(out.seal&&out.reach)
    checks.push({state,toLight:m.best.path.length,toBird:m.plus.path.length})
 }
 for(let j=0;j<c.gears.length;j++)assert.equal(H.state(c,[j,j]),c.state)
 for(let aspect of [.93,1,1.31,1.47,1.78,1.94,2.13]){
    let camera=R.view(c,aspect,1)
    for(let j=0;j<c.nodes.length;j++){
       let p=K.add(H.point(c,j),[0,1,0]),[u,v]=K.project(camera,p,aspect)
       ensure(u>.04&&u<.96&&v>.04&&v<.96)
       assert.equal(R.nearestUV(c,camera,u,v,aspect),j)
       let q=R.ground(camera,u,v,aspect)
       ensure(Math.hypot(...K.sub(p,q))<1e-6)
    }
 }
 for(let k of r.plus.path)a=H.act(a,k)
 for(let k of r.best.path)z=H.act(z,k)
 let b=H.summary(a)
 for(let f=0;f<=100;f++){
    let g=R.scene(b,f*.1,16/9,{out:f/100,sink:1,sail:f/100})
    let tip=K.pt(g.beats.PilotHead,[.61,.002,0])
    let beam=K.pt(g.beats.Grip,[.132,0,0])
    ensure(Math.hypot(...K.sub(tip,beam))<.0001)
    let p=K.pt(g.beats.Lamp,[0,-.426,0])
    ensure(Math.hypot(...K.sub(p,g.light))<1e-6)
 }
 if(index<2){a=H.act(a,'next');z=H.act(z,'next')}
 details.push({name:c.name,...r,checks})
 console.log(c.name,r.total,'orientations',r.count,'lit',r.bonus,'with seal')
}
assert.equal(H.summary(a).total,10)
assert.equal(H.summary(z).total,7)
assert.equal(H.summary(a).score,3)
assert.equal(H.summary(z).score,1)
assert.throws(()=>H.read({v:a.v,pages:[[],[]]}))
assert.throws(()=>H.read({...a,medal:true}))
assert.throws(()=>H.read({...a,pages:[[9]]}))
if(process.argv[2]){
 const p=require('node:path'),fs=require('node:fs'),dir=process.argv[2]
 fs.mkdirSync(dir,{recursive:true})
 for(const [k,v] of Object.entries({Ten:a,Seven:z,Solutions:details}))fs.writeFileSync(p.join(dir,k+'.json'),JSON.stringify(v,null,1))
}
