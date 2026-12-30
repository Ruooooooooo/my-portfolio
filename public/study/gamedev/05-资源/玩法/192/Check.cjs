const A=require('./Rules.cjs'),assert=require('node:assert/strict')
let cases=0
for(let n=2;n<=36;n++)for(let k=1;k<=Math.min(n,6);k++){
 let p=[1]
 for(let d=0;d<=n;d++){
  let r=A.row({...A.base,n,k,pre:6*Math.ceil(d/6)-d,batch:6,h:Math.ceil(d/6)})
  assert.equal(r.d,d)
  assert.equal(r.den,r.dist.reduce((a,b)=>a+b.count,0))
  assert(Math.abs(r.mean-4*d*k/n)<1e-10)
  for(let item of r.dist)assert(Math.abs(item.p-(p[item.i]||0))<1e-11)
  cases++
  if(d===n)break
  let b=Array(k+1).fill(0)
  p.forEach((w,j)=>{
   let chance=(k-j)/(n-d)
   if(w<=0)return
   b[j]+=w*(1-chance)
   if(j<k)b[j+1]+=w*chance
  })
  p=b
 }
}
assert.throws(()=>A.row({...A.base,n:2,k:3}))
let x=A.row(A.base)
assert.deepEqual(x.dist.map(q=>q.count),[8,56,56])
console.log(cases,'cross-checks, base',x)
