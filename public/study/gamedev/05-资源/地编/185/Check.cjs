const fs=require('node:fs'),assert=require('node:assert/strict')
const fn=require('./Meter.cjs')
for(let i=0;i<=42;i++){
 let w=21+i%6,h=22+i%5,a=new Uint8Array(w*h*4),b=new Uint8Array(w*h*4),u=[],rgb=[]
 for(let j=0;j<w*h;j++){
  a[4*j]=(j*1021+i)%256;a[4*j+1]=(j*42+i)%256;a[4*j+2]=(j+3*i)%256
  rgb.push(.2126*a[4*j]+.7152*a[4*j+1]+.0722*a[4*j+2])
  if(i&&((j*11732+12*i)%317<i||i===42)){u.push(j);b[j*4]=255}
 }
 let near=[]
 for(let j=0;j<w*h;j++){
  let d=Infinity
  for(let k of u)d=Math.min(d,Math.max(Math.abs(j%w-k%w),Math.abs(Math.floor(j/w)-Math.floor(k/w))))
  if(d>=3&&d<=9)near.push(rgb[j])
 }
 let o=fn(a,b,w,h);assert.equal(u.length,o.area)
 if(o.area)assert.equal(near.length,o.ringPixels)
 if(near.length)assert.ok(Math.abs(near.reduce((a,b)=>a+b,0)/near.length-o.ring)<1e-7)
}
let x=JSON.parse(fs.readFileSync(__dirname+'/Readings.json','utf8'))
let row=['case,area,globalMean,darkRatio,nearClipRatio,windowMean,ringPixels,ringMean,difference']
for(let q of x){
 let r=q.result
 row.push([q.name,r.area,r.mean,r.dark,r.nearClip,r.lamp,r.ringPixels,r.ring,r.diff].join(','))
}
fs.writeFileSync(__dirname+'/Light.csv',row.join('\n'))
console.log('环带对照 43；生成 Light.csv',x.length)
