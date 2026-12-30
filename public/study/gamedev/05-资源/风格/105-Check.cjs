const run=require('./105-InkMotion.js')(),assert=require('node:assert/strict')
const {frame,hatching,process:advance,build,render}=run
for(let k of [.17,.43,.82])for(let phase of [-.74,.389,1.05]){
  for(let bands of [1,2,5])assert(Math.abs(hatching(phase,k,bands)-k)<1e-10)
}
const n=37
for(let mode=0;mode<=3;mode++){
 let {stats:s}=render(n,{mode})
 console.log(mode,s.invalid,s.used,s.wrong,s.edgeError.toFixed(5),s.mean.toFixed(5))
 if(mode===3)assert(s.wrong===0&&s.edgeError<1e-7&&s.used>30000)
 if(mode===2)assert(s.wrong>0&&s.edgeError>.001)
}
for(let period of [1.25,3.7,9])for(let anchor of [0,1,2])for(let filter of [false,true]){
 let {stats:s}=render(n,{mode:0,period,anchor,filter},0)
 console.log(period,anchor,filter,s.sailArea,s.hatchError.toFixed(5))
 if(anchor===2&&filter)assert(s.hatchError<1e-6)
}
let a=frame(36),b=frame(37),marker=d=>[d.boat+18*d.z,d.high-24*d.z]
console.log('marker',marker(a),marker(b),'mag',a.z,b.z)
