const E=require('./Logic.cjs'),a=require('node:assert/strict')
let v=E.fresh()
for(let i=0;i<E.claims.length;i++){
 const c=E.claims[i]
 for(let label=0;label<3;label++)for(let j=1;j<16;j++){
    let n={i,label,proof:[0,1,2,3].filter(k=>j&(1<<k)),after:''}
    v=E.put(v,n)
    a.equal(E.explain(n).same,label===c.yes)
    a.deepEqual(E.explain(n).missing,c.need.filter(k=>!(j&(1<<k))).map(k=>E.facts[k].y))
 }
}
a.equal(v.notes.length,6)
a.throws(()=>E.put(v,{i:1,label:0,proof:[0,0],after:''}))
a.throws(()=>E.read({...v,v:'later'}))
console.log('270 decisions verified')
