const assert=require('node:assert/strict'),{strand,compare}=require('./Rules.cjs')
const orig=strand().rows
for(let seed=0;seed<500;seed++){
 let source=strand({seed})
 for(let i=0;i<12;i++){
  let obj={seed,blocked:[i]},a=strand(obj)
  assert.deepEqual(a.rows,source.rows.filter(x=>x.i!==i));assert.deepEqual(a,strand(obj))
 }
}
assert.equal(compare(orig,strand({mode:'order',blocked:[3]}).rows).different.length,8)
const overrides={'East/L04':0}
assert.equal(strand({overrides}).rows[4].color,0)
assert.deepEqual(strand({overrides,blocked:[4]}).dormant,['East/L04'])
console.log('6000 single-gap tests and manual color passed')
