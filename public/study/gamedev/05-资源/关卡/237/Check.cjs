const {Surge:S,TidalLane:L}=require('./Rules.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
function best(a){
 // 独立枚举可选的浪集合，保留每个集合已花完冷却的最早时刻
 let dp=new Map([[0,0]])
 for(let i=0;i<a.waves.length;i++)for(let [mask,ready] of [...dp]){
    for(let j=0;j<a.waves.length;j++){
      let w=a.waves[j]
      if(mask>>j&1||ready>w.hit)continue
      let key=mask|1<<j,end=Math.max(ready,w.hit-3)+9
      if(end<(dp.get(key)??Infinity))dp.set(key,end)
    }
 }
 return Math.max(...[...dp.keys()].map(v=>v.toString(2).split('1').length-1))
}
function file(p){
 let o=JSON.parse(fs.readFileSync(p,'utf8')),z=S.read(o)
 assert.deepEqual(S.record(z),o)
 console.log(p,S.report(z))
}
if(process.argv.length>2){for(let p of process.argv.slice(2))file(p);process.exit(0)}
process.chdir(__dirname)
for(let p of ['Main','Rest','Trap','Visit','Wait'])file(p+'.json')
for(let path of S.paths)assert.equal(L.run(L.code(path).q).path,path)
let trials=0,clash=0,over=0
for(let mode=0;mode<3;mode++)for(let path=0;path<3;path++)
for(let leg of [24,25,28,30,35,37,40])for(let gap of [12,16,25,30,36,45,53,60])for(let tail of [0,1,6,12,24,31,36]){
 let o={mode,path,leg,gap,tail},z=S.demo(o),a=z.a,n=best(a)
 assert.equal(z.hits.length,n)
 assert.equal(z.stamp,a.best>=12)
 assert.equal(z.hits.length+z.lost.length,a.waves.length)
 if(mode===2)assert.equal(a.best,gap)
 if(a.overlap)over++
 if(n<a.waves.length)clash++
 trials++
}
let bad=S.demo({mode:0,path:2})
assert.equal(bad.a.cal[182].danger.length,2)
assert.deepEqual(bad.lost,['f']);assert.equal(bad.a.overlap,28)
assert.equal(S.demo({mode:1}).a.best,4);assert.equal(S.demo({mode:2}).a.best,30)
console.log({trials,over,clash})
for(let path=0;path<3;path++)for(let last=29;last<=54;last++){
 let z=S.demo({mode:2,leg:24,path,gap:20,last})
 assert.equal(best(z.a),z.hits.length)
 assert.equal(z.a.best,20)
 if(last===34){assert.equal(z.a.duration-1,z.a.arrival);assert.equal(z.lost.length,0)}
 if(last===29)assert.equal(z.lost.length,1)
}
console.log('78 retimed rows passed')
