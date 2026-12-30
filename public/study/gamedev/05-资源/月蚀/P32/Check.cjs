const P=require('./Rules.cjs'),N=P.N,fs=require('node:fs'),a=require('node:assert/strict'),path=require('node:path')
process.chdir(__dirname)
const q=P.first(),old=P.dated()
const source=fs.readFileSync('Print.txt','utf8')
const s=N.stats(q),won=P.letterBox(q,s.line),lost=P.letterBox(q,s.greedy)
a.deepEqual(s.start,[-6,-8,-16,-4,-14,4])
a.equal(s.max,4);a.equal(s.delta,-6);a.equal(s.wins,1)
a.equal(P.read(won).cost,0)
a.equal(P.read(lost).cost,10)
a.throws(()=>P.read({...lost,moves:[0,1,3,5,2,4]}))
a.throws(()=>P.read({...lost,moves:[0]}))
a.throws(()=>P.read({...won,q:{...q,brain:3}}))
a.throws(()=>P.read({...won,points:40}))
const swaps=P.combos(old)
a.equal(swaps.length,28);a.equal(swaps.filter(w=>w.r.wins===1&&w.r.delta<0).length,2)
let routes=0,sets=0,ok=0
function test(q){
 const g=N.table(q),max=g.top(g.start).net
 function walk(moves){
   let z=g.replay(moves)
   if(z.done){
      let t=P.read(P.letterBox(q,moves))
      a.equal(t.cost,max-z.delta)
      routes++;return
   }
   for(let t of g.actions(z.s))walk(P.round(q,moves,t.i).moves)
 }
 walk([])
 if(max>0){
   let f=P.playHTML(q,source)
   a.ok(!f.includes('__INSERT_PLATE_DATA__')&&f.includes(P.sign(q)))
   ok++
 }else a.throws(()=>P.playHTML(q,source))
 sets++
}
for(let i of [4,6,8])for(let way of [1,2,3])for(let d of [0,i-2])for(let p of [0,1])test(N.pack([5,7,3,1,2,6,2,4].slice(0,i),d,way,p))
for(let d=0;d<=4;d++)test({...q,dew:d})
const pair=v=>JSON.stringify(v,null,1)
for(let [file,data] of Object.entries({Won:won,Lost:lost,Changes:{sets,routes,ok,swaps,dew:[0,1,2,3,4].map(d=>N.stats({...q,dew:d}))}}))fs.writeFileSync(file+'.json',pair(data))
let actual=fs.existsSync('虫笺.html')?'虫笺.html':'../虫笺.html'
a.equal(fs.readFileSync(actual,'utf8').trim(),P.playHTML(q,source).trim())
console.log('题面',sets,'可发布',ok,'回函',routes)
