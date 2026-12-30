// 可运行。前一拍留下一件第五拍送达的任务。
function atFive(order) {
  let has=false, accepted=false
  for (const job of order) {
    if (job==="送达") has=true
    if (job==="请求") accepted=has
  }
  return {has,accepted}
}
const first=atFive(["送达","请求"])
const second=atFive(["请求","送达"])
console.log(first,second)
console.assert(first.has && second.has && first.accepted && !second.accepted)
