const {Quay,Hoist}=require('./Rules.cjs'),fs=require('node:fs')
let dest=process.argv[2]||'Mesh.json',p=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3],'utf8')).params:{pos:-.15,height:.85}
if(!p||!Number.isFinite(p.pos+p.height)||p.pos<-.4||p.pos>3||p.height<.6||p.height>2.8)throw Error('灯位不在横轨上')
let s=Quay.make({oil:[p.pos,p.height,4.92]})
fs.writeFileSync(dest,JSON.stringify({shots:Hoist.views,...s}))
console.log(s.state,s.count)
