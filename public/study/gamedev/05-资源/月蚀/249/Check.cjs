const F=require('./Flight.cjs'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
let s=F.mock(),v=F.summarize(s)
a.deepEqual(F.plan.map(k=>k.answer),[3,2,1,4,3,6])
a.deepEqual(v.groups.map(g=>[g.n,g.ended,g.paired,g.both,g.free,g.skip]),[[4,3,3,2,1,0],[4,4,4,3,3,1]])
a.equal(v.groups[1].detail[2].median,2000)
a.equal(v.groups[0].detail[2].median,2800)
a.equal(v.groups[1].detail[3].edits,1)
a.throws(()=>F.summarize(s.concat(s[1])))
a.throws(()=>F.summarize(s.concat({...s[1],origin:0,id:50})))
a.throws(()=>F.parse({...s[7],ended:1}))
a.throws(()=>F.parse({...s[0],unknown:0}))
a.throws(()=>F.parse({...s[0],steps:s[0].steps.slice().reverse()}))
for(let j=0;j<6;j++)for(let k=0;k<8;k++){
 let q=structuredClone(s[0]);q.steps[j].picks=[k]
 let r=F.parse(q)
 a.equal(r.rows[j].correct,k===F.plan[j].answer)
}
let line=['编号\t练习版\t主动同意保留记录\t是否见过规则\t设备与输入\t版次\t中止或未保留的场次数另记\t观察到的动作\t本人解释\t主试推测']
fs.writeFileSync(path.join(__dirname,'Sheet.tsv'),'\uFEFF'+line.join('\n')+'\r\n')
fs.writeFileSync(path.join(__dirname,'Demo-Only.json'),JSON.stringify({notes:'Eight synthetic records. Not a player study.',data:s,groups:v.groups},null,1))
console.log('演练、48 项判题、字段检查通过。')
