const G=require('./Rules.cjs'),assert=require('node:assert/strict')
let checked=0,err=0,seed=33
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function through(q,X,Y){
 for(let Z of [5.8,6.2]){
  let x=q.x+(X-q.x)*(Z-q.z)/(24-q.z),y=q.y+(Y-q.y)*(Z-q.z)/(24-q.z)
  if(Math.abs(x-q.mid)>q.width*.5||y>q.head||y<0)return false
 }
 return true
}
for(let i=0;i<2048;i++){
 let q={mid:rand()*1.4-.7,head:2+rand()*2.5,width:1.2+rand()*2.4,x:rand()*1.3-.65,y:.9+rand()*1.3,z:-1+rand()*6.5}
 let s=G.scan(q)
 let full=true
 for(let [k,[l,r,b,t]] of G.lamps.entries()){
  let count=0,n=48
  for(let x of [l,r])for(let y of [b,t])full=full&&through(q,x,y)
  for(let j=0;j<n;j++)for(let a=0;a<n;a++)if(through(q,l+(r-l)*(a+.5)/n,b+(t-b)*(j+.5)/n))count++
  err=Math.max(err,Math.abs(s.shown[k].amount-count/n/n))
  checked++
 }
 assert.equal(s.margin>=0,full)
}
assert.equal(G.span(G.first).full,16);assert.equal(G.span(G.edit).full,27)
assert(err<2/48)
console.log('灯面',checked,'随机门眼组合，网格采样最大绝对偏差',err)
