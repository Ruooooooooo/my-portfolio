const assert=require('node:assert/strict'),fs=require('node:fs'),R=require('./Rules.cjs')
let stats=[],replays=0
function steps(d){return R.solve(R.open(d))?.cost??Infinity}
for(let density of [10,28,45,65]){
 let n=0,attempts=0,none=0,over=0,manual=0,side=0,max=0,min=Infinity,unique=new Set(),seen=[0,0,0,0],actions=0,boots=0,food=0,tie=0
 for(let seed=0;seed<100;seed++){
  let config={...R.cfg,seed,density}
  let record=[],choice='plain'
  for(let j=0;j<3;j++){
   let g=R.build(config,j),d=g.d,c=g.best.cost
   if(j===2)assert(d.task)
   for(let item of g.log)if(item.attempt>=0){attempts++;none+=item.why==='无解';over+=item.why==='超预算'}
   let level=R.open(d),w=R.solve(level,R.initial(),'boots')
   assert(w.cost<=c);assert(c<=config.steps-2)
   let k=j?seed%2?'food':'boots':'plain'
   if(j){record.push(k);boots+=w.cost<c-3;food+=w.cost>c-3;tie+=w.cost===c-3}
   for(let [perk,sol] of [['plain',g.best],['boots',w]]){
    let s=R.initial()
    for(let key of sol.code){
     let t=R.move(level,s,key,perk,config.steps);assert(t.ok);s=t.s;actions++
    }
    assert.equal(s.end,'done');assert.equal(s.spent,sol.cost)
    if(k===perk||k==='food'&&perk==='plain')record.push(...sol.code)
   }
   n++;side+=d.task;manual+=d.attempt<0;seen[d.event]++
   let sig=JSON.stringify([d.rows,d.event]);unique.add(sig)
   max=Math.max(max,c);min=Math.min(min,c)
  }
  let r=R.load({game:'quest-seed-1',config,record})
  assert.equal(r.s.end,'done');assert.equal(r.level,2);assert.deepEqual(r.record,record);replays++
 }
 assert.equal(attempts-none-over+manual,n)
 stats.push({density,n,attempts,none,over,manual,side,unique:unique.size,min,max,seen,actions,boots,food,tie})
}
for(let i=0;i<3;i++)assert(R.build({...R.cfg,steps:18},i,0).best.cost<=16)
assert.throws(()=>R.load({game:'quest-seed-1',config:R.cfg,record:['boots']}))
let r=R.begin();R.command(r,'R');R.command(r,'undo');assert.deepEqual(r.s,R.initial());assert(R.load(R.pack(r)).aided)
console.log(JSON.stringify({stats,replays}))
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({stats,replays},null,2))
