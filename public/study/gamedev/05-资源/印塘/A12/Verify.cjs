const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const entry=path.basename(process.argv[2]||'') // optional file with little endian reference records
const bytes=fs.readFileSync(path.join(__dirname,'Edges.wasm'))
const wasm=new WebAssembly.Module(bytes)
const API=()=>new WebAssembly.Instance(wasm).exports
const engine=API(),fallback=require('./Plain.js')()
const records=JSON.parse(fs.readFileSync(path.join(__dirname,'Cases.json'),'utf8'))
function word([raw,n,b,t]){return raw|(n<<8)|(b<<16)|(t<<24)}
for(let system of [engine,fallback]){
  records.table.forEach((q,m)=>assert.equal(system.classify(m),word(q)))
  for(let {board,values} of records.boards){
    let a=board.split('/'),w=a[0].length,h=a.length
    assert.equal(system.init(w,h),1)
    for(let k=0;k<w*h;k++)if(a[Math.floor(k/w)][k%w]==='1')assert.equal(system.toggle(k%w,Math.floor(k/w)),1)
    assert.equal(system.init(65,h),0)
    assert.equal(system.init(w,0),0)
    assert.equal(system.read_cell(w,h),-2)
    assert.equal(system.toggle(-1,-1),0)
    for(let k=0;k<w*h;k++)assert.equal(system.read_cell(k%w,Math.floor(k/w)),values[k])
    for(let k of [-1,256])assert.equal(system.classify(k),-2)
  }
}
let other=API()
assert.equal(other.read_cell(0,0),-2)
const ref=entry?fs.readFileSync(process.argv[2]):null
if(ref)assert.equal(ref.length,65536*16*4)
engine.init(4,4);fallback.init(4,4)
let old=0
for(let i=0;i<65536;i++){
  let q=i^(i>>1),bit=31-Math.clz32(old^q)
  if(i){
    assert.equal(engine.toggle(bit%4,bit>>2),1)
    assert.equal(fallback.toggle(bit%4,bit>>2),1)
  }
  for(let k=0;k<16;k++){
    let n=engine.read_cell(k%4,k>>2)
    if(ref&&ref.readInt32LE(4*(16*i+k))!==n)throw Error('ref '+i+' cell '+k)
    if(n!==fallback.read_cell(k%4,k>>2))throw Error('JS '+i+' cell '+k)
  }
  old=q
}
assert.equal(other.read_cell(0,0),-2)
console.log('C++/wasm, JS, 65536 maps, 1048576 cells, 2 instances; Python records',!!ref)
