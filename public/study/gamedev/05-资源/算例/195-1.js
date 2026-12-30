// 可运行。三条记录中，只有第一条能新开一次交件。
function allow(s) {
  return s.spot === "counter" && s.phase === "ready" && !s.paid
}
const checks = [
  {spot:"counter", phase:"ready", paid:false},
  {spot:"counter", phase:"hanging", paid:false},
  {spot:"counter", phase:"show", paid:true}
]
console.log(checks.map(allow))
console.assert(checks.filter(allow).length === 1)
