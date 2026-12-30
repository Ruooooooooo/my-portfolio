'use strict'
const {TidalLane:L,RainLock:R,WharfGame:H,HarborPost:P}=require('./Rules.cjs')
const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict')
// Uncompressed search: add a new button to read, allow skipping letters, and keep all four facings.
// Rotation does not spend a move. A read does not unlock any path.
function witness(v){
 let t=P.verify(v),todo=[],seen=new Set(),canReach=new Set()
 function push(s,d,b,n){
   let k=R.key(s)+'/'+d+'/'+b
   if(seen.has(k))return
   seen.add(k);todo.push({s,d,b,n})
 }
 push(R.start(t),1,0,0)
 let cost=null,clear=null
 for(let i=0;i<todo.length;i++){
   let {s,d,b,n}=todo[i]
   if(s.win){
     if(b===P.mask(v))cost=Math.min(cost??Infinity,n)
     clear=Math.min(clear??Infinity,n)
     continue
   }
   // Use 0/1 distances in a second exact graph below. This pass counts states only.
   push(s,(d+1)%4,b,n)
   let j=v.letters.findIndex(c=>c.at===s.at&&c.water===s.water&&c.dir===d)
   if(j>=0){push(s,d,b|1<<j,n);canReach.add(s.at)}
   for(let e of R.moves(t,s))if(e.id==='+'||H.bearings(s.at,e.id)===d)push(e.to,d,b,n+1)
 }
 return {rawWithTurns:seen.size,letters:[...canReach],together:cost!==null}
}
function shortest(v){
 let t=P.verify(v),todo=[],dist=new Map(),best=null,full=P.mask(v)
 function push(s,b,n,zero){
    let k=R.key(s)+'/'+b
    if((dist.get(k)??Infinity)<=n)return
    dist.set(k,n)
    if(zero)todo.unshift({s,b,n});else todo.push({s,b,n})
 }
 push(R.start(t),0,0)
 while(todo.length){
   let {s,b,n}=todo.shift()
   if(s.win){if(b===full)best=Math.min(best??Infinity,n);continue}
   let j=v.letters.findIndex(c=>c.at===s.at&&c.water===s.water)
   if(j>=0)push(s,b|1<<j,n,true)
   for(let e of R.moves(t,s))push(e.to,b,n+1)
 }
 return {chosen:dist.size,best}
}
function detail(v){
 let w=witness(v),j=shortest(v),p=P.plan(v)
 A.equal(p.best!==null,w.together)
 A.equal(p.best?.length??null,j.best)
 A.deepEqual(w.letters.sort(),p.seen.sort())
 return {...w,...j,auto:p.states,expected:p.best}
}
function proof(v){
 let r=detail(v)
 let actions=P.audit(v)
 for(let k of ['quick','all']){
  let seq=actions[k],a=P.run(v,seq)
  A.equal(a.z.s.win,true)
  A.equal(a.found,k==='all'?P.mask(v):0)
  for(let n=0;n<=seq.length;n++){
    let b=P.load(P.save(P.run(v,seq.slice(0,n),true)),v)
    for(let c of seq.slice(n))P.step(b,c)
    A.deepEqual(a,b)
  }
 }
 return {...r,...actions}
}
if(require.main===module){
 if(process.argv[2]&&!process.argv[2].startsWith('--')){
   let o=JSON.parse(fs.readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,''))
   console.log(proof(o.level||o))
 }else{
   let results={}
   for(let file of ['Project','Lost','Fork','Joined']){
     let v=require('./'+file+'.json')
     if(['Project','Joined'].includes(file))results[file]=proof(v)
     else{A.throws(()=>P.audit(v));results[file]=detail(v)}
   }
   let sample=require('./Project.json')
   for(let f of ['Quick','All','Checkpoint']){
     let game=P.load(require('./'+f+'.json'),sample)
     A.equal(game.found,({Quick:0,All:15,Checkpoint:7})[f])
   }
   A.throws(()=>P.load(require('./All.json'),require('./Joined.json')))
   A.throws(()=>P.run(sample,'XX'))
   A.throws(()=>P.audit({...sample,letters:sample.letters.concat(sample.letters[0])}))
   A.equal(results.Fork.together,false)
   A.equal(results.Joined.together,true)
   console.log(results)
   if(process.argv.includes('--out'))fs.writeFileSync(path.join(__dirname,'Proof.json'),JSON.stringify(results,null,2))
 }
}
module.exports={proof,detail,witness,shortest}
