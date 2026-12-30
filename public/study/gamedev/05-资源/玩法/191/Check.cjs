const A=require('./Rules.cjs'),assert=require('node:assert/strict')
let count=0
function dp(q){
 let mat=Array.from({length:9},()=>Array(q.cap+1).fill(0))
 for(let j=7;j>=0;j--)for(let a=0;a<=q.cap;a++){
  let b=a+q.wave[j]
  mat[j][a]=Math.max(a+mat[j+1][0],mat[j+1][b>q.cap?0:b])
 }
 return mat
}
for(let i=0;i<6561;i++){
 let wave=Array.from({length:8},(_,j)=>1+Math.floor(i/3**j)%3)
 let s=A.start(1,3,5,9,wave),sol=A.survey(s),mx=dp(s)
 assert.equal(sol.best,mx[0][0]);assert.equal(sol.ways.length,sol.hist[sol.best])
 assert.equal(sol.hist.slice(9).reduce((a,b)=>a+b),sol.success)
 assert.equal(sol.hist.reduce((a,b)=>a+b),256)
 let b=A.run(s,sol.ways[0])
 assert.equal(b.boat,sol.best)
 assert.equal(b.boat+b.net+b.miss+b.lost,wave.reduce((a,b)=>a+b))
 count+=sol.count
}
for(let v of [0,1,2])for(let t of [0,1,2])for(let c=3;c<=8;c++){
 let s=A.start(v,t,c),mat=dp(s)
 for(let i=0;i<256;i++){
  let q=s,str=i.toString(2).padStart(8,'0')
  for(let k of str){
   q=A.move(q,k==='1'?'D':'B')
   assert.equal(q.boat+q.net+q.miss+q.lost,q.wave.slice(0,q.n).reduce((a,b)=>a+b))
   assert(q.boat+mat[q.n][q.net]<=mat[0][0])
  }
 }
}
console.log(count,'plans for cap=5, 54 variants OK')
for(let t of [0,1,2]){let s=A.start(1,t);console.log(t,A.greedy(s).boat,A.survey(s))}
