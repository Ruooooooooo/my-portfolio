const assert=require('node:assert/strict'),M=require('./Rules.cjs'),fs=require('node:fs'),path=require('node:path')
const put=(f,d)=>fs.writeFileSync(path.join(__dirname,f),JSON.stringify(d,null,1))
const main=M.game()
function walk(g){
 let nodes=0,ends=0
 function visit(visible,dim,who,score,s){
   nodes++
   if(!visible.length){ends++;return score[0]-score[1]}
   let max=who?Infinity:-Infinity,direction=[0,1,who?-1:1,-1][g.q.style],a=g.options(s)
   assert.equal(a.length,visible.length-Number(dim>=0))
   for(let i of visible){
      if(i===dim){assert.ok(!a.some(k=>k.i===i));continue}
      let after=visible.filter(t=>t!==i)
      let blocked=-1
      if(direction&&after.length>1){
         let k=i
         do{k=(k+direction+g.n)%g.n}while(!after.includes(k))
         blocked=k
      }
      const t=a.find(x=>x.i===i)
      assert.equal(t.shade,blocked)
      score[who]+=g.q.values[i]
      let res=visit(after,blocked,1-who,score,t)
      score[who]-=g.q.values[i]
      max=(who?Math.min:Math.max)(max,res)
   }
   assert.equal(g.diff(s)*(who?-1:1)+score[0]-score[1],max)
   return max
 }
 let best=visit(g.q.values.map((_,i)=>i),-1,0,[0,0],g.start)
 return {nodes,ends,best,cache:g.memo.size}
}
const family=[]
let total=0
for(let [name,v] of M.cabinet){
 for(let style of [0,1,2,3]){
    let g=M.game({...M.initial,values:v,style})
    let row=walk(g),play=g.line(g.start),now=g.run(play)
    assert.equal(row.best,now.delta)
    assert.deepEqual(now,M.load(g.save(play)))
    assert.equal(now.score[0]+now.score[1],v.reduce((s,x)=>s+x))
    total+=row.ends
    family.push({name,values:v,style,...row,play,score:now.score})
 }
}
assert.throws(()=>main.run([0,1]))
assert.throws(()=>main.run([0,0]))
assert.throws(()=>M.game({...M.initial,values:[4,3,9]}))
assert.throws(()=>M.game({...M.initial,values:[4,3,9,1.1]}))
let rows=[]
function permute(bits,left){
 if(left.length)return left.forEach(x=>permute(bits.concat(x),left.filter(y=>y!==x)))
 const g=M.game({...M.initial,values:bits})
 const result=g.inspect(g.start).map(t=>t.diff)
 const max=Math.max(...result),best=result.flatMap((d,i)=>d===max?[M.letter(i)]:[])
 rows.push({values:bits,result,best,max,lost:result[0]<0,greedy:result[0]===max})
}
permute([8],M.initial.values.slice(1))
let count=f=>rows.filter(f).length
const sizes={total:rows.length,greedyFailed:count(r=>!r.greedy),greedyLost:count(r=>r.lost),firstLoses:count(r=>r.max<0),onlyOne:count(r=>r.best.length===1)}
assert.deepEqual(Object.values(sizes),[120,58,48,0,74])
let a=main.move(main.start,0),c=main.move(main.start,2)
put('Take8.json',main.save([0,...main.line(a)]))
put('Take7.json',main.save([2,...main.line(c)]))
put('Cases.json',{total,family,sizes,rows})
console.log(family[1],total,sizes)
