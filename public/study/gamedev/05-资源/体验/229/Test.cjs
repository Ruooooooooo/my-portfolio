const J=require('./Rules.cjs'),a=require('node:assert/strict')
let list=[]
for(let i=0;i<5;i++){
 let z=J.sample(i),t=J.rec(i,z,'script')
 let v=J.verify(t)
 a.deepEqual(z.stamps,v.stamps)
 a.ok(J.detail(v).success);list.push(t)
 console.log(J.names[i],z.f,J.detail(z).hits)
}
a.deepEqual(J.read(JSON.stringify(J.book(list))),list)
let t=list[3]
for(let patch of [{id:2},{id:8},{pauses:[2,1]},{origin:'not sure'},{take:{...t.take,f:1000}}])a.throws(()=>J.verify({...t,...patch}))
console.log('all lessons and 5 rejections passed')
