const fs=require('node:fs'),a=require('node:assert/strict'),path=require('node:path'),B=require('./Rules.cjs')
const put=(k,v)=>fs.writeFileSync(path.join(__dirname,k+'.json'),JSON.stringify(v,null,1))
function independent(q){
  let n=q.ring.length,leaves=0
  // 独立走全树。用金蛾减青蛾的绝对分差，逐格找下一枚，避免照抄排名缓存。
  function test(ring,shade,k,net,ml){
    if(k===n){leaves++;return {net,seq:ml}}
    const who=k%2,reverse=q.way===3||q.way===2&&who
    let options=[]
    for(let i=0;i<n;i++)if(ring[i]>0&&i!==shade){
       let a=ring.slice(),gain=a[i],next=-1
       a[i]=-1
       if(n-k>2){
          next=i
          while(a[next]<0)next=(next+(reverse?n-1:1))%n
          if(q.dew>k)a[next]+=2
       }
       let t=test(a,next,k+1,net+(who?-gain:gain),ml.concat(i))
       options.push({...t,i,gain})
    }
    let ranked=options.slice().sort((a,b)=>(who&&!q.brain?0:(who?1:-1)*(a.net-b.net))||b.gain-a.gain||a.i-b.i)
    return {...ranked[0],root:options.map(o=>o.net)}
  }
  const d=test(q.ring,-1,0,0,[])
  return {leaves,net:d.net,line:d.seq,root:d.root}
}
function inspect(i){
 const g=B.table(i),r=independent(g.q)
 a.equal(r.net,g.value(g.start,g.q.brain))
 a.deepEqual(g.line(),r.line)
 let human=0,wins=0,ties=0,winning=[],all=[]
 function routes(z){
    const carried=z.score[0]+z.score[1]+z.s.ring.reduce((a,b)=>a+b,0)+2*z.s.dew
    a.equal(carried,g.q.ring.reduce((a,b)=>a+b,0)+2*g.q.dew)
    if(z.done){
       human++
       if(z.delta>0){wins++;winning.push(z.moves)}
       if(!z.delta)ties++
       all.push(z.delta);return
    }
    if(z.s.p)return routes(g.replay(z.moves.concat(g.top(z.s).i)))
    for(let v of g.actions(z.s))routes(g.replay(z.moves.concat(v.i)))
 }
 routes(g.replay())
 let greedy=g.start,auto=[]
 while(greedy.ring.some(Boolean)){
   let m=greedy.p?g.top(greedy):g.greedy(greedy)
   greedy=m.s;auto.push(m.i)
 }
 a.ok(r.net>0&&wins>0&&human>wins)
 a.equal(r.net,Math.max(...all))
 return {name:B.levels[i].name,q:g.q,...r,human,wins,ties,winning,greedy:auto,greedyNet:g.replay(auto).delta,scores:g.replay(r.line).score}
}
const rows=B.levels.map((_,i)=>inspect(i))
let s=B.begin()
for(let [i,r] of rows.entries()){
   s=B.jump(s,i)
   for(let k=0;k<r.line.length;k+=2){
      s=B.round(s,r.line[k]);a.deepEqual(s.moves,r.line.slice(0,k+2))
   }
   a.ok(B.read(s).pure)
   if(i===5)put('June',s)
}
a.equal(B.next(s),-1)
a.equal(B.read(B.undo(s)).save.help,1)
a.equal(B.read(B.play(s,0)).i,0)
let corrupt=structuredClone(s)
corrupt.book[0].moves[1]=1
a.throws(()=>B.read(corrupt))
a.throws(()=>B.read({...s,moves:[3]}))
a.throws(()=>B.read({...s,book:[]}))
a.throws(()=>B.read({...s,v:'twelve-petals/1'}))
let old=independent({...rows[11].q,ring:[6,4,1,8,7,5,2,3]})
a.equal(rows[11].wins,1);a.equal(rows[11].greedyNet,-4)
a.equal(rows[11].net,2)
const before=B.N.stats(B.N.pack([6,4,1,8,7,5,2,3],4,2))
a.equal(before.wins,1);a.equal(before.delta,2)
const change=[]
for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){
   let v=before.q.ring.slice();[v[i],v[j]]=[v[j],v[i]]
   let row=B.N.stats(B.N.pack(v,4,2))
   change.push({i,j,...row})
}
a.equal(change.filter(r=>r.wins===1&&r.delta<0).length,2)
put('Clear',s);put('Proof',{rows,old,before,change})
let lost=B.jump(B.begin(),11)
for(let k=0;k<8;k+=2)lost=B.round(lost,rows[11].greedy[k])
put('Lost',lost)
let matrix=[['次序','花','月盘','露','方向','青蛾','完整叶','金蛾路径','胜','平','最优净分','总取最亮净分','最优走法','双方得分'],...rows.map((r,k)=>[k+1,r.name,r.q.ring.join('/'),r.q.dew,['','都顺','金顺青逆','都逆'][r.q.way],r.q.brain?'最优':'最亮',r.leaves,r.human,r.wins,r.ties,r.net,r.greedyNet,r.line.map(i=>'ABCDEFGH'[i]).join(''),r.scores.join('/')])]
fs.writeFileSync(path.join(__dirname,'Garden.tsv'),'\uFEFF'+matrix.map(r=>r.join('\t')).join('\r\n'))
console.log('全树',rows.reduce((n,r)=>n+r.leaves,0),'固定应对',rows.reduce((n,r)=>n+r.human,0),'胜路',rows.reduce((n,r)=>n+r.wins,0))
