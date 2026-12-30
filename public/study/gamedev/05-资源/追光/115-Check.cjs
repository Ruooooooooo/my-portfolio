const write=require('../海岸/png.cjs'),path=require('node:path'),assert=require('node:assert/strict')
const dir=process.argv[2]
function save(file,{w,h,data}){
 if(dir)write(path.resolve(dir,file+'.png'),w,h,(x,y)=>{
   let k=((h-1-y)*w+x)*4
   return Array.from(data.subarray(k,k+4))
 })
}
const g=require('./115-Geometry.cjs'),lab=require('./115-Brass.cjs')(g)
let z=g();z.ball([0,0,5],1,{});let a=z.build()
assert.equal(z.hit([0,0,0],[0,0,1]).t,4)
assert.equal(z.hit([0,0,5],[0,0,1]).t,1)
assert.equal(z.hit([0,0,0],[0,0,1],3),null)
assert.equal(z.hit([2,0,0],[0,0,1]),null)
assert.equal(z.hit([1,0,0],[0,0,1]).t,5)
assert(!z.refract([.8,-.6,0],[0,1,0],1.5))
const q=g();q.tri([0,0,2],[1,0,2],[0,1,2],{});q.build()
assert.equal(q.hit([.25,.25,0],[0,0,1]).t,2);assert(!q.hit([.7,.7,0],[0,0,1]))
console.log('shapes',lab.geo.shapes.length)
const ref=lab.frame(),slow=lab.frame(384,216,{bvh:false})
console.log('reference',ref.stats,'linear',slow.stats)
assert(Buffer.from(ref.data).equals(Buffer.from(slow.data)))
console.log('equal. probe depths')
for(let [x,y] of [[139,108],[234,112],[243,102],[135,101],[145,99],[121,91]]){
 let memo=[];lab.pixel(x+.5,y+.5,384,216,{},memo);console.log(x,y,memo.map(t=>t.name+':'+t.t?.toFixed(2)).join(' → '))
}
for(let [i,o] of [{},{depth:0},{depth:1},{index:1},{shadows:false},{mode:1},{mode:3}].entries()){
  let f=lab.frame(640,360,{aa:i===0?3:1,...o})
  save('115-'+i,f)
}
