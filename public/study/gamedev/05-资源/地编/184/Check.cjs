const Q=require('./Rules.cjs'),assert=require('node:assert/strict')
const {sub,cross,dot}=Q
function obstruct(a,d,f){
 let origin=f.slice(0,3),u=sub(f.slice(3,6),origin),v=sub(f.slice(6,9),origin)
 let p=cross(d,v),det=dot(u,p)
 if(Math.abs(det)<1e-10)return false
 let s=sub(a,origin),r=dot(s,p)/det
 if(r< -1e-8||r>1+1e-8)return false
 let q=cross(s,u),b=dot(d,q)/det
 if(b< -1e-8||r+b>1+1e-8)return false
 let t=dot(v,q)/det
 return t>0.000001&&t<.999999
}
function firstObject(scene,o,t){
 let d=sub(t,o),xmin=Math.min(o[0],t[0]),xmax=Math.max(o[0],t[0])
 for(let m of scene.items){
  for(let f of m.faces){
   if(f[10]===1||Math.max(f[2],f[5],f[8])<o[2]||Math.min(f[2],f[5],f[8])>24||Math.max(f[0],f[3],f[6])<xmin||Math.min(f[0],f[3],f[6])>xmax||Math.max(f[1],f[4],f[7])<o[1])continue
   if(obstruct(o,d,f))return m.name
  }
 }
 return null
}
function visibility(scene){
 let all=0,jobs=0,obstacles={}
 for(let x of [-.45,0,.45])for(let y of [1.4,1.6,1.9])for(let z of [0,2,4]){
  let clear=true
  for(let a of [3.3,3.85,4.15,4.7])for(let b of [6.5,7.9]){
   let hit=firstObject(scene,[x,y,z],[a,b,24])
   jobs++
   if(hit){obstacles[hit]=(obstacles[hit]||0)+1;clear=false}
  }
  if(clear)all++
 }
 return {all,jobs,obstacles}
}
function audit(scene){
 let n=0
 for(let item of scene.items)for(let f of item.faces){
  assert(f.length===11&&f.slice(0,9).every(Number.isFinite)&&/^#[0-9a-f]{6}$/i.test(f[9]))
  n++
 }
 assert.equal(n,scene.count)
 let invalid=[]
 for(let i=0;i<=600;i++){
  let [x,y,z]=Q.path(i/600)
  if(!Q.valid(scene,x,z))invalid.push(i)
 }
 return {n,bad:invalid.length,first:invalid[0],last:invalid.at(-1)}
}
let main=Q.make(),bad=Q.make({block:true}),orig=Q.make({fix:false}),full=Q.make({simple:false})
let output={checks:[audit(main),audit(bad),audit(full)],main:visibility(main),old:visibility(orig)}
console.log(output)
assert.equal(output.checks[0].bad,0)
assert(output.checks[1].bad>0)
assert.equal(output.main.all,27)
assert.equal(output.old.all,16)
if(process.argv[2])require('node:fs').writeFileSync(process.argv[2],JSON.stringify(output,null,2))
