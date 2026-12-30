const {GateBoss:B}=require('./Rules.cjs'),a=require('node:assert/strict')
let cases=0,prefixes=0
for(let style of ['spark','plate'])for(let difficulty of ['study','even','rush']){
 let b=B.run({style,difficulty},B.coach)
 a.equal(b.end,'破门');a.equal(b.g.hp,6)
 console.log(style,difficulty,b.g.t)
 let q=B.exportRun(b)
 a.deepEqual(B.replay(q).history,b.history)
 for(let n=0;n<b.g.t;n+=7){
  let z=B.replay({...q,steps:n,log:q.log.filter(x=>x[0]<n)})
  while(!z.end)B.advance(z,B.coach(z))
  a.deepEqual(B.stats(z),B.stats(b))
  prefixes++
 }
 cases++
}
let demo=B.run({},B.coach)
for(let skip of [false,true])for(let d=0;d<39;d++)for(let dir of [-1,1]){
 let q=B.exportRun(demo)
 q.steps=340;q.log=q.log.filter(x=>x[0]<298&&!(skip&&x[0]===288))
 let start=skip?298:320
 for(let i=start;i<Math.min(340,start+d);i++)q.log.push([i,'',dir])
 let b=B.replay(q),z=b.history[336]
 a.equal(z.loss,skip&&d>=18?0:3)
 a.equal(b.g.hp,z.hp)
 cases++
}
let seed=391
function next(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32}
for(let j=0;j<100;j++){
 let b=B.run({difficulty:['even','rush','study'][j%3]},()=>({key:next()<.12?'IJKL'[Math.floor(next()*4)]:'',move:Math.floor(next()*3)-1}))
 a.deepEqual(B.replay(B.exportRun(b)).history,b.history);cases++
}
let q=B.exportRun(demo)
for(let d of [{...q,steps:0},{...q,steps:505},{...q,log:[[0,'X',1]]},{...q,log:[[0,'K',0],[0,'K',0]]},{...q,format:'fake'},{...q,o:{hp:-1}}])a.throws(()=>B.replay(d))
console.log('OK',cases,prefixes)
