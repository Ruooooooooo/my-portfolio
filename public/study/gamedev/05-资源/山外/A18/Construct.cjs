/* 24 constructed paths. A and B are not measurements of people. */
'use strict'
const R=require('../A17/Roll.js').Darkroom,F=require('./First.js').First,fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
let seed=174617
const roll=()=>{seed=Math.imul(1664525,seed)+1013904223>>>0;return seed}
const plan=F.create(24,roll),tapes={A:[...'phhmpphthphp'],B:[...'hhmhhmhhhhmh']}
const trail={h:'hit',p:'preview-first',m:'miss',t:'timeout'}
for(let [i,arm] of Array.from(plan.arms).entries()){
 let group=tapes[arm].shift()
 let s=R.init(),events=[],ms=2410
 function act(op,values={}){
    ms+=1000+roll()%6000
    const event={op,...values},q=op==='guide'?{state:s,code:'guide'}:R.step(s,event)
    s=q.state
    events.push({n:events.length+1,event,ms,code:q.code,after:R.short(s)})
 }
 const aim=(x,y)=>act('aim',{x,y}),look=mm=>act('try',{mm})
 if(i%2===0)act('guide')
 if(i%4===2){look(210);act('cancel')}
 if(group==='m'){
   if(i%3===0){look(140);act('mount');aim(1031,328.5)}
   else if(i%3===1){look(70);act('mount');aim(820,461)}
 }else if(group==='t'){
   look(140);aim(1080,300);look(210);act('cancel');look(70)
 }else{
   look(70)
   if(group==='h'&&i%2)act('mount')
   if(i===0)aim(1031,328.5)
   else aim(980+roll()%172,282+roll()%105)
   if(group==='h'&&!(i%2))act('mount')
 }
 if(group!=='t')act('shoot')
 let row={schema:F.schema,id:plan.id,slot:i+1,arm,events,end:group==='t'?'timeout':'shutter',elapsed:group==='t'?F.limit:ms}
 assert.equal(F.replay(row).code,trail[group])
 plan.rows[i]=row
}
let {a,b,effect}=F.review(plan)
assert.deepEqual([a.hit,a.miss,a.block,a.time,b.hit,b.miss],[5,1,5,1,9,3])
fs.writeFileSync(path.join(__dirname,'SIM.json'),JSON.stringify(plan,null,2))
fs.writeFileSync(path.join(__dirname,'SIM.js'),'window.sheetSample='+JSON.stringify(plan))
console.log(plan.arms,plan.id,effect)
