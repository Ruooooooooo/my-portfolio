// 可运行。横向闭区间，端点相等也算命中
function meet(a,b) {
  return Math.max(a[0],b[0]) <= Math.min(a[1],b[1])
}
const shell=[589,741]
console.log(meet([343,589],shell),meet([342,588],shell))
console.assert(meet([343,589],shell) && !meet([342,588],shell))
