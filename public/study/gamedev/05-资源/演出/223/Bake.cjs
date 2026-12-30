// node Bake.cjs Rehearsal.json Show.bytes
const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict')
let prev=fs.existsSync(path.join(__dirname,'Rules.cjs'))?__dirname:path.join(__dirname,'../222')
const {Kite:K,Sheets:B}=require(path.join(prev,'Rules.cjs'))
const board=B.validate(JSON.parse(fs.readFileSync(process.argv[2]||path.join(prev,'Rehearsal.json'),'utf8').replace(/^\uFEFF/,'')))
const out=process.argv[3]||path.join(__dirname,'Show.bytes')
let log=B.test(board)
if(log.length)console.warn(log)
let {items}=K.make(),raw=Buffer.alloc(10000000),at=0
function int(q){raw.writeUInt32LE(q>>>0,at);at+=4}
function val(q){A.ok(Number.isFinite(q));raw.writeFloatLE(q,at);at+=4}
function ascii(q){A.ok(/^[a-z0-9-]+$/i.test(q));int(q.length);raw.write(q,at,'ascii');at+=q.length}
raw.write('LAMP',0,'ascii');at=4
for(let n of [1,24,1440,items.length,board.shots.length])int(n)
for(let q of board.shots){ascii(q.id);int(q.in);int(q.out);int(q.cam)}
let triangles=0
for(let {name,faces} of items){
 ascii(name);int(faces.length);triangles+=faces.length
 for(let f of faces){
  f.slice(0,9).forEach(val)
  let rgb=parseInt(f[9].slice(1),16);int(rgb+f[10]*16777216)
 }
}
for(let j=0;j<1440;j++){
 let {s,C}=K.take(j,board.shots)
 ;[...C.eye,...C.forward,...C.high,C.fov,...s.light,s.glow,s.storm].forEach(val)
 items.forEach(q=>(s.beats[q.name]||K.mat()).forEach(val))
}
let bytes=raw.subarray(0,at)
fs.writeFileSync(out,bytes,{flag:'wx'})
console.log(out,bytes.length,items.length,triangles)
