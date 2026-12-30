const {BellWorks:B,BellVM:V,MoonWorkshop:W,MoonGate:G,plainTable:read}=require('./Rules.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
const load=path=>read(fs.readFileSync(path,'utf8'),12000000)
function verify(path){
 let take=load(path),re=B.record(B.run(take.desk,take.seq))
 assert.deepEqual(re,take)
 console.log('重演一致',take.seq.length, '拍',take.events.length,'记录')
}
if(process.argv.length>2){for(let p of process.argv.slice(2))verify(p);process.exit(0)}
process.chdir(__dirname)
for(let p of ['Play.json','Fault.json'])verify(p)
assert.deepEqual(load('Bell.json'),B.sample())
// 独立时间表，不经过图解释器。先算整条光路，再用一张时间单确定受理、出手。
function ref(d,text){
 let z=G.run(d.room,text.replaceAll('!','.')),rows=[],seen=0,due=0,hp=d.bell,cd=0
 let first=z.events.find(q=>q.raised)?.at||Infinity
 for(let e of z.events){
    let t=e.at,permit=t>=first+1
    if(t===due&&e.lit===(1<<d.room.eyes.length)-1)hp=Math.max(0,hp-d.power)
    if(text[t-1]==='!'&&permit&&hp&&t>=cd&&t>=due){cd=t+d.cooldown;due=t+2;seen++}
    rows.push([t,permit,hp,Math.max(0,cd-t)])
 }
 return {seen,rows}
}
let runs=0,ticks=0,nodes=0
function check(d,text,debug=false){
 let want=ref(d,text),h=B.run(d,text)
 assert.equal(want.seen,h.casts)
 assert.deepEqual(h.rows.map(q=>[q.t,q.permit,q.hp,q.cd]),want.rows)
 assert(h.gifts<=1);runs++;ticks+=text.length
 if(debug){
   let j=B.open(d),bp=new Set(B.roles.flatMap(k=>d[k].nodes.map(n=>k+'.'+n.id)))
   for(let c of text){
     B.input(j,c)
     while(B.drive(j,bp)) {let r=B.micro(j);assert(r.id);nodes++}
   }
   assert.deepEqual(B.record(j),B.record(h))
 }
}
for(let i=0;i<4;i++){
 const d=B.sample(i),sol=W.solve(d.room).answer
 for(let cd of [1,2,3,5]){
   d.cooldown=cd
   function all(s,n){
      if(!n){check(d,sol+s,s==='!!!!'||s==='!..!'||s==='!aa.');return}
      for(let c of 'ab.!')all(s+c,n-1)
   }
   all('',4)
   check(d,'!'+sol+'!...!!!!..',true)
   check(d,sol+'!..!..',true)
 }
}
for(let [op,regex] of [
 [d=>d.quest.nodes[2].op='strike',/输入|无权/],
 [d=>d.skill.nodes[3].op='give',/端口|无权/],
 [d=>d.skill.wires[1][2]='wind',/环/],
 [d=>d.skill.wires.pop(),/输入/],
 [d=>d.quest.nodes.push(d.quest.nodes[0]),/重复/],
 [d=>d.skill.nodes[1].arg=0,/范围/],
 [d=>d.quest.nodes[2].data={},/未知/],
 [d=>d.skill.nodes.find(q=>q.id==='power').arg='lit',/类型/],
 [d=>d.quest=d.skill,/无权/],
 [d=>d.room=W.bad,/禁止/]
]){
 let d=B.sample();op(d);assert.throws(()=>B.open(d),regex)
}
let h=B.run(B.sample(),'ab..!.')
B.input(h,'.');assert.equal(B.drive(h,new Set(['skill.look'])).id,'look')
assert.throws(()=>B.input(h,'!'),/未处理/)
assert.throws(()=>B.record(h),/拍末/)
let v=B.micro(h);assert.equal(v.read.light,true)
B.drive(h);assert.equal(h.hp,24)
console.log({runs,ticks,nodes})
