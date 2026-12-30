// 可运行。两条不同调查最终都回桌，回桌时各有两种交法。
const next = {门:['翻相片','听敲门'],翻相片:['桌'],听敲门:['桌'],桌:['交照片','收机']}
const done = new Map(),active = new Set()
function count(k){
  if(active.has(k)) throw Error('重复状态 '+k)
  if(done.has(k)) return done.get(k)
  active.add(k)
  const n = next[k] ? next[k].reduce((s,q)=>s+count(q),0) : 1
  active.delete(k)
  done.set(k,n)
  return n
}
console.log('走法',count('门'),'不同局面',done.size)
console.assert(done.size===6 && count('门')===4)
