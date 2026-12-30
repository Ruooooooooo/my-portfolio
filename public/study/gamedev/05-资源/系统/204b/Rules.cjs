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
  return {v,round:'G01',seq:0,u:{A:client(),B:client()},pick:{A:null,B:null},history:[],lines:[]}
 }
 function act(g,who,k,net='ok'){
  let choose=typeof k==='string'&&k.startsWith('pick-')&&id(k.slice(5))&&g.v.jobs[k.slice(5)]?.win
  if(!['A','B'].includes(who)||!choose&&!Object.keys(labels).includes(k)&&!['switch','next'].includes(k)||!['ok','before','after'].includes(net))throw Error('命令格式')
  const v=g.v,u=g.u[who];let text='',reply=null,q=null
  if(choose){g.pick[who]=k.slice(5);text='选中 '+k.slice(5)}
  else if(k==='switch'){v.epoch=v.epoch==='first'?'new':'first';text='后续结算采用 '+v.epoch}
  else if(k==='next'){
   g.round='G'+String(Object.keys(v.jobs).length).padStart(2,'0');earn(v,g.round);text='新增胜场 '+g.round
  }
  else if(k==='read'){u.view=bag(v);text=u.status='同步 r'+v.rev}
  else{
   q=k==='retry'?u.last:{kind:k,token:'R'+(++g.seq),base:u.view.rev,round:g.pick[who]||g.round}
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
