const {Kite:K,ScreenPair:S}=require('./Rules.cjs'),assert=require('node:assert/strict')
for(let f=72;f<132;f++)assert.deepEqual(S.at(3,f),S.at(4,f))
for(let f=132;f<216;f++)assert.ok(S.at(0,f).blue.delta<0&&S.at(1,f).blue.delta>0)
for(let c of [true,false]){
 let last,speed=0,max=0
 for(let f=0;f<1440;f++){
  let s=K.pose(f/24,{saved:c})
  for(let [id,v] of Object.entries(s.reach)){
   max=Math.max(max,v);assert.ok(v<1)
   if(last)speed=Math.max(speed,Math.hypot(...K.sub(s.pivots[id],last.pivots[id])))
  }
  if(c&&f>=1136&&f<=1200)for(let [name,side] of [['Keeper',-1],['Pilot',1]]){
   let want=K.add(s.grip,[side*.132,0,0]),actual=K.pt(s.beats[name+'Head'],[.61,.002,0])
   assert.ok(Math.hypot(...K.sub(want,actual))<1e-7)
  }
  last=s
 }
 assert.ok(speed<.06)
 console.log({saved:c,maxReach:max,largestPivotStep:speed})
}
for(let i of [1,2,13,14,16,17]){
 const s=S.at(5,0,i)
 console.log(i,[s.red,s.blue].map(x=>x.inside?x.delta.toFixed(1):'out'))
}
console.log('all poses and five edits checked')
