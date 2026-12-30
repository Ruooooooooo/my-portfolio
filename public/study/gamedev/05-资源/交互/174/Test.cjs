const lib=require('./Rules.cjs'),assert=require('node:assert/strict')
function solve(steps){
 let q=[lib.start(steps)],seen=new Set(),ok=0,unclaimed=0,first=null,count=0
 for(let i=0;i<q.length;i++){
  let s=q[i]
  assert.ok(lib.invariant(s))
  let key=JSON.stringify({...s,bag:[...s.bag].sort(),route:null,events:null})
  if(seen.has(key))continue
  seen.add(key)
  if(s.won&&!first)first=s.route.slice()
  if(s.won)ok++
  if(s.claim)unclaimed++
  let inputs=['take','store','fix','notify','claim','buy','wear',...lib.places.map((p,i)=>i)]
  for(let input of inputs){
    let next=typeof input==='number'?lib.apply(s,'go',input):lib.apply(s,input)
    assert.ok(lib.invariant(next));count++
    if(next.events.at(-1).ok)q.push(next)
  }
 }
 return {steps,states:seen.size,transitions:count,ok,claimed:unclaimed,first}
}
let out=[4,5,6,12].map(solve)
assert.equal(out[0].ok,0);for(let v of out.slice(1))assert.ok(v.claimed)
console.log(out)
