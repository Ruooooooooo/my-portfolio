// 可运行。对比连续曲线的瞬时速度和过去一帧的平均速度。
function y(f) {
  const t=Math.min(1,Math.max(0,(f-16)/18))
  return .53+.63*t*t*(3-2*t)
}
for (const f of [16,17,24,25,26,34]) {
  const t=(f-16)/18
  console.log(f,y(f), (y(f)-y(f-1))*24, .63/.75*6*t*(1-t))
}
console.assert(Math.abs(y(25)-.845)<1e-8)
