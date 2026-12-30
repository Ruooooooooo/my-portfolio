const S=require('./Look.cjs'),a=require('node:assert/strict')
let t=0
for(let mask of [0,1])for(let room=0;room<3;room++)for(let i=0;i<7;i++){
 let f=S.fresh(mask)
 if(room!==1)f=S.append(f,room).file
 if(!S.visible(i,room)){a.throws(()=>S.append(f,i+10));continue}
 let q=S.append(f,10+i)
 a.equal(q.s.focus,i);a.throws(()=>S.append(q.file,10+i))
 q=S.append(q.file,20);a.equal(q.s.depth,2)
 q=S.append(q.file,21);a.equal(q.s.focus,-1)
 a.equal(S.result(q.file).total,1)
 a.deepEqual(S.read(q.file),q)
 t++
}
for(let mask of [0,1]){
 let f=S.fresh(mask)
 f.log=[13,20,21,2,16,20,21]
 let r=S.result(f)
 a.equal(r.both,!mask);a.equal(r.stitch,true)
 let h=S.answer(f,3)
 a.throws(()=>S.append(h.file,22))
}
a.throws(()=>S.read({...S.fresh(),log:[10,0]}))
a.throws(()=>S.read({...S.fresh(),log:[20]}))
console.log(t+' complete inspections, branching and closure checks passed')
