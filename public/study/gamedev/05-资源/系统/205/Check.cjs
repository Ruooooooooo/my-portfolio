const {HarborCareer:H,RosterTest:T,progressions:p}=require('./Rules.cjs'),a=require('node:assert/strict')
for(let [name,keys] of Object.entries(p)){
 let q=H.replay(keys)
 console.log(name,H.status(q).level,q.v.boards,q.v.coins,q.v.pins,q.v.mail,T.tryKit(q).total,T.tryKit(q,'p').total)
}
let count=0,ok=0
for(let wins of [0,1,3,6,10,15])for(let boards of [0,3]){
 const seen=new Set()
 function go(g){
  let key=g.learned.slice().sort().join(',')
  if(seen.has(key))return
  seen.add(key);count++
  let s=H.status(g)
  a.ok(s.free>=0);a.equal(g.learned.length+s.free,s.level-1)
  a.ok(!(g.learned.includes('storm')&&g.learned.includes('reserve')))
  if(g.learned.includes('guide')){ok++;a.equal(boards,3);a.ok(g.learned.includes('storm')||g.learned.includes('reserve'))}
  for(let n of H.tree){let q=structuredClone(g),r=H.act(q,n.key)
   if(r.ok)go(q);else a.deepEqual(q,g)}
 }
 let g=H.replay(Array(wins).fill('win'));g.v.boards=boards;go(g)
}
let total=0
function scan(g,d){
 a.deepEqual(H.balance(g),[0,0,0]);a.equal(H.power(g).hp,6+Number(g.wear==='vest'))
 total++
 if(!d)return
 for(let k of ['win','collect','plank','vest','rod','wearVest','wearRod']){
  let q=structuredClone(g)
  if(H.act(q,k).ok)scan(q,d-1);else a.deepEqual(q,g)
 }
}
scan(H.open(),7)
for(let i=0;i<601;i++)a.equal(H.lv(i),Math.floor((Math.sqrt(1+i/5)-1)/2)+1)
console.log('states',count,ok,'paths',total)
