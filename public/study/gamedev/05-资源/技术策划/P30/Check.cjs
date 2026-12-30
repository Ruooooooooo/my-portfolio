const {BellWorks:B,BellVM:V,BellKit:H,plainTable}=require('./Rules.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict'),load=s=>plainTable(fs.readFileSync(s,'utf8'),30000000)
if(process.argv.length>2){
 let x=H.receive(load(process.argv[2]))
 for(let path of process.argv.slice(3))console.log(path,B.stat(H.review(x.desk,load(path))))
 console.log(H.study(x.desk,x.tests).coverage);process.exit(0)
}
process.chdir(__dirname)
let old
try{old=require('../235/Rules.cjs')}catch{old=require('./Previous.cjs')}
const {BellWorks:U,BellPress:F}=old
let proj=H.receive(load('Project.json'))
assert.deepEqual(proj,H.approve(H.sample(),H.kitTests))
for(let k of ['Play','Flash'])H.review(proj.desk,load(k+'.json'))
let demo=V.copy(proj)
demo.desk.skill.nodes.find(n=>n.id==='tally').arg='n'
assert.throws(()=>H.receive(demo),/失败/)
let gaps=V.copy(proj)
gaps.desk.quest.nodes.push({id:'leak',op:'flag',arg:'lit',x:0,y:0})
assert.throws(()=>H.receive(gaps),/没有参与/)
let oldRuns=0,moves=0
for(let d of [...[0,1,2,3].map(i=>U.sample(i)),F.two(U.sample())]){
 let m=H.fromOne(d)
 let seq=d.room.id==='return'?'a..':d.room.id==='twin'?'ab...':d.room.id==='harp'?'abd..':'ab..'
 function all(s,n){
   if(n>0){for(let a of '.ab!')all(s+a,n-1);return}
   let k=seq+s,h=B.run(m,k),v=U.run(d,k)
   assert.deepEqual(B.stat(h),U.stat(v))
   let actual=0
   for(let row of h.rows){actual=row.lit?actual+1:0;assert.equal(row.streak,actual);assert.equal(row.n,Math.min(actual,d.room.need))}
   assert.deepEqual(h.log.map(({streak,...r})=>r),v.log)
   moves+=k.length;oldRuns++
 }
 all('',4)
}
let patterns=0
function test(s,n){
 if(n){for(let a of '.ab!')test(s+a,n-1);return}
 let h=B.run(proj.desk,'ab'+s)
 for(let e of h.log){
    if(e.id==='look'){
       let q=h.z.events
       let enough=e.t>=2&&q[e.t-1].lit===1&&q[e.t-2].lit===1
       assert.equal(e.pin==='yes',enough)
    }
 }
 patterns++
}
test('',6)
let r=load('Play.json');r.rows[1].hp=0;assert.throws(()=>H.review(proj.desk,r))
console.log({oldRuns,moves,patterns,coverage:H.study(proj.desk,proj.tests).coverage})
