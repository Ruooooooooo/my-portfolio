'use strict'
const {SedgeBend:T,SedgeRoads:F}=require('./Rules.cjs'),A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const emit=(k,v)=>fs.writeFileSync(path.join(__dirname,k),v)
function table(rows){return '\uFEFF'+rows.map(r=>r.join('\t')).join('\n')+'\n'}
// Independent label-correcting queue. Distances here contain the optional wetland penalty.
function relax(a,i){
 const q=[i],queued=new Set(q),dist=new Float64Array(T.n).fill(Infinity)
 if(!a.walk(i))return dist
 dist[i]=0
 for(let k=0;k<q.length;k++){
    let j=q[k];queued.delete(j)
    for(let e of a.steps[j]){
      let v=dist[j]+e.value
      if(v<dist[e.to]-1e-9){
         dist[e.to]=v
         if(!queued.has(e.to)){q.push(e.to);queued.add(e.to)}
      }
    }
 }
 return dist
}
let same=(a,b)=>a===b||Math.abs(a-b)<1e-6,compared=0,checks=0
function test(){
 let rows=[['mask','cost','water','kind','avoid','from','to','seconds','planar_m','ascent_m','fragile_m','weight','bridges']]
 for(let mask=0;mask<16;mask++)for(let high of [0,1])for(let kind=0;kind<3;kind++)for(let avoid=0;avoid<3;avoid++){
   const a=T.field({mask,kind,high,avoid}),u=T.ptr('A'),one=T.from(a,u),two=relax(a,u)
   for(let i=0;i<T.n;i++){
     A.ok(same(one.dist[i],two[i]));compared++
     for(let e of a.steps[i]){
        A.ok(a.walk(i)&&a.walk(e.to))
        A.ok(e.len<=T.unit*Math.SQRT2+.0001&&Math.abs(e.dh)<=a.m.slope*e.len+1e-6)
        if(a.deck[i]>=0||a.deck[e.to]>=0)A.equal(T.y(i),T.y(e.to))
        if(avoid===2)A.equal(e.fragile,0)
        checks++
     }
   }
   for(let [s,t] of ['AF','BC','DE']){
      let b=s==='A'?one:T.from(a,T.ptr(s)),r=T.route(a,b,T.ptr(t))
      if(r){
        A.ok(same(r.value,b.dist[T.ptr(t)]))
        A.ok(same(r.value,r.time+(avoid===1?r.fragile*2:0)))
        if(!mask)throw Error('跨水透漏')
      }
      rows.push([mask,a.cost,high,kind,avoid,s,t,...(r?[r.time,r.len,r.up,r.fragile,r.value,r.uses.map(k=>T.bridges[k].sig).join('')]:['NA','','','','',''])])
   }
 }
 let summary=[]
 for(let swap of [0,1])for(let avoid=0;avoid<3;avoid++){
   const rows=F.compare(avoid,swap,13).filter(u=>u.fine).sort((a,b)=>a.cost-b.cost)
   summary.push({swap,avoid,minimum:rows[0]?.cost??null,mask:rows[0]?.mask??null})
   A.equal(rows[0]?.cost??null,avoid===0?null:swap?9:6)
 }
 const demo={mask:10,budget:6,avoid:1,swap:0,bases:[T.id(22,38),T.id(56,35)]}
 A.ok(F.testBases(demo).ok)
 A.deepEqual(F.read(F.save(demo)),F.save(demo))
 if(process.argv.includes('--out')){
    emit('Plan.json',JSON.stringify(F.save(demo),null,2))
    emit('Comparisons.tsv',table(rows))
    emit('Terrain.tsv',table([['column','row','X_m','Z_m','elevation','class','grade','site_issues'],...T.cells.map(i=>[T.x(i),T.y(i),...T.pos(i),T.grid[i],T.zone(i),T.grade(i),T.site(i).reasons.join('/')])]))
    emit('Height16.raw',Buffer.concat(T.cells.map(i=>{let p=Buffer.alloc(2);p.writeUInt16LE(Math.round((T.grid[i]+8)/64*65535));return p})))
    emit('Survey.json',JSON.stringify({compared,checks,summary},null,2))
 }
 console.log({compared,checks,summary,cases:rows.length-1,minH:Math.min(...T.grid),maxH:Math.max(...T.grid)})
}
if(require.main===module)test()
module.exports={relax,test}
