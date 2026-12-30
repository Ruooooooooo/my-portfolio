const box=require('./110-History.cjs')(require('../风格/105-InkMotion.js')())
const assert=require('node:assert/strict')
const dir=process.argv[2],path=require('node:path'),write=require('../海岸/png.cjs')
let list=[
 {still:true,mode:1,steps:1},{still:true,mode:1,steps:2},{still:true,mode:1,steps:3},{still:true,mode:1,steps:4},
 {still:true,mode:1,steps:4,jitter:false},
 {mode:0},{mode:1},{mode:2},{mode:3},{mode:4},{mode:3,reverse:true},
 {mode:4,flash:true},{mode:4,flash:true,reactive:true},
 {mode:0,scale:1},{mode:1,scale:1},{mode:2,scale:1},{mode:3,scale:1},{mode:4,scale:1},
 {still:true,mode:1,steps:4,scale:1,weight:.5},
 {mode:3,scale:1,flash:true},{mode:3,scale:1,flash:true,reactive:true},
 {mode:4,weight:0},{mode:3,scale:1,weight:.39}
]
list.forEach((opt,i)=>{
 let a=box.run(37,opt)
 assert(a.out.every(v=>Number.isFinite(v)))
 console.log(i,a.error.toFixed(6),a.sail.toFixed(6),...a.counts)
 if(i===3)assert(a.error<1e-7)
 if(dir)for(let view of i===9?[0,1,2,3,4,5,6]:[0]){
    let data=box.picture(a,view)
    write(path.join(dir,'110-'+(view?30+view:i)+'.png'),320,180,(x,y)=>Array.from(data.slice(4*((179-y)*320+x),4*((179-y)*320+x+1))))
 }
})
for(let n of [8,22,51,68,91,104]){
 console.log('held out',n,[{mode:0},{mode:4},{mode:4,weight:0}].map(o=>box.run(n,o).error.toFixed(6)).join(' '))
}
