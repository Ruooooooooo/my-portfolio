// 可运行。用方向长度与球心位置互相检查。
function roots(z, speed) {
  const a = speed * speed, b = -z * speed, c = z * z - 1
  const h = Math.sqrt(b*b-a*c)
  return [(-b-h)/a,(-b+h)/a]
}
for (const v of [1,2]) {
  const ts=roots(5,v)
  console.log('每单位走',v,'根',ts,'实际距离',ts.map(t=>v*t))
  console.assert(ts[0]*v === 4 && ts[1]*v === 6)
}
