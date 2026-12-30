// 可运行。分别列出柱轴和门窗中心，观察两排数之间差了多少。
const S = 7.561, n = 3, b = S / n
const axes = Array.from({length:n+1}, (_, i) => -S/2 + i*b)
const bays = axes.slice(0,n).map((u,i) => ({
  x:(u+axes[i+1])/2, part:i === Math.floor(n/2) ? '门' : '窗'
}))
console.log(axes.map(x=>x.toFixed(4)), bays)
console.assert(Math.abs(bays[1].x) < 1e-8)
