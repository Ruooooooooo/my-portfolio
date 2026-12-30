const a=require('node:assert/strict'),{BridgeSeason:C,GateBoss:B,HarborCareer:H}=require('./Rules.cjs'),S=require('./Study.cjs')
let s=C.demo(),m=C.pack(s)
a.equal(s.finishAt,2);a.equal(s.g.v.coins,2)
for(let i=0;i<=m.log.length;i++){
 let r=C.restore(m,i)
 a.deepEqual(C.restore(C.pack(r)),r)
 for(let z of m.log.slice(i))C.apply(r,z)
 a.deepEqual(r,s)
}
a.deepEqual(S.analyze(C.study(s)).arms[0].total.counts,[1,1,1,1,1])
let v=C.restore(m,1)
a.throws(()=>C.apply(v,{kind:'plank'}));a.throws(()=>C.apply(v,{kind:'win'}))
a.throws(()=>C.apply(v,{kind:'claim',round:2}))
C.apply(v,{kind:'claim',round:1});a.throws(()=>C.apply(v,{kind:'claim',round:1}))
let lost=C.start();C.apply(lost,C.sample(lost,'pier',()=>({})));a.equal(lost.pending,0)
a.throws(()=>C.apply(lost,{kind:'claim',round:1}))
a.equal(lost.g.v.coins,10)
let n=0
for(let style of ['spark','plate'])for(let l of Object.keys(C.levels)){
 let q=C.start(true)
 if(style==='plate')C.apply(q,{kind:'switch'})
 for(let i=1;i<=15;i++){
  C.apply(q,C.sample(q,l))
  a.equal(q.pending,i);C.apply(q,{kind:'claim',round:i})
  for(let k of ['root','plank',style,style==='plate'?'reserve':'storm','guide','rod','vest','collect']){
    if(!H.plan(q.g,k))C.apply(q,{kind:k})
  }
  n++
 }
 a.deepEqual(C.restore(C.pack(q)),q)
 a.equal(H.status(q.g).level,6)
 a.equal(q.finished,true)
}
console.log('OK 11 prefixes, '+n+' battles, reject invalid, read back into 208')
