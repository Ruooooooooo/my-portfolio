const F=require('./Rules.cjs'),a=require('node:assert/strict')
let runs=0,days=0,tx=0
for(let grant of [0,5,14,30,45])for(let repair of [0,3,9,20])for(let tax of [0,10,25,60])for(let daily of [0,3,8])for(let event of ['quiet','bonus','storm'])for(let policy of ['all','rotate','skip']){
 let g=F.sim({grant,repair,tax,daily,event,policy,days:30});runs++
 let tot=F.report(g)
 a.equal(84+tot.mint-tot.sink,tot.money)
 a.equal(tot.builds,g.scores[0]+g.scores[1])
 for(let r of g.record){
  a.deepEqual(r.diff,[0,0,0])
  a.ok(r.snapshot.every(p=>p.coins>=0&&p.pins>=0&&p.silk>=0))
  a.equal(r.basket==null,r.pinsPrice==null||r.silkPrice==null)
  for(let t of r.trades){a.ok(t.bid>=t.price&&t.ask<=t.price&&t.buyer!==t.seller&&t.fee<=t.price);tx++}
  days++
 }
}
a.equal(F.report(F.sim()).money,375)
a.equal(F.report(F.sim({event:'storm'})).missing,2)
console.log(runs,days,tx)
