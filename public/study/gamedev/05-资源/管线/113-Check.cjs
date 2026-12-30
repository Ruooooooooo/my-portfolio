const solve=require('./113-Graph.cjs'),assert=require('node:assert/strict')
for(let side of [960,1280,1920])for(let cull of [false,true])for(let preview of [false,true]){
 let first=solve({side,cull,preview,reuse:false}),pooled=solve({side,cull,preview})
 assert.equal(first.result,pooled.result)
 assert.equal(first.livePeak,pooled.livePeak)
 assert(pooled.pool>=pooled.livePeak)
 assert(!pooled.bugs.length)
 for(let a of pooled.temp)for(let b of pooled.temp)if(a!==b&&a.slot===b.slot){
    assert(a.first>b.last||b.first>a.last)
    assert(a.w===b.w&&a.h===b.h)
 }
 console.log(side,cull,preview,pooled.pool,pooled.livePeak,pooled.result)
}
assert.equal(solve({fault:1}).result,4)
assert.equal(solve({fault:2}).bugs.length,1)
assert.equal(solve({fault:3}).bugs.length,4)
for(let fault of [4,5])assert(solve({fault}).fatal)
console.log('113 OK')
