const lab=require('./114-Pier.cjs')(require('../风格/098-Lantern.cjs')())
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),write=require('../海岸/png.cjs')
let dir=process.argv[2],proof=process.argv[3]
for(let [i,q] of [{kind:0},{kind:1},{kind:2},{kind:2,tag:9},{kind:2,shift:1},{kind:2,bias:160},{kind:0,extra:true},{kind:2,extra:true,z:169,tag:9},{kind:2,bias:3.5,axis:160,z:320}].entries()){
 let v=lab.frame(q)
 console.log(i,JSON.stringify(v.stats))
 if(dir)for(let j of i===2?[0,1,2,3,4,5,6]:[0,6]){
   let data=lab.picture(v,j)
   write(path.resolve(dir,'114-'+i+'-'+j+'.png'),256,256,(x,y)=>{
      let k=((255-y)*256+x)*4
      return Array.from(data.subarray(k,k+4))
   })
 }
 if(proof&&q.kind!==1&&!q.shift){
    fs.writeFileSync(path.join(proof,i+'.raw'),Buffer.from(v.field.buffer))
    fs.writeFileSync(path.join(proof,i+'.mask'),Buffer.from(v.mask.buffer))
    fs.writeFileSync(path.join(proof,i+'.json'),JSON.stringify([q.tag??5,q.bias??1,q.kind===0?1:0,0]))
 }
 if(i===2)assert.equal(v.stats.onBoard,0)
 if(i===0||i===1)assert(v.stats.onBoard>0)
}
