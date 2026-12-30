const MoonGate=(()=>{
 const classic={"schema":"lunar/1","id":"spring","rev":1,"width":9,"height":7,"need":3,"sources":[{"x":0,"y":5,"dir":0}],"eyes":[{"id":"east","x":8,"y":1}],"mirrors":[{"id":"a","x":3,"y":5,"face":1,"link":"a"},{"id":"b","x":3,"y":1,"face":1,"link":"b"}],"walls":[{"x":1,"y":2},{"x":1,"y":3},{"x":5,"y":3},{"x":6,"y":3},{"x":6,"y":5},{"x":6,"y":6}]}
 const copy=o=>JSON.parse(JSON.stringify(o))
 const dx=[1,0,-1,0],dy=[0,1,0,-1],arrows=['→','↓','←','↑']
 const check=(cond,msg)=>{if(!cond)throw Error(msg)}
 function checkRoom(p){
   const pos=new Set(),ids=new Set(),num=(v,m,n)=>Number.isInteger(v)&&v>=m&&v<=n
   const tag=(k)=>typeof k==='string'&&/^[a-z][a-z0-9_]{0,31}$/.test(k)
   check(p&&p.schema==='lunar/1'&&tag(p.id)&&num(p.rev,1,999999),'需要 lunar/1、英文房名与正整数版本')
   check(num(p.width,4,12)&&num(p.height,4,10)&&num(p.need,1,8),'房间尺寸或连拍数越界')
   for(let [key,n,k] of [['sources',1,4],['mirrors',1,10],['eyes',1,4],['walls',0,120]]){
     let arr=p[key]
     check(Array.isArray(arr)&&arr.length>=n&&arr.length<=k,key+' 数量应在 '+n+' 至 '+k)
     arr.forEach((a,i)=>{
       let id=key+'['+i+']'
       check(a&&num(a.x,0,p.width-1)&&num(a.y,0,p.height-1),id+' 坐标出界')
       let t=a.y*p.width+a.x
       check(!pos.has(t),id+' 占了另一件物体的格子 '+a.x+','+a.y);pos.add(t)
       if(['eyes','mirrors'].includes(key)){
         check(tag(a.id)&&!ids.has(a.id),id+' 的 id 无效或重复')
         ids.add(a.id)
       }
       if(key==='mirrors')check(/^[a-z]$/.test(a.id)&&tag(a.link)&&num(a.face,0,1),id+' 镜名须是单个小写字母，检查镜向与联动组')
       if(key==='sources')check(num(a.dir,0,3),id+' 光向需为 0–3')
     })
   }
   return p
 }
 const group=(p,i)=>p.mirrors.reduce((mask,q,j)=>q.link===p.mirrors[i].link?mask|1<<j:mask,0)
 function compile(p){
   const r=copy(checkRoom(p)),cell=(x,y)=>y*r.width+x
   let grid=Array.from({length:r.height*r.width},()=>null)
   for(let k of ['mirrors','walls','eyes'])r[k].forEach((t,i)=>grid[cell(t.x,t.y)]={k,i})
   return {r,grid,masks:r.mirrors.map((q,i)=>group(r,i)),init:r.mirrors.reduce((a,b,i)=>a|(b.face<<i),0)}
 }
 function trace(t,mask,detail=true){
  let {r,grid}=t,lit=0,lines=[],steps=0,loops=0
  for(let s of r.sources){
   let x=s.x,y=s.y,d=s.dir,seen=new Set(),line=[],reason='out',path=[]
   path.push([x,y])
   for(;;){
     x+=dx[d];y+=dy[d]
     if(x<0||x>=r.width||y<0||y>=r.height){
       if(detail)path.push([x-dx[d]*.5,y-dy[d]*.5])
       break
     }
     let at=y*r.width+x,key=4*at+d,c=grid[at]
     if(seen.has(key)){reason='loop';loops++;if(detail)path.push([x,y]);break}
     seen.add(key);steps++
     let old=d,hit=''
     if(c){
       if(detail)path.push([x,y])
       hit=c.k==='walls'?'墙':r[c.k][c.i].id
       if(c.k==='mirrors')d^=(mask>>c.i)&1?1:3
       else if(c.k==='walls')reason='wall'
       else{lit|=1<<c.i;reason='eye'}
     }
     if(detail)line.push({x,y,old,d,hit})
     if(reason!=='out')break
   }
   if(detail)lines.push({path,line,reason})
  }
  return {lit,all:lit===(1<<r.eyes.length)-1,steps,loops,lines}
 }
 function start(room=classic){
  let t=compile(room),mask=t.init
  return {t,mask,n:0,open:false,seq:'',count:0,beam:trace(t,mask),events:[]}
 }
 function step(z,c,detail=true){
   const r=z.t.r
   let i=r.mirrors.findIndex(a=>a.id===c)
   check(i>=0||c==='.', '找不到镜子 '+String(c).slice(0,30))
   check(z.seq.length<4096,'记录已满 4096 拍，请另开一局')
   let before=z.mask
   if(i>=0)z.mask^=z.t.masks[i]
   let b=z.beam=trace(z.t,z.mask,detail)
   z.n=b.all?Math.min(r.need,z.n+1):0
   let raised=!z.open&&z.n===r.need
   if(raised){z.open=true;z.count++}
   z.seq+=c
   let event={at:z.seq.length,c,before,mask:z.mask,lit:b.lit,n:z.n,open:z.open,raised,steps:b.steps,loops:b.loops}
   if(detail)z.events.push(event)
   return event
 }
 function run(room,seq='',detail=true){
   check(typeof seq==='string'&&seq.length<=4096,'动作记录格式无效')
   let z=start(room)
   for(let c of seq)step(z,c,detail)
   return z
 }
 function signature(p){return JSON.stringify([p.id,p.rev,p.width,p.height,p.need,p.sources.map(s=>[s.x,s.y,s.dir]),p.eyes.map(q=>[q.x,q.y,q.id]),p.mirrors.map(q=>[q.x,q.y,q.id,q.face,q.link]),p.walls.map(q=>[q.x,q.y])])}
 function save(z){return {format:'moon-take/1',layout:signature(z.t.r),seq:z.seq}}
 function load(p,s){
  check(s&&s.format==='moon-take/1'&&s.layout===signature(p),'布局或版本不同，不能套用原动作')
  return run(p,s.seq)
 }
 return {classic,copy,checkRoom,compile,trace,start,step,run,signature,save,load,arrows,dx,dy,check}
})()
if(typeof module!=='undefined')module.exports=MoonGate
// JSON.parse 先核语法；核对原文中每个对象的键，拒收重复与转义别名。
// 此接口只给本册定长整数配置。遇有小数、指数或超出安全范围的数拒收。
function plainTable(s,cap=35000,depth=24) {
 if(typeof s!=='string'||s.length>cap)throw Error('需 '+cap+' 字符以内的 JSON')
 s=s.replace(/^\uFEFF/,'')
 const tree=JSON.parse(s)
 let stack=[]
 let tokens=/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+\-]?\d+)?|[{}[\]]/g,m
 while((m=tokens.exec(s))){
  let t=m[0],offset=m.index
  if(t==='{'||t==='['){
   stack.push(t==='{'?new Set():null)
   if(stack.length>depth)throw Error('层级超过 '+depth)
  }else if(t==='}'||t===']')stack.pop()
  else if(t.startsWith('"')){
    if(!/^\s*:/.test(s.slice(tokens.lastIndex)))continue
    const key=JSON.parse(t),scope=stack[stack.length-1]
    if(scope.has(key))throw Error('重复字段 '+key.slice(0,42)+'，偏移 '+offset)
    scope.add(key)
  }else if(!/^-?\d+$/.test(t)||!Number.isSafeInteger(Number(t)))throw Error('请用安全的十进制整数，偏移 '+offset)
 }
 return tree
}
function exactFields(v,fields,at){
 if(!v||Array.isArray(v)||typeof v!=='object')throw Error(at+' 需要对象')
 const names=fields.split(' ')
 for(let k of names)if(!Object.prototype.hasOwnProperty.call(v,k))throw Error(at+' 缺少字段 '+k)
 for(let k of Object.keys(v))if(!names.includes(k))throw Error(at+' 未知字段 '+k.slice(0,40))
}
const MoonWorkshop=(()=>{
 const G=MoonGate,rooms=[{"schema":"lunar/1","id":"spring","rev":1,"width":9,"height":7,"need":3,"sources":[{"x":0,"y":5,"dir":0}],"eyes":[{"id":"east","x":8,"y":1}],"mirrors":[{"id":"a","x":3,"y":5,"face":1,"link":"a"},{"id":"b","x":3,"y":1,"face":1,"link":"b"}],"walls":[{"x":1,"y":2},{"x":1,"y":3},{"x":5,"y":3},{"x":6,"y":3},{"x":6,"y":5},{"x":6,"y":6}]},{"schema":"lunar/1","id":"return","rev":1,"width":9,"height":7,"need":3,"sources":[{"x":0,"y":5,"dir":0}],"eyes":[{"id":"west","x":0,"y":1}],"mirrors":[{"id":"a","x":3,"y":5,"face":1,"link":"a"},{"id":"b","x":3,"y":1,"face":1,"link":"b"}],"walls":[{"x":1,"y":2},{"x":1,"y":3},{"x":5,"y":3},{"x":6,"y":3},{"x":6,"y":5},{"x":6,"y":6}]},{"schema":"lunar/1","id":"twin","rev":1,"width":9,"height":7,"need":4,"sources":[{"x":0,"y":2,"dir":0},{"x":8,"y":4,"dir":2}],"eyes":[{"id":"north","x":2,"y":0},{"id":"south","x":6,"y":6}],"mirrors":[{"id":"a","link":"a","face":1,"x":2,"y":2},{"id":"b","link":"b","face":1,"x":6,"y":4}],"walls":[{"x":4,"y":1},{"x":4,"y":2},{"x":4,"y":4},{"x":4,"y":5}]},{"schema":"lunar/1","id":"harp","rev":1,"width":10,"height":8,"need":3,"sources":[{"x":0,"y":6,"dir":0},{"x":9,"y":5,"dir":2}],"eyes":[{"id":"sun","x":9,"y":1},{"id":"moon","x":0,"y":3}],"mirrors":[{"id":"a","link":"low","face":1,"x":2,"y":6},{"id":"b","link":"top","face":1,"x":2,"y":1},{"id":"c","link":"low","face":0,"x":6,"y":5},{"id":"d","link":"turn","face":0,"x":6,"y":3}],"walls":[{"x":5,"y":2},{"x":4,"y":5},{"x":4,"y":6},{"x":4,"y":7},{"x":5,"y":6},{"x":1,"y":0},{"x":1,"y":1},{"x":0,"y":1},{"x":8,"y":3},{"x":8,"y":2}]}],bad={"schema":"lunar/1","id":"mute","rev":1,"width":10,"height":8,"need":3,"sources":[{"x":0,"y":6,"dir":0},{"x":9,"y":5,"dir":2}],"eyes":[{"id":"sun","x":9,"y":1},{"id":"moon","x":0,"y":3}],"mirrors":[{"id":"a","link":"low","face":1,"x":2,"y":6},{"id":"b","link":"top","face":1,"x":2,"y":1},{"id":"c","link":"low","face":1,"x":6,"y":5},{"id":"d","link":"turn","face":0,"x":6,"y":3}],"walls":[{"x":5,"y":2},{"x":4,"y":5},{"x":4,"y":6},{"x":4,"y":7},{"x":5,"y":6},{"x":1,"y":0},{"x":1,"y":1},{"x":0,"y":1},{"x":8,"y":3},{"x":8,"y":2}]}
 const shape={mirrors:'x y id face link',sources:'x y dir',eyes:'id x y',walls:'x y'}
 function valid(p){
   exactFields(p,'schema id rev width height need sources eyes mirrors walls','房间')
   for(let [key,s] of Object.entries(shape)){
     G.check(Array.isArray(p[key]),key+' 需要数组')
     p[key].forEach((item,i)=>exactFields(item,s,key+'['+i+']'))
   }
   return G.checkRoom(p)
 }
 function parse(s){return valid(plainTable(s))}
 function stringify(p){
   valid(p)
   let names=['schema','id','rev','width','height','need']
   let a=names.map(k=>'  "' + k + '": '+ JSON.stringify(p[k]))
   for(let k of Object.keys(shape))a.push('  "'+k+'": ['+(p[k].length?'\n    '+p[k].map(v=>JSON.stringify(v)).join(',\n    ')+'\n  ':'')+']')
   return '{\n'+a.join(',\n')+'\n}'
 }
 function solve(p){
  const t=G.compile(valid(p)),acts=[{id:'.',mask:0}],cache=new Map(),groups=new Set(),ways=new Map()
  const allFace=[],reachable=new Set(),lit=new Set()
  let any=0,parts=[],paths=0,steps=0,answer=null,turns=[],seenLoops=0
  for(let [i,q] of p.mirrors.entries()){
    if(groups.has(q.link))continue
    acts.push({id:q.id,mask:t.masks[i]});groups.add(q.link)
  }
  function trace(m){
    if(!cache.has(m))cache.set(m,G.trace(t,m,false))
    return cache.get(m)
  }
  const key=(m,n)=>n*1024+m,root=key(t.init,0)
  const Q=[{m:t.init,n:0,s:'',k:root}];ways.set(root,{d:0,num:1})
  for(let i=0;i<Q.length;i++){
    let {m,n,s,k}=Q[i]
    let b=trace(m)
    if(!reachable.has(m)){reachable.add(m);any|=b.lit;if(b.loops)seenLoops++;if(b.all)lit.add(m)}
    let from=ways.get(k)
    turns[s.length]=(turns[s.length]||0)+1
    for(let a of acts){
      steps++
      let next=m^a.mask,v=trace(next),u=v.all?n+1:0,str=s+a.id
      if(u===p.need){
        if(answer===null)answer=str
        if(str.length===answer.length)paths+=from.num
        continue
      }
      let to=key(next,u),prior=ways.get(to)
      if(!prior){
        ways.set(to,{d:str.length,num:from.num});Q.push({m:next,n:u,s:str,k:to})
      }else if(prior.d===str.length)prior.num+=from.num
    }
  }
  for(let m=0;m<(1<<p.mirrors.length);m++)if(trace(m).all)allFace.push(m)
  let missing=p.eyes.filter((_,i)=>!(any>>i&1)).map(q=>q.id)
  if(answer!==null){
    let z=G.run(p,answer)
    G.check(z.count===1&&z.events[z.events.length-1].raised,'最短解未通过实玩')
  }else if(allFace.length)parts.push('解开联动可用镜向 '+allFace.slice(0,6).join('、')+'。查同组两镜的相对朝向。')
  else if(missing.length)parts.push('无法点亮 '+missing.join('、')+'。先检查坐标、墙和方向。')
  else parts.push('分别能亮，但没有同亮镜向。先查分光目标与遮挡。')
  return {answer,paths,turns,groups:groups.size,states:Q.length,steps,seenLoops,missing,lit:[...lit],allFace,reachable:[...reachable],note:parts.join(' ')}
 }
 function accept(p){
   let s=solve(p)
   G.check(s.answer!==null,'禁止交付。'+s.note)
   return {json:stringify(p),result:s,witness:G.save(G.run(p,s.answer))}
 }
 function old(p,cmd){
   let z=G.run(p,cmd),n=0,open=0
   return z.events.map(v=>{n=v.mask===0?Math.min(n+1,3):0;return {c:v.c,m:v.mask,left:n,right:v.n,match:n===v.n}})
 }
 return {rooms,bad,valid,parse,stringify,solve,accept,old,shape}
})()
if(typeof module!=='undefined')module.exports={MoonGate,MoonWorkshop,plainTable,exactFields}
const BellVM=(()=>{
 const flags={open:'门开着',lit:'此刻全亮',permit:'持有铜羽'}
 const ints={hp:'钟封余量',impact:'振幅',n:'连亮数',need:'连亮目标',streak:'实际连亮'}
 const names={...flags,...ints}
 const spec={
   start:['收到事件',{}, {go:'run'}],
   stop:['结束',{in:'run'},{}],
   delay:['等拍',{in:'run'},{go:'run'},'ticks'],
   branch:['判断',{in:'run',test:'bool'},{yes:'run',no:'run'}],
   give:['授铜羽',{in:'run'},{go:'run'}],
   strike:['震钟',{in:'run',n:'num'},{go:'run'}],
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
  check(plain(g)&&g.schema==='bell-link/2'&&Array.isArray(g.nodes)&&g.nodes.length<=48&&Array.isArray(g.wires)&&g.wires.length<=128,'图格式或规模不符')
  exactFields(g,'schema nodes wires','节点图');let by=new Map()
  for(let n of g.nodes){
   check(plain(n)&&typeof n.id==='string'&&/^[a-z][a-z0-9_]{0,14}$/.test(n.id)&&!by.has(n.id),'节点标识重复或非法')
   check(typeof n.op==='string'&&own(spec,n.op),n.id+' 未知操作')
   check(Number.isInteger(n.x)&&n.x>=0&&n.x<=3000&&Number.isInteger(n.y)&&n.y>=0&&n.y<=2000,n.id+' 位置越界')
   let {t}=row(n),v=n.arg
   if(t==='number'||t==='ticks')check(Number.isInteger(v)&&v>=(t==='number'?0:1)&&v<=(t==='number'?999:20),n.id+' 数值超范围')
   else if(t==='int'||t==='flag')check(typeof v==='string'&&own(t==='int'?ints:flags,v),n.id+' 读取字段类型不符')
   else if(t==='text')check(typeof v==='string'&&v.length>=1&&v.length<=48,n.id+' 提示文字需要 1 至 48 字符')
   else check(v===undefined||v===null,n.id+' 多余参数')
   exactFields(n,v===undefined?'id op x y':'id op x y arg',n.id);by.set(n.id,n)
  }
  return by
 }
 function compile(g){
  let by=index(g),inputs=new Map(),outputs=new Map(),exec=new Map(),data=new Map()
  for(let k of by.keys()){exec.set(k,[]);data.set(k,[])}
  for(let e of g.wires){
   check(Array.isArray(e)&&e.length===4&&e.every(x=>typeof x==='string'&&x.length<=24),'连线格式不符')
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

 function verify(g,role){
   let c=compile(g)
   for(let n of c.by.values())check(n.op!==(role==='quest'?'strike':'give'),role+' 无权使用 '+n.id+' / '+row(n).title)
   return c
 }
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

 return {row,spec,flags,ints,names,pins,index,copy,check,evalPort,verify}
})()
const BellExamples=(()=>{
 const make=(nodes,edges)=>({schema:'bell-link/2',nodes:nodes.map(([id,op,x,y,arg])=>({id,op,x,y,...(arg===undefined?{}:{arg})})),wires:edges.map(x=>{let [a,b]=x.split(' '),[from,o='go']=a.split('.'),[to,i='in']=b.split('.');return [from,o,to,i]})})

 const quest=make([['door','start',17,82],['post','delay',214,82,1],['feather','give',411,82],['mail','say',606,82,'门开了，获铜羽，试试鸣钟'],['end','stop',805,82]],
  ['door post','post feather','feather mail','mail end'])
 const skill=make([['call','start',15,33],['wind','delay',205,33,2],['look','branch',395,33],['hit','strike',598,33],['echo','say',598,205,'月影已暗，钟声散去'],['end','stop',813,33],['light','flag',195,170,'lit'],['power','value',397,220,'impact']],
  ['call wind','wind look','look.yes hit','look.no echo','hit end','echo end','light.v look.test','power.v hit.n'])
 return {quest,skill}
})()
const BellWorks=(()=>{
 const G=MoonGate,W=MoonWorkshop,V=BellVM,{copy,check}=V,roles=['quest','skill'],labels={quest:'任务',skill:'技能'}
 const sample=(i=0)=>({schema:'bell-desk/2',id:'clock',rev:1,room:copy(W.rooms[i]),bell:48,cooldown:3,power:24,...copy(BellExamples)})
 function validate(d){
   exactFields(d,'schema id rev room bell cooldown power quest skill','工程')
   const num=(v,m,n)=>Number.isInteger(v)&&v>=m&&v<=n
   check(d.schema==='bell-desk/2'&&typeof d.id==='string'&&/^[a-z][a-z0-9_]{0,31}$/.test(d.id)&&num(d.rev,1,999999),'工程标识或版本有误')
   check(num(d.bell,1,999)&&num(d.cooldown,1,20)&&num(d.power,1,999),'钟封、冷却或振幅越界')
   W.accept(d.room)
   let a={}
   for(let k of roles){try{a[k]=V.verify(d[k],k)}catch(e){throw Error(labels[k]+' · '+e.message)}}
   return a
 }
 function open(d=sample()){
   let code=validate(d)
   return {d:copy(d),code,z:G.start(d.room),hp:d.bell,permit:false,gifts:0,hit:0,casts:0,finish:0,ready:0,
     jobs:{quest:null,skill:null},seq:'',label:'',work:[],rows:[],log:[],serial:0,streak:0}
 }
 function inspect(h){
    let z=h.z,t=h.seq.length
    return {t,hp:h.hp,open:z.open,n:z.n,streak:h.streak,mask:z.mask,lit:z.beam.all,permit:h.permit,cd:Math.max(0,h.ready-t),jobs:roles.map(k=>h.jobs[k]?h.jobs[k].pc+'@'+h.jobs[k].wake:'-')}
 }
 function note(h,phase,msg,more={}){
    let rec={...inspect(h),phase,msg,...more}
    h.log.push(rec);return rec
 }
 function issue(h,k,why){
    check(!h.jobs[k],'不能打断 '+k)
    let a={token:++h.serial,pc:h.code[k].start,wake:h.seq.length,from:h.seq.length,why}
    h.jobs[k]=a
    note(h,'派发',labels[k]+' #'+a.token+'　'+why,{token:a.token,role:k})
 }
 function node(h,k){
    let task=h.jobs[k],t=h.seq.length,id=task.pc,code=h.code[k],n=code.by.get(id)
    const vars={hp:h.hp,permit:h.permit,lit:h.z.beam.all,open:h.z.open,n:h.z.n,streak:h.streak,need:h.d.room.need,impact:h.d.power}
    let vm={vars,code,last:{}},arg=n.arg,data=pin=>V.evalPort(vm,id,pin),pin='go',msg=V.spec[n.op][0]
    switch(n.op){
     case 'start':break
     case 'stop':pin='';break
     case 'say':msg=arg;break
     case 'delay':task.wake=t+arg;msg='到第 '+task.wake+' 拍再继续';break
     case 'branch':pin=data('test')?'yes':'no';msg+=' → '+V.pins[pin];break
     case 'give':{
       if(!h.z.open||h.permit||k!=='quest')msg='跳过授予'
       else{h.permit=true;h.gifts++;msg='授予铜羽'}
       break
     }
     case 'strike':{
       let qty=data('n')
       if(k!=='skill'||!h.permit||h.hp===0||!qty)msg='震钟无效'
       else{
        let loss=Math.min(h.hp,qty);h.hp-=loss;h.hit++
        if(!h.hp){h.finish=t;msg='钟封解除 −'+loss}else msg='震钟 −'+loss
       }
       break
     }
     default:throw Error('未定义的执行节点 '+id)
    }
    let to=pin?code.outputs.get(id+'.'+pin):''
    task.pc=to;if(!to)h.jobs[k]=null
    if(!to||task.wake>t)h.work.shift()
    return note(h,labels[k],msg,{id,role:k,op:n.op,token:task.token,origin:task.from,read:{...vm.last},pin,to})
 }
 function input(h,c){
   check(!h.work.length,'本拍未处理完，先继续或单步。')
   check(typeof c==='string'&&c.length===1&&(c==='!'||c==='.'||h.d.room.mirrors.some(m=>m.id===c)),'未知动作 '+String(c).slice(0,20))
   check(h.seq.length<512,'演示限 512 拍')
   h.label=c;h.work.push('light','quest','skill','accept','skill','close')
 }
 function peek(h){
   while(h.work.length){
     let r=h.work[0],task=h.jobs[r]
     if((roles.includes(r)&&(!task||task.wake>h.seq.length))||(r==="accept"&&h.label!=="!"))h.work.shift()
     else break
   }
   let k=h.work[0],j=h.jobs[k]
   return roles.includes(k)&&j&&j.wake<=h.seq.length?{role:k,id:j.pc,token:j.token}:null
 }
 function micro(h){
   let t=h.seq.length,c=h.label
   while(h.work.length){
    let tip=peek(h),k=h.work[0]
    if(tip)return node(h,k)
    h.work.shift()
    if(k==='light'){
      let e=G.step(h.z,c==='!'?'.':c);h.seq+=c;h.streak=h.z.beam.all?h.streak+1:0
      let out=note(h,'房间',c+'　'+(e.raised?'刚开门':h.z.beam.all?'全亮':'未照齐'),{raised:e.raised})
      if(e.raised)issue(h,'quest','首开')
      return out
    }
    if(k==='accept'&&c==='!'){
      let why=!h.permit?'尚无铜羽':h.hp===0?'已经解封':h.jobs.skill?'上次技能未结束':t<h.ready?'尚在冷却':''
      if(why)return note(h,'受理',why,{admitted:false})
      h.casts++;h.ready=t+h.d.cooldown
      const out=note(h,'受理','鸣钟，冷却至 '+h.ready,{admitted:true})
      issue(h,'skill','鸣钟')
      return out
    }
    if(k==='close'){
      let row=note(h,'拍末',h.hp?'钟封 '+h.hp:'已解封',{c,finish:h.finish})
      h.rows.push(row);h.label=''
      return row
    }
   }
   return null
 }
 function drive(h,bp=new Set()){
   for(let step=0;step<180;step++){
     if(!h.work.length)return null
     let n=peek(h)
     if(n&&bp.has(n.role+'.'+n.id))return n
     micro(h)
   }
   throw Error('单拍预算超限')
 }
 function step(h,c){input(h,c);drive(h);return h.rows.at(-1)}
 function run(d,seq){
    check(typeof seq==='string'&&seq.length<=512,'动作超长')
    let h=open(d)
    for(let c of seq)step(h,c)
    return h
 }
 function record(h){
   check(!h.work.length,'先走到拍末再导出。')
   return {schema:'bell-play/2',desk:copy(h.d),seq:h.seq,rows:copy(h.rows),events:copy(h.log)}
 }
 function stat(h){return {hp:h.hp,gifts:h.gifts,casts:h.casts,first:h.z.events.find(e=>e.raised)?.at||0,finish:h.finish,hit:h.hit}}
 return {sample,labels,roles,open,validate,inspect,input,peek,micro,drive,step,run,record,stat}
})()
if(typeof module!=='undefined')module.exports={MoonGate,MoonWorkshop,BellVM,BellExamples,BellWorks,plainTable,exactFields}
const BellCheck=(()=>{
 const B=BellWorks,V=BellVM,G=MoonGate,W=MoonWorkshop,{check,copy}=V
 function norm(v){
    if(Array.isArray(v))return v.map(norm)
    if(v&&typeof v==='object')return Object.fromEntries(Object.keys(v).sort().map(k=>[k,norm(v[k])]))
    return v
 }
 const same=(a,b)=>JSON.stringify(norm(a))===JSON.stringify(norm(b))
 const testKeys=['hp','gifts','casts','first','finish','hit'],code=/^[a-z][a-z_0-9]{0,31}$/
 function suite(cases){
   check(Array.isArray(cases)&&cases.length>=1&&cases.length<=24,'至少一项，至多 24 项验收')
   let ids=new Set()
   for(let t of cases){
      exactFields(t,'id seq expect','案例')
      check(typeof t.id==='string'&&code.test(t.id)&&!ids.has(t.id),'用例 id 非法或重复');ids.add(t.id)
      check(typeof t.seq==='string'&&/^[a-z.!]{1,128}$/.test(t.seq),t.id+' 需 1…128 拍')
      let a=t.expect
      check(a&&!Array.isArray(a)&&typeof a==='object'&&Object.keys(a).length>0&&Object.entries(a).every(([k,v])=>testKeys.includes(k)&&Number.isInteger(v)&&v>=0&&v<=999),t.id+' 缺少有效预期')
   }
   check(cases.some(c=>c.expect.hp===0&&c.expect.gifts===1&&c.expect.finish>0),'需要一项解封验收，填写 hp=0、gifts=1 和预期 finish')
   check(cases.some(c=>c.expect.casts>=1&&c.expect.hit===0&&c.expect.hp>0),'需要一项落空验收，填写 casts、hit=0 和预期 hp')
   return cases
 }
 function run(d,t){
   let h=B.run(d,t.seq),got=B.stat(h),miss=Object.entries(t.expect).filter(([k,v])=>v!==got[k]).map(([k,v])=>k+' 应 '+v+' 实 '+got[k])
   return {id:t.id,seq:t.seq,pass:!miss.length,got,miss,look:h.log.filter(e=>e.op==='branch').map(q=>({at:q.t,role:q.role,id:q.id,n:q.n,read:q.read,to:q.to}))}
 }
 function audit(d,cases){
   B.validate(d);suite(cases)
   let tests=cases.map(t=>run(d,t))
   return {pass:tests.every(t=>t.pass),tests}
 }
 return {suite,run,audit,same}
})()
const BASE30={"schema":"bell-desk/1","id":"clock","rev":2,"room":{"schema":"lunar/1","id":"spring","rev":2,"width":9,"height":7,"need":2,"sources":[{"x":0,"y":5,"dir":0}],"eyes":[{"id":"east","x":8,"y":1}],"mirrors":[{"id":"a","x":3,"y":5,"face":1,"link":"a"},{"id":"b","x":3,"y":1,"face":1,"link":"b"}],"walls":[{"x":1,"y":2},{"x":1,"y":3},{"x":5,"y":3},{"x":6,"y":3},{"x":6,"y":5},{"x":6,"y":6}]},"bell":48,"cooldown":3,"power":24,"quest":{"schema":"bell-link/1","nodes":[{"id":"door","op":"start","x":17,"y":82},{"id":"post","op":"delay","x":214,"y":82,"arg":1},{"id":"feather","op":"give","x":411,"y":82},{"id":"mail","op":"say","x":606,"y":82,"arg":"门开了，获铜羽，试试鸣钟"},{"id":"end","op":"stop","x":805,"y":82}],"wires":[["door","go","post","in"],["post","go","feather","in"],["feather","go","mail","in"],["mail","go","end","in"]]},"skill":{"schema":"bell-link/1","nodes":[{"id":"call","op":"start","x":15,"y":33},{"id":"wind","op":"delay","x":205,"y":33,"arg":2},{"id":"look","op":"branch","x":395,"y":33},{"id":"hit","op":"strike","x":598,"y":33},{"id":"echo","op":"say","x":598,"y":205,"arg":"还需连续两拍月光"},{"id":"end","op":"stop","x":813,"y":33},{"id":"power","op":"value","x":397,"y":220,"arg":"impact"},{"id":"gate","op":"ge","x":202,"y":250},{"id":"tally","op":"value","x":14,"y":168,"arg":"n"},{"id":"two","op":"literal","x":14,"y":313,"arg":2}],"wires":[["call","go","wind","in"],["wind","go","look","in"],["look","yes","hit","in"],["look","no","echo","in"],["hit","go","end","in"],["echo","go","end","in"],["gate","v","look","test"],["power","v","hit","n"],["tally","v","gate","a"],["two","v","gate","b"]]}}
const BellKit=(()=>{
 const G=MoonGate,V=BellVM,B=BellWorks,F=BellCheck,{copy,check}=V
 function fromOne(d){
    let q=copy(d)
    check(q.schema==='bell-desk/1'||q.schema==='bell-desk/2','请选择一个鸣钟工程。旧交接包请先解出工程。')
    if(q.schema==='bell-desk/1'){
        q.schema='bell-desk/2'
        for(let k of B.roles){
          check(q[k].schema==='bell-link/1','源图版本不符')
          check(q[k].nodes.every(n=>n.arg!=='streak'||n.op!=='value'),'旧图出现新读口')
          q[k].schema='bell-link/2'
        }
    }
    return q
 }
 const kitTests=[
  {id:'first',seq:'ab',expect:{first:2,gifts:0,casts:0,hp:48}},
  {id:'mail',seq:'ab!',expect:{first:2,gifts:1,casts:1,hp:48}},
  {id:'clean',seq:'ab!..!..',expect:{hp:0,gifts:1,casts:2,hit:2,finish:8,first:2}},
  {id:'miss',seq:'ab!.a',expect:{casts:1,hp:48,hit:0,gifts:1}},
  {id:'flash',seq:'ab!aa',expect:{casts:1,hp:48,hit:0,gifts:1}},
  {id:'recover',seq:'aba!a.',expect:{casts:1,hit:1,hp:24}},
  {id:'rush',seq:'ab!!!!..',expect:{hp:0,hit:2,gifts:1,casts:2,finish:8}}
 ]
 function sample(){
    let d=fromOne(BASE30)
    d.rev=3;d.room.rev=3;d.room.need=1
    d.skill.nodes.find(n=>n.id==='tally').arg='streak'
    d.quest.nodes.find(n=>n.id==='mail').arg='铜羽已至。起招后第二拍，需接连两拍有光。'
    return d
 }
 function study(d,tests){
   let out=F.audit(d,tests)
   out.coverage={}
   for(let role of B.roles){
     let hits=new Set(),active=new Set()
     for(let test of tests){
       for(let l of B.run(d,test.seq).log)if(l.id&&l.role===role){
         active.add(l.id)
         for(let k of Object.keys(l.read))active.add(k)
         if(l.pin)hits.add(l.id+'.'+l.pin)
       }
     }
     let nodes=d[role].nodes.map(n=>n.id),outputs=d[role].wires.filter(q=>q[3]==='in').map(q=>q[0]+'.'+q[1])
     out.coverage[role]={seen:active.size,total:nodes.length,unseen:nodes.filter(x=>!active.has(x)),paths:outputs.length,miss:outputs.filter(x=>!hits.has(x))}
   }
   return out
 }
 function approve(d,tests){
   let a=study(d,tests)
   check(a.pass,'先核对失败的预期')
   for(let k of B.roles){
     let q=a.coverage[k]
     check(!q.miss.length&&!q.unseen.length,B.labels[k]+' 有未试的执行出口或节点 '+[...q.miss,...q.unseen].join('、'))
   }
   return {schema:'bell-kit/2',desk:copy(d),tests:copy(tests)}
 }
 function receive(r){
    exactFields(r,'schema desk tests','项目')
    check(r.schema==='bell-kit/2','项目版本不符')
    return approve(r.desk,r.tests)
 }
 function review(d,s){
    check(s?.schema==='bell-play/2','需要新版实录')
    check(F.same(d,s.desk),'实录和图有差别，先找回原工程')
    let h=B.run(d,s.seq)
    check(F.same(B.record(h),s),'重演未能还原全部记录')
    return h
 }
 return {fromOne,sample,kitTests,study,approve,receive,review}
})()
if(typeof module!=='undefined')module.exports={BellKit,BellCheck,BellVM,BellWorks,plainTable}
