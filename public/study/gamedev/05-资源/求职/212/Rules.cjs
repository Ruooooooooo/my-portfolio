const Reed=(()=>{
 const flags={dry:'纸已干',paid:'已结账',guard:'在防御',key:'拿到摇柄',down:'桥落下'},ints={amount:'报酬',coins:'余额',hp:'生命',impact:'冲击',plates:'压板数'}
 const names={...flags,...ints}
 const defaults={dry:true,paid:false,guard:false,key:true,down:false,amount:3,coins:0,hp:90,impact:24,plates:1}
 const spec={
  start:['开始',{}, {go:'run'}],
  stop:['结束',{in:'run'},{}],
  delay:['等拍',{in:'run'},{go:'run'},'ticks'],
  branch:['判断',{in:'run',test:'bool'},{yes:'run',no:'run'}],
  cash:['交纸结账',{in:'run',n:'num'},{go:'run'}],
  hit:['扣除生命',{in:'run',n:'num'},{go:'run'}],
  set:['置真',{in:'run'},{go:'run'},'flag'],
  say:['提示',{in:'run'},{go:'run'},'text'],
  flag:['读开关',{}, {v:'bool'},'flag'],
  value:['读整数',{}, {v:'num'},'int'],
  literal:['常数',{}, {v:'num'},'number'],
  ge:['不小于',{a:'num',b:'num'},{v:'bool'}],
  and:['两项都真',{a:'bool',b:'bool'},{v:'bool'}],
  not:['取反',{a:'bool'},{v:'bool'}]
 }
 const pins={go:'继续',in:'执行',test:'条件',yes:'是',no:'否',n:'数额',v:'值',a:'甲',b:'乙'}
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),copy=o=>JSON.parse(JSON.stringify(o))
 function check(v,msg){if(!v)throw Error(msg)}
 function plain(o){return o&&typeof o==='object'&&!Array.isArray(o)}
 function row(n){
  let [title,ins,outs,t]=spec[n.op]
  return {title,ins,outs,t,data:!('in' in ins)&&n.op!=='start'}
 }
 function index(g){
  check(plain(g)&&g.schema==='reed-1'&&Array.isArray(g.nodes)&&g.nodes.length<=48&&Array.isArray(g.wires)&&g.wires.length<=128,'图格式或规模不符')
  let by=new Map()
  for(let n of g.nodes){
   check(plain(n)&&typeof n.id==='string'&&/^[a-z][a-z0-9_]{0,14}$/.test(n.id)&&!by.has(n.id),'节点标识重复或非法')
   check(typeof n.op==='string'&&own(spec,n.op),n.id+' 未知操作')
   check(Number.isInteger(n.x)&&n.x>=0&&n.x<=3000&&Number.isInteger(n.y)&&n.y>=0&&n.y<=2000,n.id+' 位置越界')
   let {t}=row(n),v=n.arg
   if(t==='number'||t==='ticks')check(Number.isInteger(v)&&v>=(t==='number'?0:1)&&v<=(t==='number'?999:20),n.id+' 数值超范围')
   else if(t==='int'||t==='flag')check(typeof v==='string'&&own(t==='int'?ints:flags,v),n.id+' 读取字段类型不符')
   else if(t==='text')check(typeof v==='string'&&v.length>=1&&v.length<=48,n.id+' 提示文字需要 1 至 48 字符')
   else check(v===undefined||v===null,n.id+' 多余参数')
   by.set(n.id,n)
  }
  return by
 }
 function compile(g){
  let by=index(g),inputs=new Map(),outputs=new Map(),exec=new Map(),data=new Map()
  for(let k of by.keys()){exec.set(k,[]);data.set(k,[])}
  for(let e of g.wires){
   check(Array.isArray(e)&&e.length===4&&e.every(x=>typeof x==='string'),'连线格式不符')
   let [a,out,b,inp]=e,u=by.get(a),v=by.get(b)
   check(u&&v,'端点丢失 '+a+' → '+b)
   let from=row(u).outs,to=row(v).ins
   check(own(from,out)&&own(to,inp),'不存在的端口 '+e.join('.'))
   let type=from[out]
   check(type===to[inp],a+'.'+out+' 是 '+type+'，不能送到 '+b+'.'+inp+' 的 '+to[inp])
   if(type==='run'){
    check(!outputs.has(a+'.'+out),a+' 同一执行出口接了两条线')
    outputs.set(a+'.'+out,b)
    exec.get(a).push(b)
   }else{
    check(!inputs.has(b+'.'+inp),b+'.'+inp+' 多个数据源')
    data.get(b).push(a)
   }
   inputs.set(b+'.'+inp,a)
  }
  let entry=g.nodes.filter(n=>n.op==='start')
  check(entry.length===1,'必须有一个开始节点')
  function visit(edges,roots,tag){
   let active=[],seen=new Set()
   function walk(k){
    check(!active.includes(k),tag+' 出现环 '+[...active,k].join(' → '))
    if(seen.has(k))return
    seen.add(k);active.push(k)
    for(let next of edges.get(k))walk(next)
    active.pop()
   }
   roots.forEach(walk)
   return seen
  }
  let all=[...by.keys()]
  visit(exec,all,'执行线');visit(data,all,'数据线')
  for(let n of g.nodes){
   let {ins,outs}=row(n)
   for(let p in ins)check(inputs.has(n.id+'.'+p),n.id+'.'+p+' 还没有输入')
   for(let p in outs)if(outs[p]==='run')check(outputs.has(n.id+'.'+p),n.id+'.'+p+' 没有去处')
  }
  let start=entry[0].id,run=visit(exec,[start],'执行线'),used=visit(data,[...run],'数据线')
  for(let id of all)check(used.has(id),id+' 没有参与当前流程')
  return {g:copy(g),by:new Map(g.nodes.map(n=>[n.id,copy(n)])),inputs,outputs,start}
 }
 function set(vm,key,val){
  check(own(flags,key)?typeof val==='boolean':own(ints,key)&&Number.isInteger(val)&&val>=0&&val<=999,'外部数值越界')
  vm.vars[key]=val
 }
 function boot(g,vars={}){
  let code=compile(g),vm={code,pc:code.start,vars:{...defaults},clock:0,remain:0,trail:[],log:[],last:{},suspended:''}
  for(let k of Object.keys(vars))set(vm,k,vars[k])
  return vm
 }
 function record(vm,id,msg){
  vm.log.push({id,clock:vm.clock,msg,vars:{...vm.vars},inputs:{...vm.last},next:vm.pc})
 }
 function patch(vm,key,val){set(vm,key,val);vm.last={};record(vm,'外部',names[key]+' → '+val)}
 function evalPort(vm,id,pin){
  let k=vm.code.inputs.get(id+'.'+pin)
  if(own(vm.last,k))return vm.last[k]
  let n=vm.code.by.get(k),read=p=>evalPort(vm,k,p),v
  switch(n.op){
   case 'value':case 'flag':v=vm.vars[n.arg];break
   case 'literal':v=n.arg;break
   case 'not':v=!read('a');break
   case 'ge':v=read('a')>=read('b');break
   case 'and':v=read('a')&&read('b');break
   default:throw Error('无效数据节点')
  }
  vm.last[k]=v;return v
 }
 function step(vm){
  if(!vm.pc)return 'end'
  if(vm.remain)return 'wait'
  let {code,vars:v,pc:id}=vm,node=code.by.get(id),get=p=>evalPort(vm,id,p)
  let pin='go',msg=spec[node.op][0],a=node.arg
  vm.last={};vm.suspended=''
  switch(node.op){
   case 'start':break
   case 'stop':pin='';break
   case 'branch':pin=get('test')?'yes':'no';msg+=' → '+pins[pin];break
   case 'delay':vm.remain=a;msg+=' '+a;break
   case 'set':v[a]=true;msg+=' '+names[a];break
   case 'say':msg=a;break
   case 'cash':{
    let amount=get('n')
    if(v.paid||!v.dry)msg='结账拒绝，已付或纸湿'
    else if(v.coins+amount>999)msg='结账拒绝，超过余额上限'
    else{v.coins+=amount;v.paid=true;msg='结账成功 +'+amount}
    break
   }
   case 'hit':{let damage=get('n');let old=v.hp;v.hp=Math.max(0,v.hp-damage);msg='减去生命 '+(old-v.hp);break}
   default:throw Error('纯数据节点不能直接执行')
  }
  vm.pc=pin?code.outputs.get(id+'.'+pin):''
  if(vm.remain)vm.suspended=id
  vm.trail.push([id,pin,vm.pc]);record(vm,id,msg)
  return !vm.pc?'end':vm.remain?'wait':'step'
 }
 function tick(vm){
  if(!vm.remain)return false
  vm.clock++;vm.remain--;vm.last={}
  record(vm,vm.suspended,'推进至 '+vm.clock+'，还等 '+vm.remain)
  if(!vm.remain)vm.suspended=''
  return true
 }
 function run(vm,bp=new Set()){
  for(let n=0;n<64;n++){
   if(!vm.pc)return 'end'
   if(vm.remain)return 'wait'
   if(bp.has(vm.pc))return 'pause'
   step(vm)
  }
  throw Error('执行预算耗尽')
 }
 function serial(g,vars,changes={}){
  let v=boot(g,vars)
  while(v.pc){
   if(v.remain){tick(v);let edit=changes[v.clock]||{};for(let k in edit)patch(v,k,edit[k])}
   else run(v)
  }
  return v
 }
 return {spec,flags,ints,names,defaults,pins,row,index,compile,boot,step,run,serial,tick,patch,copy}
})()
const MiniGraphs=(()=>{
 const make=(nodes,edges)=>({schema:'reed-1',nodes:nodes.map(([id,op,x,y,arg])=>({id,op,x,y,arg})),wires:edges.map(x=>{let [a,b]=x.split(' '),[from,o='go']=a.split('.'),[to,i='in']=b.split('.');return [from,o,to,i]})})
 return [
  make([['start','start',12,30],['later','delay',196,30,2],['ready','branch',381,30],['post','cash',578,30],['end','stop',776,30],['dry','flag',177,222,'dry'],['fee','value',391,200,'amount'],['wet','say',578,244,'再等一会儿']],
   ['start later','later ready','ready.yes post','ready.no wet','post end','wet end','dry.v ready.test','fee.v post.n']),
  make([['start','start',12,33],['cast','delay',197,33,3],['check','branch',379,33],['block','say',579,33,'挡住冲击'],['harm','hit',579,229],['end','stop',775,33],['shield','flag',182,238,'guard'],['power','value',380,257,'impact']],
   ['start cast','cast check','check.yes block','check.no harm','block end','harm end','shield.v check.test','power.v harm.n']),
  make([['start','start',11,24],['both','branch',384,24],['lower','set',582,24,'down'],['end','stop',776,24],['clue','say',584,219,'先找摇柄并压住两块板'],['items','and',204,191],['key','flag',11,167,'key'],['test','ge',211,350],['plates','value',10,306,'plates'],['need','literal',10,444,2]],
   ['start both','both.yes lower','both.no clue','lower end','clue end','items.v both.test','key.v items.a','test.v items.b','plates.v test.a','need.v test.b'])
 ]
})()
if(typeof module!=='undefined')module.exports={Reed,MiniGraphs}
const GearBridge=(()=>{
 const defaultCfg={type:'bridge-2',need:2,hold:3,grace:2,requiresKey:true}
 const modes={later:'只锁起点',edges:'只查两头',rush:'连续但忽略占用',fixed:'连续并保护占用'}
 function config(o=defaultCfg){
  if(!o||typeof o!=='object'||Array.isArray(o)||o.type!=='bridge-2')throw Error('只接受 bridge-2 配方')
  for(let k of Object.keys(o))if(!Object.hasOwn(defaultCfg,k))throw Error('未知字段 '+k)
  for(let [k,n,m] of [['need',1,2],['hold',1,8],['grace',0,6]])if(!Number.isInteger(o[k])||o[k]<n||o[k]>m)throw Error(k+' 应在 '+n+' 至 '+m+' 之间且为整数')
  if(typeof o.requiresKey!=='boolean')throw Error('requiresKey 须为布尔')
  return {...o}
 }
 function graph(o=defaultCfg){
  let g=Reed.copy(MiniGraphs[2])
  g.nodes.find(n=>n.id==='need').arg=o.need
  if(!o.requiresKey){
   g.nodes=g.nodes.filter(n=>!['key','items'].includes(n.id));g.wires=g.wires.filter(e=>e[0]!=='key'&&e[0]!=='items'&&e[2]!=='items')
   g.wires.push(['test','v','both','test'])
  }
  g.nodes.find(n=>n.id==='clue').arg='需要 '+o.need+' 块板'+(o.requiresKey?'和摇柄':'')
  Reed.compile(g);return g
 }
 function truth(c){
  let g=graph(c)
  return Array.from({length:8},(_,i)=>Reed.serial(g,{key:!!(i&4),plates:(i&1)+((i&2)>>1)}).vars.down)
 }
 const parse=s=>{
  if(typeof s!=='string'||!/^[0-9a-fA-F]{0,80}$/.test(s))throw Error('轨迹限 80 拍十六进制')
  return Array.from(s,x=>parseInt(x,16))
 }
 const initial=()=>({charge:0,left:0,down:false})
 function update(o,m,h,ready,occupied){
  let next={...h},note='等待'
  if(!h.down){
   let coast=(m==='later'||m==='edges')&&h.charge>0
   next.charge=ready||coast?h.charge+1:0
   if(next.charge===o.hold){
    if(ready||m==='later'){next.down=true;next.left=o.grace;note='落桥'}
    else note='到点未满足'
    next.charge=0
   }else if(next.charge)note=ready?'蓄力':'错误续计'
   else if(h.charge)note='清空蓄力'
  }else if(ready){next.left=o.grace;note='续保'}
  else if(h.left>0){next.left--;note='宽限'}
  else if(occupied&&m!=='rush')note='等待净空'
  else {next.down=false;note='抬桥'}
  return {next,note}
 }
 function reference(c,h,on,occupied){
  let window=(h.window+(on?'1':'0')).slice(-c.hold)
  if(!h.down)return {window,down:window==='1'.repeat(c.hold),lost:0}
  let lost=on?0:Math.min(c.grace+1,h.lost+1)
  return {window,down:lost<=c.grace||occupied,lost}
 }
 const spec0=()=>({window:'',down:false,lost:0})
 function direct(c,i){return (!c.requiresKey||!!(i&4))&&(Number(!!(i&1))+Number(!!(i&2))>=c.need)}
 function run(cfg=defaultCfg,mode='fixed',sequence='7077770080'){
  let c=config(cfg),list=parse(sequence)
  if(!Object.hasOwn(modes,mode))throw Error('未知版本')
  let table=truth(c),h=initial(),z=spec0(),steps=[]
  for(let i of list){
   let occupied=!!(i&8),on=table[i&7]
   let {next,note}=update(c,mode,h,on,occupied)
   z=reference(c,z,direct(c,i),occupied)
   steps.push({beat:steps.length+1,input:i,on,occupied,note,...next,expected:z.down,match:next.down===z.down})
   h=next
  }
  return {cfg:c,mode,sequence,steps,first:steps.find(x=>!x.match)?.beat??null}
 }
 function search(cfg=defaultCfg,mode='fixed'){
   let c=config(cfg),table=truth(c)
   if(!Object.hasOwn(modes,mode))throw Error('未知版本')
   let seen=new Set(),q=[]
   function push(h,z,s){
    let key=[h.charge,h.left,+h.down,z.window,+z.down,z.lost].join(',')
    if(!seen.has(key)){seen.add(key);q.push({h,z,s})}
   }
   push(initial(),spec0(),'')
   let tested=0
   for(let n=0;n<q.length;n++){
    let {h,z,s}=q[n]
    for(let i=0;i<16;i++){
      tested++
      let {next}=update(c,mode,h,table[i&7],!!(i&8)),want=reference(c,z,direct(c,i),!!(i&8)),p=s+i.toString(16).toUpperCase()
      if(next.down!==want.down)return {sample:p,visited:seen.size,tested,beat:p.length}
      push(next,want,p)
    }
   }
   return {sample:null,visited:seen.size,tested}
 }
 function read(d){
  if(!d||d.schema!=='case-1'||!d.cfg||typeof d.mode!=='string'||typeof d.sequence!=='string')throw Error('不是 case-1')
  return run(d.cfg,d.mode,d.sequence)
 }
 function pack({cfg,mode,sequence}){return {schema:'case-1',cfg,mode,sequence}}
 return {defaultCfg,modes,config,graph,truth,parse,initial,update,reference,direct,run,search,read,pack}
})()
if(typeof module!=='undefined')module.exports=GearBridge
