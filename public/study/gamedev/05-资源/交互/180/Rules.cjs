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
const Proposal=(()=>{
 const fields=['schema','version','tool','goal','delta','items']
 function eligible(session){return session.rows.filter(m=>!m.lock&&Glaze.order(m).includes('band'))}
 function build(session){
  return {schema:1,version:session.version,tool:'changeThreshold',goal:'raise-active',delta:5,items:eligible(session).map(m=>({id:m.id,path:Glaze.order(m)}))}
 }
 function sample(session,k){
  let a=build(session)
  if(k==='miss')a.items=a.items.filter(m=>m.id!=='M04')
  if(k==='extra')a.items.splice(1,0,{id:'M02',path:['rim','band','paint']})
  if(k==='lock')a.items.push({id:'M06',path:['light','band','paint']})
  if(k==='delta')a.delta=15
  if(k==='future')a.version++
  if(k==='tool')a.tool='replacePalette'
  if(k==='dup')a.items.push(a.items[0])
  return a
 }
 function prompt(session){
  return '你是材质方案审阅员。只返回一个严格 JSON 对象，不加外层代码块或说明。不能执行命令。任务是给使用分阶节点 band 参与配色输出且未锁定的所有材质的分界增加 5 点。沿 paint 输出反查来源，输入是标量节点名，light / rim / height 是原始来源，band 和 invert 各自只读同名属性指定的输入。path 按来源到 paint 排列。所有字段必须保留。对象格式 {"schema":1,"version":'+session.version+',"tool":"changeThreshold","goal":"raise-active","delta":5,"items":[{"id":"材质编号","path":["来源","中间节点","paint"]}]}。items 中每个目标只能出现一次，不要填写任何其他字段。源记录从这里开始：'+JSON.stringify(session.rows)
 }
 function inspect(session,raw){
  if(typeof raw!=='string'||raw.length>12000)throw Error('仅接受 12000 字以内 JSON。')
  let a
  try{a=JSON.parse(raw)}catch{throw Error('需要纯 JSON，不能有解释、代码围栏或尾逗号。')}
  function exact(x,keys){return !!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))}
  if(!exact(a,fields)||a.schema!==1||a.goal!=='raise-active'||a.tool!=='changeThreshold')throw Error('契约、意图或工具不在本次范围。')
  if(!Number.isSafeInteger(a.version)||a.version!==session.version)throw Error('数据版本不同。重新读取当前材质。')
  if(!Number.isSafeInteger(a.delta)||a.delta!==5)throw Error('该任务只允许增加 5 点。')
  if(!Array.isArray(a.items)||a.items.length>6)throw Error('候选数量异常。')
  let by=new Map()
  for(let p of a.items){
    if(!exact(p,['id','path'])||!session.rows.some(m=>m.id===p.id)||!Array.isArray(p.path)||p.path.length>4||!p.path.every(v=>typeof v==='string'&&Object.hasOwn(Glaze.nodes,v)))throw Error('候选编号或路径字段无效。')
    if(by.has(p.id))throw Error('编号重复。')
    by.set(p.id,p.path)
  }
  let rows=session.rows.map(m=>{
   let path=Glaze.order(m),chosen=by.has(m.id),active=path.includes('band'),need=active&&!m.lock,
    match=!chosen||path.join('>')===by.get(m.id).join('>'),to=m.threshold+(chosen?a.delta:0)
   let issues=[]
   if(!match)issues.push('证据与实际连线不符')
   if(chosen&&m.lock)issues.push('只读')
   if(chosen&&!active)issues.push('分阶不通向输出')
   if(!chosen&&need)issues.push('漏选')
   if(to>100)issues.push('数值超过 100')
   return {id:m.id,name:m.name,need,chosen,match,path,raw:by.get(m.id)||[],from:m.threshold,to,issues,locked:m.lock}
  })
  return {version:a.version,ids:a.items.map(p=>p.id),rows,allow:!rows.some(r=>r.issues.length)&&a.items.length>0}
 }
 function apply(session,raw){
   let r=inspect(session,raw)
   if(!r.allow)throw Error('先修复缺项、越权或证据问题。')
   return Glaze.commit(session,r.ids,{field:'threshold',mode:'add',value:5},r.version)
 }
 return {eligible,build,prompt,sample,inspect,apply}
})()
if(typeof module==='object')module.exports={Proposal,Glaze}
