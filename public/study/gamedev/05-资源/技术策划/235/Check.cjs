const {BellPress:F,BellWorks:B,BellVM:V,plainTable}=require('./Rules.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
function file(p){return plainTable(fs.readFileSync(p,'utf8'),240000)}
if(process.argv.length>2){
 for(let path of process.argv.slice(2)){let x=F.migrate(file(path));console.log(x.schema,x.desk.id,x.desk.rev,x.tests.length,'用例通过')}
 process.exit(0)
}
process.chdir(__dirname)
let t=F.trio(),audit=d=>F.audit(d,t.tests),orig=JSON.stringify(t)
let fixtures=['Base','Map','Skill','Broken','Repaired'].map(k=>file(k+'.json'))
assert.deepEqual(fixtures.slice(0,3),[t.base,t.a,t.b])
let m=F.merge(t.base,t.a,t.b)
assert.equal(m.changes.length,9)
assert.deepEqual(m.draft,fixtures[3])
assert.equal(m.conflicts.length,0)
assert(fixtures.slice(0,3).every(d=>audit(d).pass))
assert.deepEqual(audit(m.draft).tests.map(t=>t.pass),[false,true,true,false])
assert.throws(()=>F.pack(t.base,m.draft,t.tests,'发错包'))
m.draft.room.need=2
let r=F.pack(t.base,m.draft,t.tests,'月门与鸣钟一起改为两拍。')
assert.deepEqual(r,file('Trial.json'));assert.deepEqual(r.desk,fixtures[4])
let v1=file('Legacy.json'),v2=F.migrate(v1)
assert.deepEqual(F.migrate(v2),v2);assert.deepEqual(F.legacy(v2),v1)
let back=F.revert(r,v2,'恢复基线交付')
assert.deepEqual(back,file('Rollback.json'));assert.equal(back.desk.rev,3)
assert.throws(()=>F.revert(v2,r,'错误方向'))
assert.equal(JSON.stringify(t),orig)
let num=0
for(let k of ['cross','position','direct','delete']){
 let s=F.trio(k),a=F.merge(s.base,s.a,s.b),b=F.merge(s.base,s.b,s.a)
 assert.equal(a.conflicts.length,k==='delete'||k==='direct'?1:0)
 for(let p of ['base','a','b']){
   let pa=Object.fromEntries(a.conflicts.map(c=>[c.path,p]))
   let pb=Object.fromEntries(b.conflicts.map(c=>[c.path,p==='a'?'b':p==='b'?'a':p]))
   let m=F.merge(s.base,s.a,s.b,pa),q=F.merge(s.base,s.b,s.a,pb)
   if(k==='delete'&&p!=='a'){assert.throws(()=>B.validate(m.draft),/mail.in/);continue}
   assert.deepEqual(F.split(m.draft),F.split(q.draft));B.validate(m.draft)
   num++
 }
}
let checked=0
for(let need=1;need<=8;need++)for(let cd=1;cd<=20;cd++){
 let d=V.copy(t.base),y=F.two(t.base)
 d.room.need=need;y.cooldown=cd
 let g=F.merge(t.base,d,y)
 assert.equal(g.conflicts.length,0)
 assert.deepEqual(g.draft.room.need,need)
 assert.equal(g.draft.cooldown,cd)
 let a=F.audit(g.draft,t.tests)
 if(a.pass){
    let pub=F.pack(t.base,g.draft,t.tests,'试验')
    assert.deepEqual(F.migrate(F.legacy(pub)),pub)
    checked++
 }else assert.throws(()=>F.pack(t.base,g.draft,t.tests,'拒收'))
}
for(let tamper of [
 x=>x.schema='bell-roll/9',x=>x.tests.pop()&&x.tests.shift(),x=>x.desk.room.need=1,
 x=>x.tests[0].expect.hp=1,x=>x.tests[0].extra=1,x=>x.note=''
]){let u=V.copy(r);tamper(u);assert.throws(()=>F.migrate(u))}
console.log({compared:num,published:checked,denied:160-checked})
