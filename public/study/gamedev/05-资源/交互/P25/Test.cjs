const assert=require('node:assert/strict'),lib=require('./Rules.cjs')
for(let k=0;k<6;k++)assert.equal(lib.info(lib.example(k)).answer,k)
let count=0
for(let i of ['yes','no','nil'])for(let j of ['yes','no','nil'])for(let k of ['yes','no','nil']){
 let s=lib.start()
 for(let [a,v] of [i,j,k].entries())if(v!=='nil')s=lib.send(s,a+1,v)
 assert.equal(s.phase==='open',s.res.includes('nil'))
 let v=lib.advance(s,20)
 for(let a of [1,2,3])for(let r of ['yes','no'])assert.deepEqual(lib.send(v,a,r).res,v.res)
 assert.equal(lib.info(v).act===0,[i,j,k].every(x=>x==='yes'))
 let w=lib.again(lib.change(v))
 assert.equal(lib.send(w,3,'yes',s.round).res[3],'nil');count++
}
console.log(count,'reply patterns checked')
