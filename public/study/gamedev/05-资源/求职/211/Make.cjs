const fs=require('node:fs'),F=require('./Rules.cjs')
let file=process.argv[2]||'Dye.json',opt=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3],'utf8')).rack:F.preset.fit
let s=F.make(opt),shots=F.views,route=Array.from({length:61},(_,i)=>F.path(i/60))
fs.writeFileSync(file,JSON.stringify({shots,route,...s},(k,v)=>typeof v==='number'?Math.round(v*1e6)/1e6:v))
console.log(F.study(s))
