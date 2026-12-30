const Press=(()=>{
 const bit=p=>1<<p,mask=a=>a.reduce((v,p)=>v|bit(p),0),cells=m=>Array.from({length:25},(_,i)=>i).filter(i=>m&bit(i)),coord=p=>String.fromCharCode(65+p%5)+(1+Math.floor(p/5))
 const axes=['V1','V2','V3','V4','H1','H2','H3','H4']
 const presets=[{"start":[6],"goal":[7,11,12],"avoid":[0,15],"limit":3},{"start":[16,13],"goal":[12,7,11],"avoid":[17,23,24],"limit":4},{"start":[9,1],"goal":[17,7,6],"avoid":[19,22,8],"limit":4},{"start":[3,17],"goal":[2,18,24],"avoid":[13,4,5],"limit":4}]
 function reflect(p,f){
  if(!axes.includes(f))throw Error('无此折痕')
  let v=f[0]==='V',k=+f[1],j=v?p%5:Math.floor(p/5),i=k*2-1-j
  return i<0||i>4?-1:p+(i-j)*(v?1:5)
 }
 const maps=Object.fromEntries(axes.map(f=>[f,Array.from({length:25},(_,i)=>reflect(i,f))]))
 function transfer(ink,f,src=-1){
  if(!axes.includes(f))throw Error('折痕须为 V1 至 H4')
  let a=ink,newInk=0,targets=maps[f]
  if(src!==-1){
   if(!Number.isInteger(src)||src<0||src>=25||!(ink&bit(src)))throw Error('须选现有印')
   a=bit(src)
  }
  while(a){let b=a&-a,i=31-Math.clz32(b),j=targets[i];if(j>=0)newInk|=bit(j);a^=b}
  return newInk&~ink
 }
 function create({start,goal,avoid,limit},one=false){
  if(![start,goal,avoid].every(a=>Array.isArray(a)&&a.every(x=>Number.isInteger(x)&&x>=0&&x<25)&&a.length===new Set(a).size)||!start.length||!goal.length||mask(start)&(mask(goal)|mask(avoid))||mask(goal)&mask(avoid)||!Number.isInteger(limit)||limit<1||limit>6||typeof one!=='boolean')throw Error('印版参数错误')
  return {ink:mask(start),goal:mask(goal),avoid:mask(avoid),left:limit,one,end:''}
 }
 function act(s,f,src=-1){
  if(s.end||s.one!==(src>=0))throw Error('已结束或模式与选印不符')
  let added=transfer(s.ink,f,src)
  if(!added)return {s,ok:false,added}
  let n={...s,ink:s.ink|added,left:s.left-1}
  n.end=(n.ink&s.avoid)?'smear':(n.ink&s.goal)===s.goal?'done':!n.left?'out':''
  return {s:n,ok:true,added}
 }
 function choices(s){
  if(s.end)return []
  let a=[]
  for(let src of s.one?cells(s.ink):[-1])for(let f of axes){
   let q=act(s,f,src)
   if(q.ok)a.push({...q,f,src})
  }
  return a
 }
 const label=m=>m.f+(m.src>=0?'('+coord(m.src)+')':'')
 function solve(s,max=60000){
  let seen=new Set([s.ink]),a=[{s,moves:[]}]
  for(let i=0;i<a.length;i++){
   let u=a[i]
   if(u.s.end==='done')return {path:u.moves,visited:seen.size,status:'done'}
   for(let w of choices(u.s)){
    if(w.s.end&&w.s.end!=='done'||seen.has(w.s.ink))continue
    if(seen.size>=max)return {path:null,visited:seen.size,status:'unknown'}
    seen.add(w.s.ink);a.push({s:w.s,moves:u.moves.concat([{f:w.f,src:w.src}])})
   }
  }
  return {path:null,visited:seen.size,status:'none'}
 }
 return {bit,mask,cells,coord,axes,reflect,transfer,create,act,choices,solve,label,presets}
})()
if(typeof module!=='undefined')module.exports=Press
const Catalog=(()=>{
 const sample={"type":"press-source","version":2,"sheets":[{"id":"lesson","name":"试印","mode":"all","start":["B2"],"goal":["C2","B3","C3"],"avoid":["A1","A4"],"limit":3,"reward":1},{"id":"tide","name":"潮契","mode":"all","start":["B4","D3"],"goal":["C3","C2","B3"],"avoid":["C4","D5","E5"],"limit":4,"reward":3},{"id":"tide_one","name":"潮契·单枚","base":"tide","mode":"one","reward":0},{"id":"letter","name":"明信","base":"tide","start":["E2","B1"],"goal":["C4","C2","B2"],"avoid":["E4","C5","D2"]},{"id":"rain","name":"雨帖","mode":"all","start":["D1","C4"],"goal":["C1","D4","E5"],"avoid":["D3","E1","A2"],"limit":4,"reward":4}]}
 const columns=['id','name','base','mode','start','goal','avoid','limit','reward'],sets=['start','goal','avoid']
 const id=/^[a-z][a-z0-9_]{0,23}$/,xy=/^[A-E][1-5]$/
 function check(ok,where,why){if(!ok)throw Error(where+' · '+why)}
 function only(a,keys,w){
  check(a&&typeof a==='object'&&!Array.isArray(a),w,'需要对象')
  for(let k of Object.keys(a))check(keys.includes(k),w+'.'+k,'未知字段')
 }
 const own=(a,k)=>Object.prototype.hasOwnProperty.call(a,k)
 function readJSON(s){
  s=s.replace(/^\uFEFF/,'')
  check(s.length<=131072,'文件','最多 128 Ki 字符')
  let d
  try{d=JSON.parse(s)}catch(e){throw Error('JSON · '+e.message)}
  let stack=[],re=/"(?:\\.|[^"\\])*"|[{}]/g,m
  while(m=re.exec(s)){
   let a=m[0]
   if(a==='{')stack.push(new Set())
   else if(a==='}')stack.pop()
   else if(/^\s*:/.test(s.slice(re.lastIndex,re.lastIndex+256))||/^\s+$/.test(s.slice(re.lastIndex,re.lastIndex+256))&&/^\s*:/.test(s.slice(re.lastIndex))){
    let key=JSON.parse(a),obj=stack.at(-1)
    check(obj&&!obj.has(key),key,'同一对象有重复字段')
    obj.add(key)
   }
  }
  return d
 }
 function toIndex(a){return a.charCodeAt(0)-65+5*(+a[1]-1)}
 function validate(src){
  only(src,['type','version','sheets'],'根')
  check(src.type==='press-source'&&src.version===2,'根','仅接受 press-source 版本 2')
  check(Array.isArray(src.sheets)&&src.sheets.length>0&&src.sheets.length<=24,'sheets','须 1 至 24 张')
  let rows=new Map()
  src.sheets.forEach((r,i)=>{
   let where='第 '+(i+1)+' 行'
   only(r,columns,where)
   check(typeof r.id==='string'&&id.test(r.id),where,'缺少或无效的 id')
   let u=r.id
   check(!rows.has(u),where,'重复 id '+u);rows.set(u,r)
   check(typeof r.name==='string'&&r.name.trim()===r.name&&r.name.length>0&&r.name.length<=36&&!/[\x00-\x1f\x7f]/.test(r.name)&&!/^[=+\-@]/.test(r.name),u+'.name','填 1 至 36 字符的单行文本，避免公式前缀')
   if(own(r,'base'))check(typeof r.base==='string'&&id.test(r.base),u+'.base','需要基础纸样 id')
   if(own(r,'mode'))check(['all','one'].includes(r.mode),u+'.mode','仅 all 或 one')
   for(let [k,lo,hi] of [['limit',1,6],['reward',0,99]])if(own(r,k))check(Number.isInteger(r[k])&&r[k]>=lo&&r[k]<=hi,u+'.'+k,'需要整数 '+lo+' 至 '+hi)
   for(let k of sets)if(own(r,k)){
    let a=r[k],w=u+'.'+k
    check(Array.isArray(a)&&a.length>=(k==='avoid'?0:1)&&a.length<=(k==='start'?4:k==='goal'?6:24),w,'格子数组长度不符')
    check(a.every(c=>typeof c==='string'&&xy.test(c)),w,'只允许 A1 至 E5')
    check(new Set(a).size===a.length,w,'不能有重复格')
   }
  })
  return rows
 }
 function resolve(src){
  let rows=validate(src),busy=[],cache=new Map()
  function visit(id){
   if(cache.has(id))return cache.get(id)
   let r=rows.get(id)
   check(r,busy.join(' → '),'找不到基础纸样 '+id)
   check(!busy.includes(id),busy.join(' → ')+' → '+id,'循环继承')
   busy.push(id)
   let parent=r.base?visit(r.base):null
   let tags={},eff={id,name:r.name}
   for(let k of columns.slice(3)){
    tags[k]=own(r,k)?id:parent?.tags[k]
    let owner=tags[k]
    check(owner,id+'.'+k,'未配置且没有可继承值')
    let value=rows.get(owner)[k]
    eff[k]=sets.includes(k)?[...value].sort((a,b)=>toIndex(a)-toIndex(b)):value
   }
   let used=new Map()
   for(let k of sets)for(let c of eff[k]){
    check(!used.has(c),id+'.'+k,c+' 同时出现在 '+used.get(c)+' 与 '+k)
    used.set(c,k)
   }
   let runtime={...eff}
   for(let k of sets)runtime[k]=eff[k].map(toIndex)
   let node={eff,tags,runtime}
   busy.pop();cache.set(id,node);return node
  }
  return [...rows.keys()].sort().map(visit)
 }
 function compile(src,limit=10000){
  let nodes=resolve(src),sheets=[]
  for(let n of nodes){
   let q=n.runtime,r=Press.solve(Press.create(q,q.mode==='one'),limit)
   check(r.status!=='unknown',q.id,'检查规模超限，未定，请单独复查')
   check(r.status==='done',q.id,'在 '+q.limit+' 折内无解')
   n.proof=r;sheets.push(q)
  }
  return {nodes,pack:{type:'press-runtime',version:1,sheets}}
 }
 function importRuntime(pack){
  only(pack,['type','version','sheets'],'根')
  check(pack.type==='press-runtime'&&pack.version===1&&Array.isArray(pack.sheets)&&pack.sheets.length<=24,'运行包','类型、版本或数量不符')
  let sheets=pack.sheets.map(s=>{
   only(s,columns.filter(k=>k!=='base'),'运行行')
   let r={...s}
   for(let k of sets){
    check(Array.isArray(s[k])&&s[k].every(c=>Number.isInteger(c)&&c>=0&&c<25),s.id+'.'+k,'运行格编号越界')
    r[k]=s[k].map(Press.coord)
   }
   return r
  })
  return compile({type:'press-source',version:2,sheets}).pack
 }
 function toTSV(src){
  validate(src)
  return [columns.join('\t'),...src.sheets.map(r=>columns.map(k=>!own(r,k)?'':sets.includes(k)?r[k].length?r[k].join(' '):'[]':String(r[k])).join('\t'))].join('\n')
 }
 function fromTSV(s){
  check(s.length<=131072,'文件','最多 128 Ki 字符')
  let lines=s.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').replace(/\n+$/,'').split('\n')
  check(lines.shift()===columns.join('\t'),'表头',columns.join(' / ')+'，制表符分隔')
  let sheets=lines.map((line,i)=>{
   let a=line.split('\t'),row={}
   check(a.length===columns.length,'数据行 '+(i+1),'列数不符，末尾空列也要保留')
   a.forEach((v,j)=>{
    if(v==='')return
    let k=columns[j]
    if(sets.includes(k))row[k]=v==='[]'?[]:v.split(' ')
    else if(['limit','reward'].includes(k)){
     check(/^(0|[1-9]\d*)$/.test(v),'数据行 '+(i+1)+' '+k,'须十进制整数')
     row[k]=Number(v)
    }else row[k]=v
   })
   return row
  })
  let src={type:'press-source',version:2,sheets}
  validate(src);return src
 }
 function diff(x,y){
  let a=new Map(x.sheets.map(s=>[s.id,s])),b=new Map(y.sheets.map(s=>[s.id,s])),diffs=[]
  for(let id of new Set([...a.keys(),...b.keys()])){
   let p=a.get(id),q=b.get(id)
   if(!p||!q)diffs.push(id+(p?'　删除':'　新增'))
   else for(let k of Object.keys(p))if(JSON.stringify(p[k])!==JSON.stringify(q[k]))diffs.push(id+'.'+k+'　'+JSON.stringify(p[k])+' → '+JSON.stringify(q[k]))
  }
  return diffs
 }
 return {columns,sets,readJSON,toIndex,validate,resolve,compile,importRuntime,toTSV,fromTSV,diff,sample}
})()
if(typeof module!=='undefined')module.exports={Press,Catalog}
const NightDesk=(()=>{
 const phases={idle:'等接单',active:'翻印中',smear:'沾水',out:'折数耗尽',wet:'墨未干',hanging:'晾晒中',ready:'可交付',show:'交件演出',done:'已归档'}
 const spots={yard:'门外',counter:'柜台',desk:'印案',rail:'晾架'}
 const scenes=['交出契纸','看闸人盖戳','结清报酬','送客退镜']
 const todo={idle:'到柜台接印件',active:'去印案按纸样翻印',smear:'到印案领新纸',out:'到印案领新纸',wet:'到晾架挂纸',hanging:'走过三拍晾干，可先去柜台',ready:'回柜台交件',show:'推进交件演出或跳过',done:'可以核账或另开一局'}
 function state(id){return {id,spot:'yard',phase:'idle',job:null,turn:0,dry:0,show:0,paid:false,wallet:0,n:0}}
 function make(s,cmd,sheet){
  let n={...s},events=[],ok=true,why=''
  const note=(kind,msg)=>events.push({kind,msg})
  const refuse=msg=>{ok=false;why=msg}
  const phase=k=>{if(n.phase!==k){note('state',phases[n.phase]+' → '+phases[k]);n.phase=k}}
  function reset(){n.job=Press.create(sheet,sheet.mode==='one');phase('active');note('ink','领纸 '+sheet.name)}
  function settle(){
   if(n.paid)return
   n.paid=true;n.wallet+=sheet.reward;note('payout','记账 +'+sheet.reward)
  }
  function seal(){settle();n.show=4;phase('done');note('scene','演出关闭，输入解锁')}
  let [action,arg,which]=cmd
  if(action==='walk'){
   if(n.phase==='show')refuse('交件演出中，完成或跳过后才能移动。')
   else if(n.spot===arg)refuse('已经在这里，不重发进入事件。')
   else{
    note('exit','离开'+spots[n.spot]);n.spot=arg;note('enter','进入'+spots[arg])
    if(arg==='counter'&&n.phase==='ready')note('prompt','客人在等这份干纸。')
    if(arg==='desk'&&n.phase==='active')note('prompt','对着格线开始翻印。')
   }
  }else if(action==='use'){
   if(n.spot==='counter'&&n.phase==='idle')reset()
   else if(n.spot==='desk'&&['smear','out'].includes(n.phase))reset()
   else if(n.spot==='rail'&&n.phase==='wet'){phase('hanging');note('hang','晾架计时开始')}
   else if(n.spot==='counter'&&n.phase==='ready'){phase('show');note('scene',scenes[0])}
   else refuse(todo[n.phase])
  }else if(action==='replace'){
   if(n.spot==='desk'&&['active','smear','out'].includes(n.phase))reset()
   else refuse('印案只能替换还没做完的纸。')
  }else if(action==='fold'){
   if(n.phase!=='active'||n.spot!=='desk')refuse('先拿到纸，并在印案操作。')
   else if(n.job.one?which<0||which>=25||!(n.job.ink&Press.bit(which)):which!==-1)refuse('来源与纸样模式不符。')
   else{
    let w=Press.act(n.job,arg,which)
    if(!w.ok)refuse('本折未添印。')
    else{
     n.job=w.s;note('print',arg+' 添 '+Press.cells(w.added).map(Press.coord).join('、'))
     if(n.job.end)phase(n.job.end==='done'?'wet':n.job.end)
    }
   }
  }else if(action==='tick'){
   if(n.phase==='show'){
    n.show++
    if(n.show===4)seal()
    else{note('scene',scenes[n.show]);if(n.show===2)settle()}
   }else{
    n.turn++;note('time','世界第 '+n.turn+' 拍')
    if(n.phase==='hanging'){
     n.dry++;note('dry','已晾 '+n.dry+' / 3')
     if(n.dry===3){phase('ready');if(n.spot==='counter')note('prompt','手边的纸已经干了。')}
    }
   }
  }else if(action==='skip'){
   if(n.phase!=='show')refuse('当前没有交件演出。')
   else{note('skip','跳至终态');seal()}
  }else throw Error('未知指令')
  if(!ok)return {s,ok,events:[{kind:'reject',msg:why}]}
  n.n++
  return {s:n,ok,events}
 }
 function valid(c){
  return Array.isArray(c)&&typeof c[0]==='string'&&(
   c.length===1&&['tick','use','skip','replace'].includes(c[0])||
   c.length===2&&c[0]==='walk'&&typeof c[1]==='string'&&Object.hasOwn(spots,c[1])||
   c.length===3&&c[0]==='fold'&&Press.axes.includes(c[1])&&Number.isInteger(c[2])&&c[2]>=-1&&c[2]<25)
 }
 function fromSheet(s){return {sheet:JSON.parse(JSON.stringify(s)),s:state(s.id),log:[],trace:[]}}
 function begin(pack,id){
  let sheet=pack.sheets.find(x=>x.id===id)
  if(!sheet)throw Error('纸样不存在')
  return fromSheet(sheet)
 }
 function dispatch(r,cmd){
  if(!valid(cmd))throw Error('指令参数不合法')
  if(r.log.length>=2048)throw Error('本局记录已满')
  let w=make(r.s,cmd,r.sheet)
  r.s=w.s;r.log.push([...cmd]);r.trace.push({cmd:[...cmd],...w})
  return w
 }
 function pack(r){return {format:'desk-replay-1',sheet:JSON.parse(JSON.stringify(r.sheet)),log:r.log.map(c=>[...c])}}
 function load(a){
  if(a?.format!=='desk-replay-1'||!Array.isArray(a.log)||a.log.length>2048)throw Error('记录格式或长度不符')
  let sheet=Catalog.importRuntime({type:'press-runtime',version:1,sheets:[a.sheet]}).sheets[0]
  let r=fromSheet(sheet)
  for(let c of a.log)dispatch(r,c)
  return r
 }
 function example(sheet,skipAt=-1){
  let steps=Press.solve(Press.create(sheet,sheet.mode==='one')).path
  if(!steps)throw Error('纸样未解')
  let a=[['walk','counter'],['use'],['walk','desk'],...steps.map(m=>['fold',m.f,m.src]),['walk','rail'],['use'],['tick'],['walk','counter'],['tick'],['tick'],['use']]
  for(let i=0;i<4;i++){
   if(skipAt===i){a.push(['skip']);break}
   a.push(['tick'])
  }
  return a
 }
 return {spots,phases,todo,scenes,state,make,valid,begin,dispatch,pack,load,example}
})()
if(typeof module!=='undefined')module.exports={NightDesk,Catalog,Press}
