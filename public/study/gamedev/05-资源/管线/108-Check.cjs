const Night=require('./108-Night.cjs'),Lens=require('./108-Lens.cjs'),assert=require('node:assert/strict')
const path=require('node:path'),write=require('../海岸/png.cjs')
const scene=Night(0,1,1),W=scene.W,H=scene.H
function save(n,res,mode=0){
 if(!process.argv[2])return
 const frame=res.picture(mode)
 write(path.resolve(process.argv[2],'108-'+n+'.png'),W,H,(x,y)=>{
   let k=(x+(H-1-y)*W)*4;return Array.from(frame.subarray(k,k+4))
 })
}
let A=Lens(scene)
assert.equal(A.lookup(1,1,1,0),A.lut[A.lut.length-3])
assert(A.display.every(x=>x>=0&&x<=1))
for(let k=0;k<9;k++)save(k,A,k)
const srcp=3*(153*W+274)
function report(n,a){
 console.log(n,'count',a.count,'peak',a.peak.toFixed(5),[1,3,4,5,0].map(j=>a.fields[j][srcp].toFixed(5)).join('/'))
}
report('A',A)
let raw=-1
for(let [j,opt] of [
  [9,{early:true}],
  [10,{amount:2.42,threshold:.2,ev:1.1,flare:.8}],
  [11,{focus:2.8,aperture:2.25}],
  [12,{travel:3.5,warp:.12,fringe:3}],
  [13,{amount:0,flare:0,warp:0,vig:0,fringe:0,travel:0,aperture:0,grade:0,ev:0}],
  [14,{amount:.19,threshold:1.5,ev:-.5,flare:0,warp:0,vig:.17,fringe:0,travel:.26,aperture:.28,grade:.63}],
  [15,{grade:0}],[16,{grade:1}]
]){
 let b=Lens(scene,opt)
 save(j,b);report(j,b)
 assert(b.fields.every(f=>f.every(v=>Number.isFinite(v))))
 if(j===9)assert.equal(b.count,0)
 if(j===13){
    let d=0;for(let i=0;i<scene.rgb.length;i++){let t=scene.rgb[i];d=Math.max(d,Math.abs(b.display[i]-t/(1+t)))}
    console.log('neutral',d);assert(d<1e-6)
 }
}
console.log(A.levels.map(x=>x[1]+'x'+x[2]).join(','))
