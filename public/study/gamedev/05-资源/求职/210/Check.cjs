const F=require('./Rules.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
function run(version,fault,steps,answer=2){
 let g=F.begin(version,fault)
 for(let k of steps)F.event(g,k,g.steps.length+1,answer)
 let copy=F.replay(F.data(g,'脚本点选 · 非玩家时间'))
 assert.deepEqual(g,copy)
 return g
}
if(process.argv[2]){
 let j=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),g=F.replay(j)
 assert.deepEqual(F.data(g,j.source),j)
 console.log(j.source,g.report)
 process.exit(0)
}
for(let v of ['A','B','C'])for(let f of ['ok','after','before']){
 let a=['claim',...f==='ok'?[]:v==='A'?['claim']:f==='before'?['check','claim']:['check'],...v==='C'?['works']:['home','works'],'repair',...v==='A'?['bag','inbox']:[],'done']
 let r=run(v,f,a).report
 assert.ok(r.independent&&r.seen&&r.received===1)
 assert.ok(!run(v,f,['help',...a]).report.independent)
 assert.equal(run(v,f,a,0).report.full,false)
 assert.equal(run(v,f,['claim','stop']).report.stop,true)
 console.log(v,f,r.n,r.extra,r.blind)
}
let mistake=run('B','ok',['home','works','repair','home','gift','claim','done'],0)
assert.ok(!mistake.report.field&&mistake.report.knows&&!mistake.report.full)
let count=0
for(let v of ['A','B','C'])for(let f of ['ok','after','before']){
 let q=[F.begin(v,f)],visited=new Set
 while(q.length){
  let g=q.shift()
  let key=JSON.stringify([g.screen,g.stack,g.mark,g.view,g.v.rev,!!g.tries,g.seenMail,g.v.mail])
  if(visited.has(key))continue
  visited.add(key);count++
  assert.ok(g.v.audit.filter(x=>x.kind==='claim').length<=1)
  assert.ok(g.v.boards<=1)
  assert.ok(g.v.pins+g.v.mail===4+6*Number(!!g.v.jobs.G01.receipt)-4*g.v.boards)
  for(let k of F.choices(g)){
   let c=structuredClone(g);F.event(c,k,c.steps.length);q.push(c)
  }
 }
}
console.log('折叠后访问状态数（忽略消息和重复次数等）',count)
