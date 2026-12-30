'use strict'
const {WharfGame:H,RainLock:R}=require('./Rules.cjs'),assert=require('node:assert/strict')
const objectives={
 '少按键':e=>1,
 '少走路':e=>e.k==='W'?9:0,
 '少转弯':e=>e.k==='S'?2:Number('AD'.includes(e.k)),
 '少用潮轮':e=>Number(e.k==='E'),
 '排演拍数':e=>(e.k==='W'?8:e.k==='E'?4:e.k==='S'?6:3)+(e.film?12:0)
}
function search(q,weight){
 let key=z=>R.key(z.s)+'/'+z.look
 let root=H.start(q),open=[{z:root,n:0}],cost=new Map([[key(root),0]])
 while(open.length){
   open.sort((a,b)=>a.n-b.n||a.z.seq.length-b.z.seq.length)
   let {z,n}=open.shift()
   if(cost.get(key(z))!==n)continue
   if(z.s.win)return {n,keys:z.seq,path:z.walk,meters:9*(z.trail.length-1),angles:z.turns,films:z.films.length}
   for(let k of 'WEDAS'){
     let v={...z,events:[],films:z.films.slice()}
     let e=H.step(v,k)
     if(e.tag==='block')continue
     let w=weight(e)
     assert.ok(Number.isFinite(w)&&w>=0)
     let m=n+w,id=key(v)
     if(m<(cost.get(id)??Infinity)){open.push({z:v,n:m});cost.set(id,m)}
   }
 }
 return null
}
function run(q=H.base){
 for(let [k,w] of Object.entries(objectives)){
    let r=search(q,w)
    if(!r)throw Error('无解')
    let v=H.run(r.keys,q)
    assert.ok(v.s.win&&v.events.reduce((s,e)=>s+w(e),0)===r.n)
    console.log(k,r)
 }
}
if(require.main===module)run()
module.exports={objectives,search,run}
