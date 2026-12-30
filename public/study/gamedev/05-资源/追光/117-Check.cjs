const write=require('../海岸/png.cjs'),path=require('node:path'),assert=require('node:assert/strict')
const dir=process.argv[2]
function save(file,{w,h,data}){
 if(dir)write(path.resolve(dir,file+'.png'),w,h,(x,y)=>{
   let k=((h-1-y)*w+x)*4
   return Array.from(data.subarray(k,k+4))
 })
}
const lab=require('./117-Beacon.cjs')()
let q=lab.beacon()
const report=()=>console.log(q.iter,q.pos,'front',q.loss([0]).mse,'side',q.loss([90]).mse,'angle',q.loss([45]).mse)
report()
for(let k=0;k<3;k++){
  let test=[0,45],p=q.pos.slice(),eps=1e-5
  p[k]+=eps;let a=q.loss(test,p).mse;p[k]-=2*eps;let b=q.loss(test,p).mse
  assert(Math.abs((a-b)/(2*eps)-q.loss(test).gradient[k])<1e-8)
}
assert.equal(q.loss([0]).gradient[2],0)
q.step([0],20);report();assert.equal(q.pos[2],-.36)
for(let v of [0,45,90])for(let m=0;m<3;m++)save('117-P'+v+'-'+m,lab.picture(q,v,m))
q.step([0,45],60);report();assert(q.loss([90]).mse<.00003)
for(let enc of [false,true]){
 let net=lab.neural(enc)
 console.log('weights',net.count,'gradient',net.gradCheck())
 assert(net.gradCheck()<1e-8)
 function read(){console.log(net.iter,net.training(),net.error(0),net.error(1.3))}
 read();net.step(100);read();net.step(900);read()
 assert(net.gradCheck()<1e-7)
 for(let v of [0,1.3])for(let m=0;m<3;m++)save('117-N'+Number(enc)+'-'+v+'-'+m,lab.picture(net,v,m))
}
let wide=lab.neural(false,27);wide.step(1000)
console.log('wider raw inputs',wide.count,wide.training(),wide.error(0),wide.error(1.3))
