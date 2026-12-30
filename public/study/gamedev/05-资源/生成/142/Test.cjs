const {table}=require('./Rules.cjs'),assert=require('node:assert/strict')
for(let slot=1;slot<11;slot++)for(let t=0;t<=12;t++)for(let mode of ['slot','row']){
 let g=table(5,t,slot,mode)
 assert.equal(g.detail.active_count,Math.min(t+1,mode==='slot'?slot:11))
 for(let [i,p] of g.rows.entries()){
   let k=mode==='slot'?p.id:i
   assert(Math.abs(p.heat-(k<=t&&(mode==='row'||k<slot)?.7**k:0))<1e-7)
 }
}
assert(table().rows[3].id===4&&table(5,4).rows[3].heat===0)
console.log('260 propagation cases passed')
