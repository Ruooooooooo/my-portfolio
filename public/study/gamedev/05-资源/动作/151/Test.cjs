const L=require('./Rules.cjs'),fs=require('node:fs'),assert=require('node:assert/strict')
for(let mode of ['heavy','light','even']){
 let m=Infinity
 for(let i=0;i<=4800;i++){
   let p=L.pose(i/100,mode)
   for(let [a,b,k]of [['ankle','knee','shin'],['knee','hip','thigh'],['hip','shoulder','torso'],['shoulder','elbow','upper'],['elbow','hand','lower']]){
    let len=Math.hypot(...p[a].map((n,j)=>n-p[b][j]))
    assert(Math.abs(len-L.L[k])<1e-7)
   }
   if(p.frame>=8)assert.deepEqual(p.box,p.hand)
   if(p.airborne){
     m=Math.min(p.margin,m);assert(p.box[1]>.53)
   }else assert.equal(p.box[1],.53)
   assert(p.ankle[0]===0&&p.ankle[1]===.112)
 }
 assert(m>0)
 let poses=L.series(mode)
 console.log(mode,m,poses.find(t=>t.airborne).frame,Math.max(...poses.map(t=>t.vy||0)))
 if(process.argv[2]){
    fs.mkdirSync(process.argv[2],{recursive:true})
    fs.writeFileSync(process.argv[2]+'/'+mode+'.json',JSON.stringify({fps:L.fps,mode,poses}),{flag:'wx'})
 }
}
assert(L.pose(17,'heavy',64).margin<0)
