'use strict'
const R=require('./Rules.js').Roofs,fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const names=R.names
const code=a=>a.map(s=>names[R.at(s)]+(s>7?'*':'')).join('→')
const tsv=['鱼的位置\t跳板\t叼鱼可爬\t可达状态数\t可达坏状态数\t最短步数\t最短路线数\t最坏叼鱼归途\t最短路线\t最短受困证据\t受困入口']
for(let c of R.cases()){
 let a=R.analyze(c)
 for(let s of a.from.queue){
   let p=a.from.path(s)
   assert.deepEqual(R.replay(c,p.slice(1).map(R.at)),p)
   if(!a.dead.includes(s)){
     let q=R.shortest(c,s)
     assert.equal(q.at(-1),8);assert.equal(q[0],s)
     R.replay(c,[...p,...q.slice(1)].slice(1).map(R.at))
   }
 }
 if(c.fish===3&&!c.climb)console.log(JSON.stringify(c.board),a.from.queue.length,a.dead.length,a.best,a.ways,a.recovery,code(a.route),code(a.counter))
 tsv.push([names[c.fish],c.board?c.board.map(x=>names[x]).join('↔'):'无',c.climb?'是':'否',a.from.queue.length,a.dead.length,a.best,a.ways,a.recovery,code(a.route),code(a.counter),a.loss.map(code).join(' / ')].join('\t'))
}
assert.equal(tsv.length,407)
fs.writeFileSync(path.join(__dirname,'Roofs.tsv'),'\ufeff'+tsv.join('\n')+'\n')
const P=require('./Port.js').Harbour.centers
let planks=['一头\t另一头\t图上距离\t最短步数\t最短路线数\t不能回家\t最坏归途\t限320保六步最多四步归途\t改为最多三步']
let ok4=[],ok3=[]
for(let c of R.cases().filter(c=>c.fish===3&&!c.climb&&c.board)){
 const [a,b]=c.board,[[x,y],[u,v]]=c.board.map(i=>P[i])
 let d=Math.hypot(x-u,y-v),q=R.analyze(c),pass=q.robust&&d<=320&&q.best===6
 const four=pass&&q.recovery<=4,three=pass&&q.recovery<=3
 if(four)ok4.push(c.board)
 if(three)ok3.push(c.board)
 planks.push([names[a],names[b],d.toFixed(4),q.best,q.ways,q.dead.length,q.recovery,four?'通过':'不通过',three?'通过':'不通过'].join('\t'))
}
assert.deepEqual(ok4,[[4,7]])
assert.deepEqual(ok3,[])
assert.equal(planks.length,29)
fs.writeFileSync(path.join(__dirname,'Boards.tsv'),'\ufeff'+planks.join('\n')+'\n')
if(process.argv[2]){
 let {c,states}=R.transfer(JSON.parse(fs.readFileSync(process.argv[2],'utf8')))
 console.log('重放',code(states),'到家',R.goal(states.at(-1)),'全程有路',R.analyze(c).robust)
}
