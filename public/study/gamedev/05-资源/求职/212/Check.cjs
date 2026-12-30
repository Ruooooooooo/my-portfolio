const G=require('./Rules.cjs'),A=require('node:assert/strict'),fs=require('node:fs')
if(process.argv[2]){let d=G.read(JSON.parse(fs.readFileSync(process.argv[2],'utf8')));console.table(d.steps);console.log(G.search(d.cfg,d.mode));process.exit(0)}
let n=0,sum=0,counts={}
for(let need of [1,2])for(let requiresKey of [false,true])for(let hold=1;hold<=8;hold++)for(let grace=0;grace<=6;grace++){
 let c=G.config({type:'bridge-2',need,requiresKey,hold,grace})
 let table=G.truth(c)
 for(let i=0;i<8;i++)A.equal(table[i],G.direct(c,i))
 for(let m of Object.keys(G.modes)){
  let r=G.search(c,m)
  if(m==='fixed'){A.equal(r.sample,null);sum+=r.tested}
  let diff=m==='later'?hold>1:m==='edges'?hold>2:m==='rush'
  if(r.sample){
    counts[m]=(counts[m]||0)+1;let d=G.run(c,m,r.sample)
    A.equal(d.first,r.sample.length)
    A.deepEqual(G.read(G.pack(d)),d)
  }
  A.equal(!!r.sample,diff)
 }
 n++
}
console.log(n,sum,counts)
for(let m in G.modes)console.log(m,G.search(undefined,m))
for(let d of [{hold:0},{need:3},{grace:7},{speed:1},{requiresKey:1}])A.throws(()=>G.config({...G.defaultCfg,...d}))
A.throws(()=>G.run(undefined,'fixed','G'))
A.throws(()=>G.parse('0'.repeat(81)))
