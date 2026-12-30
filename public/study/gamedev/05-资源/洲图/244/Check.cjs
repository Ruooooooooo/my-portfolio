const {DockDay:J}=require('./Rules.cjs'),fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict')
let report={ticks:0,cycles:0,shipments:[0,0,0],day1:[],outcomes:{},default:null}
function visit(q){
 let z=J.initial(q),copy,n=0
 for(let t=0;t<J.total;t++){
   J.step(z);J.checkWorld(z)
   if(t===120)copy=JSON.parse(JSON.stringify(z))
   if(t%720===353){
      let o=z.outcomes.at(-1)
      if(o.who>=0){
        A(o.queue.includes(o.who+1));A(o.open>=0&&o.open<=J.close)
        A(o.ready[o.who]>=0&&o.ready[o.who]<=J.close)
      }
   }
   if(t%720===719)A(z.actors.every(g=>g.i===J.at(J.bases[g.id])&&!g.cargo&&!g.e))
   n++
 }
 A.equal(z.outcomes.length,3)
 for(let o of z.outcomes){let reason=o.why||J.groups[o.who];report.outcomes[reason]=(report.outcomes[reason]||0)+1;report.shipments[o.who+1]++}
 if(report.cycles%31===0){
    while(copy.now+1<J.total)J.step(copy)
    A.deepEqual(JSON.parse(JSON.stringify(copy)),JSON.parse(JSON.stringify(z)))
 }
 report.cycles++;report.ticks+=n
 return z
}
let z=visit(J.def())
report.default=z.outcomes
A.deepEqual(z.outcomes.map(x=>x.who),[0,1,0])
A(z.log.some(x=>x.t===120&&x.id===1&&x.msg.startsWith('已经上桥')))
A(z.log.some(x=>x.t===120&&x.id===2&&x.msg.includes('绕库门桥')))
for(let rain of [0,1]){
 let target=[]
 for(let call=-1;call<720;call++){
   let q=J.def();q.plan[0]={call,rain,rule:2}
   let o=visit(q).outcomes[0]
   if(o.who>=0)target.push(call)
   if(call===248)A.equal(o.open,352)
   if(call===249)A.equal(o.why,'验印未开')
 }
 report.day1.push([rain,target[0],target.at(-1),target.length])
}
for(let m=0;m<512;m++){
 let q=J.def()
 for(let k=0;k<3;k++){
    let op=(m>>3*k)&7
    q.plan[k]={call:186,rain:op>>2,rule:op&3}
 }
 visit(q)
}
A.throws(()=>J.read({format:'bell-day/1',plan:[1,2,3]}))
A.throws(()=>J.read({...J.def(),plan:[...J.def().plan,{}]}))
let main=J.run()
fs.writeFileSync(path.join(__dirname,'Report.json'),JSON.stringify(report,null,1))
let header='day,tick,clock,actor,event\n'
let rows=main.log.map(v=>[1+J.date(v.t),v.t,J.fmt(v.t),J.people[v.id]||'全村',v.msg].join(','))
fs.writeFileSync(path.join(__dirname,'Log.csv'),'\ufeff'+header+rows.join('\n'))
console.log(report)
