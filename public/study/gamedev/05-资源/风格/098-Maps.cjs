// Keep ../海岸/png.cjs together with this program. Run in a copy of 05-资源.
const book=require('./098-Lantern.cjs')(),write=require('../海岸/png.cjs'),path=require('node:path')
const dir=path.join(__dirname,'../Shader/图'),check=require('node:assert/strict')
for(let n of [12,32,64]){
 let mesh=book.model(n)
 check.equal(mesh.counts[3],0);check.equal(mesh.counts[1],0)
 for(let cut of [9,32,64]){
   let result=book.render(mesh,{side:640,cut})
   console.log(n,mesh.P.length,mesh.F.length,mesh.counts,cut,result.counts,result.pass,result.tested)
   if(n===32&&cut===32){
     for(let j=0;j<4;j++)write(path.join(dir,'098-'+j+'.png'),640,640,(x,y)=>result.pixel(x,y,j))
     for(let [k,yaw] of [[4,46],[8,13],[12,0]]){
        let diff=book.render(mesh,{side:640,cut,yaw})
        for(let j=0;j<4;j++)write(path.join(dir,'098-'+(k+j)+'.png'),640,640,(x,y)=>diff.pixel(x,y,j))
     }
   }
 }
}
