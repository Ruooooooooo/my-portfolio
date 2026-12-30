// 可运行。两个面片的外沿本来就有边界。只追踪它们共用的 4,5。
function edgeUses(faces){
 const all=new Map()
 faces.forEach((ids,f)=>ids.forEach((a,i)=>{
   const b=ids[(i+1)%ids.length], k=[Math.min(a,b),Math.max(a,b)].join(",")
   if(!all.has(k))all.set(k,[])
   all.get(k).push({a,b,f})
 }))
 return all
}
const faces=[[4,5,7,6],[0,1,5,4]]
for(let more of [false,true]){
 let use=edgeUses(more?[...faces,[4,5,8]]:faces).get("4,5")
 console.log(use.map(h=>h.a+"→"+h.b).join(" "),use.length)
 console.assert(use.length===(more?3:2))
}
