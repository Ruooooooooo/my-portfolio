const {QuayImpact:Q}=require('./Rules.cjs'),a=require('node:assert/strict')
let n=0
for(let scene of ['pair','heavy','parry','trade','miss','bounce']){
 let h=Q.take(0,scene),original=JSON.stringify(h)
 for(let hold=0;hold<=12;hold++)for(let slow=0;slow<=10;slow++){
  let o={hold,slow,shake:8,delay:4,recoil:30,sparks:true},z=Q.strip(h,o)
  let fresh=z.rail.filter(q=>q.mode==='新帧')
  a.deepEqual(fresh.map(x=>x.t),h.map(x=>x.t))
  for(let x of z.cues){
   a.equal(x.at+4,x.sound)
   a.equal(Q.at(z,x.at).t,x.t)
   a.equal(z.rail.filter(y=>y.cue===x&&y.mode==='顿帧').length,x.hold)
  }
  for(let v of z.rail)a.ok(Number.isFinite(Q.shape(v,h,o).q??h[v.t].q))
  a.equal(z.rail.length,h.length+z.cues.reduce((k,x)=>k+x.hold+slow,0))
  n++
 }
 a.equal(JSON.stringify(h),original)
}
for(let p=0;p<=95;p++){let h=Q.take(p);a.equal(h.at(-1).boss,p>71?10:6)}
for(let k of ['换血','轻','重','架返','弹刀'])for(let rate of [44100,48000,96000]){
 let s=Q.burst(k,rate)
 a.ok(s.length&&s.every(v=>Math.abs(v)<.5))
 a.ok(s.some(v=>Math.abs(v)>.03))
}
console.log(n,'presentation, 96 distances, 15 sounds')
