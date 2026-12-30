const R=require('./Rules.cjs')
const assert=require('node:assert/strict')
const c={...R.cfg,seed:1,steps:40},d=R.draft(c,0,0)
assert.equal(R.check(d,c).why,'无解')
assert.equal(R.check({...d,event:-1},c).best.cost,32)
function tryEdit(d,x,y){
 if(y<1||y>7||x<1||x>11||x===6||d.rows[y][x]!=='#')return
 let rows=d.rows.slice()
 rows[y]=rows[y].slice(0,x)+'.'+rows[y].slice(x+1)
 return {...d,rows}
}
let passes=[]
for(let i=0;i<117;i++){
 let one=tryEdit(d,i%13,Math.floor(i/13));if(!one)continue
 assert(!R.check(one,c).pass)
 for(let j=i+1;j<117;j++){
  let two=tryEdit(one,j%13,Math.floor(j/13));if(!two)continue
  let r=R.check(two,c)
  if(r.pass)passes.push({one:[i%13,Math.floor(i/13)],two:[j%13,Math.floor(j/13)],cost:r.best.cost,code:r.best.code})
 }
}
passes.sort((a,b)=>a.cost-b.cost)
console.table(passes)
