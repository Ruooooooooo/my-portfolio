// 独立于棋盘的区域存档演示。每一步返回新对象，保存整个状态。单机单写者。
const Q=require('./Rules.cjs')
function begin(){return {heard:false,openedBy:'',reported:false,stamps:0}}
function reduce(s,event){
 if(event.kind==='ask')return {...s,heard:true}
 if(event.kind==='visit')return s
 if(event.kind==='finish'&&!s.openedBy){
  let {mask,entry,keys}=event
  if(typeof keys!=='string'||keys.length>4096)throw Error('动作串不合要求')
  let last=Q.run(Q.start(mask,entry),keys).at(-1)
  if(last.end!=='done')return s
  return {...s,openedBy:last.by}
 }
 if(event.kind==='report'&&s.heard&&s.openedBy&&!s.reported)return {...s,reported:true,stamps:s.stamps+1}
 return s
}
function screen(s){
 return {wet:!!s.openedBy,canClaim:s.heard&&!!s.openedBy&&!s.reported,
   text:s.reported?'西滩已通水。':!s.heard?'去纸库找看闸人。':s.openedBy?'回去报讯。':'让机芯停转，动手开闸。'}
}
if(require.main===module){
 const assert=require('node:assert/strict'), ask={kind:'ask'},visit={kind:'visit'},report={kind:'report'}
 let n=0
 for(let m=0;m<32;m++)for(let e=0;e<3;e++)for(let method of ['bell','hit']){
  let r=Q.solve(Q.start(m,e),method);if(!r)continue
  let done={kind:'finish',mask:m,entry:e,keys:r.path},early={...done,keys:done.keys.slice(0,-1)}
  for(let list of [[ask,report,early,visit,done,report],[early,done,visit,report,ask,report]]){
   let s=begin()
   for(let event of [...list,report,done,visit,ask,report]){
    s=JSON.parse(JSON.stringify(reduce(s,event)))
    if(event===early)assert(!screen(s).wet)
   }
   assert.deepEqual(s,{heard:true,openedBy:method,reported:true,stamps:1})
   assert(screen(s).wet&&!screen(s).canClaim)
   n++
  }
 }
 console.log(n,'orders OK')
}
module.exports={begin,reduce,screen}
