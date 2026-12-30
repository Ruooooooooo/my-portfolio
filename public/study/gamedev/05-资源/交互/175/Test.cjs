const lib=require('./Rules.cjs'),assert=require('node:assert/strict')
let cases=0
for(let press=18;press<=40;press++)for(let life=0;life<=12;life++)for(let delay=0;delay<=10;delay++)for(let anchor of ['arrival','press'])for(let cancel of [-1,30]){
 let due=press+delay,deadline=(anchor==='press'?press:due)+life,want=Math.max(due,30)
 if(want>deadline||cancel===30)want=null
 let r=lib.solve({press,delay,life,anchor,cancel})
 assert.equal(r.land[0],30);assert.equal(r.jump,want);assert.equal(r.land.length,want===null?1:2)
 if(want!==null){assert.equal(r.frames[want].y,0);assert.equal(r.land[1],want+59);assert.ok(Math.abs(r.frames[want+1].y-5.8/60)<1e-7)}
 cases++
}
console.log('checked',cases)
