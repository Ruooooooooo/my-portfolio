'use strict'
const fs=require('node:fs'),path=require('node:path'),S=require('./Study.cjs')
const names=process.argv.slice(2)
if(!names.length||names.length>500)throw Error('用法 node Read.cjs 原始记录1.json [原始记录2.json ...]')
let set=names.map((s,i)=>{
 if(fs.statSync(s).size>48000)throw Error('第 '+(i+1)+' 份过大')
 return S.parse(fs.readFileSync(s,'utf8'))
})
console.log(JSON.stringify(S.describe(set),null,2))
