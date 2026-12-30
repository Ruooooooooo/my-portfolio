const {FerryFace:F,Capture:C}=require('./Rules.cjs'),fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict')
let mesh=F.build(),rows=C.source(),seq=C.stream(rows)
const file=(name,data)=>fs.writeFileSync(path.join(__dirname,name),data,{flag:'wx'})
const marks=(w)=>{
 const p=F.deform(mesh,w)
 return Object.fromEntries(Object.entries(mesh.marks).map(([k,v])=>[k,p[v]]))
}
let cases=seq.map(x=>({f:x.f,...x.frame}))
for(let q of [{},{SmileL:1},{BlinkL:1},{Jaw:1},{SmileL:1,SmileR:1,Jaw:1,correct:0},{SmileL:1,SmileR:1,Jaw:1},{SmileL:1,SmileR:1,BlinkL:1,BlinkR:1,Brow:1,Jaw:1,Bounce:1,correct:0},{SmileL:1,SmileR:1,BlinkL:1,BlinkR:1,Brow:1,Jaw:1,Bounce:1}])cases.push({f:cases.length,...F.zero,...q})
let shots=cases.map(t=>{
 let correct=t.correct??1,w=F.weights(t,correct===1),m=marks(w)
 return {f:t.f,values:Object.fromEntries(F.names.map(k=>[k,t[k]])),correct,points:m}
})
console.log(mesh.pts.length,mesh.faces.length)
console.log(shots.slice(61).map(s=>[s.f,...['CornerL','CornerR'].map(k=>1000*s.points[k][0]),1000*(s.points.LidTopL[2]-s.points.LidBottomL[2])]))
for(let [i,l] of Object.entries(mesh.delta))A.equal(l.length,mesh.pts.length)
console.log([0,13,22,30,31,32,33,34,35,60].map(f=>[f,...C.controls.map(k=>+seq[f].frame[k].toFixed(4))]))
A.equal(seq[30].frame.Jaw,seq[32].frame.Jaw);A.ok(seq[33].frame.Jaw<seq[30].frame.Jaw)
for(let correct of [true])for(let i=0;i<228;i++){
 let w=F.weights(Object.fromEntries(F.names.map((k,j)=>[k,i<128?((i>>j)&1):.5+.5*Math.sin(i+4*j)])),correct)
 let p=marks(w)
 A.ok(p.CornerL[0]>0&&p.CornerR[0]<0)
 for(let x of ['L','R'])A.ok(p['LidTop'+x][2]>p['LidBottom'+x][2])
 A.ok(p.UpperLip[2]>p.LowerLip[2])
}
if(process.argv.includes('--build')){
 file('Face.json',JSON.stringify({mesh,shots}))
 file('Input.csv',['f,confidence,'+C.controls.join(','),...rows.map(t=>[t.f,t.confidence,...t.values].join(','))].join('\n'))
}
