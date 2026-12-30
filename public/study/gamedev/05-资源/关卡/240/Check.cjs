'use strict'
const {TidalLane:L,RainLock:R,WharfGame:H,LaneArt:U,Quay:Q}=require('./Rules.cjs')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const q=H.base,{sub,cross,dot}=Q
function ray(p,v,f){
 let a=f.slice(0,3),e=sub(f.slice(3,6),a),g=sub(f.slice(6,9),a),h=cross(v,g),det=dot(e,h)
 if(Math.abs(det)<1e-9)return false
 let s=sub(p,a),u=dot(s,h)/det
 if(u< -1e-6||u>1.000001)return false
 let r=cross(s,e),w=dot(v,r)/det
 if(w< -1e-6||u+w>1.000001)return false
 let t=dot(g,r)/det
 return t>0&&t<1
}
function geometry(board=q){
 let rows=[],d=H.district(board)
 for(let stage of [0,2])for(let water of [0,1]){
   let scene=U.make(board,water,stage)
   let hit=(p,v)=>scene.items.find(j=>j.faces.some(f=>ray(p,v,f)))?.name||''
   assert.equal(scene.items[0].faces[0][1],water?-.18:-.75)
   for(let e of d.t.edges){
     let [x,z]=L.pos(e.a),[a,b]=L.pos(e.b),u=(x+a)*.5,w=(z+b)*.5
     let pass=R.enabled(e,water),flow=e.k==='drift'
     let floor=hit([u,.23,w],[0,-.355,0])
     let waist=hit([x,.53,z],[a-x,0,b-z])
     let eye=hit([x,1.57,z],[a-x,0,b-z])
     let crosses=[]
     for(let h of [.38,1.16,1.76]){
       for(let shift of [-.31,0,.31]){
         let sx=x+shift*(b-z)/9,sz=z-shift*(a-x)/9
         let c=hit([sx,h,sz],[a-x,0,b-z]);if(c)crosses.push(c)
       }
     }
     if(pass){
        if(!flow)assert.ok(floor,e.id+' 缺桥面')
        assert.equal(waist,'',e.id+' 腰部遮挡 '+waist)
        assert.equal(eye,'',e.id+' 眼高遮挡 '+eye)
        assert.equal(crosses.length,0,e.id+' 通道遮挡 '+crosses.join('/'))
     }else{
        assert.ok(waist,e.id+' 少了栏杆')
        assert.equal(floor,'',e.id+' 多出桥面')
     }
     rows.push({stage,water,edge:e.id,pass,flow,waist,eye,floor,samples:crosses.length})
   }
 }
 return rows
}
function proof(board=q){
 let r=R.scan(board),states=0,valid=0,blocked=0,chosen=0
 assert.equal(r.bad,0)
 for(let [key,b] of r.store){
   let z=H.tour(b.seq,board)
   assert.equal(R.key(z.s),key);assert.deepEqual(H.load(H.save(z),board),z)
   if(z.s.win){states++;continue}
   for(let i=0;i<4;i++){
     let suffix=['','D','S','A'][(i-z.look+4)%4]
     let view=H.run(z.seq+suffix,board);states++
     let route=R.scan(board,view.s).path,keys=H.keysFor(view,route)
     assert.ok(H.run(view.seq+keys,board).s.win)
     if(H.guide(view))chosen++
     for(let k of ['E','W']){
       let trial=H.run(view.seq,board),u=H.way(trial),action=k==='E'?'+':u.to
       let m=R.moves(trial.d.t,trial.s).find(j=>j.id===action)
       let e=H.step(trial,k)
       if(m){valid++;assert.deepEqual(trial.s,m.to);assert.ok(e.id)}
       else {blocked++;assert.deepEqual(view.s,trial.s);assert.equal(e.tag,'block')}
       if(k==='W')assert.equal(!!m,u.pass)
     }
   }
 }
 return {states,valid,blocked,chosen,logical:r.states}
}
function test(){
 const paths=['BFGF+JKOPO+NMNJIE','BF+JKOPO+NMNJIEFGFE','BFGFEIJNO+PO+NMNJIE']
 let summary=[]
 for(let p of paths){
  let z=H.tour(p);assert.ok(z.s.win)
  let s=H.summary(z)
  for(let i=0;i<=z.seq.length;i++){
    let a=H.run(z.seq.slice(0,i)),b=H.load(H.save(a))
    for(let k of z.seq.slice(i))H.step(b,k)
    assert.deepEqual(b,z)
  }
  for(let e of z.films){
    let a=H.run(z.seq.slice(0,e.n))
    for(let t of [0,.5,1])assert.ok(U.shot(a,e,t).every(Number.isFinite))
  }
  summary.push(s)
 }
 let err={...q,low:q.low.filter(k=>k!=='EF')}
 assert.throws(()=>H.start(err));assert.throws(()=>H.run('WWW+'))
 assert.throws(()=>H.load({...H.save(H.start()),board:err}))
 assert.throws(()=>H.load({...H.save(H.start()),keys:summary[0].path}))
 let geo=geometry(),report={runs:summary,proof:proof(),geo}
 console.log(report.proof,geo.length)
 if(process.argv.includes('--out'))fs.writeFileSync(path.join(__dirname,'Audit.json'),JSON.stringify(report,null,2))
}
if(require.main===module)test()
module.exports={geometry,proof,ray}
