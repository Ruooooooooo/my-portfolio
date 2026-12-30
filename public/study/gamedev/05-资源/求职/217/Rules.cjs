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
const TwinTell=(()=>{
 const F=TideFrame
 const presets=[['同一闪','37I',46,35],['压掉共解','37I',50,35],['放早信号','37L 55K',50,23],['保命退出','24-35<',50,23],['擦肩还手','43I 65J',50,23],['偷一下','15J 36L 54K',50,23],['枪尖共解','0J 18-29< 30K',50,23],['延钩审查','0J 18-29< 30K',50,23,380]]
 function wave(kind,at,reach=365){
  if(!Number.isInteger(reach)||reach<365||reach>385)throw Error('检查钩长')
  let w=F.wave(kind,0,kind==='H'?42:at,60)
  if(kind==='H')w.shape={...F.foe.H,r:[-reach,-56]}
  return w
 }
 function fight(kind,at,cmd,reach=365){
  if(!['H','S'].includes(kind)||!Number.isInteger(at)||at<43||at>66)throw Error('检查两招与落锚帧')
  let w=wave(kind,at,reach)
  const h=F.trace(cmd,{wave:w,hp:6,boss:48,chi:1,hooks:BridgeKit.hooks({style:'plate'})},96)
  let z=h.at(-1)
  return {h,safe:z.hp===6,loss:6-z.hp,hit:48-z.boss,chi:z.chi,first:h.find(r=>r.loss)?.t??-1,parry:h.some(r=>r.events.some(e=>e.type==='架返')),p:z.p}
 }
 function duo(at,cmd,reach=365){return ['H','S'].map(k=>fight(k,at,cmd,reach))}
 function scan(at){
  let out={LH:[],IH:[],LS:[],IS:[],double:[]}
  for(let t=0;t<=66;t++)for(let k of ['L','I']){
   let [a,b]=duo(at,t+k)
   if(a.safe)out[k+'H'].push(t)
   if(b.safe)out[k+'S'].push(t)
   if(a.safe&&b.safe)out.double.push(t+k)
  }
  return out
 }
 function check(at,cue,delay){
  let s=scan(at)
  let live=v=>v.filter(t=>t>=cue+delay)
  return {...s,readH:live(s.LH),readS:live(s.IS)}
 }
 return {wave,fight,duo,scan,check,presets}
})()
if(typeof module!=='undefined')module.exports=TwinTell
