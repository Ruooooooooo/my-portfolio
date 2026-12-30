const fs=require('node:fs'),path=require('node:path'),a=require('node:assert/strict'),G=require('./Door.cjs')
const put=(k,v)=>fs.writeFileSync(path.join(__dirname,k+'.json'),JSON.stringify(v,null,1))
let cases=[],success=[],failure=[]
function visit(h,row){
 if(!h.done){
    a.ok(h.moves.length<30&&G.open(h).length)
    for(let option of G.open(h))visit(G.replay(h.m,h.c,h.moves.concat(option.k),h.lot),row)
    return
 }
 let q=G.save(h)
 a.deepEqual(G.load(q),h)
 let id=h.m*2+h.c,bag=h.success?success:failure
 bag[id]??=q
 row.count++;row.passed+=+h.success
 if(h.m===5)a.equal(h.sent+h.stock[0]+h.stock[1],5*h.cap[0])
 if(h.m===6&&h.success)a.ok(h.hp>0&&h.pollen>=5)
 if(h.m===0&&h.success)a.ok(h.paid&&h.bloom&&h.seal)
}
for(let m=0;m<8;m++)for(let c=0;c<2;c++){
 let row={m,c,name:G.modes[m][0],count:0,passed:0}
 // 每条二牌路线的组合数是 3、6 或 10，30 是它们的公倍数。
 for(let k=0;k<(m===7?30:1);k++)visit(G.fresh(m,c,k),row)
 a.ok(row.passed>0&&row.passed<row.count)
 cases.push(row)
}
for(let c of [0,1]){
 let num=0
 for(let x=0;x<=1000;x++){
    let s=G.fresh(1,c)
    G.act(s,0)
    if(x!==500)G.act(s,1000+x)
    if(!s.done)G.act(s,1)
    if(!s.done)G.act(s,2)
    let ok=Math.abs(x-(c?765:235))<=35&&Math.abs(x-500)<=250
    a.equal(s.success,ok);num+=+s.success
 }
 a.equal(num,21)
}
for(let [bag,n,d] of [[[1,2,4,5],2,6],[[1,2,4,5,2],3,10],[[1,2,4,5,5],5,10],[[2,4,5],2,3]]){
 let v=G.odds(bag)
 a.equal(v.passed,n);a.equal(v.all,d)
}
a.throws(()=>G.replay(0,1,[3]))
a.throws(()=>G.replay(3,1,[3]))
a.throws(()=>G.replay(7,1,[0]))
a.throws(()=>G.replay(5,0,[4]))
a.throws(()=>G.replay(6,0,[2,2]))
a.throws(()=>G.replay(1,0,[1020.5]))
for(let [k,q] of success.entries()){
   put('Win-'+k,q);put('Fail-'+k,failure[k])
}
put('Coverage',cases)
console.table(cases)
console.log(cases.reduce((a,c)=>a+c.count,0))
