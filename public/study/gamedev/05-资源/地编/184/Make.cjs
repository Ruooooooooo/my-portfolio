const fs=require('node:fs'),path=require('node:path'),Q=require('./Rules.cjs')
let args=process.argv.slice(2)
let options={docked:args.includes('--docked'),block:args.includes('--block'),fix:!args.includes('--before'),open:!args.includes('--dry'),simple:!args.includes('--full')}
let s=Q.make(options)
let dest=path.resolve(args.find(k=>!k.startsWith('--'))||'OldQuay-Mesh.json')
fs.writeFileSync(dest,JSON.stringify({shots:Q.shots,route:Array.from({length:61},(_,i)=>Q.path(i/60)),...s},(k,v)=>typeof v==='number'?Math.round(v*1e6)/1e6:v))
console.log(s.count,dest)
