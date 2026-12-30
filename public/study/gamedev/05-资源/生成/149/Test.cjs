const D=require('./Rules.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const {W,H,S,G,N}=D
const groups=[{mode:'cave'},{mode:'cut'},{mode:'tree',extra:0},{mode:'tree',extra:3},{mode:'wave'},{mode:'wave',policy:'spine'}]
let stats=[]
function check(q){
 assert(!q.failure);assert.equal(q.wrong.length,0)
 let p=Array.from({length:N},(_,i)=>i),root=i=>p[i]===i?i:p[i]=root(p[i]),d=p.map(()=>Infinity);d[S]=0
 let loops=0
 for(let [a,b]of q.edges){
   let u=root(a),v=root(b);assert(q.open[a]&&q.open[b]);assert(b-a===1||b-a===W)
   if(u===v)loops++;else p[u]=v
 }
 for(let k=1;k<N;k++){
   let changed=false
   for(let [i,j]of q.edges){
     if(d[i]>d[j]+1){d[i]=d[j]+1;changed=true}
     if(d[j]>d[i]+1){d[j]=d[i]+1;changed=true}
   }
   if(!changed)break
 }
 assert.equal(Number.isFinite(d[G])?d[G]+1:0,q.path.length)
 assert.equal(loops,q.cycles)
 assert.equal(new Set(p.map((_,i)=>q.open[i]?root(i):-1).filter(i=>i>=0)).size,q.components)
 assert.deepEqual(new Set(q.main),new Set(p.flatMap((_,i)=>Number.isFinite(d[i])?[i]:[])))
 if(q.params.mode==='wave')assert(q.mask.every(m=>D.tiles.includes(m)))
 if(q.params.mode==='tree')assert.equal(loops,q.params.extra)
 if(q.params.mode==='cut')assert.equal(q.log.rooms.length,q.log.cuts.length+1)
}
for(let par of groups){
 let done=0,all=0,undo=0,len=0,sum=0
 for(let seed=0;seed<100;seed++){
  let a=D.run({...par,seed})
  check(a)
  if(a.path.length){done++;len+=a.path.length-1}
  if(a.components===1)all++
  if(a.log.undo)undo++
  sum+=a.floor
 }
 stats.push({...par,done,all,undo,meanDistance:len/done,floor:sum/100})
}
assert.equal(D.run({policy:'clash'}).failure,'contradiction')
assert.equal(D.run({limit:1}).failure,'limit')
console.table(stats)
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({stats,examples:groups.map(p=>D.run(p))},null,2),{flag:'wx'})
