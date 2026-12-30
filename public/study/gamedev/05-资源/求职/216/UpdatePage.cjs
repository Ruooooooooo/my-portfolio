const fs=require('node:fs')
let p=fs.readFileSync('传火.html','utf8'),q=p.replace(/const code='[A-Za-z0-9+\/=]+';/,"const code='"+fs.readFileSync('Relay.wasm').toString('base64')+"';")
if(!q.includes("const code='"+fs.readFileSync('Relay.wasm').toString('base64')+"';"))throw Error('版式改变')
fs.writeFileSync('Test.html',q,{flag:'wx'})
