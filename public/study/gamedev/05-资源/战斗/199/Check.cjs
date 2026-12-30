const D=require('./Rules.cjs'),a=require('node:assert/strict')
let sum=0,battles=0
for(let deck of [D.deck,'COHSHO','HSHOOH'])for(let role of ['counter','chase'])for(let hp of [10,12,14,16]){
 let cases=D.all(D.start(deck,hp,role))
 let wins=cases.filter(x=>x.end==='破门')
 console.log(deck,role,hp,cases.length,wins.length,wins.filter(x=>x.hp===4).length)
 let pref=new Set()
 for(let s of cases){
  a.deepEqual(D.run(s.code,deck,hp,role),s)
  a.ok(!pref.has(s.code));pref.add(s.code)
  a.ok(s.hp>=0&&s.chi>=0&&s.chi<=3&&s.boss>=0&&s.end&&s.code.length<=deck.length)
  let chi=0,h=4,b=hp
  for(let v of s.log){
    let d=v.key==='K'?-2:v.how==='架返'&&role==='counter'?2:v.how==='挑中'?(role==='counter'?1:2):0
    chi+=d-v.spill;h-=v.loss;b-=v.hit
    a.equal(chi,v.chi);a.equal(Math.max(0,h),v.hp);a.equal(Math.max(0,b),v.boss)
  }
  sum++
 }
 battles++
}
a.equal(D.all().filter(x=>x.end==='破门').length,28)
a.equal(D.run('LJIKLJ').hp,4)
a.equal(D.run('LJIKLJ').boss,0)
a.equal(D.run('LJIKLJ').log[4].spill,0)
a.throws(()=>D.run('K'))
console.log('OK',battles,sum)
