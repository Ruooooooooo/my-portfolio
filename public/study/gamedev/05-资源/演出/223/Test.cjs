const {Kite:K,Sheets:A,ShowTime:M}=require('./Rules.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const path=require('node:path'),dir=__dirname
const data=fs.readFileSync(process.argv[2]||path.join(dir,'Show.bytes'))
const r=M.read(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength))
const layout=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3],'utf8')):A.create()
const a=M.loadBoard(layout)
let diff=0,samples=0
for(let i=0;i<1440;i++){
 let x=r.get(i),y=a.get(i)
 assert.equal(x.clip.id,y.clip.id)
 for(let m of ['PilotHead','KeeperHead','KeeperFoot','Lamp','Grip','Skiff'])for(let p of [[0,0,0],[.15,.17,.3]]){
   let proj=u=>K.project(u.C,K.pt(u.s.beats[m],p))
   let e=proj(x),q=proj(y)
   if(e[2]<.12||q[2]<.12)continue
   diff=Math.max(diff,Math.abs(e[0]-q[0])*960,Math.abs(e[1]-q[1])*540);samples++
 }
}
assert.ok(diff<.16)
for(let step=1;step<=1500;step++){
 let u=M.start()
 for(let j=0;j<1440;j+=step){M.move(u,j);assert.deepEqual(M.move(u,j),[])}
 M.move(u,1439)
 assert.deepEqual(u.sent,M.mark)
 M.move(u,0,'preview');assert.deepEqual(M.move(u,1439),[])
}
assert.throws(()=>M.read(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength-4)))
console.log({samples,diff,steps:1500})
