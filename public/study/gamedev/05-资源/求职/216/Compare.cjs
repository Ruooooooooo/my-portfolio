const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict')
const mod=new WebAssembly.Module(fs.readFileSync(path.join(__dirname,'Relay.wasm')))
const r=new WebAssembly.Instance(mod).exports
const bytes=process.argv[2]?fs.readFileSync(process.argv[2]):null
let steps=0,win=0,stats={cppTests:[0,0],csTests:[0,0]}
for(let j=0;j<5120;j++){
 let varied=j>=4096,m=j%2,limit=1+Math.floor(j/2)%8,mask=Math.floor(j/16)%256*2
 let seed=j+833
 a.equal(r.reset(m,limit),0)
 for(let f=0;f<(varied?128:80);f++){
  let cmd=+(f===0)
  if(varied){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    if(f%7===0)mask=((seed>>>25)&31)*2
    if(f>0)cmd=seed%41===1?2:seed%17===0?1:0
  }
  let ev=r.tick(cmd,mask)
  if(ev&4)win++
  if(bytes){
    for(let i=0;i<9;i++){
      let expected=bytes.readInt32LE(steps*40+i*4)
      if(r.get(i)!==expected)throw Error(JSON.stringify([j,f,i,r.get(i),expected,cmd,mask]))
    }
    stats.csTests[m]+=bytes.readInt32LE(steps*40+36)
  }
  stats.cppTests[m]+=r.get(9)
  steps++
 }
}
if(bytes)a.equal(bytes.length,steps*40)
a.equal(r.reset(2,1),-1);let f=r.get(0)
a.equal(r.tick(0,1),-1);a.equal(r.get(0),f)
a.equal(steps,458752)
console.log(JSON.stringify({steps,win,fieldsCompared:bytes?9:0,stats}))
