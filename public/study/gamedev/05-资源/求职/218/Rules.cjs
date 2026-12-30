const PierBook=(()=>{
 const tables={first:{coins:6,pins:6,xp:40},new:{coins:4,pins:3,xp:40}}
 const labels={claim:'领战利',plank:'铺栈板',collect:'取寄存',retry:'重试',read:'同步'}
 const copy=x=>JSON.parse(JSON.stringify(x))
 function open(opt={}){return {rev:0,coins:opt.coins??10,pins:opt.pins??4,cap:opt.cap??8,xp:0,mail:0,boards:0,jobs:{},seen:{},audit:[],epoch:'first'}}
 const bag=v=>({rev:v.rev,coins:v.coins,pins:v.pins,cap:v.cap,xp:v.xp,mail:v.mail,boards:v.boards})
 function id(x){return typeof x==='string'&&/^[A-Za-z][A-Za-z0-9-]{0,31}$/.test(x)&&x!=='constructor'&&!Object.hasOwn(Object.prototype,x)}
 function earn(v,round,win=true){
  if(!id(round))throw Error('无效场次')
  if(Object.hasOwn(v.jobs,round))return copy(v.jobs[round])
  let epoch=v.epoch
  if(!tables[epoch])throw Error('未知批次')
  let record={round,win,epoch,gift:win?copy(tables[epoch]):null,receipt:null}
  v.jobs[round]=record
  return copy(record)
 }
 function put(v,n){let inside=Math.min(n,v.cap-v.pins);v.pins+=inside;v.mail+=n-inside;return inside}
 function apply(v,q){
  const err=code=>({ok:false,code,now:bag(v)})
  if(!q||!id(q.token)||!Number.isSafeInteger(q.base)||q.base<0||!['claim','collect','plank'].includes(q.kind))return err('格式错误')
  if(q.kind==='claim'&&!id(q.round))return err('场次无效')
  const sig=JSON.stringify([q.kind,q.kind==='claim'?q.round:''])
  const previous=v.seen[q.token]
  if(previous)return previous.sig===sig?{ok:true,code:'原回执',receipt:copy(previous.receipt),now:bag(v)}:err('请求号冲突')
  const job=q.kind==='claim'?v.jobs[q.round]:null
  if(q.kind==='claim'){
   if(!job||!job.win)return err('未取得资格')
   if(job.receipt){v.seen[q.token]={sig,receipt:copy(job.receipt)};return {ok:true,code:'已领该场',receipt:copy(job.receipt),now:bag(v)}}
  }
  if(q.base!==v.rev)return err('版本落后')
  let next=bag(v),detail=''
  if(job){
   next.coins+=job.gift.coins;next.xp+=job.gift.xp
   let n=put(next,job.gift.pins)
   detail='入袋 '+n+'、寄存 '+(job.gift.pins-n)+'，按 '+job.epoch
  }
  if(q.kind==='collect'){
   if(!next.mail)return err('寄存为空')
   if(next.pins===next.cap)return err('袋满')
   let n=Math.min(next.mail,next.cap-next.pins);next.mail-=n;next.pins+=n;detail='取回 '+n
  }
  if(q.kind==='plank'){
   if(next.boards>=3)return err('栈桥已修好')
   if(next.coins<5||next.pins<4)return err('材料不足')
   next.coins-=5;next.pins-=4;next.boards++;detail='铺好第 '+next.boards+' 段'
  }
  next.rev++
  const receipt={token:q.token,kind:q.kind,round:job?.round??'',before:bag(v),after:next,detail}
  Object.assign(v,next)
  if(job)job.receipt=copy(receipt)
  v.seen[q.token]={sig,receipt:copy(receipt)}
  v.audit.push(copy(receipt))
  return {ok:true,code:'提交',receipt:copy(receipt),now:bag(v)}
 }
 function init(){
  let v=open();earn(v,'G01');earn(v,'G00',false)
  const client=()=>({view:bag(v),last:null,status:'空闲'})
  return {v,round:'G01',seq:0,u:{A:client(),B:client()},history:[],lines:[]}
 }
 function act(g,who,k,net='ok'){
  if(!['A','B'].includes(who)||!Object.keys(labels).includes(k)&&!['switch','next'].includes(k)||!['ok','before','after'].includes(net))throw Error('命令格式')
  const v=g.v,u=g.u[who];let text='',reply=null,q=null
  if(k==='switch'){v.epoch=v.epoch==='first'?'new':'first';text='后续结算采用 '+v.epoch}
  else if(k==='next'){
   g.round='G'+String(Object.keys(v.jobs).length).padStart(2,'0');earn(v,g.round);text='新增胜场 '+g.round
  }
  else if(k==='read'){u.view=bag(v);text=u.status='同步 r'+v.rev}
  else{
   q=k==='retry'?u.last:{kind:k,token:'R'+(++g.seq),base:u.view.rev,round:g.round}
   if(!q){text='尚无请求'}
   else{
    u.last=q
    if(net!=='before')reply=apply(v,q)
    if(net!=='ok'){text=u.status='结果未知';reply=null}
    else{
     text=u.status=reply.code
     if(reply.ok){u.view=reply.now;text+=' '+reply.receipt.detail+' · 回执 r'+reply.receipt.after.rev}
    }
   }
  }
  g.history.push([who,k,net]);let line={who,k,net,token:q?.token??'',text,rev:v.rev,seen:u.view.rev}
  g.lines.push(line);return line
 }
 function replay(events){let g=init();if(!Array.isArray(events)||events.length>3000)throw Error('操作列表太长或格式错误');for(let e of events){if(!Array.isArray(e)||e.length!==3)throw Error('缺命令');act(g,...e)}return g}
 function balance(v,first={coins:10,pins:4,xp:0}){
  let awards=Object.values(v.jobs).filter(x=>x.receipt)
  const sum=k=>awards.reduce((a,x)=>a+x.gift[k],0)
  return {coins:first.coins+sum('coins')-5*v.boards-v.coins,pins:first.pins+sum('pins')-4*v.boards-v.pins-v.mail,xp:first.xp+sum('xp')-v.xp}
 }
 return {tables,labels,copy,id,open,bag,earn,put,apply,init,act,replay,balance}
})()
if(typeof module!=='undefined')module.exports=PierBook
const HarborCareer=(()=>{
 const L=PierBook
 const needs=[0,40,120,240,400,600]
 const tree=[
  {key:'root',name:'扎桩',lv:2,prev:[],desc:'体力 +1',x:140,y:139},
  {key:'spark',name:'引流',lv:3,prev:['root'],desc:'每层雷伤 +1',x:350,y:68},
  {key:'plate',name:'重锤',lv:3,prev:['root'],desc:'重铸加伤 +1',x:350,y:213},
  {key:'storm',name:'聚潮',lv:4,prev:['spark'],except:'reserve',desc:'潮痕上限 +1，时长 +12',x:584,y:68},
  {key:'reserve',name:'藏锋',lv:4,prev:['plate'],except:'storm',desc:'初势 +1',x:584,y:213},
  {key:'guide',name:'掌灯',lv:5,prev:['storm','reserve'],boards:3,desc:'涨潮晚 120 步',x:815,y:139}
 ]
 const gears={vest:{title:'鳞衣',desc:'体力 +1'},rod:{title:'雨篙',desc:'潮痕时长 +12'}}
 const actions={win:'胜一局',collect:'取寄存',plank:'修一段',vest:'制鳞衣',rod:'制雨篙',wearVest:'穿鳞衣',wearRod:'配雨篙',reset:'重分技能',switch:'切换流派'}
 const lookup=Object.fromEntries(tree.map(v=>[v.key,v]))
 const lv=x=>needs.filter(q=>q<=x).length
 function open(){return {v:L.open(),style:'spark',learned:[],bag:[],wear:'',wins:0,trace:[]}}
 function status(g){
  let l=lv(g.v.xp)
  return {level:l,free:l-1-g.learned.length,next:needs[l]??null,remain:Math.max(0,(needs[l]??0)-g.v.xp)}
 }
 function can(g,key){
  let s=lookup[key];if(!s||!Object.hasOwn(lookup,key))return '未知技能'
  let {level,free}=status(g),got=g.learned
  if(got.includes(key))return '已学'
  if(level<s.lv)return '需等级 '+s.lv
  if(s.boards&&g.v.boards<s.boards)return '需三段栈桥'
  if(s.prev.length&&!s.prev.some(k=>got.includes(k)))return '需 '+s.prev.map(k=>lookup[k].name).join(' 或 ')
  if(got.includes(s.except))return '与 '+lookup[s.except].name+' 互斥'
  if(free<1)return '无可用点'
  return ''
 }
 function power(g){
  let l=g.learned,h=k=>Number(l.includes(k))
  return {hp:6+h('root')+Number(g.wear==='vest'),chi:1+h('reserve'),limit:1440+h('guide')*120,kit:{style:g.style,extra:2+h('spark'),cap:2+h('storm'),life:24+12*h('storm')+12*Number(g.wear==='rod'),bonus:3+h('plate')}}
 }
 function plan(g,key){
  let v=g.v
  if(Object.hasOwn(lookup,key))return can(g,key)
  if(!Object.hasOwn(actions,key))return '动作不存在'
  if(key==='plank'&&v.boards>=3)return '栈桥已修好'
  if(key==='collect')return !v.mail?'寄存为空':v.pins===v.cap?'袋满':''
  if(key==='wearRod'||key==='wearVest'){
   const q=key==='wearRod'?'rod':'vest'
   return !g.bag.includes(q)?'还没制作':g.wear===q?'已经装配':''
  }
  if(Object.hasOwn(gears,key)){
   if(g.bag.includes(key))return '已拥有'
   if(status(g).level<2)return '需等级 2'
  }
  if((key==='plank'||Object.hasOwn(gears,key))&&(v.coins<5||v.pins<4))return '需 5 票、4 枚袋内钉'
  if(key==='reset'&&!g.learned.length)return '暂无已学技能'
  if(key==='win'&&g.wins>=100)return '练习最多 100 胜'
  return ''
 }
 function act(g,key){
  let error=plan(g,key)
  if(error)return {ok:false,error}
  let v=g.v,before=L.bag(v),label=lookup[key]?.name||actions[key]
  if(key==='win'){
   let round='W'+(++g.wins);L.earn(v,round)
   let r=L.apply(v,{token:'R'+(v.rev+1),base:v.rev,kind:'claim',round})
   if(!r.ok)throw Error(r.code)
  }
  if(key==='plank'||key==='collect'){
   let r=L.apply(v,{token:'R'+(v.rev+1),base:v.rev,kind:key})
   if(!r.ok)throw Error(r.code)
  }
  if(Object.hasOwn(gears,key)){
   v.coins-=5;v.pins-=4;g.bag.push(key);g.wear=key;v.rev++
   v.audit.push({kind:'gear',key,before,after:L.bag(v)})
  }
  if(key==='wearRod'||key==='wearVest')g.wear=key==='wearRod'?'rod':'vest'
  if(Object.hasOwn(lookup,key))g.learned.push(key)
  if(key==='switch')g.style=g.style==='spark'?'plate':'spark'
  if(key==='reset')g.learned=[]
  g.trace.push(key)
  return {ok:true,label,before,after:L.bag(v)}
 }
 function replay(keys){
  if(!Array.isArray(keys)||keys.length>5000)throw Error('检查养成记录')
  let g=open()
  for(let key of keys){if(typeof key!=='string')throw Error('操作类型不对');let r=act(g,key);if(!r.ok)throw Error(key+' '+r.error)}
  return g
 }
 function balance(g){
  let v=g.v,n=v.boards+g.bag.length
  return [10+6*g.wins-5*n-v.coins,4+6*g.wins-4*n-v.pins-v.mail,40*g.wins-v.xp]
 }
 function levels(wins=15){let sum=0;return Array.from({length:wins+1},(_,i)=>{sum=i*40;return {wins:i,xp:sum,l:lv(sum),free:lv(sum)-1}})}
 return {needs,tree,gears,actions,lookup,lv,open,status,can,power,plan,act,replay,balance,levels}
})()
if(typeof module!=='undefined')module.exports={PierBook,HarborCareer}
const LanternRepair=(()=>{
 const H=HarborCareer
 const base={version:1,event:'TIDE-01',mode:'fresh',target:2,min:1,budget:2,fee:5,nails:4}
 const modes={fresh:'只认新修',credit:'承认旧桥',help:'满桥可协修'}
 const actions={W:'赢一局',C:'取寄存',P:'修本桥',H:'协修',R:'领灯',X:'闭幕'}
 const scripts=['','plank','win plank plank','win plank plank win collect plank','win vest rod','win plank rod win plank collect plank','win win plank plank collect rod win plank vest','win win win win']
 const names=['初到埠','开局先铺','还差一段','早已满桥','先做两件装备','满桥带篙','桥装齐备','寄存很多']
 function parse(o){
  if(!o||typeof o!=='object'||Array.isArray(o)||Object.keys(o).some(k=>!Object.hasOwn(base,k)))throw Error('未知列或配置结构')
  for(let [k,a,b] of [['version',1,1],['target',1,3],['min',0,4],['budget',0,4],['fee',1,18],['nails',1,8]])if(!Number.isInteger(o[k])||o[k]<a||o[k]>b)throw Error(k+' 限 '+a+'…'+b+' 的整数')
  if(typeof o.mode!=='string'||!Object.hasOwn(modes,o.mode)||typeof o.event!=='string'||!/^TIDE-[0-9]{2}$/.test(o.event))throw Error('检查 event / mode')
  if(o.min>o.budget)throw Error('最低胜局超过可得胜局')
  return {...o}
 }
 function pack(g){
  let {coins,pins,mail,boards,xp}=g.v
  return {coins,pins,mail,boards,xp,gear:g.bag.length,start:boards,w:0,h:0,got:0,closed:0}
 }
 const from=raw=>pack(H.replay(raw.trim().split(/\s+/).filter(Boolean)))
 const fixtures=scripts.map(from)
 const progress=(s,o)=>(o.mode==='credit'?s.boards:s.boards-s.start)+s.h
 function act(s,o,key){
  const fail=msg=>({ok:false,s,msg}),ok=(msg,q={})=>({ok:true,s:{...s,...q},msg})
  if(key==='R'&&s.got)return ok('复用已领回执')
  if(s.closed)return fail('已闭幕')
  if(key==='X')return ok('闭幕',{closed:1})
  if(key==='R'){
   if(progress(s,o)<o.target)return fail('贡献未足')
   if(s.w<o.min)return fail('本期胜局未足')
   return ok(o.event+' · 灯纹入册',{got:1})
  }
  if(key==='W'){
   if(s.w>=o.budget)return fail('本期胜局用完')
   let t=Math.min(6,8-s.pins)
   return ok('修习 +40，票 +6，袋 +'+t+'，寄存 +'+(6-t),{w:s.w+1,xp:s.xp+40,coins:s.coins+6,pins:s.pins+t,mail:s.mail+6-t})
  }
  if(key==='C'){
   let t=Math.min(8-s.pins,s.mail)
   return t?ok('取回 '+t,{pins:s.pins+t,mail:s.mail-t}):fail(s.mail?'袋已满':'寄存为空')
  }
  if(key==='P'||key==='H'){
   if(key==='P'&&s.boards===3)return fail('本桥已满')
   if(key==='H'&&(o.mode!=='help'||s.boards!==3||progress(s,o)>=o.target))return fail('限协修版、满桥且贡献未满')
   let a=key==='P'?5:o.fee,b=key==='P'?4:o.nails
   if(s.coins<a||s.pins<b)return fail('需 '+a+' 票 '+b+' 袋内钉')
   return ok(key==='P'?'永久桥 +1':'临时协修 +1',{coins:s.coins-a,pins:s.pins-b,boards:s.boards+Number(key==='P'),h:s.h+Number(key==='H')})
  }
  return fail('未知操作')
 }
 function run(s,o,seq){
  parse(o)
  let start=s,log=[]
  if(typeof seq!=='string'||seq.length>256||/[^WCPHRX\s]/.test(seq))throw Error('使用 W C P H R X，最多 256 字符')
  for(let key of seq.replace(/\s/g,'')){let x=act(s,o,key);log.push({before:s,key,...x});s=x.s}
  return {start,s,seq,log}
 }
 function check(start,s,o){
  let p=s.boards-start.boards
  return [start.coins+6*s.w-p*5-o.fee*s.h-s.coins,start.mail+start.pins+6*s.w-p*4-o.nails*s.h-s.mail-s.pins,start.xp+40*s.w-s.xp]
 }
 function solve(start,o){
  let steps=[{s:start,seq:''}],seen=new Set(),best=null
  for(let i=0;i<steps.length;i++){
   let {s,seq}=steps[i],k=[s.w,s.boards,s.h,s.pins].join('/')
   if(seen.has(k))continue
   seen.add(k)
   if(act(s,o,'R').ok){
    if(!best||best.s.w>s.w)best={s,seq:seq+'R'}
    continue
   }
   for(let key of 'WCPH'){let q=act(s,o,key);if(q.ok)steps.push({s:q.s,seq:seq+key})}
  }
  return best
 }
 function cohort(max=5){
  let open=[H.open()],seen=new Map()
  for(let g of open){
   let s=pack(g),id=[g.wins,s.boards,s.gear,s.pins].join('/')
   if(seen.has(id))continue
   seen.set(id,{id,s,old:g.trace.join(' ')})
   for(let op of ['plank','collect',g.bag.length?'rod':'vest','win']){
    if(op==='win'&&g.wins>=max)continue
    if(H.plan(g,op))continue
    open.push(H.replay(g.trace.concat(op)))
   }
  }
  return Array.from(seen.values())
 }
 function audit(rows,o){
  parse(o)
  let by=Array.from({length:4},()=>({n:0,ok:0,paid:0,spent:0})),bad=[],ok=0
  for(let r of rows){
   let t=solve(r.s,o),a=by[r.s.boards];a.n++
   if(t){
    ok++;a.ok++;a.paid+=t.s.w;a.spent+=r.s.coins+6*t.s.w-t.s.coins
   }else bad.push(r)
  }
  return {n:rows.length,ok,by,bad}
 }
 return {base,modes,actions,names,scripts,fixtures,parse,from,pack,progress,act,run,check,solve,cohort,audit}
})()
if(typeof module!=='undefined')module.exports=LanternRepair
