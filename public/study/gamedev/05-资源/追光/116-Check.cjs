const write=require('../海岸/png.cjs'),path=require('node:path'),assert=require('node:assert/strict')
const dir=process.argv[2]
function save(file,{w,h,data}){
 if(dir)write(path.resolve(dir,file+'.png'),w,h,(x,y)=>{
   let k=((h-1-y)*w+x)*4
   return Array.from(data.subarray(k,k+4))
 })
}
const room=require('./116-Room.cjs')(require('./115-Geometry.cjs'))
const draw=o=>room.draw(144,108,o)
const put=(file,a,b)=>save('116-'+file,room.picture(a,b))
const a=draw({spp:1}),b=draw({spp:1,start:1}),both=draw({spp:2})
assert(a.rgb.every((s,i)=>Math.abs((s+b.rgb[i])*.5-both.rgb[i])<1e-10))
assert(Math.abs(room.power(.1,2)+room.power(2,.1)-1)<1e-10)
const ref=draw({spp:256,seed:1392})
put('R',ref)
let out=[]
for(let spp of [1,8,32]){
 for(let method=0;method<4;method++){
   let v=draw({method,spp}),e=room.error(v,ref)
   console.log(spp,method,e.mean.toFixed(6),e.rmse.toFixed(6),v.stats.rays)
   out.push({spp,method,...v.stats,...e})
   put(method+'-'+spp,v)
   if(spp===1&&method===2)for(let f=1;f<=2;f++){
      let y=room.filter(v,f)
      put('F'+f,y);put('E'+f,y,ref)
      console.log('filter',f,room.error(y,ref))
   }
   if(spp===32&&method<3)assert(Math.abs(e.mean-e.refMean)<.012)
   if(spp===32&&method===3)assert(Math.abs(e.mean-2*e.refMean)<.012)
 }
}
let direct=draw({method:2,spp:32,depth:1})
put('D',direct)
console.log('direct',room.error(direct,ref))
for(let [x,y] of [[56,59],[52,60],[68,84],[72,92],[82,52],[88,77]]){
 function pick(a){return Array.from(a.rgb.slice((y*144+x)*3,(y*144+x)*3+3),n=>n.toFixed(4))}
 console.log(x,y,ref.id[y*144+x],pick(direct),pick(ref))
}
if(process.argv[3])require('node:fs').writeFileSync(process.argv[3],JSON.stringify(out,null,1))
