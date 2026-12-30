// 可运行。每拍输入是已汇总的收光轮集合，北 1，南 2。
let n=0,open=false
for (const lit of [1,3,3,3,3,2]) {
  const all=lit===3
  n=all?Math.min(4,n+1):0
  const raised=!open && n===4
  open=open||raised
  console.log(lit,n,open,raised)
}
console.assert(open && n===0)
