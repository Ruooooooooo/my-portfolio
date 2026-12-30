const S=require('./Rules.cjs'),assert=require('node:assert/strict'),fs=require('node:fs')
let cases=[],tested=0
for(let bend of [0,35,90,100,135])for(let twist of [0,45,110,160,180]){
 let a=S.sample({bend,twist}),b=S.sample({bend,twist,flip:true})
 for(let j=0;j<a.dual.length;j++){
    let d=(v,w)=>Math.hypot(...S.sub(v,w))
    assert(d(a.dual[j],b.dual[j])<1e-8)
    assert(d(a.linear[j],b.linear[j])<1e-8)
    if([0,1].includes(a.wts[j]))assert(d(a.dual[j],a.linear[j])<1e-8)
    let q=S.blend(a.A,a.B,a.wts[j])
    assert(Math.abs(S.dot(q.q,q.d))<1e-8);tested++
 }
 if(!bend)assert(Math.abs(a.l.dy/.15-Math.cos(twist*Math.PI/360))<1e-8)
 assert(Math.abs(a.d.area/a.rawStats.area-1)<1e-8)
}
for(let opt of [{twist:0},{twist:180},{bend:100,twist:0},{bend:90,twist:140,flip:true},{bend:100,twist:0,correct:.3},{twist:160,width:.09}]){
 let a=S.sample(opt)
 cases.push({opt,trans:[...a.A.q,...a.A.d,...a.B.q,...a.B.d],input:a.rest.map((p,i)=>[...p,a.wts[i]]),lbs:a.linear,dqs:a.dual})
}
assert.throws(()=>S.sample({flip:true,fix:false,twist:0,bend:0}))
console.log('vertices in sign tests',tested,'compute cases',cases.length)
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(cases),{flag:'wx'})
