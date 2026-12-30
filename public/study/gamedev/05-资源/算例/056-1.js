// 可运行。白炉只测单次反射。固定观察者在正上方
function furnace(r,n=32768){
  const a=r*r, a2=a*a
  let energy=0
  for(let j=0;j<n;j++){
    const x=(j+.5)/n
    const h2=(1+x)/2
    const q=(1-h2)+h2*a2
    const D=a2/(Math.PI*q*q)
    const vis=.5/(x+Math.sqrt(a2+(1-a2)*x*x))
    energy+=2*Math.PI*x*D*vis/n
  }
  return energy
}
for(const r of [.2,.4,.5,.6,.8,1]){
  const E=furnace(r)
  console.log(r, E.toFixed(6), "缺额", (1-E).toFixed(6))
}
console.assert(Math.abs(furnace(1)-(1-Math.log(2)))<1e-7)
