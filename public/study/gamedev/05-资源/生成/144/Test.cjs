const q=require('./Rules.cjs'),assert=require('node:assert/strict')
for(let params of [{mode:'grid'},{mode:'random'},{mode:'jitter'},{restart:false},{},{useMask:true},{r:.7},{k:5},{k:45}]){
 const res=q.run(params);console.log(params,JSON.stringify(q.measure(res.list,params.r??1.4)),JSON.stringify(res.stats))
}
let counts=[],dead=0;
for(let seed=0;seed<100;seed++){
 let cfg={seed,r:1+(seed%6)*.2,useMask:!!(seed%2)}
 let a=q.run(cfg),b=q.run(cfg),m=q.measure(a.list,cfg.r)
 assert.deepEqual(a,b);assert(m.close+m.bad+m.overlap===0)
 assert.equal(a.stats.proposals,a.list.length+a.stats.close+a.stats.weight+a.stats.outside)
 if(!m.left||!m.right)dead++
 counts.push(m.count)
}
console.log('100 trials',Math.min(...counts),Math.max(...counts),dead,'empty sides')
let result=q.run({});console.log('First three points',result.list.slice(0,3))
