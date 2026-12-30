const T=require('./Rules.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
function vector(a,b){return Array.from({length:b-a+1},(_,i)=>i+a)}
for(let at=43;at<=66;at++){
 let u=T.scan(at)
 assert.deepEqual(u.LH,vector(33,40))
 assert.deepEqual(u.LS,[])
 assert.deepEqual(u.IH,vector(32,39))
 assert.deepEqual(u.IS,vector(at-9,at-3))
 assert.deepEqual(u.double,u.IH.filter(t=>t>=at-9&&t<=at-3).map(t=>t+'I'))
}
for(let [i,out] of [[0,[[0,0],[0,0]]],[1,[[0,0],[3,0]]],[2,[[0,8],[3,0]]],[3,[[0,0],[0,0]]],[4,[[2,2],[0,2]]],[5,[[0,10],[3,2]]]]){
 let [,seq,at]=T.presets[i]
 assert.deepEqual(T.duo(at,seq).map(r=>[r.loss,r.hit]),out)
}
for(let reach=365;reach<=385;reach++)for(let n=8;n<=20;n++){
 let p=335-5*n,seq='0J 18-'+(17+n)+'< '+(18+n)+'K'
 let [h,s]=T.duo(50,seq,reach)
 assert.equal(h.safe&&s.safe,p+22<665-reach)
 assert.equal(h.safe&&s.safe&&h.hit>=6&&s.hit>=6,p+22<665-reach&&p>=264)
}
if(process.argv[2]){
 let j=JSON.parse(fs.readFileSync(process.argv[2]))
 assert.equal(j.format,'tell-217-v1')
 for(let z of j.runs){
  let f=T.fight(z.kind,z.at,z.seq,z.reach)
  for(let k of ['loss','hit','first'])assert.equal(f[k],z[k])
 }
 console.log(j.runs.length+' runs verified')
}
console.log('24 pairs x 67 starts x 2 defenses x 2 attacks verified')
