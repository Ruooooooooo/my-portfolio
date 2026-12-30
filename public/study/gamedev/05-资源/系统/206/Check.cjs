const N=require('./Rules.cjs'),a=require('node:assert/strict')
function eq(x,y){a.ok(Math.abs(x-y)<1e-8,[x,y].join(' '))}
let n=0
for(let hp of [10,48,200])for(let armor of [0,25,80,150])for(let life of [10,18,21,24,26,27,36,46,60])for(let fast of [0,60,100])for(let crit of [0,20,100]){
 let z=N.exact({hp,armor,life,fast,crit})
 eq(z.dist.reduce((u,[d,p])=>u+p,0),1)
 eq(z.cdf.at(-1),1)
 eq(z.expect,z.cdf.reduce((u,p)=>u+1-p,0))
 a.ok(z.p90>0)
 let x=N.exact({hp,armor,life:Math.min(life+12,60),fast,crit})
 a.ok(x.by+1e-10>=z.by&&x.expect<=z.expect+1e-10)
 let each=0
 for(let gap=17;gap<=45;gap++){
  let p=gap<21?fast/400:gap>25?(100-fast)/2000:0
  if(gap<life)each+=p
 }
 eq(each,z.wet)
 n++
}
let x=N.inspect()
eq(x.before.by,.337151070208);eq(x.after.by,.649620918272)
eq(N.exact({crit:0}).by,.6**6)
a.deepEqual(x.sim,N.inspect().sim);a.equal(x.sim.changed,1781)
a.throws(()=>N.check({life:0}))
console.log('OK',n)
