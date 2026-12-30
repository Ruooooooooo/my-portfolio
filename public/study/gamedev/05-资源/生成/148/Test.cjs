const {Delta:d,Eave:e}=require('./Rules.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const town=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3],'utf8')):d.town()
let tests=0,points=0
function check(a){
 let t=a.lot;assert(a.n%2&&a.bay>=1.85-1e-8&&a.bay<=3.60+1e-8&&a.door>1.35)
 assert(Math.abs(a.x0-t.door[0])<1e-6&&a.z0===t.door[1])
 assert(a.parts.filter(p=>p[1]==='door').length===1)
 let max=0,gate=a.parts.find(p=>p[1]==='door')
 assert(Math.abs((a.z0-gate[5])*a.s-.895)<1e-6)
 for(let p of a.parts){
   let {mat,v,f}=e.mesh(p)
   assert(e.palette[mat]&&p[6]>0&&p[7]>0&&p[8]>0)
   for(let [x,y,z] of v){
      assert(x>=t.x+.2199&&x<=t.x+t.w-.2199&&z>=t.z-1e-7&&z<=t.z+t.h+1e-7&&y>=-1e-8)
      points++;max=Math.max(y,max)
   }
 }
 tests++
 return max
}
if(!process.argv[3]){
 for(let k=0;k<61;k++){
   for(let desired=7;desired<=17;desired++){
     let q=d.town({seed:k,desired})
     for(let t of q.lots){
       let a=e.house(t,{lod:(k+desired)%2,seed:k+30})
       check(a)
     }
   }
 }
}
let log={},plans=[],pieces=0,counts={},top=0
for(let t of town.lots){
 let a=e.house(t),b=e.house(t,{lod:1})
 top=Math.max(top,check(a));check(b)
 assert(a.n===b.n&&a.peak===b.peak&&a.door===b.door)
 counts[a.n]=(counts[a.n]||0)+1
 pieces+=a.parts.length;plans.push(a)
}
console.log({counts,top,pieces,tests,points})
if(process.argv[2]){
 let dir=process.argv[2];fs.mkdirSync(dir,{recursive:true})
 let t=plans.find(h=>h.id==='B1_2N1')||plans[0]
 let list=[['Buildings.json',JSON.stringify({schema:'quay-facade/1',town,palette:e.palette,plans})],['Shop.obj',e.obj(t)],['Shop.json',JSON.stringify(t,null,2)]]
 for(let [k,v]of list)fs.writeFileSync(dir+'/'+k,v,{flag:'wx'})
}
