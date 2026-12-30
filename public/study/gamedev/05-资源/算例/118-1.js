// 可运行。平滑介电界面，不考虑介质吸收或薄膜干涉。
function reference(c,n){
  if(n===1) return 0
  const k=1-(1-c*c)/(n*n)
  if(k<=0) return 1
  const t=Math.sqrt(k)
  const s=(c-n*t)/(c+n*t)
  const p=(n*c-t)/(n*c+t)
  return (s*s+p*p)/2
}
for(const c of [1,.5,0])console.log(c,reference(c,1.5))
console.assert(Math.abs(reference(1,1.5)-.04)<1e-12)
console.assert(reference(.5,1/1.5)===1)
