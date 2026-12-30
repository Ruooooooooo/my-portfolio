// Rule state in; drawable rows and dormant overrides out. No clock or DOM.
function signal(seed,slot,stream=0){
 let x=seed|0
 x=Math.imul(x^Math.imul(slot+11,0x9e3779b1),0x85ebca6b)
 x=Math.imul(x^Math.imul(stream+37,0xc2b2ae35),0x27d4eb2d)
 x=Math.imul(x^(x>>>16),0x45d9f3b)
 return ((x^(x>>>16))>>>0)/4294967296
}
function strand({seed=17,n=12,blocked=[],mode='slot',overrides={},sag=.9}={}){
 if(!Number.isInteger(n)||n<3||n>24||!Number.isInteger(seed)||seed<0||seed>9999||!(sag>=0&&sag<=1.5)||!['slot','order'].includes(mode))throw Error('input')
 let hidden=new Set(blocked),result=[]
 const posts=Array.from({length:n},(_,i)=>i)
 for(let i of posts){
  if(hidden.has(i))continue
  const key=mode==='slot'?i:result.length,name='East/L'+String(i).padStart(2,'0'),t=i/(n-1),pin=overrides[name]
  let raw=Math.floor(4*signal(seed,key,0)),size=.24+.12*signal(seed,key,1),color=pin??raw
  if(!Number.isInteger(color)||color<0||color>=4)throw Error('color')
  result.push({id:name,i,key,x:i*1.2,y:4.2-4*t*(1-t)*sag,size,raw,color,manual:pin!=null})
 }
 let ids=new Set(result.map(p=>p.id))
 return {rows:result,dormant:Object.keys(overrides).filter(s=>!ids.has(s))}
}
function compare(original,current){
 let map=new Map(original.map(o=>[o.id,o]))
 let same=current.filter(o=>map.has(o.id)),different=same.filter(o=>o.color!==map.get(o.id).color)
 let sizeChanged=same.filter(o=>o.size!==map.get(o.id).size)
 return {removed:original.length-same.length,added:current.length-same.length,different:different.map(o=>o.i),size:sizeChanged.map(o=>o.i)}
}
if(typeof module==='object')module.exports={signal,strand,compare}
