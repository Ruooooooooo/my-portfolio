// 可运行。按灯面面积做中点求和，再和按方向积分的答案核对
function disk(R,d,L,n){
  let E=0, step=R/n
  for(let i=0;i<n;i++){
    const rho=(i+.5)*step, s2=d*d+rho*rho
    const area=2*Math.PI*rho*step
    E+=L*area*d*d/(s2*s2)
  }
  return E
}
for (let d of [10,5,2,1,.5,.1]){
  let exact=4*Math.PI/(1+d*d)
  let sum=disk(1,d,4,4096)
  console.log(d, sum.toFixed(6), exact.toFixed(6),
      "点光偏高", (100/(d*d)).toFixed(1)+"%")
  console.assert(Math.abs(sum-exact)/exact<1e-5)
}
