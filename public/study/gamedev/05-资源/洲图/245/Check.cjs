'use strict'
const {ClockRiver:H,SedgeBend:T,ReedStops:U,Quay:Q,FarInk:I,DockDay:J}=require('./Rules.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
process.chdir(__dirname)
let out={},rows=[],legs=0
let q=JSON.parse(fs.readFileSync('All-Edges.json'))
const bad=new Set(q.blocked)
assert.equal(bad.size,1849)
for(let k=0;k<5;k++){
   let v=H.record(k),z=H.replay(v.settings,v.list)
   assert.equal(z.t,389)
   assert.equal(v.summary.who,[0,1,-1,0,0][k])
   assert.equal(v.summary.rang,[217,248,250,248,221][k])
   assert.deepEqual(H.summary(H.load(H.save(z))),v.summary)
   out[k]={...v,bill:z.bill,events:z.events.filter(m=>m.t<=z.t)}
   if(process.argv.includes('--write'))fs.writeFileSync('Route'+k+'.json',JSON.stringify(H.save(z),null,1))
   for(let frame of z.vs)for(let b of frame.actors)if(b.e){
      leg(b.i,b.e.to)
   }
}
function leg(i,j){
   let key=Math.min(i,j)*T.n+Math.max(i,j)
   assert(!bad.has(key),key)
   legs++
}
let anchors=[...H.land.keys()]
let plans=0,routed=0,changed=[]
for(let rain of [0,1])for(let start of [102,168]){
 let base=H.fresh({...H.fixed,rain,start})
 for(let i of anchors){
   for(let j of anchors){
      let z={...base,q:{...base.q,origin:i},i,seen:[i],history:[],notes:[]}
      let r=H.plan(z,j),expected=H.path(z,j)
      if(expected&&r&&expected.path.join()!==r.path.join())changed.push({start,rain,i,j,old:expected.time,now:r.delta,proposal:expected.path,actual:r.path})
      assert(r,i+' to '+j)
      for(let [n,to] of r.path.slice(1).entries()){
          leg(z.i,to)
          H.dispatch(z,to)
          assert.equal(z.t,r.times[n+1])
      }
      assert.equal(z.i,j);plans++
      if(r.reroute)routed++
   }
 }
}
for(let rain of [0,1])for(let n=0;n<=104;n++){
   let z=H.fresh({...H.fixed,start:215,rain})
   H.trip(z,H.H);z.t=248+n;z.v=z.vs[z.t]
   if(n===104)assert.throws(()=>H.dispatch(z,-1))
   else H.dispatch(z,-1)
   assert.equal(z.bill.who<0,n>0)
}
for(let list of [[H.H],[-1],[-4],[-7,H.M],[-2,-2],Array(800).fill(1)]){
   assert.throws(()=>H.replay(H.fixed,list))
}
let z=H.fresh()
H.play(z,['C',-9,'H',-1]);assert.equal(z.call,248)
let road=H.plan(z,H.C)
assert.equal(road.delta,35)
let edges=[]
for(let [from,to] of [[H.M,H.C],[H.C,H.H],[H.H,H.C],[H.M,H.H],[H.H,H.M]]){
 let r=H.plan({...z,i:from},to),ideal=T.route(I.a,from,to)
 edges.push({from:H.title(from),to:H.title(to),old:ideal.time,after:r.delta,metres:r.metres,
 enter:r.path.map(i=>T.xy(i)),
 contacts:ideal.path.slice(1).map((v,n)=>Math.min(ideal.path[n],v)*T.n+Math.max(ideal.path[n],v)).filter(k=>bad.has(k))})
}
let scene=Q.make({tide:1}),brush=scene.items.filter(q=>q.layer===3)
const sample=(i,r)=>brush.filter(q=>r<0||Math.max(Math.abs(q.tile%9-Math.floor(T.x(i)/8)),Math.abs(Math.floor(q.tile/9)-Math.floor(T.y(i)/8)))<=r)
const bytes=a=>a.reduce((n,q)=>n+156*q.faces.length,0)
let route=[...H.record(1).list],res=H.fresh()
let cells=[]
for(let i of [H.M,...route]){
 if(cells.length)H.dispatch(res,i)
 let area=sample(res.i,1),last=cells.at(-1)
 let inside=area.filter(q=>!last?.keys.includes(q.tile))
 let now=area.map(q=>q.tile)
 let gone=brush.filter(q=>last?.keys.includes(q.tile)&&!now.includes(q.tile))
 let m={i:res.i,where:H.title(res.i),minute:res.t,keys:now,enter:bytes(inside),out:bytes(gone),live:bytes(area)}
 assert.equal(m.live,(last?.live||0)+m.enter-m.out)
 cells.push(m)
}
let total={plans,reroutes:routed,changed:changed.length,legs,count:q.count,blocked:bad.size,reachable:q.keep,totalGrass:bytes(brush),cells:brush.length}
console.log(changed.slice(0,1),changed.sort((p,q)=>q.now-q.old-p.now+p.old)[0]);console.log(total,edges.map(x=>[x.from,x.to,x.old,x.after,x.contacts.length]))
console.log(cells.filter(v=>v.enter||v.out).map(r=>[r.where,r.minute,r.live,r.enter,r.out]))
if(process.argv.includes('--write'))fs.writeFileSync('Report.json',JSON.stringify({total,edges,cells,changed,out},null,1))
