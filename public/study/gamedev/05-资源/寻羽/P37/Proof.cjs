'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const S=require('./Study.cjs')
// 以下人为设计了好坏两类反例以检验算法。没有让任何人参与。
function rehearsal(){
   
   const targets=[[5,8],[7,9],[8,6],[5,8],[7,7],[7,9],[6,9],[7,8],[7,6],[6,8],[9,8],[5,7],[3,8]]
   return targets.map(([a,b],i)=>{
      const group=i%4
      let ix={A:0,B:0}
      let trials=S.list(group).map((q,k)=>{
        let n=ix[q.side]++,p=S.scene(q.code)
        if(i===12&&[4,11].includes(k))return S.noentry(q,k===4?'hidden':'resize')
        let fast=n<(q.side==='A'?a:b),wrong=!fast&&n%4===1
        if(!fast&&n%4===0)return S.noentry(q,'late')
        let t=wrong?(p.aim+1)%10:p.aim
        const [x,y]=p.points[t],d=37*i+67*k+153
        return {...q,event:'tap',x:x+d%37-18,y:y+d%33-16,ms:(fast?721:2021)+d%1149}
      })
      return S.make(group,'SIM'+String(i+1).padStart(3,'0'),'sample',trials)
   })
}
const data=rehearsal(),set=data.map(q=>S.parse(JSON.stringify(q)))
const sheets=JSON.parse(fs.readFileSync(path.join(__dirname,'Scenes.json'),'utf8'))
assert.equal(sheets.length,22)
for(const q of sheets){
 assert.deepEqual(q,S.scene(q.code))
 assert.ok(q.roi>300&&q.count>=q.strong&&q.strong>=q.roi)
 assert.ok(q.x0>=0&&q.y0>=0&&q.x0+q.w<=1280&&q.y0+q.h<=720)
 assert.equal(q.nodes.length,10)
 assert.equal(new Set(q.nodes.map(p=>p.join())).size,10)
 for(let [x,y] of q.extent)assert.ok(x<=56&&y<=50)
 for(let [i,[x,y]] of q.points.entries()){
    for(let [dx,dy] of [[0,0],[-56,-50],[55,49]])assert.equal(S.hit(q.code,x+dx,y+dy),i)
    assert.notEqual(S.hit(q.code,x+56,y),i)
    assert.notEqual(S.hit(q.code,x,y+50),i)
    assert.ok(q.points.every(([u,v],j)=>j===i||Math.abs(x-u)>=112||Math.abs(y-v)>=100))
 }
 for(let v of ['A','D']){
    const file=path.join(__dirname,'Frames',q.code+v+'.png')
    const b=fs.readFileSync(file)
    assert.equal(b.readUInt32BE(16),v==='A'?1280:q.w)
    assert.equal(b.readUInt32BE(20),v==='A'?720:q.h)
 }
}
for(let i=0;i<4;i++){
 const items=S.list(i),coords=[[],[]],versions=S.list(i^1)
 for(let [k,q] of items.entries()){
   assert.equal(q.code,versions[k].code)
   assert.notEqual(q.side,versions[k].side)
   const spec=S.scene(q.code)
   coords[+(q.side==='B')].push(spec.points[spec.aim].join())
 }
 assert.deepEqual(coords[0].sort(),coords[1].sort())
 for(const side of ['A','B']){
   const indices=items.flatMap((q,j)=>q.side===side?[j+1]:[])
   assert.equal(S.sum(indices),105)
   assert.equal(indices.filter(k=>k<=10).length,5)
   assert.equal(items.filter(q=>q.side===side&&S.scene(q.code).lit).length,5)
 }
 for(let j=0;j<10;j++){
    const idx=items.flatMap((q,k)=>S.scene(q.code).t===j?[k]:[])
    assert.ok(idx[1]-idx[0]>=6)
 }
}
const summary=S.describe(set)
assert.equal(summary.n,12);assert.equal(summary.excluded,1)
assert.deepEqual(summary.direction,[8,1,3]);assert.deepEqual(summary.orderBalance,[3,3,3,3])
assert.deepEqual([summary.primary.A.fast,summary.primary.B.fast],[79,93])
assert.equal(summary.primary.A.late,11);assert.equal(summary.primary.B.late,9)
assert.equal(summary.medDiff,-100.5)
assert.equal(summary.sensitivity.A.n,128)
assert.equal(summary.first.pp,0)
assert.throws(()=>S.describe([set[0],set[0]]))
assert.throws(()=>S.describe([set[0],{...set[1],kind:'session'}]))
assert.throws(()=>S.parse('{"v":1,"\\u0076":2}'))
for(const fn of [q=>q.trials[0].ms=4000,q=>q.trials.pop(),q=>q.trials.reverse(),q=>q.trials[1].x=1280,q=>q.width=500,q=>q.kind='session',q=>q.key='真实姓名',q=>q.group=7,q=>q.trials[0].side='Z',q=>q.trials[0].good=true,q=>q.trials[0].event='clock']){
 let q=structuredClone(data[0]);fn(q);assert.throws(()=>S.decode(q))
}
for(const [ms,fast] of [[0,true],[2000,true],[2001,false],[3999,false]]){
 let q=structuredClone(data[0]);q.trials[0].ms=ms;assert.equal(S.decode(q).trials[0].fast,fast)
}
let lost=structuredClone(data[0])
lost.trials=S.list(lost.group).map(q=>S.noentry(q,'late'))
let no=S.describe([S.decode(lost)])
assert.equal(no.rtN,0);assert.equal(no.medDiff,null);assert.equal(no.p,1)
assert.equal(S.describe([set[12]]).p,null)
let diff=summary.pairs.filter(q=>!q.excluded).map(q=>q.d)
function enumerate(d){
 let n=0
 const demand=Math.abs(S.sum(d))
 for(let i=0;i<2**d.length;i++){
    let u=0
    for(let j=0;j<d.length;j++)u+=d[j]*((i>>j&1)?1:-1)
    if(Math.abs(u)>=demand)n++
 }
 return n
}
for(let n=1;n<=diff.length;n++){let d=diff.slice(0,n);assert.equal(S.flip(d),enumerate(d)/2**n)}
assert.equal(enumerate(diff),260)
if(process.argv[2]){
 const folder=path.resolve(process.argv[2]);fs.mkdirSync(folder)
 for(let q of data)fs.writeFileSync(path.join(folder,q.key+'.json'),JSON.stringify(q,null,2),{flag:'wx'})
 fs.writeFileSync(path.join(folder,'Results.json'),JSON.stringify(summary,null,2),{flag:'wx'})
}
console.log('模拟演算 / 两秒内 '+summary.primary.A.fast+' vs '+summary.primary.B.fast+', '+enumerate(diff)+'/4096, p='+summary.p)
console.log('验证 22 对底片，4 种次序，10 个位置，两秒边界、排除、篡改、重复和空命中情况。')
