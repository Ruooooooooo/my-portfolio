const Vault=require('./111-Vault.cjs'),assert=require('node:assert/strict')
const path=require('node:path'),write=require('../海岸/png.cjs')
const baseline=Vault({kind:0}),dir=process.argv[2]
for(let [k,opt] of [[0,{kind:0}],[1,{kind:1}],[2,{kind:2}],[3,{kind:3}],[4,{kind:3,limit:4,guard:false}],[5,{kind:3,limit:4}]]){
 let b=Vault(opt),s=b.stats,err=b.error(baseline)
 assert((err.num>0)===(k===4));console.log(k,s.tests,s.used,s.groupCount,s.entries,s.longest,s.over,err.num)
 if(dir)for(let v of k===3?[0,1,2,3,4,5]:k===2?[4]:k===4?[0,6,7]:[]){
    let data=b.picture(v,baseline),{W,H}=b
    write(path.resolve(dir,'111-'+k+'-'+v+'.png'),W,H,(x,y)=>Array.from(data.subarray(((H-1-y)*W+x)*4,((H-1-y)*W+x+1)*4)))
 }
}
for(let seed of [1,7,190])for(let [count,radius,tile,layers] of [[0,3,16,1],[37,1.66,19,5],[119,4.2,32,11]]){
 let spec={seed,count,radius,tile,layers},a=Vault({...spec,kind:0})
 for(let kind of [2,3])assert.equal(Vault({...spec,kind}).error(a).num,0)
}
console.log('111 checks passed')
