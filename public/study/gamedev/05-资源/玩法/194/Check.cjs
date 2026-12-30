const {Press:P,Catalog:C}=require('./Rules.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
const clone=o=>JSON.parse(JSON.stringify(o))
let d=C.sample,ctx=C.compile(d),raw=ctx.pack
assert.deepEqual(C.importRuntime(raw),raw)
assert.deepEqual(C.fromTSV(C.toTSV(d)),d)
assert.deepEqual(C.compile({...d,sheets:d.sheets.slice().reverse()}).pack,raw)
assert.deepEqual(C.readJSON(JSON.stringify(d)),d)
assert.throws(()=>C.readJSON('{"a":1,"\\u0061":2}'),/重复字段/)
assert.throws(()=>C.readJSON('{"x":{},"x"'+(' '.repeat(600))+':null}'),/重复字段/)
let n=0
for(let [edit,pattern] of [
 [a=>a.version++,/版本/],
 [a=>a.sheets.push(a.sheets[0]),/重复 id/],
 [(a,r)=>r.mode='multi',/mode/],
 [(a,r)=>r.start=['C6'],/start/],
 [(a,r)=>r.base='tide_one',/循环继承/],
 [(a,r)=>r.base='unknown',/找不到/],
 [(a,r)=>r.limit='4',/整数/],
 [(a,r)=>r.reward=null,/整数/],
 [(a,r)=>r.avoid=['C2'],/同时/],
 [(a,r)=>r.limit=2,/无解/],
 [(a,r)=>r.sorce=1,/未知字段/],
 [(a,r)=>delete r.goal,/未配置/],
 [(a,r)=>r.start=['B4','B4'],/重复格/],
 [(a,r)=>r.avoid='[]',/数组/],
 [(a,r)=>r.id='',/无效/],
 [(a,r)=>r.name='=99',/单行/],
 [(a,r)=>r.name='X\nY',/单行/]
]){let t=clone(d);edit(t,t.sheets[1]);assert.throws(()=>C.compile(t),pattern);n++}
assert.throws(()=>C.compile(d,1),/未定/)
let t=clone(d);t.sheets[1].limit=3
assert.equal(C.diff(raw,C.compile(t).pack).length,3)
t.sheets[2].avoid=[]
let trip=C.fromTSV(C.toTSV(t));assert.deepEqual(t,trip)
let z=C.compile(t).nodes.find(r=>r.eff.id==='tide_one')
assert.equal(z.eff.reward,0)
assert.deepEqual(z.eff.avoid,[])
assert.deepEqual(z.tags,{mode:'tide_one',start:'tide',goal:'tide',avoid:'tide_one',limit:'tide',reward:'tide_one'})
for(let node of ctx.nodes){
 let s=P.create(node.runtime,node.runtime.mode==='one')
 for(let m of node.proof.path)s=P.act(s,m.f,m.src).s
 assert.equal(s.end,'done')
}
for(let i=0;i<25;i++)assert.equal(C.toIndex(P.coord(i)),i)
let f=clone(raw);f.sheets[0].start=[99];assert.throws(()=>C.importRuntime(f))
console.log('OK:',n,'invalid edits, duplicate keys, solver budget, successful cases')
if(process.argv[2]){
 let file=process.argv[2],data=fs.readFileSync(file,'utf8')
 let v=C.compile(file.endsWith('.tsv')?C.fromTSV(data):C.readJSON(data))
 console.log(JSON.stringify(v.pack,null,2))
 if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(v.pack,null,2),{flag:'wx'})
}
