const S=require('./Rules.cjs'),C=require('../../physics.js'),A=require('node:assert/strict')
const near=(a,b,h=1e-7)=>A.ok(Math.abs(a-b)<h,a+' '+b)
let v=S.build('stamp')
A.equal(v.cells.length,48);A.equal(v.faces.length,48)
near(v.cells.reduce((s,k)=>s+k.d,0),.36**3)
for(let c of v.cells){
 let p=c.nodes.map(i=>v.rest[i].slice()),g=S.tet(...p).g,h=.000001
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   let k=p[i][j];p[i][j]=k+h;let a=S.tet(...p).value
   p[i][j]=k-h;let b=S.tet(...p).value;p[i][j]=k
   near((a-b)/(2*h),g[i][j],1e-9)
 }
}
let suite=[['rope',{}],['rope',{contact:false}],['rope',{rate:30}],['hair',{}],['stamp',{}],['stamp',{volume:false}]]
for(let [k,o] of suite){
 let r=S.simulate(k,o).rows,t=r.map(z=>z.min??z.max)
 console.log(k,o,'F',t.indexOf(k==='stamp'?Math.min(...t):Math.max(...t)),Math.min(...t),Math.max(...t),'depth',Math.max(...r.map(z=>z.pen)),'min total',Math.min(...r.map(z=>z.ratio??0)))
}
for(let k of ['rope','hair','stamp'])for(let rate of [30,60,120,240])for(let method of ['XPBD','PBD']){
 let a=S.simulate(k,{method,rate})
 A.equal(a.rows.length,61)
 for(let r of a.rows){
   for(let q of r.p)A.ok(q.every(Number.isFinite))
   if(r.f>0)near(r.pen,0)
 }
}
let base=require('../../physics-results.json').data
for(let r of base){
 let q=C.benchmark(r.fps,r.locked);near(q.mean,r.mean);near(q.tip,r.tip);near(q.peak,r.peak)
}
console.log('verified',C.COUNT,C.ne,C.nc)
