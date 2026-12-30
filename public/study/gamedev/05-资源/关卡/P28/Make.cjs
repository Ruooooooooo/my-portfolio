'use strict'
// node Make.cjs Design [map.json]
const fs=require('node:fs'),path=require('node:path'),{TidalLane:L,WharfGame:H,LaneArt:U,RainLock:R,HarborPost:P}=require('./Rules.cjs')
const dir=path.resolve(process.argv[2]||'Design')
let q,level=require('./Project.json')
if(process.argv[3]){
 let input=JSON.parse(fs.readFileSync(process.argv[3],'utf8').replace(/^\uFEFF/,''))
 level=input.level||input
}
P.audit(level)
q=level.q
let z=H.start(q)
let cams=z.d.t.nodes.sort().map(k=>{
 let j=[0,1,2,3].find(i=>L.adj(k,i,z.d.links))
 return [k,...U.frame(k,j)]
})
fs.mkdirSync(dir,{recursive:true})
for(let stage of [0,2])for(let water of [0,1]){
 let scene=U.make(q,water,stage,level.letters),id=(stage?'Dress':'Block')+(water?'High':'Low')
 let data={id,board:q,shots:cams,layout:z.d.t.nodes.map(k=>[k,...L.pos(k)]),...scene}
 fs.writeFileSync(path.join(dir,id+'.json'),JSON.stringify(data,(k,v)=>typeof v==='number'?Math.round(v*1e6)/1e6:v))
 console.log(id,scene.count)
}
