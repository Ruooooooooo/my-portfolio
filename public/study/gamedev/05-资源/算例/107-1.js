// 可运行。固定几何范围，改变两类相似性的相对影响。
const samples=[.18,.20,.21,.82,.79]
function solve(s,q){
  const weights=samples.map((v,i)=>Math.exp(-.5*(((i-2)/s)**2+((v-samples[2])/q)**2)))
  const den=weights.reduce((u,v)=>u+v,0)
  const value=weights.reduce((u,w,i)=>u+w*samples[i],0)/den
  return [den,value]
}
for(const q of [Infinity,.1]){
  const [sum,v]=solve(1,q)
  console.log(sum.toFixed(5),v.toFixed(5))
  console.assert(Math.abs(v-(q===Infinity?.38649:.20428))<.00001)
}
