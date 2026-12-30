const n=require('./Rules.cjs'),assert=require('node:assert/strict')
let seam=0,ref=0,der=0
for(let i=0;i<2000;i++){
 let x=n.uniform(i,0,22)*3-1.5,y=n.uniform(i,1,22)*4-1.7
 let s=i%7
 const a=n.cell(x,y,s,0,2),b=n.cell(x,y,s,0,4)
 ref=Math.max(ref,Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]));assert.deepEqual(a,b)
 let f=(x,y)=>n.coast(x,y,{seed:s}).rough
 seam=Math.max(seam,Math.abs(f(x,y)-f(x+1,y)),Math.abs(f(x,y)-f(x,y-1)))
 let h=1e-5,m=Math.floor(x),v=t=>n.perlin(t,y,s,8)
 der=Math.max(der,Math.abs((v(m+h)-v(m))/h-(v(m)-v(m-h))/h))
 assert(Number.isFinite(n.simplex(x,y,s)))
}
assert(seam<1e-9&&ref===0&&der<.001)
console.log({seam,ref,der})
let o={seed:9,warp:.48,oct:5,gain:.52}
for(let p of [[0,.4],[1,.4],[.35,.72],[.64,.15]]){
 console.log(p,n.color(...p,o),n.coast(...p,o).rough)
}
// Scalar 1D scan, 32 output samples per tile. Compare two versions to a 64x box integral.
for(let mode of ['none','fade']){
 let sum=0,nx=32
 for(let i=0;i<nx;i++)for(let j=0;j<20;j++){
  let f=(t,foot=0)=>n.fbm((i+t)*8/nx,j*.431,9,7,.74,8,foot)
  let ref=0;for(let h=0;h<64;h++)ref+=f((h+.5)/64)/64
  sum+=Math.abs(f(.5,mode==='none'?0:8/nx)-ref)
 }
 console.log(mode,sum/(nx*20))
}
