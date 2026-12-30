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
const FerryDesk=(()=>{
 const versions={A:'分散入口',B:'结算单',C:'原位核对'},tests={after:'已扣留回执',before:'首包未送到',ok:'正常连接'}
 const actions={claim:'收下',check:'核对去向',home:'回到埠头',works:'修理铺',repair:'铺一段',bag:'行囊',inbox:'寄存处',bill:'本场小票',reload:'重连',done:'交接',back:'返回'}
 function begin(version='B',fault='after'){
  if(!Object.hasOwn(versions,version)||!Object.hasOwn(tests,fault))throw Error('条件不存在')
  let v=PierBook.open();PierBook.earn(v,'G01')
  return {version,fault,view:PierBook.bag(v),v,screen:'gift',mark:'ready',seenMail:false,steps:[],report:null,tries:0,n:0,stack:[],help:false,receipt:null}
 }
 function choices(g){
  let c=g.version==='C',a=g.version==='A',pending=g.mark==='pending'
  let back=g.stack.length?['back']:[]
  switch(g.screen){
    case 'gift':return g.mark==='sent'?[...(a?[]:['bill']),...(c?['works']:[]),'home']:pending?(a?['claim','home']:['check','home']):['claim','home']
    case 'home':return ['works','bag',a?'reload':'bill','gift']
    case 'bag':return ['inbox',...back]
    case 'bill':return pending?['check',...back]:g.mark==='sent'?['works',...back]:['gift',...back]
    case 'works':return g.view.boards?(a?['home','bag']:['bill','home']):pending&&!a?['check',...back]:['repair',...back]
    case 'inbox':return back
    default:return []
  }
 }
 function reveal(g){
  if(g.screen==='inbox'&&g.view.rev===g.v.rev||g.mark==='sent'&&(g.screen==='bill'||g.version!=='A'&&['works','gift'].includes(g.screen)))g.seenMail=true
 }
 function event(g,key,ms,answer=null){
  if(g.report||!Number.isFinite(ms)||ms<(g.steps.at(-1)?.ms??0)||!['help','stop','done',...choices(g)].includes(key))throw Error('不能这样操作 '+key)
  let entry={from:g.screen,key,ms,old:g.mark}
  let go=(page)=>{if(page==='home'||page==='gift')g.stack=[]
     else {let i=g.stack.indexOf(page);if(i!==-1)g.stack.length=i;else g.stack.push(g.screen)}
     g.screen=page}
  function examine(){
    g.view=PierBook.bag(g.v);g.receipt=PierBook.copy(g.v.jobs.G01.receipt)
    g.mark=g.receipt?'sent':'ready'
  }
  g.message=''
  switch(key){
   case 'claim':{
    let net=g.tries++?'ok':g.fault,reply=net==='before'?null:PierBook.apply(g.v,{token:'NIGHT1',kind:'claim',round:'G01',base:g.view.rev})
    if(net!=='ok'){g.mark='pending'}
    else {examine();entry.out=reply.code}break
   }
   case 'check':case 'reload':examine();if(key==='check'&&g.mark==='ready')go('gift');else if(key==='reload')g.message='已重新连接。';break
   case 'repair':{
    let r=PierBook.apply(g.v,{kind:'plank',token:'P'+(++g.n),base:g.view.rev})
    g.view=PierBook.bag(g.v);entry.out=r.code
    if(!r.ok)g.message=r.code==='版本落后'?'材料有变，已刷新。请核对再铺。':r.code
    break
   }
   case 'back':g.screen=g.stack.pop();break
   case 'help':g.help=true;break
   case 'stop':case 'done':{
    if(key==='done'&&(!Number.isInteger(answer)||answer<0||answer>20))throw Error('须填 0 至 20 的整数')
    let field=g.v.audit[0]?.kind==='claim'&&g.v.boards===1,knows=key==='done'&&answer===g.v.mail
    let full=key==='done'&&field&&knows
    g.report={field,answer:key==='stop'?null:answer,actual:g.v.mail,knows,seen:g.seenMail,help:g.help,full,independent:full&&!g.help,stop:key==='stop',ms,extra:Math.max(0,g.tries-1),blind:g.steps.filter(x=>x.key==='claim'&&x.old==='pending').length,n:g.steps.filter(x=>x.key!=='help').length,received:g.v.audit.filter(x=>x.kind==='claim').length};break
   }
   default:go(key)
  }
  reveal(g)
  g.steps.push({...entry,to:g.screen,mark:g.mark,shown:g.view.rev,rev:g.v.rev,mailVisible:g.seenMail})
  return g
 }
 function replay({version,fault,steps,report}){
   let g=begin(version,fault)
   for(let step of steps)event(g,step.key,step.ms,report?.answer)
   return g
 }
 function data(g,source='作者走查'){
   return {source,version:g.version,fault:g.fault,steps:g.steps,report:g.report}
 }
 return {versions,tests,actions:{...actions,gift:'夜航战报'},begin,event,choices,replay,data}
})()
if(typeof module!=='undefined')module.exports=FerryDesk
