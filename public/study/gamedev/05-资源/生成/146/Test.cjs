const {Grove:g,Relief:r}=require('./Rules.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const q=r.run({}),types={pine:{seed:7,angle:24,ratio:.76,wind:.1},willow:{seed:9,angle:49,ratio:.72,wind:.2}}
const models={}
for(let k in types){
 let tree=g.plant(types[k]),mesh=g.geometry(tree)
 models[k]=mesh
 let max=Math.max(...mesh.verts.map(([x,y,z])=>Math.hypot(x,z)))
 console.log(k,max);assert(max<(k==='willow'?4.5:3.35))
}
for(let depth=0;depth<=5;depth++){
 let t=g.plant({depth}),m=g.geometry(t),map=new Map()
 assert.equal(t.leaf.length,3**depth);assert.equal(t.post.length,(3**(depth+1)-1)/2)
 for(let i=1;i<t.post.length;i++)assert.deepEqual(t.post[i].p,t.post[t.post[i].parent].end)
 assert.equal(m.faces.length,16*t.post.length+28*t.leaf.length)
 for(let [x,y,z] of m.faces)for(let [a,b] of [[x,y],[y,z],[z,x]]){
   let key=Math.min(a,b)+'/'+Math.max(a,b)
   map.set(key,(map.get(key)||0)+Math.sign(b-a))
 }
 assert([...map.values()].every(t=>t===0))
 console.log(depth,t.post.length,t.leaf.length,m.verts.length,m.faces.length)
}
for(let seed=1;seed<=100;seed++){
 let o=g.grove(q,{seed})
 assert.equal(o.trees.length+Object.values(o.failed).reduce((a,b)=>a+b),961)
 for(let [i,p]of o.trees.entries()){
   assert(p.y===q.h[p.z/2*129+p.x/2])
   for(let j=0;j<i;j++){
     let b=o.trees[j];assert(Math.hypot(p.x-b.x,p.z-b.z)>=p.r+b.r-1e-9)
   }
 }
}
const base=g.grove(q)
console.log(base.failed,base.trees.length,'accepted, willow',base.trees.filter(o=>o.kind==='willow').length)
if(process.argv[2]){
 const dir=process.argv[2];fs.mkdirSync(dir,{recursive:true})
 const colors=Array.from(q.h,(_,i)=>r.color(q,i%129,Math.floor(i/129)))
 fs.writeFileSync(dir+'/Stand.json',JSON.stringify({h:Array.from(q.h),colors,models,trees:base.trees}),{flag:'wx'})
 fs.writeFileSync(dir+'/Tree.obj',g.obj(g.plant({})),{flag:'wx'})
 fs.writeFileSync(dir+'/Trees.json',JSON.stringify(base.trees,null,2),{flag:'wx'})
}
