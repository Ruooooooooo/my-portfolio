const fs = require('node:fs'), path = require('node:path')
const out=f=>path.join(__dirname,f)
const payload=fs.readFileSync(out('Edges.wasm'))
const test = new WebAssembly.Instance(new WebAssembly.Module(payload)).exports
const data=JSON.parse(fs.readFileSync(out('Cases.json'),'utf8'))
for(let [k,[raw,n,b,r]] of data.table.entries()){
 if(test.classify(k)!==(raw|(n<<8)|(b<<16)|(r<<24)))throw Error('unexpected classification at '+k)
}
const source=fs.readFileSync(out('Pond.vfl'),'utf8').replaceAll('\r','').trim()
if(!source.includes('// @board.begin')||!source.includes('// @board.end'))throw Error('keep the sample board markers')
fs.writeFileSync(out('Core.js'),'const PondBinary='+JSON.stringify(payload.toString('base64'))+';\n')
fs.writeFileSync(out('WriteVex.js'),'const vexSource='+JSON.stringify(source)+';\n')
console.log('Core.js, WriteVex.js updated')
