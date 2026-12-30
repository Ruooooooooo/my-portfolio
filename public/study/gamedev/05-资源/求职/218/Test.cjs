const E=require('./Rules.cjs'),A=require('node:assert/strict'),fs=require('node:fs')
const rows=E.cohort()
A.equal(rows.length,177)
function oracle(s,o){
 let left=3-s.start,need=o.mode==='credit'?Math.max(0,o.target-s.start):o.target
 if(o.mode!=='help'&&left<need)return -1
 let p=Math.min(left,need),h=need-p
 let t=Math.max(o.min,Math.ceil((p*5+h*o.fee-s.coins)/6),Math.ceil((p*4+h*o.nails-s.pins-s.mail)/6))
 return t>o.budget?-1:t
}
let tests=0
for(let [fee,nails] of [[1,1],[5,4],[8,4],[4,8],[18,1],[18,8],[5,7]])for(let mode in E.modes)for(let target=1;target<=3;target++)for(let budget=0;budget<=4;budget++)for(let min=0;min<=budget;min++){
 let o=E.parse({...E.base,mode,target,budget,min,fee,nails})
 for(let {s} of rows){
  const q=E.solve(s,o)
  A.equal(q?q.s.w:-1,oracle(s,o))
  if(q){
   const end=E.run(s,o,q.seq+'RXR')
   A.equal(end.s.got,1);A.equal(end.s.closed,1)
   A.deepEqual(E.check(s,end.s,o),[0,0,0])
   A.ok(end.log.every(x=>x.ok))
  }
  tests++
 }
}
for(let mode in E.modes){
 const o={...E.base,mode}
 A.equal(E.audit(rows,o).ok,mode==='fresh'?81:177)
}
for(let d of [{min:3},{nails:9},{budget:'1'},{extra:1},{event:'A'},{version:2},{mode:'x'}])A.throws(()=>E.parse({...E.base,...d}))
if(process.argv[2]){
 let r=JSON.parse(fs.readFileSync(process.argv[2]))
 let o=E.parse(r.config)
 A.deepEqual(E.run(E.from(r.prior),o,r.seq),r.state)
 A.deepEqual(E.audit(rows,o),r.audit)
}
console.log(tests+' independent comparisons')
