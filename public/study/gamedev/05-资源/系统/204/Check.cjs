const a=require('node:assert/strict'),B=require('./Rules.cjs')
let pool=[]
for(let who of ['A','B'])for(let [k,nets] of Object.entries({claim:['ok','before','after'],retry:['ok'],plank:['ok','after'],read:['ok'],collect:['ok']}))for(let net of nets)pool.push([who,k,net])
pool.push(['A','switch','ok'],['A','next','ok'])
function test(g){
 let v=g.v
 a.equal(v.rev,v.audit.length);a.ok(v.coins>=0&&v.pins>=0&&v.mail>=0&&v.pins<=v.cap&&v.boards<=3)
 a.deepEqual(B.balance(v),{coins:0,pins:0,xp:0})
 let jobs=v.audit.filter(r=>r.kind==='claim').map(r=>r.round)
 a.equal(jobs.length,new Set(jobs).size)
 for(let u of Object.values(g.u))a.ok(u.view.rev<=v.rev)
}
let n=0
function scan(t,depth){
 let g=B.replay(t);test(g);n++
 if(depth)for(let e of pool)scan(t.concat([e]),depth-1)
}
scan([],4)
let v=B.init().v
const apply=(kind,token='R1',base=0,round='G01')=>B.apply(v,{kind,token,base,round})
a.equal(apply('claim','A1',0,'G00').ok,false)
a.equal(apply('claim').code,'提交')
a.equal(apply('claim','R2').code,'已领该场')
a.equal(apply('plank','R2',1).code,'请求号冲突')
a.equal(apply('plank','R3',1).code,'提交')
a.equal(apply('claim').receipt.after.coins,16)
a.equal(apply('claim').now.coins,11)
a.equal(apply('collect','R4',1).code,'版本落后')
a.equal(apply('collect','R5',2).code,'提交')
a.equal(v.pins,6);a.equal(v.mail,0)
a.equal(apply('claim','constructor').ok,false)
console.log('OK',n)
