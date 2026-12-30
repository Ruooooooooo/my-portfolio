const {Carry:C,FerryRecord:R}=require('./Rules.cjs')
const assert=require('node:assert/strict')
function graph({mode='open',ban=[]}={}){
 let init=C.start(mode),ids=new Map([[C.id(init),0]]),rows=[init],rev=[[]],goals=[],edges=0,invalid=0
 let answer=null
 for(let i=0;i<rows.length;i++){
  let q=rows[i]
  if(q.end){
   if(q.end==='finish'){goals.push(i);if(answer===null)answer=q.t}
   continue
  }
  for(let key of C.acts){
   let v=C.move(q,key)
   if(!v.ok){
    invalid++
    assert.equal(v.s,q);continue
   }
   if(ban.includes(v.kind))continue
   let n=v.s
   assert.equal(n.t,q.t+1)
   assert(n.down||C.tile(n.x,n.y)!=='=')
   if(v.kind==='jump')assert(!n.hold)
   if(!q.ticket)assert(!n.ticket)
   if(q.down)assert(n.down)
   let k=C.id(n)
   if(!ids.has(k)){ids.set(k,rows.length);rows.push(n);rev.push([])}
   rev[ids.get(k)].push(i);edges++
  }
 }
 let canWin=new Set(goals),stack=goals.slice()
 while(stack.length)for(let j of rev[stack.pop()])if(!canWin.has(j)){canWin.add(j);stack.push(j)}
 const dead=rows.filter((s,i)=>!s.end&&!canWin.has(i)).length
 const plan=C.plan(init,{ban})
 assert.equal(plan?.path.length??null,answer)
 if(plan)assert.equal(C.run(plan.path,mode).at(-1).end,'finish')
 return {mode,ban,states:rows.length,edges,invalid,goals:goals.length,dead,answer,solution:plan?.path||''}
}
const all=[graph(),graph({ban:['bridge']}),graph({ban:['ride']}),graph({ban:['rack']}),graph({ban:['put']}),graph({ban:['rack','put']}),graph({ban:['ride','jump']}),graph({mode:'light'}),graph({mode:'rush'}),graph({mode:'trap'})]
assert.deepEqual(all.map(k=>k.answer),[31,32,49,32,31,32,null,32,31,33])
assert.equal(all[0].dead,0);assert.equal(all[7].dead,0);assert.equal(all[9].dead,16)
assert.ok(all[5].dead>0)
assert.equal(C.run('TTT'+all[0].solution,'rush').at(-1).end,'finish')
assert.equal(C.run('TTTT'+all[0].solution.slice(0,-1),'rush').at(-1).end,'late')
let r=R.fresh()
for(let k of 'UUE?ZZZ')R.push(r,k,r.log.length*111)
assert.deepEqual(r.s,C.start())
assert.deepEqual(R.read(R.pack(r)),r)
assert.throws(()=>R.push(r,'Z',800));assert.throws(()=>R.read({...R.pack(r),log:[[0,'U'],[-2,'D']]}))
assert.throws(()=>R.read({...R.pack(r),log:[[0,'X']]}))
console.table(all)
if(process.argv[2])require('node:fs').writeFileSync(process.argv[2],JSON.stringify(all,null,2))
