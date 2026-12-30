// 可运行。一扇面板的五条唯一边
const triangles = [[0,1,2],[0,2,3]]
const adjacent = new Map()
triangles.forEach((v,i)=>{
  for(let k=0;k<3;k++){
    const a=v[k],b=v[(k+1)%3],key=[Math.min(a,b),Math.max(a,b)].join(",")
    if(!adjacent.has(key)) adjacent.set(key,[])
    adjacent.get(key).push(i)
  }
})
console.log([...adjacent.entries()])
console.assert(adjacent.size===5 && adjacent.get("0,2").length===2)
