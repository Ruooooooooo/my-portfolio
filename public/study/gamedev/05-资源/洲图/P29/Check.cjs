const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict'),P=require('./Planner.cjs')
const read=n=>JSON.parse(fs.readFileSync(path.join(__dirname,n+'.json'),'utf8'))
const v=read('Shore'),go=read('Route'),det=read('Stress'),r=P.inspect(v)
a.deepEqual(go,r.pick.save)
a.deepEqual(det,r.pressure.save)
for(let p of [go,det]){
  const h=P.compare(v,r.rows,p)
  a.equal(h.met,true);a.equal(h.s.t,445)
  a.equal(h.s.who,1);a.ok(h.s.seal)
}
a.ok(P.compare(v,r.rows,go).match)
a.equal(P.compare(v,r.rows,det).match,'')
a.throws(()=>P.compare({...v,limit:374},r.rows,go),/不合/)
a.throws(()=>P.compare(v,r.rows,{...go,history:[-1,...go.history]}))
a.throws(()=>P.inspect({...v,limit:431}))
a.throws(()=>P.inspect({...v,origin:r.H.H}))
a.throws(()=>P.inspect({...v,need:1.1}))
a.throws(()=>P.inspect({...v,tip:'带签'}))
let n=0
for(let [j,[name,e]] of P.examples.entries()){
  let w={...P.preset,...e},x=P.inspect(w)
  a.equal(x.rows.length,[2,2,2,8,6,6][j])
  a.equal(x.viable.length,[1,1,0,6,3,0][j])
  for(let h of x.rows){
    if(!h.save)continue
    const b=P.compare(w,x.rows,h.save)
    a.equal(b.met,h.met)
    a.equal(b.s.rang,h.rang)
    a.equal(b.s.who,h.who)
    n++
  }
  console.log(name,x.viable.length+'/'+x.rows.length)
}
let test=e=>P.inspect({...P.preset,...e})
for(let d of [-1,0,1,2,3]){
  let e=test({start:166+d})
  a.equal(e.pressure.met,d<=0)
  a.equal(e.viable.length,+(d<=2))
}
for(let d of [-1,0,1]){
  let e=test({rain:1,limit:390+d})
  a.equal(e.viable.length,+(d>=0))
}
console.log('回放',n,'，起步容差、同刻装船和版本检查通过。')
