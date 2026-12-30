// 可运行。比较的一定是同一方向、同一测度下的两个密度。
const power = (p,q) => p*p/(p*p+q*q)
for(const [pL,pB] of [[16,.8/Math.PI],[.1,.25],[.2,.2]]) {
  const a=power(pL,pB),b=power(pB,pL)
  console.log('灯权重',a.toFixed(5),'材质权重',b.toFixed(5))
  console.assert(Math.abs(a+b-1)<1e-8)
}
