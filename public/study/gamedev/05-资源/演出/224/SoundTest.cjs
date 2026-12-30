const Q=require('./Foley.cjs'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
let m=Q.mix()
console.log({peak:m.peak,rms:m.rms,seconds:m.L.length/m.rate,peakdb:20*Math.log10(m.peak),rmsdb:20*Math.log10(m.rms)})
for(let off=-12;off<=12;off++){
 let q=Q.mix(1104,1224,{weather:0,body:0,delay:off})
 assert.equal(q.L.findIndex(x=>x!==0),(48+off)*Q.per)
 assert.equal(q.R.findIndex(x=>x!==0),(48+off)*Q.per)
}
for(let [a,b] of [[0,24],[234,272],[693,805],[1120,1157],[1400,1440]]){
 let q=Q.mix(a,b),diff=0
 for(let k of ['L','R'])for(let j=0;j<q[k].length;j++)diff=Math.max(diff,Math.abs(q[k][j]-m[k][a*2000+j]))
 console.log(a,b,diff);assert.ok(diff<1e-5)
}
let p=Q.pcm(m)
assert.equal(p.byteLength,11520044)
if(process.argv[2])fs.writeFileSync(process.argv[2],Buffer.from(p),{flag:'wx'})
console.log('25 offsets, stereo and cutout consistency passed')
