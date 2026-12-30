// Local lab for triangulated closed meshes. No UV, no skinning, no boundaries.
const plus=(a,b)=>a.map((v,i)=>v+b[i]),minus=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k)
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const normal=(v,f)=>cross(minus(v[f[1]],v[f[0]]),minus(v[f[2]],v[f[0]]))
const unit=n=>mul(n,1/Math.sqrt(dot(n,n)))
function edges(v,f){
 let star=v.map(()=>new Set),links=new Map
 for(let face of f)for(let j=0;j<3;j++){
   let i=face[j],k=face[(j+1)%3],key=[Math.min(i,k),Math.max(i,k)].join(',')
   star[i].add(k);star[k].add(i)
   if(!links.has(key))links.set(key,[])
   links.get(key).push([i,k,face[(j+2)%3]])
 }
 for(let a of links.values())if(a.length!==2||a[0][0]!==a[1][1])throw Error('require closed oriented pairs')
 return {star,links}
}
const mean=v=>mul(v.reduce(plus,[0,0,0]),1/v.length)
function relax({v,f},fraction,lock=[]){
 let {star}=edges(v,f)
 return {v:v.map((p,i)=>lock.includes(i)?p:plus(mul(p,1-fraction),mul(mean([...star[i]].map(k=>v[k])),fraction))),f}
}
function loop({v,f}){
 let {star,links}=edges(v,f)
 let w=v.map((p,i)=>{
   const a=[...star[i]],n=a.length,beta=n===3?3/16:3/(8*n) // simplified weights
   return plus(mul(p,1-n*beta),mul(mean(a.map(j=>v[j])),n*beta))
 })
 let index=new Map
 for(let [key,[[i,j,k],[l,m,h]]] of links){
   index.set(key,w.length)
   w.push(plus(mul(plus(v[i],v[j]),3/8),mul(plus(v[k],v[h]),1/8)))
 }
 let mid=(a,b)=>index.get([Math.min(a,b),Math.max(a,b)].join(','))
 let faces=[]
 for(let [a,b,c] of f){
   let i=mid(a,b),j=mid(b,c),k=mid(c,a)
   faces.push([a,i,k],[b,j,i],[c,k,j],[i,j,k])
 }
 edges(w,faces)
 return {v:w,f:faces}
}
// Evaluate three discrete candidates against incident endpoint planes. No global simplifier.
function trial({v,f},a,b){
 let {star,links}=edges(v,f)
 let key=[Math.min(a,b),Math.max(a,b)].join(',')
 if(!links.has(key))throw Error('not an edge')
 let mutual=[...star[a]].filter(k=>star[b].has(k))
 if(mutual.length!==2)return []
 let planes=[a,b].flatMap(j=>f.filter(q=>q.includes(j)).map(q=>{
   let n=unit(normal(v,q));return [...n,-dot(n,v[q[0]])]
 }))
 return [v[a],v[b],mean([v[a],v[b]])].map(p=>{
   let error=planes.reduce((s,q)=>s+dot(q,[...p,1])**2,0)
   let w=v.slice(),out=[],seen=new Set;w[a]=p
   for(let face of f){
     let q=face.map(i=>i===b?a:i)
     if(new Set(q).size<3)continue
     let k=q.slice().sort((l,r)=>l-r).join(',')
     if(seen.has(k)||dot(normal(v,face),normal(w,q))<=1e-10)return {p,error,legal:false}
     seen.add(k);out.push(q)
   }
   const remap=out.map(t=>t.map(i=>i>b?i-1:i))
   w.splice(b,1)
   edges(w,remap)
   return {p,error,legal:true,mesh:{v:w,f:remap}}
 })
}
const oct={v:[[1,0,0],[0,1,0],[-1,0,0],[0,-1,0],[0,0,1],[0,0,-1]],f:[]}
for(let i=0;i<4;i++)oct.f.push([i,(i+1)%4,4],[(i+1)%4,i,5])
if(typeof module!=='undefined'){
 module.exports={oct,edges,relax,loop,trial}
 if(require.main===module){
  const assert=require('node:assert/strict')
  let a=relax(oct,.5,[4]),b=loop(oct),z=trial(oct,0,1)
  assert.deepEqual(a.v[0],[.5,0,0]);assert.deepEqual(a.v[4],[0,0,1])
  assert.equal(b.f.length,32);assert.equal(b.v.length,18)
  console.log('relaxed',a.v[0],'fixed',a.v[4],'subdivision V,F',b.v.length,b.f.length)
  for(let r of z)console.log('point',r.p,'plane error',r.error,'passes local filters',r.legal)
  assert.equal(z[2].legal,true);assert.equal(z[2].mesh.f.length,6)
  assert.ok(Math.abs(z[2].error-4/3)<1e-6)
 }
}
