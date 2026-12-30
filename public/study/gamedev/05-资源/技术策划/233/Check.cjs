const fs=require('node:fs'),assert=require('node:assert/strict')
const {MoonGate:G,MoonWorkshop:W}=require('./Rules.cjs')
process.chdir(__dirname)
let expected=['ab..','a..','ab...','abd..',null],rows=[]
for(let [i,p] of [...W.rooms,W.bad].entries()){
 let j=fs.readFileSync(p.id+'.json','utf8'),r=W.parse(j),s=W.solve(r)
 assert.deepEqual(r,p);assert.equal(s.answer,expected[i])
 if(i<4){
   let w=W.accept(p)
   assert.deepEqual(G.load(r,w.witness).events,G.run(r,s.answer).events)
   let keys=['.',...p.mirrors.filter((q,i,a)=>a.findIndex(m=>m.link===q.link)===i).map(q=>q.id)]
   let shortest=0,total=0
   function enumerate(seq){
      total++
      if(G.run(p,seq,false).open){assert.equal(seq.length,s.answer.length);shortest++;return}
      if(seq.length<s.answer.length)for(let k of keys)enumerate(seq+k)
   }
   enumerate('')
   assert.equal(shortest,s.paths);rows.push({id:p.id,shortest,total,result:s})
 }else{
   assert.throws(()=>W.accept(r),/禁止/)
   assert.deepEqual(s.allFace,[12]);assert(!s.reachable.includes(12));assert.equal(s.states,8)
   rows.push({id:p.id,result:s})
 }
}
let spring=W.stringify(W.rooms[0])
for(let [a,b] of [['"need"','"nead"'],['"need": 3','"need": 3.0'],['"need": 3','"need": 3,"ne\\u0065d":4'],['"x":8','"x":9'],['"x":8','"x":3'],['"id":"b"','"id":"a"'],['"walls"','"extra":42,"walls"'],['"x":0,','']]){
 assert(spring.includes(a));assert.throws(()=>W.parse(spring.replace(a,b)))
}
let p=G.copy(W.rooms[0]);p.mirrors[1].face=0;p.mirrors[0].face=0
assert.equal(W.solve(p).answer,'...')
p.walls.push({x:2,y:5});assert.throws(()=>W.accept(p),/无法点亮/)
assert.deepEqual(W.old(W.rooms[1],'ab..').map(v=>v.right),[1,0,0,0])
assert.throws(()=>G.load(W.rooms[0],W.accept(W.rooms[1]).witness))
console.log(JSON.stringify(rows,null,2))
