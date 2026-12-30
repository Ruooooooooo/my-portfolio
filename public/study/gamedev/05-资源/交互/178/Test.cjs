const assert=require('node:assert/strict'),lib=require('./Rules.cjs')
let src=lib.start(),initial=JSON.stringify(src),count=0,rejected=0,accepted=0,noops=0
for(let mask=0;mask<64;mask++){
 let ids=src.filter((q,i)=>mask&1<<i).map(q=>q.id)
 for(let k of ['threshold','feather'])for(let mode of ['set','add'])for(let value of [-24,-10,0,1,5,10,25,40,100]){
  let co={field:k,mode,value},s=lib.make()
  let expected=lib.start()
  for(let r of expected)if(!r.lock&&ids.includes(r.id))r[k]=mode==='add'?r[k]+value:value
  let error=expected.some(r=>r.threshold<0||r.threshold>100||r.feather<1||r.feather>25)
  if(error){
   assert.throws(()=>lib.commit(s,ids,co,s.version));rejected++
   assert.equal(JSON.stringify(s.rows),initial)
  }else{
   let changed=JSON.stringify(expected)!==initial
   assert.equal(lib.commit(s,ids,co,s.version),changed)
   assert.deepEqual(s.rows,expected)
   if(changed){
    accepted++
    assert.throws(()=>lib.commit(s,ids,co,0))
    assert.ok(lib.move(s));assert.equal(JSON.stringify(s.rows),initial)
    assert.ok(lib.move(s,false));assert.deepEqual(s.rows,expected)
   }else{noops++;assert.equal(s.undo.length,0)}
  }
  count++
 }
}
console.log({count,rejected,accepted,noops})
