const M=require('./Rules.cjs'),assert=require('node:assert/strict'),{X,Z,N,W,H}=M
let tests=0
// Reach cost is the lowest possible maximum barrier along an axis-aligned route to the river.
for(let open of [false,true]){
 const t=M.terrain(open),d=Array(N).fill(Infinity),seen=new Set()
 for(let x=X;x<X+W;x++)d[M.cell(x,Z+H-1)]=t.h[M.cell(x,Z+H-1)]
 for(let n=0;n<N;n++){
  let best=-1
  for(let a=0;a<N;a++)if(!seen.has(a)&&(best<0||d[a]<d[best]))best=a
  seen.add(best)
  let [x,z]=M.where(best)
  for(let [i,j] of [[x,z+1],[x,z-1],[x-1,z],[x+1,z]]){
   if(i<X||i>=X+W||j<Z||j>=Z+H)continue
   const v=M.cell(i,j)
   d[v]=Math.min(d[v],Math.max(d[best],t.h[v]))
  }
 }
 for(let l=-180;l<=-40;l++){
  let u=M.flood(t,l)
  for(let i=0;i<N;i++){assert.equal(!!u[i],d[i]<=l);tests++}
 }
 assert.equal(d[M.cell(-25,11)],open?-80:20)
 console.log(open?'缺口':'封堤',M.summary(M.make(open)))
}
assert.deepEqual(require('./OldMarsh.json'),M.make(true,-75))
console.log('水位与连通对照',tests)
