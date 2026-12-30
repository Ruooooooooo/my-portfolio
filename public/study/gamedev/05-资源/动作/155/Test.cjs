const {track,weights}=require('./Rules.cjs'),A=require('node:assert/strict')
const near=(a,b)=>A.ok(Math.abs(a-b)<1e-8,a+' '+b)
let n=0
for(let i=12;i<=36;i++)for(let j=0;j<=24;j++)for(let mask of [false,true]){
 let speed=i/20,scale=.7+(i%13)*.05,fade=j
 let r=track({speed,fade,scale,mask}),last=r.rows.at(-1)
 near(last.control,speed*3);near(last.anim,speed*scale*3)
 near(last.stride,0);near(r.rows[7].x,0)
 A.equal(r.events.filter(e=>e.name==='抓住').length,1)
 for(let s of r.rows){
   if(mask&&s.hold)near(s.miss,0)
   near(s.w.reduce((t,a)=>t+a),1)
   A.ok(s.cmd>=0&&Number.isFinite(s.x));n++
 }
}
for(let cancel of [0,3,6,7,8,9,16]){
 let v=track({cancel}),r=v.rows.at(-1)
 A.equal(r.hold,cancel>=8);near(r.x,cancel>=8?4.5:0)
}
for(let z of [['clip',1,true],['input',.80,true],['twice',1,true],['clip',1,false]]){
 let {rows:r}=track({owner:z[0],scale:z[1],mask:z[2]})
 console.log(z,r.at(-1).x,r.at(-1).stride,r[78].drift,r[78].miss,r[78].x)
}
console.log(n,'frame checks passed')
