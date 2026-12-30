'use strict'
const {SedgeBend:T,ReedStops:U,StopBook:B}=require('./Rules.cjs'),A=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const out=(name,value)=>fs.writeFileSync(path.join(__dirname,name),typeof value==='string'?value:JSON.stringify(value,null,2))
let checks=0
function compare(v){
 let rows=[]
 for(let high of [0,1]){
  let w=U.install(v,high)
  for(let way of U.paths){
    let r=U.measure(w,way)
    for(let [k,i] of r.base.path.entries()){
      let d=T.from(w.a,i)
      for(let l of r.list){
       let m=l.p
       let {to,back}=U.walk(m,i),u=T.stats(w.a,to),b=T.stats(w.a,back)
       if(u&&b){
         A.ok(Math.abs(u.time-d.dist[m.i])<1e-5)
         A.ok(Math.abs(u.time+b.time+m.dwell-l.costs[k])<1e-5)
         A.equal(to[0],i);A.equal(to.at(-1),m.i)
       }else A.equal(l.costs[k],Infinity)
       checks++
      }
    }
    let plans=[]
    for(let cap of [20,30,60,120])for(let g of [0,1,2]){
     let p=U.best(r,cap,g),z=U.realise(r,p,cap)
     A.ok(z.time<=cap+1e-6&&z.k===r.base.path.length-1)
     A.equal(z.bag[g],p.value)
     plans.push({cap,target:U.kinds[g],value:p.value,paid:z.time,points:z.log.map(n=>n.key+1),steps:z.log.map(n=>n.k)})
    }
    rows.push({high,way,qty:r.active.length,gap:r.gap,loot:r.loot,plans})
  }
 }
 return rows
}
if(process.argv[2]&&!process.argv[2].startsWith('--')){
 let v=JSON.parse(fs.readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,''))
 if(v.format==='stop-trip/1')console.log(B.validate(v).z)
 else console.log(compare(v))
}else{
 let results=U.layouts.map((_,i)=>compare(U.make(i)))
 A.equal(results[0][1].qty,7)
 A.equal(results[1][1].qty,12)
 let v=U.make(),r=U.measure(U.install(v)),z=U.realise(r,U.best(r,20,0),20)
 let save=B.save(v,r.way,0,r.window,20,z.record)
 A.deepEqual(B.validate(save).z,z)
 A.throws(()=>U.play(r,[-1,-1,-1,-1,0,0],99))
 A.throws(()=>U.play(r,[0],99))
 A.throws(()=>B.validate({...save,cap:10}))
 A.throws(()=>U.verify({...v,positions:v.positions.map((x,i)=>i===1?v.positions[0]:x)}))
 if(process.argv.includes('--out')){
    for(let [i,name] of ['Spread','Mill','Rack','Stone'].entries())out(name+'.json',U.make(i))
    out('Comparison.json',results)
    out('Wallet.json',save)
    let c=U.catalog.map(p=>[p.id+1,p.label,p.x,p.y,U.roles[p.role],p.dwell,...p.reward,p.height,p.shape,p.line].join('\t'))
    out('Notes.tsv','\uFEFF编号\t地点\t东格\t北格\t类别\t用时\t钱\t粮\t纸\t识别物高\t远景\t近处事件\n'+c.join('\n')+'\n')
 }
 console.log({checkedPairs:checks,layouts:results.length,plans:results.flatMap(v=>v.flatMap(x=>x.plans)).length})
}
