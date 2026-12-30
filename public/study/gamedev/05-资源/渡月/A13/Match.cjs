const A=require('./Course.js'),fs=require('node:fs'),path=require('node:path')
const lines=fs.readFileSync(0,'utf8').trim().split(/\r?\n/)
for(let s of lines){
  const q=A.read(JSON.parse(s)),out={}
  for(let name of ['steps','time','star','flow']){
    const v=A.solve(q,name,true)
    let t=out[name]={path:v.path,steps:v.steps,time:v.time,expanded:v.visits,
      stale:v.frames.filter(z=>z.skip).map(z=>[z.item.k,z.item.g,z.g[z.item.k]])}
    if(name==='flow'){
      t.to=v.parent.map(k=>k===-1?null:k)
      t.left=v.g
    }
  }
  console.log(JSON.stringify(out))
}
