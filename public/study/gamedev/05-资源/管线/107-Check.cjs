// node 107-Check.cjs [optional folder for raw reference fields]
const bench=require('./107-Filter.cjs')(require('../风格/098-Lantern.cjs')())
const assert=require('node:assert/strict')
const dir=process.argv[2],fs=require('node:fs'),p=require('node:path')
function put(name,a){if(dir)fs.writeFileSync(p.resolve(dir,'107-'+name+'.raw'),Buffer.from(a.buffer),{flag:'wx'})}
const src=bench.input(),params={s:1.6,r:3,q:.095},results=[0,1,2,3,4].map(mode=>bench.run(src,{...params,mode}))
for(let i=0;i<5;i++){
 let m=bench.metric(results[i])
 console.log(i,m.map(x=>x.toFixed(6)).join('  '));put(i,results[i])
}
assert(bench.metric(results[3])[2]<bench.metric(results[2])[2])
let idx=bench.at(128,128)
for(let point of [false,true]){
 let a=bench.input(.06,531,point)
 for(let mode of [0,2,3,4]){
    let {den,out}=bench.inspect(a,128,128,{...params,mode})
    console.log(point,mode,'weight',1/den,'R',out[idx])
 }
}
for(let mode of [0,1,2,3,4]){
 let constField=bench.run(new Float32Array(src.length).fill(.17),{...params,mode})
 assert(constField.every(v=>Math.abs(v-.17)<1e-5))
}
let p0=bench.inspect(src,91,132,{...params,mode:3})
console.log('Probe',src[p0.i+3],src[p0.i],p0.den,p0.out[p0.i])
