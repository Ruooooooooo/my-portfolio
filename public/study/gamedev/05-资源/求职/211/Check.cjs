const H=require('./Rules.cjs'),fs=require('node:fs'),A=require('node:assert/strict')
let n=0
for(let [k,r] of Object.entries(H.preset)){
 let s=H.make(r),u=H.study(s)
 A.equal(u.meets.length,({gate:1,trap:2})[k]||0)
 A.equal(u.tri,r?4668:0)
 if(k==='fit'){
  A.equal(u.overlap.length,0)
  let d=JSON.parse(fs.readFileSync(__dirname+'/Scene/Parts.json','utf8'))
  for(let [name,tri] of u.footprint)A.equal(d[name].triangles,tri)
 }
}
const temp=H.make({x:0,z:10.3})
A.equal(H.study(temp,.24).meets.length,0)
A.equal(H.study(temp).meets.length,1)
for(let i=0;i<=80;i++)for(let j=0;j<=43;j++)for(let rot of [0,1]){
 const x=-4+.1*i,z=8.7+.1*j,u=rot?.45:1.6,v=rot?1.6:.45,b={x1:x-u,x2:x+u,z1:z-v,z2:z+v}
 for(let r of [.45,.24]){
 let m=H.road
 for(let k=1;k<m.length;k++){
  let a=m[k-1],c=m[k],p=H.segment(a,c,b,r)
  let t=H.segment(c,a,b,r)
  if(!p!==!t){A.ok(Math.abs((p??t).enter-(p??t).leave)<1e-10);continue}
  if(p){
   A.ok(Math.abs(p.enter+t.leave-1)<1e-10)
   A.ok(Math.abs(p.p[0]-x)<=u+r+1e-7&&Math.abs(p.p[1]-z)<=v+r+1e-7)
  }
  n++
 }
 }
}
console.log('checked',n)
let path=process.argv[2]
if(path){
 let d=JSON.parse(fs.readFileSync(path,'utf8'))
 console.log(H.study(H.make(d.rack)))
}
