const Glaze=(()=>{
 const base=[
 ['M01','潮青釉',24,4,'light','band','sea',false],
 ['M02','霁蓝釉',47,8,'light','rim','blue',false],
 ['M03','渔火漆',76,7,'rim','band','red',false],
 ['M04','青花试样',94,2,'light','band','blue',false],
 ['M05','冻月玉',32,14,'height','band','jade',false],
 ['M06','窑口原版',45,5,'light','band','sea',true]
 ]
 const palette={sea:['#14323e','#389588','#e1d5a1'],blue:['#182b4f','#587acc','#f6efdf'],red:['#441c33','#ce4222','#ffc57d'],jade:['#163d49','#7ac1ae','#faf0c9']}
 const nodes={light:'受光值',rim:'掠射程度',height:'局部高度',band:'分阶',invert:'反相',paint:'配色'}
 const inputs={band:['light','rim','height','invert'],invert:['light','rim','height','band'],paint:['light','rim','height','band','invert']}
 const labels={threshold:'分界百分值',feather:'过渡半宽',band:'分阶输入',invert:'反相输入',paint:'配色输入',palette:'色板'}
 const themes={sea:'潮青',blue:'霁蓝',red:'渔火',jade:'冻月'}
 const copy=o=>JSON.parse(JSON.stringify(o))
 function start(){return base.map(([id,name,threshold,feather,band,paint,palette,lock])=>({id,name,threshold,feather,band,invert:'light',paint,palette,lock}))}
 function order(m){
  let stack=new Set(),seen=new Set(),seq=[]
  function visit(k){
   if(stack.has(k))throw Error(m.id+' 存在循环依赖。')
   if(seen.has(k))return
   if(inputs[k]){
    if(!inputs[k].includes(m[k]))throw Error(m.id+' 插槽不接受此类型或连接。')
    stack.add(k);visit(m[k]);stack.delete(k)
   }
   seen.add(k);seq.push(k)
  }
  visit('paint')
  let active=seq.slice()
  for(let k of Object.keys(inputs))visit(k)
  return active
 }
 function check(rows){
  if(!Array.isArray(rows)||rows.length!==base.length)throw Error('应有六个材质。')
  let ref=start()
  for(let [i,m] of rows.entries()){
   let f=ref[i]
   if(!m||Object.keys(m).length!==Object.keys(f).length||!Object.keys(f).every(k=>Object.hasOwn(m,k))||m.id!==f.id||m.name!==f.name||m.lock!==f.lock)throw Error('编号或字段与本练习不符。')
   if(m.lock&&Object.keys(m).some(k=>m[k]!==f[k]))throw Error('只读记录不允许改写。')
   if(!Number.isInteger(m.threshold)||m.threshold<0||m.threshold>100||!Number.isInteger(m.feather)||m.feather<1||m.feather>25||typeof m.palette!=='string'||!Object.hasOwn(palette,m.palette))throw Error(m.id+' 参数范围不合法。')
   order(m)
  }
  return rows
 }
 function plan(rows,chosen,delta={}){
  check(rows)
  if(!Array.isArray(chosen)||new Set(chosen).size!==chosen.length||chosen.some(k=>!rows.some(r=>r.id===k)))throw Error('选择集非法')
  if(!Object.hasOwn(labels,delta.field)||!['set','add'].includes(delta.mode))throw Error('修改模式无效')
  let numeric=['threshold','feather'].includes(delta.field)
  if((!numeric&&delta.mode!=='set')||(numeric&&!Number.isInteger(delta.value)))throw Error('检查赋值模式或数值')
  let result=copy(rows),diff=[]
  for(let [i,m] of rows.entries()){
   if(!chosen.includes(m.id))continue
   let k=delta.field,from=m[k],to=delta.mode==='add'?from+delta.value:delta.value
   let action=m.lock?'只读':from===to?'相同':'修改'
   if(action==='修改')result[i][k]=to
   diff.push({id:m.id,from,to:m.lock?from:to,action})
  }
  check(result)
  for(let item of diff){
   let active=order(result.find(x=>x.id===item.id)),k=delta.field
   item.relevant=k==='palette'||active.includes(['threshold','feather'].includes(k)?'band':k)
  }
  return {result,diff,changed:diff.filter(x=>x.action==='修改').length}
 }
 function make(rows=start()){return {rows:copy(check(rows)),undo:[],redo:[],version:0}}
 function commit(session,chosen,delta,revision){
   if(session.version!==revision)throw Error('版本已改变，请重新预览。')
   let p=plan(session.rows,chosen,delta)
   if(!p.changed)return false
   session.undo.push({before:session.rows,after:p.result,delta:copy(delta),diff:copy(p.diff)})
   session.redo=[];session.rows=p.result;session.version++;return true
 }
 function move(session,back=true){
  let src=back?session.undo:session.redo,dest=back?session.redo:session.undo
  if(!src.length)return false
  let item=src.pop()
  dest.push(item);session.rows=back?item.before:item.after;session.version++;return true
 }
 function sample(m,L,R,H){
  let input={light:L,rim:R,height:H}
  function get(k){
   if(Object.hasOwn(input,k))return input[k]
   if(k==='invert')return 1-get(m.invert)
   if(k==='band'){
    let v=get(m.band),t=Math.min(1,Math.max(0,(v*100-m.threshold+m.feather)/(2*m.feather)))
    return t*t*(3-2*t)
   }
   throw Error('非标量')
  }
  return get(m.paint)
 }
 return {start,copy,order,check,plan,make,move,commit,sample,labels,nodes,inputs,palette,themes}
})()
if(typeof module==='object')module.exports=Glaze
