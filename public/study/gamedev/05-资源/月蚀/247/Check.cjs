const G=require('./Bites.cjs'),A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
let rows=[],counts=[0,0,0,0],total=t=>t.reduce((x,y)=>x+y,0)
let review=[]
function check(ring,recipe){
   let g=G.start({...G.preset,ring,recipe}),root=g.root
   function see(s,h){
      let z=s.z,d=z.pts[0]-z.pts[1],leak=total(z.pts)+total(z.ring)-total(ring)
      A.equal(leak,recipe===2?(3-z.sugar)*2:0)
      if(!s.children.length){
        A.equal(h.length,6);A.equal(z.offer.length,0)
        A.equal(total(z.ring),0);A.equal(s.value,d)
        counts[recipe]++;return
      }
      if(recipe===3)A.equal(z.p,[0,1,1,0,0,1][h.length])
      else A.equal(z.p,h.length%2)
      A.equal((z.p?Math.min:Math.max)(...s.children.map(k=>k.value)),s.value)
      for(let c of s.children)see(c,h.concat(c.i))
   }
   see(root,[])
   let moves=g.bestLine(),take={format:'tea-plate/1',order:g.q,moves}
   const b=g.follow(moves)
   A.deepEqual(G.load(take).g.follow(moves).z,b.z)
   return {value:root.value,net:root.children.map(c=>c.value),best:moves,pts:b.z.pts}
}
// 首次递一对后，第二人从剩下四块里给出差距小的一对，保留差距大的一对。
function bound(ring){
  let out=[]
  for(let i=0;i<6;i++){
     let at=k=>ring[(i+k)%6],gap=k=>Math.abs(at(k)-at(k+1))
     let alt
     // 剩余四块的新首尾 5 和 2 相邻
     alt=Math.max(Math.abs(gap(2)-gap(4)),Math.abs(gap(3)-Math.abs(at(5)-at(2))))
     out.push(0-gap(0)-alt)
  }
  return out
}
function visit(ring,left){
  if(left.length)return left.forEach(v=>visit(ring.concat(v),left.filter(x=>x!==v)))
  let runs=[0,1,2,3].map(r=>check(ring,r))
  A.deepEqual(runs[3].net,bound(ring))
  A.ok(runs[3].value<0)
  rows.push({ring,runs})
}
visit([8],[1,7,6,4,5])
A.equal(rows.length,120)
A.deepEqual(rows[0].runs.map(r=>r.net),[[-3,-7,3,-1,-5,-3],[3,-3,3,3,-1,1],[-1,-13,3,-3,-7,-1],[-7,-7,-7,-7,-7,-7]])
for(let run of rows[0].runs){
 let obj={format:'tea-plate/1',order:{...G.preset,recipe:rows[0].runs.indexOf(run)},moves:run.best}
 fs.writeFileSync(path.join(__dirname,'Log'+(obj.order.recipe+1)+'.json'),JSON.stringify(obj,null,1))
}
const sizes=G.varieties.map((title,i)=>{
  let runs=rows.map(r=>r.runs[i])
  return {title,firstWin:runs.filter(r=>r.value>0).length,noChoice:runs.filter(r=>new Set(r.net).size===1).length,range:[Math.min(...runs.map(r=>r.value)),Math.max(...runs.map(r=>r.value))],leaves:counts[i]}
})
const exact=[1,1,2,2,9,9]
A.deepEqual(check(exact,3).net,bound(exact))
A.throws(()=>G.start().follow([0,1]))
A.throws(()=>G.start({...G.preset,recipe:3}).follow([4,0]))
fs.writeFileSync(path.join(__dirname,'Table.json'),JSON.stringify({sizes,rows},null,1))
console.table(sizes)
