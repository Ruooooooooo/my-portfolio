const assert=require('node:assert/strict'),skill=require('./Rules.cjs')
let sum=0
for(let guard=-1;guard<73;guard++){
 for(let w=0;w<=37;w++){
  let set=skill.commands(w,guard)
  let a=skill.replay(set)
  const target=w<=16?'safe':guard>=28&&guard<=36?'block':'hit'
  assert.equal(a.records[36].verdict,target)
  assert.equal(a.records.filter(q=>q.event).length,1)
  assert.equal(a.records[72].health,target==='hit'?70:100)
  for(let hold of [2,5,17,73]){
   let b=skill.replay(set,-1,hold)
   assert.deepEqual(b.records,a.records)
  }
  if(w%7===0){
    let doc=skill.snapshot(set,-1);doc.outcome='fake'
    assert.deepEqual(skill.validate(JSON.parse(JSON.stringify(doc))).records,a.records)
  }
  sum++
 }
}
for(let f=0;f<=72;f++){
 let a=skill.replay(skill.commands(),f).records.at(-1)
 assert.equal(a.verdict,f<=36?'cancel':'hit')
 assert.equal(a.hitCount,+(f>36))
}
let diag=skill.replay(skill.commands(36,-1,1)).records[36]
assert.ok(Math.abs(Math.hypot(diag.x-.8,diag.z)-.08)<1e-8)
let wrong=skill.snapshot(skill.commands(),-1)
wrong.commands[35].dx=2;assert.throws(()=>skill.validate(wrong))
console.log(sum,'trials, 73 cancel steps, 4 presentation strides, replay validation and diagonal ok')
