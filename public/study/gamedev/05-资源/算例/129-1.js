// 可运行。先让新请求完成，再让旧请求迟到，检验槽位与错误发布。
let current=4, reserved=2
const live=new Set()
function done(request){
  reserved--
  if(request.generation!==current)return "放弃过期结果"
  live.add(request.cell)
  return "发布 "+request.cell
}
console.log(done({cell:45,generation:4}))
console.log(done({cell:16,generation:3}))
console.assert(!live.has(16)&&live.has(45)&&reserved===0)
