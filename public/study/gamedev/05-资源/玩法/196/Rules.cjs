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
