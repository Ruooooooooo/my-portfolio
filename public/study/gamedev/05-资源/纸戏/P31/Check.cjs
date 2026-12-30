const P=require('./Press.cjs'),a=require('node:assert/strict'),{H,G}=P
let first=P.start(),next=H.apply(first,{op:'submit',id:2})
next=H.apply(next,{op:'review',id:2,reason:0})
next=H.apply(next,{op:'show',id:2,scope:2})
a.deepEqual(H.file(first),require('./One.json'));a.deepEqual(H.file(next),require('./Two.json'))
let early=P.sheet(first),late=P.sheet(next),stop=H.apply(next,{op:'hide',id:2})
a.deepEqual(require('./Closed.json'),H.file(stop))
a.throws(()=>P.sheet(stop))
a.equal(G.visit(early.q).best.length,3);a.equal(G.visit(late.q).best.length,2)
a(!G.replay(early.q,[G.tap(3),G.set(100)]).done)
a(G.replay(late.q,[G.tap(3),G.set(100)]).done)
let reply=H.receipt(early,21,[G.tap(3),G.set(100),G.set(0)],4,0)
let v=H.collect(next,reply)
a.throws(()=>H.collect(v,reply));a.throws(()=>H.collect(next,{...reply,ticket:{...reply.ticket,id:2}}))
a.deepEqual(H.read(H.file(v)),v)
a.equal(H.summary(v.rows[0]).done,1);a.equal(H.summary(v.rows[1]).done,0)
for(let i=0;i<2;i++){
  let q=P.wire(!!i),r=G.visit(q)
  a.equal(r.complete,true);a.equal(r.states,19)
  for(let t=1;t<100;t++){
    let m=[G.tap(3),G.set(t),G.set(100)]
    a.equal(G.replay(q,m).done,!!i)
    a(G.replay(q,m.concat(G.set(0))).done)
  }
}
console.log('2 versions, 198 alternate pulls and late note verified')
