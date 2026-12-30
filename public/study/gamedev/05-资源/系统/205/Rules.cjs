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
 const t=g.t,o=g.o,events=[],e=w.kind,E=foe[e],hooks=g.hooks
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
const RosterTest=(()=>{
 function tryKit(g,kind='full'){
  let p=HarborCareer.power(g),F=TideFrame
  let link=kind==='full',seq=link?'0J 18J 36J 45K':'24L 42K'
  let h=F.trace(seq,{hooks:BridgeKit.hooks(p.kit),wave:F.wave(link?'O':'H',0,30,90),boss:50,hp:p.hp,chi:p.chi})
  return {seq,total:50-h.at(-1).boss,events:h.filter(z=>z.hit).map(z=>({t:z.t,hit:z.hit,why:z.events.map(BridgeKit.row)}))}
 }
 return {tryKit}
})()
if(typeof module!=='undefined')module.exports={HarborCareer,RosterTest}
const progressions={
 start:[],pier:'win root plank collect plank win plank'.split(' '),
 gear:'win root rod plank collect win plank plank'.split(' '),
 storm:'win root plank collect plank win plank rod win spark win win win storm'.split(' '),
 plate:'switch win root vest plank collect win plank plank win plate win win win reserve'.split(' '),
 guide:'win root plank collect plank win plank rod win spark win win win storm win win win win guide'.split(' ')
}
if(typeof module!=='undefined')module.exports={HarborCareer,RosterTest,progressions}
