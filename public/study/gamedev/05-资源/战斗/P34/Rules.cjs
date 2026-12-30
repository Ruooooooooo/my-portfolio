const TideFrame=(()=>{
const name={N:'自由',J:'挑',K:'崩',L:'架',I:'闪',T:'踉跄',H:'回钩',S:'沉锚',C:'合甲',O:'收链'}
const spec={
 N:{len:1,lo:0,hi:-1},J:{len:18,lo:6,hi:8,r:[32,278]},K:{len:32,lo:14,hi:17,r:[45,325]},
 L:{len:18,lo:2,hi:9},I:{len:22,lo:3,hi:12},T:{len:20,lo:0,hi:-1}
}
const foe={H:{live:3,r:[-365,-56],dmg:2},S:{live:4,r:[-356,-170],dmg:3},C:{live:0},O:{live:0}}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
function wave(kind='H',from=0,delay=30,rest=40){if(!foe[kind])throw Error('未知敌招');return {kind,from,at:from+delay,end:from+delay+foe[kind].live+rest}}
function init(o={}){
 let p=665-(o.dist??330),hp=o.hp??4,boss=o.boss??12
 return {o,p,q:665,t:0,key:'N',start:0,used:false,landed:false,cast:0,buffer:null,chi:o.chi??0,hp,boss,hp0:hp,boss0:boss,prevFrom:-1,spent:false,end:'',stats:{},hooks:o.hooks||{},data:{},wave:o.wave??wave()}
}
function interval(x,r){return [x+r[0],x+r[1]]}
function overlap(a,b){return !!(a&&b&&Math.max(a[0],b[0])<=Math.min(a[1],b[1]))}
function active(k,v){return v>=spec[k].lo&&v<=spec[k].hi}
function frame(g,input={},w=g.wave){
 if(g.end)return null
 const t=g.t,o=g.o,events=[],e=w.kind,E=w.shape||foe[e],hooks=g.hooks
 if(w.from!==g.prevFrom){g.prevFrom=w.from;g.spent=false}
 function send(type,v={}){let a={type,...v};events.push(a);g.stats[type]=(g.stats[type]||0)+1;return a}
 hooks.tick?.(g,w,send)
 if(g.key!=='N'&&t-g.start>=spec[g.key].len)g.key='N'
 if(g.buffer&&g.buffer.until<t){send('过期',{key:g.buffer.key});g.buffer=null}
 let raw=input.key||''
 if(raw){
  if(!'JKLI'.includes(raw)||raw.length!==1)throw Error('错误按键 '+raw)
  if(g.buffer)send('覆盖',{key:g.buffer.key})
  g.buffer={key:raw,until:t+(o.keep??4),time:t}
 }
 if(g.buffer){
  const v=t-g.start,next=g.buffer.key
  const combo=g.key==='J'&&g.landed&&v>=9&&v<=12&&next==='K'&&o.cancel!==false
  const cost=next==='K'?2:0
  if(g.key==='N'||combo){
   if(g.chi<cost){send('势不足',{key:next});g.buffer=null}
   else if(hooks.allow&& !hooks.allow(g,next,w,send)){g.buffer=null}
   else{
    send(combo?'取消':'起手',{key:next,from:g.buffer.time})
    g.chi-=cost;g.key=next;g.start=t;g.cast++;g.used=false;g.landed=false;g.buffer=null
    hooks.cast?.(g,w,send,combo)
   }
  }
 }
 if(g.key==='N')g.p=clamp(g.p+clamp(input.move||0,-1,1)*5,128,Math.min(445,g.q-220))
 const k=g.key,v=k==='N'?0:t-g.start,ok=active(k,v),inv=k==='I'&&ok,guard=k==='L'&&ok,
 a=t-w.at,enemyLive=a>=0&&a<E.live
 const body=interval(g.p,[-22,22]),shell=interval(g.q,[-76,76]),
 attack=ok&&spec[k].r?interval(g.p,spec[k].r):null,
 danger=enemyLive?interval(g.q,E.r):null
 const contact=overlap(attack,shell),touch=overlap(danger,body)
 const state={t,p:g.p,q:g.q,k,v,w,e,a,guard,inv,ok,body,shell,attack,danger,contact,touch,cast:g.cast,raw,events}
 let hit=0,loss=0,gain=0
 if(contact&&!g.used){
  g.used=true
  if(k==='J'&&e==='C')send('弹刀')
  else{
   g.landed=true;hit=k==='J'?2:e==='C'?6:4
   gain=k==='J'?1:0
   let evt=send('中壳',{hit,gain,key:k,id:g.cast})
   hooks.hit?.(g,w,send,evt,state)
   hit=evt.hit;gain=evt.gain
  }
 }
 if(touch&&!g.spent){
  if(inv)send('穿过')
  else{
   g.spent=true
   if(guard&&e==='H'){hit++;gain+=2;send('架返',{hit:1,gain:2});hooks.parry?.(g,w,send,state)}
   else{loss=E.dmg;let evt=send('中招',{loss});hooks.hurt?.(g,w,send,evt,state);loss=evt.loss}
  }
 }
 g.chi=Math.min(3,g.chi+gain)
 g.hp=Math.max(0,g.hp-loss);g.boss=Math.max(0,g.boss-hit)
 if(loss){g.key='T';g.start=t+1;g.buffer=null;g.landed=false;g.used=false}
 hooks.after?.(g,w,send,state,hit,loss)
 g.end=g.hp<=0?'倒下':g.boss<=0?'破门':''
 g.t++
 return {...state,hit,loss,hp:g.hp,boss:g.boss,hp0:g.hp0,boss0:g.boss0,chi:g.chi,end:g.end,used:g.used,spent:g.spent,buffer:g.buffer?{...g.buffer}:null,data:{...g.data}}
}
function commands(s,last=3000){
 const out={}
 if(!s.trim())return out
 for(let word of s.toUpperCase().trim().split(/[\s，,]+/)){
  const m=word.match(/^(\d+)(?:-(\d+))?([JKLI<>])$/)
  if(!m)throw Error('帧谱格式示例　0J 9K 32-42<')
  const a=+m[1],b=m[2]==null?a:+m[2],k=m[3],walk='<>'.includes(k)
  if(a>b||b>last||(!walk&&a!==b))throw Error('检查起止帧或动作连写')
  for(let t=a;t<=b;t++){let q=out[t]??={};let name=walk?'move':'key';if(q[name])throw Error('第 '+t+' 帧同类输入重复');q[name]=walk?(k==='>'?1:-1):k}
 }
 return out
}
function trace(text,o={},n=96){
 let keys=commands(text,n-1),s=init(o),frames=[]
 for(let i=0;i<n&&!s.end;i++){let w=o.waves?.find(x=>x.from<=i&&x.end>i)||s.wave;frames.push(frame(s,keys[i],w))}
 return frames
}
return {name,spec,foe,clamp,wave,init,interval,overlap,active,frame,commands,trace}
})()
if(typeof module!=='undefined')module.exports=TideFrame
const BridgeKit=(()=>{
 const F=TideFrame
 const base={style:'spark',life:24,cap:2,extra:2,iron:60,bonus:3,dispel:-1,counter:'open'}
 function parse(q={}){
  if(!q||typeof q!=='object'||Array.isArray(q))throw Error('需要一组技能参数')
  for(let k of Object.keys(q))if(!(Object.hasOwn(base,k)))throw Error('未知字段 '+k)
  let x={...base,...q}
  if(!['spark','plate'].includes(x.style)||!['open','coat','resist'].includes(x.counter))throw Error('不认识的流派或防具')
  for(let [k,a,b] of [['life',1,120],['cap',1,3],['extra',0,8],['iron',1,160],['bonus',0,9],['dispel',-1,299]])if(!Number.isInteger(x[k])||x[k]<a||x[k]>b)throw Error(k+' 需要 '+a+' 到 '+b+' 的整数')
  return x
 }
 function hooks(params={}){
  let o=parse(params)
  const reset=(d,k)=>{if(k==='wet'){d.stacks=0;d.dryAt=-1}else d.offAt=-1}
  return {
   tick(g,w,send){
    const d=g.data
    if(g.t===0)Object.assign(d,{stacks:0,dryAt:-1,offAt:-1,coat:o.counter==='coat',style:o.style})
    if(d.stacks&&g.t>=d.dryAt){reset(d,'wet');send('晾干')}
    if(d.offAt!==-1&&g.t>=d.offAt){reset(d,'plate');send('退镀')}
    if(g.t===o.dispel||w.cleanAt===g.t){
     let had=d.stacks;reset(d,'wet');send('净壳',{removed:had})
    }
   },
   hit(g,w,send,ev){
    const d=g.data
    if(o.style==='spark'){
     if(ev.key==='J'){
      d.stacks=Math.min(o.cap,d.stacks+1);d.dryAt=g.t+o.life
      send('附潮',{count:d.stacks,until:d.dryAt})
     }else if(d.stacks){
      let n=d.stacks,raw=n*o.extra,bonus=o.counter==='resist'?Math.floor(raw/2):raw
      if(d.coat){d.coat=false;bonus=0;send('绝缘耗尽')}
      ev.hit+=bonus;send('导雷',{stacks:n,extra:bonus,base:ev.hit-bonus});reset(d,'wet')
     }
    }else if(ev.key==='K'&&d.offAt!==-1){
     ev.hit+=o.bonus;send('重铸',{extra:o.bonus});reset(d,'plate')
    }
   },
   parry(g,w,send){
    if(o.style==='plate'){g.data.offAt=g.t+o.iron;send('镀甲',{until:g.data.offAt})}
   },
   hurt(g,w,send,ev){
    if(g.data.offAt!==-1){ev.loss=Math.max(0,ev.loss-1);reset(g.data,'plate');send('卸力',{saved:1})}
   }
  }
 }
 const scenes=[
 ['两次触壳','0J 5K',1,'spark',[[0,'O',30]]],
 ['晚一帧接','0J 10K',1,'spark',[[0,'O',30]]],
 ['两层刷新','0J 18J 27K',0,'spark',[[0,'O',30]]],
 ['回钩后崩','24L 42K',0,'plate',[[0,'H',30]]],
 ['先卸力再崩','24L 65K',0,'plate',[[0,'H',30],[33,'S',10]]],
 ['同帧抢用','24L 42K',0,'plate',[[0,'H',30],[33,'S',23]]],
 ['甲壳防挑','0J 5K',1,'spark',[[0,'C',30]]],
 ['第二次导雷','0J 5K 41J 50K',3,'spark',[[0,'O',30]]]
 ]
 function run(index,params={},seq=null,chi=null,n=120){
  const [title,raw,money,style,plan]=scenes[index],o=parse({style,...params}),waves=plan.map(([t,k,a],i)=>({...F.wave(k,t,a),end:plan[i+1]?.[0]??n}))
  const inputs=seq??raw,initial=chi??money
  if(!Number.isInteger(initial)||initial<0||initial>3)throw Error('初势范围 0 到 3')
  const hist=F.trace(inputs,{chi:initial,hooks:hooks(o),boss:40,hp:6,waves},n)
  return {title,o,inputs,initial,waves,hist}
 }
 function row(e){
  return e.type+({附潮:' ×'+e.count+' 至 F'+e.until+' 前',导雷:' +'+e.extra,净壳:' −'+e.removed,镀甲:' 至 F'+e.until+' 前',中壳:' '+e.hit,重铸:' +'+e.extra,中招:' −'+e.loss,卸力:' 省 1',起手:' '+e.key,取消:' → '+e.key}[e.type]||'')
 }
 return {base,parse,hooks,scenes,run,row}
})()
if(typeof module!=='undefined')module.exports={TideFrame,BridgeKit}
const GateBoss=(()=>{
 const F=TideFrame,B=BridgeKit
 const defaults={style:'spark',difficulty:'even',hp:6,hull:48,limit:1440,dist:330}
 function options(raw={}){
  if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(k=>!Object.hasOwn(defaults,k)))throw Error('战斗参数无效')
  let o={...defaults,...raw}
  if(!['spark','plate'].includes(o.style)||!['study','even','rush'].includes(o.difficulty))throw Error('未知难度或流派')
  for(let [k,a,b] of [['hp',1,30],['hull',8,240],['limit',120,3600],['dist',220,500]])if(!Number.isInteger(o[k])||o[k]<a||o[k]>b)throw Error(k+' 参数越界')
  return o
 }
 const delays={study:15,even:0,rush:-10}
 function title(w){return w.break?'换潮':w.lock!=null?'追身锚':F.name[w.kind]}
 function plan(phase,i,p,t,mode='even'){
  let pattern=phase===1?'HSCOH':'SHCSH',kind=pattern[i%pattern.length],delta=delays[mode]
  let wind=kind==='H'?(phase===1?42:33):kind==='S'?(phase===1?50:38):kind==='C'?45:34
  if(kind==='H'||kind==='S')wind+=delta
  let w=F.wave(kind,t,wind,kind==='H'?37:kind==='S'?38:0)
  if(kind==='S'&&phase===2){w.lock=p;w.shape={...F.foe.S,r:[p-665-65,p-665+65]}}
  return {...w,phase,index:i}
 }
 function open(raw={}){
  let o=options(raw),g=F.init({hp:o.hp,boss:o.hull,dist:o.dist,chi:1,hooks:B.hooks({style:o.style})})
  return {o,g,phase:1,next:1,w:plan(1,0,g.p,0,o.difficulty),log:[],history:[],transitions:[],end:''}
 }
 function advance(b,input={}){
  if(b.end)return null
  const {o,g}=b,t=g.t
  const key=input.key||'',move=input.move||0
  if(!Number.isInteger(move)||Math.abs(move)>1||typeof key!=='string'||!/^[JKLI]?$/.test(key))throw Error('无效战斗输入')
  if(t===b.w.end){
   if(b.phase===1&&g.boss*2<=o.hull){
    b.phase=2;b.next=0;b.w={...F.wave('O',t,45,0),phase:2,index:-1,break:true}
   }else b.w=plan(b.phase,b.next++,g.p,t,o.difficulty)
  }
  if(t===b.w.from)b.transitions.push({t,kind:title(b.w),phase:b.phase,boss:g.boss,at:b.w.at,position:g.p})
  if(key||move)b.log.push([t,key,move])
  let z=F.frame(g,{key,move},b.w)
  if(!g.end&&g.t>=o.limit)g.end='涨潮'
  b.end=g.end
  z.end=g.end;z.phase=b.phase;z.left=o.limit-g.t
  b.history.push(z)
  return z
 }
 function run(raw={},decide=()=>({})){
  let b=open(raw)
  while(!b.end)advance(b,decide(b))
  return b
 }
 function exportRun(b){
  return {format:'gate-203-v1',o:b.o,log:b.log.map(a=>a.slice()),steps:b.g.t}
 }
 function replay(q){
  if(!q||q.format!=='gate-203-v1'||!Array.isArray(q.log)||q.log.length>3600||!Number.isInteger(q.steps)||q.steps<0||q.steps>3600)throw Error('检查潮门 203 文件版本、步数与输入表')
  let b=open(q.o),j=0
  for(let t=0;t<q.steps;t++){
   if(b.end)throw Error('终局后还有输入')
   let r=q.log[j],input={}
   if(r!=null&&!Array.isArray(r))throw Error('动作列格式')
   if(r&&r[0]===t){
    if(r.length!==3||typeof r[1]!=='string'||!Number.isInteger(r[2])||!r[1]&&!r[2])throw Error('输入三列')
    input={key:r[1],move:r[2]};j++
   }
   advance(b,input)
  }
  if(j!==q.log.length)throw Error('输入须按帧升序且一帧一条')
  return b
 }
 function coach(b){
  let {g,w,o}=b,t=g.t,r=t-w.from,left=w.at-t,d=g.q-g.p
  if(t===w.end)return {}
  let hit=w.kind==='H'||w.kind==='S'
  if(hit&&left===5)return {key:w.kind==='H'?'L':'I'}
  if(hit&&left<=6&&left>=-4)return {}
  if(g.key==='J'&&g.landed&&g.chi>=2&&t-g.start===9&&(!hit||left>=37||left<0&&w.end-t>=20))return {key:'K'}
  if(g.key!=='N'&&t-g.start<F.spec[g.key].len)return {}
  if(d>345)return {move:1}
  if(hit&&left>0&&left<23)return {}
  if(w.kind==='C')return g.chi>=2&&w.end-t>=18?{key:'K'}:{}
  if(w.end-t<=9)return {}
  if(g.chi>=2&&(o.style==='plate'||g.chi===3)&&(!hit||left>=37||left<0&&w.end-t>=22))return {key:'K'}
  return {key:'J'}
 }
 function stats(b){
  const H=b.history,num=k=>H.reduce((a,z)=>a+z.events.filter(e=>e.type===k).length,0)
  let first=H.find(z=>z.loss)
  return {steps:b.g.t,phase:b.phase,hp:b.g.hp,boss:b.g.boss,end:b.end||'暂停',blocks:num('架返'),attacks:num('中壳'),surges:num('导雷'),armor:num('重铸'),first:first?.t??-1}
 }
 return {defaults,options,title,plan,open,advance,run,exportRun,replay,coach,stats}
})()
if(typeof module!=='undefined')module.exports={GateBoss,TideFrame,BridgeKit}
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
const BridgeSeason=(()=>{
 const B=GateBoss,H=HarborCareer
 const levels={harbor:{title:'浅埠',difficulty:'study',hull:32},pier:{title:'正栈',difficulty:'even',hull:48},tide:{title:'急潮',difficulty:'rush',hull:64}}
 const tags={plank:'board',battle:'battle',claim:'credit'}
 function start(demo=false,skill='new'){
  if(!['old','new'].includes(skill)||typeof demo!=='boolean')throw Error('存档头信息不匹配')
  return {g:H.open(),demo,skill,log:[],rounds:0,pending:0,events:[],clock:0,finished:false,finishAt:0}
 }
 function turn(s,level){
  if(!Object.hasOwn(levels,level)||typeof level!=='string')throw Error('没有这个渡口')
  if(s.pending)throw Error('先领取上场奖励')
  if(s.g.wins>=100||s.rounds>=160)throw Error('本练习档达到场次上限')
  let p=H.power(s.g),l=levels[level],b=B.open({difficulty:l.difficulty,hull:l.hull,style:s.g.style,hp:p.hp,limit:p.limit})
  b.g.hooks=BridgeKit.hooks(p.kit);b.g.chi=p.chi;return b
 }
 function sample(s,level,policy=B.coach){
  let b=turn(s,level)
  while(!b.end)B.advance(b,policy(b))
  return {kind:'battle',level,steps:b.g.t,log:b.log}
 }
 function checkFight(s,q){
  if(!Number.isInteger(q.steps)||q.steps<1||q.steps>1560||!Array.isArray(q.log)||q.log.length>q.steps)throw Error('检查战斗步数与输入')
  let b=turn(s,q.level),j=0
  for(let t=0;t<q.steps;t++){
   if(b.end)throw Error('战斗过早结束')
   let r=q.log[j],input={}
   if(r!=null&&!Array.isArray(r))throw Error('输入不成行')
   if(r&&r[0]===t){
    if(r.length!==3||typeof r[1]!=='string'||!Number.isInteger(r[2])||!r[1]&&!r[2])throw Error('输入列有误')
    input.key=r[1];input.move=r[2];j++
   }
   B.advance(b,input)
  }
  if(j!==q.log.length||!b.end)throw Error('需要完整、按时间排序且已结束的战斗')
  return b
 }
 function emit(s,kind){
  s.events.push({id:'e'+s.events.length,u:s.demo?'demo':'local',run:'G'+s.rounds,day:0,t:s.clock++,arm:'A',skill:s.skill,kind})
 }
 function apply(s,q){
  if(!q||typeof q.kind!=='string'||s.log.length>=3000)throw Error('存档动作异常或已满')
  let k=q.kind,result={}
  if(k==='battle'){
   let b=checkFight(s,q);s.rounds++
   if(s.rounds===1)emit(s,'join')
   emit(s,'battle');s.clock+=Math.ceil(b.g.t/60)
   if(b.end==='破门'){s.pending=s.rounds;emit(s,'win')}
   s.log.push({kind:k,level:q.level,steps:q.steps,log:b.log})
   result={b,label:levels[q.level].title+' · '+b.end+' · '+q.steps+' 步'}
  }else{
   if(k==='win')throw Error('领取资格由战斗结果产生')
   if(k==='claim'){
    if(!s.pending||q.round!==s.pending)throw Error('没有该场的待领奖励')
    let z=H.act(s.g,'win')
    if(!z.ok)throw Error(z.error)
    s.pending=0;emit(s,'credit')
    s.log.push({kind:k,round:q.round})
    result.label='已领 6 票、6 钉、40 修习'
   }else{
    if(s.pending)throw Error('先核对并领取奖励')
    let z=H.act(s.g,k)
    if(!z.ok)throw Error(z.error)
    if(k==='plank'){emit(s,'board');if(s.g.v.boards===3){s.finished=true;s.finishAt=s.rounds}}
    s.log.push({kind:k});result.label=z.label
   }
  }
  if(H.balance(s.g).some(Boolean))throw Error('资产核对异常')
  return result
 }
 function pack(s){return {format:'gatework-v1',demo:s.demo,skill:s.skill,log:s.log}}
 function restore(d,n=d?.log?.length){
  if(!d||d.format!=='gatework-v1'||typeof d.demo!=='boolean'||!['new','old'].includes(d.skill)||!Array.isArray(d.log)||d.log.length>3000||!Number.isInteger(n)||n<0||n>d.log.length)throw Error('不是完整的修桥档')
  let s=start(d.demo,d.skill)
  for(let i=0;i<n;i++)apply(s,d.log[i])
  return s
 }
 function study(s){
  return {format:'pier-events-v1',until:0,plan:'observe',synthetic:s.demo,events:s.events}
 }
 function demo(){
  let s=start(true)
  for(let level of ['harbor','pier']){
   apply(s,sample(s,level));apply(s,{kind:'claim',round:s.pending})
   for(let k of level==='harbor'?['root','rod','plank','collect']:['plank','plank'])apply(s,{kind:k})
  }
  return s
 }
 return {levels,start,turn,sample,checkFight,apply,pack,restore,study,demo}
})()
if(typeof module!=='undefined')module.exports={TideFrame,GateBoss,BridgeKit,PierBook,HarborCareer,BridgeSeason}
