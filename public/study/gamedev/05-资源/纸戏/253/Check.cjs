const fs=require('node:fs'),a=require('node:assert/strict'),G=require('./Wire.cjs')
process.chdir(__dirname)
let store=(k,v)=>fs.writeFileSync(k+'.json',JSON.stringify(v,null,1))
const seen=new Map()
function brute(q){
  let s=G.start(q),go=null,count=0,bad=false,fired=new Set()
  let pool=[{s,depth:0}]
  let commands=[...Array.from({length:101},(_,i)=>G.set(i)),...q.stage.parts.map(p=>G.tap(p.id))]
  let dedup=new Set([G.short(s)])
  for(let k=0;k<pool.length;k++){
     let {s,depth}=pool[k]
     if(go===null&&G.goal(q,s))go=depth
     for(let m of commands){
        let t=G.step(q,s,m);count++
        if(t.err){bad=true;continue}
        for(let h of t.log)if(h.status==='执行')fired.add(h.id)
        let key=G.short(t.s)
        if(!dedup.has(key)){dedup.add(key);pool.push({s:t.s,depth:depth+1})}
     }
  }
  return {states:pool.length,count,bad,go,blocked:q.rules.filter(r=>!fired.has(r.id)).map(r=>r.id)}
}
let report={}
for(let [name,mode] of Object.entries({Again:'double',Welcome:'hit',Dark:'evening',Miss:'miss',Two:'collision'})){
 let q=G.demo(mode),r=G.visit(q),c=brute(q)
 a.ok(r.complete);a.equal(c.go,r.best?.length??null)
 a.deepEqual(r.blocked,c.blocked);a.equal(!!r.conflict,c.bad)
 if(r.best)a.ok(G.replay(q,r.best).done)
 let check=G.visit({...q,rules:q.rules.slice().reverse()})
 a.equal(check.best?.length,r.best?.length);a.equal(check.states,r.states)
 store(name,q);report[name]={result:r,all:c}
 console.log(name,r.states,c.states,c.go,c.count)
}
let deck=G.demo('hit').stage,original=G.demo('hit')
for(let [dx,dy,will] of [[0,0,true],[140,0,false],[0,15,false]]){
 let s=G.E.read(deck),p=G.part(s,2);p.dx+=dx;p.dy-=dy
 a.equal(G.probe(s,2,4).hit,will)
}
let wrong=G.E.read(deck);wrong.parts[0].kind=2
a.throws(()=>G.attach(original,wrong))
a.throws(()=>G.attach(original,G.E.handoff(false)))
let clash=G.demo('collision'),last=G.step(clash,G.start(clash),G.tap(4)).s,after=G.step(clash,last,G.set(100))
a.equal(after.s,last);a.ok(after.err)
let q=G.demo('evening')
a.equal(G.replay(q,[G.tap(4),G.set(100)]).done,false)
a.equal(G.replay(q,[G.tap(4),G.set(60),G.set(100)]).done,true)
a.equal(G.visit(q,2).complete,false)
let q2=G.make(deck,[G.rule(1,'cross',57,0,0,2,1),G.rule(2,'return',0,0,0,3)],0)
a.equal(G.replay(q2,[G.set(57),G.set(0),G.set(57)]).done,false)
store('Run',report)
