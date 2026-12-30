const assert=require('node:assert/strict'),fs=require('node:fs')
const B=require('./Bones.cjs')
const data=JSON.parse(fs.readFileSync(__dirname+'/Heavy/Checks.json'))
let worst=0,head=0,gaps=0
for(let f=0;f<data.frames.length;f++){
   const current=data.frames[f].bones
   for(let name in data.rest){
      let p=B.at(data,f,name)
      worst=Math.max(worst,p.diff)
      if(f===0)for(let i=0;i<4;i++)for(let j=0;j<4;j++)assert(Math.abs(p.change[i][j]-(i===j?1:0))<1e-5)
      if(/^Fore|^Shin|^Boot|^Grip|^Face|^Neck|^Hub/.test(name)){
         let parent=data.rest[name].parent
         const a=data.rest[parent],M=current[parent]
         for(let i=0;i<3;i++){
           let tail=M[i][3]+M[i][1]*a.length
           let v=Math.abs(p.P[i][3]-tail)
           head=Math.max(head,v);assert(v<1e-5)
         }
      }
      if(name==='Cargo'){
        let q=current.Cargo_CTL
        for(let i=0;i<4;i++)for(let j=0;j<4;j++)assert(Math.abs(q[i][j]-p.P[i][j])<1e-5)
      }
   }
   for(let k of ['Grip.L','Grip.R'])if(f>=8)gaps=Math.max(gaps,Math.hypot(...current[k].slice(0,3).map((row,i)=>row[3]-current.Cargo[i][3]-(i===1?(k==='Grip.L'?.255:-.255):0))))
}
console.log('matrix, connected joint, grip',worst,head,gaps)
assert(worst<2e-5&&gaps<1e-5)
