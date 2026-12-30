'use strict'
const fs=require('node:fs'),path=require('node:path'),S=require('./Rules.cjs')
const spec=[
 ['G26',80,26,-1,'hit','hit'],['G27',80,27,-1,'hit','hit'],['G28',80,28,-1,'block','block'],
 ['G33',80,33,-1,'block','block'],['G34',80,34,-1,'block','hit'],['G35',80,35,-1,'block','hit'],
 ['G36',80,36,-1,'block','hit'],['G37',80,37,-1,'hit','hit'],['W16',16,-1,-1,'safe','safe'],
 ['W17',17,-1,-1,'hit','hit'],['W16G34',16,34,-1,'safe','safe'],['W17G34',17,34,-1,'block','hit'],
 ['C23',80,-1,23,'cancel','cancel'],['C36',80,36,36,'cancel','cancel'],['C37',80,36,37,'block','hit']
]
function create(where){
 fs.mkdirSync(where)
 for(let [key,walk,g,c] of spec){
  let doc=S.snapshot(S.commands(walk,g),c,{case:key,recording:'generated',origin:'v1'})
  fs.writeFileSync(path.join(where,key+'.json'),JSON.stringify(doc,null,2))
 }
}
function check(dir,rule,variant){
 if(!['old','new'].includes(variant))throw Error('old or new')
 const model=require(path.resolve(rule))
 let bad=0
 for(let [key,walk,g,c,old,now] of spec){
  let doc=JSON.parse(fs.readFileSync(path.join(dir,key+'.json'),'utf8'))
  let result=model.validate(doc).records
  let step=result[36],final=result[72],events=result.filter(s=>s.event),expected=variant==='old'?old:now
  let ok=events.length===1&&events[0].f===(expected==='cancel'?c:36)&&events[0].event===expected&&
    step.verdict===expected&&final.verdict===expected&&final.hitCount===(expected==='cancel'?0:1)&&final.health===(expected==='hit'?70:100)
  if(!ok)bad++
  console.log(key,step.verdict,'expected',expected,ok?'OK':'REVIEW')
 }
 if(bad)process.exitCode=1
 console.log(spec.length+' checks, mismatched '+bad)
}
let [arg,dir,rule,variant]=process.argv.slice(2)
if(arg==='create'&&dir)create(dir)
else if(arg==='check'&&dir&&rule&&variant)check(dir,rule,variant)
else throw Error('node Cases.cjs create Fresh  OR  node Cases.cjs check Fresh Rules.cjs old')
