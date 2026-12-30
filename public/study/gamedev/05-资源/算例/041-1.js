// 可运行。正向和反向都还原成正眼深，检查从近到远的端点。
const n=.3,f=300
for (const d of [n,1,3,30,150,f]) {
  const z=f/(f-n)-f*n/((f-n)*d)
  for (const reverse of [false,true]) {
    const raw=reverse?1-z:z
    const forward=reverse?1-raw:raw
    const result=f*n/(f-forward*(f-n))
    console.assert(Math.abs(result-d)<1e-8,'还原失败')
    console.log(d,reverse?'反向':'常规',raw.toFixed(7),result.toFixed(5))
  }
}
