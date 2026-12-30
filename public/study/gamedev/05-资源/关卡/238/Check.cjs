const {RainLock:H}=require('./Rules.cjs'),fs=require('node:fs'),assert=require('node:assert/strict')
function test(path){
 let z=H.read(JSON.parse(fs.readFileSync(path,'utf8'))),q=z.t.q,a=H.scan(q)
 console.log(q.title,a.path,a.count,a.states,a.bad)
 if(a.path)assert(H.play(q,a.path).s.win)
 for(let loss of a.loss)assert.equal(H.scan(q,H.play(q,loss.seq).s).path,null)
 return a
}
if(process.argv.length>2){for(let path of process.argv.slice(2))test(path);process.exit(0)}
process.chdir(__dirname)
let n=0,edges=0
for(let [i,k] of ['One','Two','Three','Four','Five','Locked','Cut'].entries()){
 let a=test(k+'.json'),q=H.read(JSON.parse(fs.readFileSync(k+'.json','utf8'))).t.q
 let [path,states,bad]=[['+G',3,0],['+FJ+K',7,0],['+FGFE+FJK',13,0],['KO+NJ',8,0],['BFGF+JKOPO+NMNJIE',124,0],['N+ONJ',12,3],['BFGF+JKOPO+NMNJIE',79,32]][i]
 assert.deepEqual([a.path,a.states,a.bad],[path,states,bad])
 let reachable=new Set([a.root])
 // 逐个从头找出口，和一次反向遍历核对
 for(let [key,p] of a.store){
    let v=H.play(q,p.seq)
    assert.deepEqual(v.s,p.s)
    edges+=v.options.length
    let m=H.scan(q,p.s)
    assert.equal(a.seen.has(key),m.path!==null)
    if(m.path!==null)assert(H.play(q,p.seq+m.path).s.win)
    n++
 }
}
for(let q of [{...H.levels[0],low:['GF']},{...H.levels[0],crank:'AA'},{...H.levels[0],road:['AK']},{...H.levels[0],exit:'B'}])assert.throws(()=>H.scan(q))
assert(!H.play(H.levels[3],'K').options.some(v=>v.id==='J'))
let s=H.scan(H.levels[4]);assert.equal(H.scan(H.levels[4],s.store.get('K1/0').s).path,'OPO+NMNJIEFGFE')
console.log({states:n,actions:edges})
