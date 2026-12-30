// 可运行。返回观察空间距离，不能直接当作所有引擎的归一化面板值
const n=.5,f=80,count=4,blend=.6
let prev=0
for(let i=0;i<=count;i++){
  let t=i/count
  let uniform=n+(f-n)*t
  let logarithmic=n*(f/n)**t
  let split=uniform*(1-blend)+logarithmic*blend
  console.log(i,split.toFixed(3),"m")
  console.assert(split>prev)
  prev=split
}
console.assert(Math.abs(prev-f)<1e-7)
