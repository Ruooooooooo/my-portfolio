// 可运行。模拟两代收藏记录，保留传入对象。
function upgrade(s) {
  if (!s || typeof s !== 'object') throw Error('格式')
  const pages = new Map([[7,'dock'],[9,'map']])
  if (s.v !== 1 && s.v !== 2) throw Error('版本')
  const id = s.v === 1 ? pages.get(s.page) : s.id
  if (!['dock','map'].includes(id)) throw Error('条目')
  return {v:2,id}
}
const past = {v:1,page:7}, now = upgrade(past)
console.assert(now.id==='dock' && past.page===7 && past.v===1,'保留旧档')
console.assert(upgrade(now).id===now.id,'重复迁移一致')
console.log(past, '→', now)
for (let bad of [{v:1,page:99},{v:3,id:'dock'},{}]) {
  let reason=''
  try { upgrade(bad) } catch(e) { reason=e.message }
  console.assert(reason!=='','应明确拒绝')
  console.log(bad,reason)
}
