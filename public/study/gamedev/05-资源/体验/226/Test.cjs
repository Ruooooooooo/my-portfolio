const H=require('./Rules.cjs'),a=require('node:assert/strict')
const options=['S','AXS','ABU','ABL','ABS','AXABU','AXABL','AXABS','U','L']
let n=0
for(let mode of Object.keys(H.modes))for(let order of [true,false]){
 let hits=[]
 for(let f of H.deck){
  let z=H.fresh(mode,order),key=H.target(f)
  a.equal(key,((f>>2)===(f&1))?'U':'L')
  hits.push(key)
 }
 a.equal(hits.filter(x=>x==='U').length,4)
 let m=H.fresh(mode,order)
 for(let i=0;i<8;i++){
   for(let seq of mode==='free'?['U','L','S']:options.slice(0,8)){
    let z=H.reload(H.send(m))
    for(let x of seq){
      H.act(z,x)
      a.deepEqual(H.reload(H.send(z)),z)
      n++
    }
    let k=z.log.at(-1)
    a.equal(k.stamps,seq.endsWith('S')?4:k.choice===H.target(k.n)?7:1)
   }
   let c=H.target(m.pool[i])
   for(let key of mode==='free'?c:'AB'+c)H.act(m,key)
 }
 a.equal(m.points,56)
 a.throws(()=>H.act(m,'S'))
}
console.log(n,'prefixes, 6 versions in 2 orders')
