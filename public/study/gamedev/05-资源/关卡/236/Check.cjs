const {TidalLane:L,WaySession:W,Quay:Q}=require('./Rules.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
function verify(file){
 const q=JSON.parse(fs.readFileSync(file,'utf8')),h=W.read(q)
 assert.deepEqual(W.log(h),q)
 console.log(file,h.phase,h.z.path,JSON.stringify(W.judge(h)))
}
if(process.argv.length>2){for(let f of process.argv.slice(2))verify(f);process.exit(0)}
process.chdir(__dirname)
for(let name of ['Full','Shortcut','Pause'])verify(name+'.json')
let count=0
for(let id of L.nodes)for(let look=0;look<4;look++){
 let z=L.run('W',id,look),next=L.adj(id,look)
 assert.equal(z.at,next||id)
 assert.equal(z.blocked,next?0:1)
 if(next){assert.equal(L.adj(next,(look+2)%4),id);count++}
 for(let v of L.nodes){
   let q=L.distance(id,v)
   assert(q.length)
   assert.equal(L.run(L.code(q,look).q,id,look).at,v)
 }
}
assert.equal(count,42)
assert.equal(L.distance('P','A').length,7)
assert.equal(W.moves,'WWDWDWAWAWWDW')
assert.equal(W.rev,'WAWWDWDWAWAWW')
assert(Math.abs(L.point('J',2,'A').angle-26.565051)<1e-5)
let z=W.mock('WWSWDWWDWWAW')
assert.equal(W.judge(z).travel.hits,5)
assert.equal(W.judge(z).travel.repeat,1)
for(let marks of [0,1,2]){
 let s=Q.make({marks})
 assert(s.items.flatMap(p=>p.faces).every(p=>p.slice(0,9).every(Number.isFinite)))
 console.log('version',marks,'triangles',s.count)
}
console.log(count,'ordered edges  1024 path/facing pairs')
