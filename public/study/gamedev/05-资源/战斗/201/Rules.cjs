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
const QuayImpact=(()=>{
 const F=TideFrame
 function take(push=0,scene='pair'){
  let hooks={after(g,w,send,z,hit,loss){
    if(z.k==='J'&&hit>0&&push){let x=g.q;g.q=Math.min(780,x+push);send('推壳',{from:x,to:g.q})}
  }}
  let s=({pair:['0J 5K','O',330],parry:['24L','H',330],trade:['24J','H',330],miss:['0K','O',420],heavy:['9K','O',330],bounce:['0J','C',330]})[scene]
  if(!s)throw Error('选择片段')
  return F.trace(s[0],{chi:scene==='pair'?1:2,dist:s[2],hooks,wave:F.wave(s[1],0,30,130)},88)
 }
 function accent(z){
  let effect=z.events.find(v=>['中壳','架返','弹刀','中招'].includes(v.type))
  if(!effect)return ''
  if(z.loss&&z.hit)return '换血'
  if(effect.type==='中壳')return z.k==='J'?'轻':'重'
  return effect.type
 }
 const heavy=c=>['重','换血','中招'].includes(c)
 function strip(history,o={}){
  let hold=o.hold??5,tail=o.slow??0,delay=o.delay??0
  let cues=[],rail=[],last=null
  for(let z of history){
   let kind=accent(z)
   if(kind){
    last={at:rail.length,t:z.t,kind,weight:heavy(kind)?1:kind==='架返'?.78:kind==='弹刀'?.38:.53}
    last.hold=heavy(kind)?hold:Math.floor(hold/2)
    last.sound=last.at+delay
    cues.push(last)
   }
   let freeze=kind?last.hold:0,repeat=last&&z.t>last.t&&z.t<=last.t+tail?1:0
   for(let i=0;i<=freeze+repeat;i++){
    rail.push({tick:rail.length,t:z.t,cue:last,age:last?rail.length-last.at:-1,mode:i===0?'新帧':freeze?'顿帧':'慢放'})
   }
  }
  return {rail,cues}
 }
 function at(strip,k){return strip.rail[F.clamp(k,0,strip.rail.length-1)]}
 function shape(item,hist,o){
  let {cue,age,t}=item,z=hist[t],h=cue&&hist[cue.t]
  if(!cue||age<0)return {title:'F '+t,footer:'动作 '+F.name[z.k]+'　·　'+F.name[z.e]}
  const life=Math.max(0,1-age/11),v=cue.weight,
  shake=(o.shake??5)*life**2*v,
  follow=Math.max(0,age-cue.hold),recoil=(o.recoil??15)*v*Math.sin(Math.min(1,follow/12)*Math.PI)*(1-follow/18)
  let target=h.hit>0&&cue.kind!=='架返'
  let source=h.loss>0||cue.kind==='架返'
  return {p:z.p-(h.loss?recoil:0),q:z.q+(target?recoil:0),ex:shake*Math.cos(age*2.6),ey:shake*.63*Math.sin(age*2.86),
   spark:o.sparks&&age<9?life*v:0,
   sx:source?h.p+20:h.q-76,sy:source?309:277,
   title:'F '+z.t+'　'+item.mode,footer:F.name[z.k]+' · '+(age<13?cue.kind:'—')+'　　壳 '+z.boss+'　体力 '+z.hp}
 }
 // 瞬态拟音，短噪声通过两个衰减时间不同的滤波器。没有乐曲或采样。
 function burst(kind,n=48000){
  const weight=heavy(kind)?1:kind==='架返'?.75:.46,dur=.055+.115*weight
  let a=new Float32Array(Math.floor(n*dur)),x=119,l=0,r=0
  for(let j=0;j<a.length;j++){
   x=(Math.imul(x,1664525)+1013904223)>>>0
   let z=x/2147483648-1,t=j/n;l+=(z-l)*Math.min(1,2200/n);r+=(l-r)*Math.min(1,1400/n)
   let click=z*(kind==='弹刀'||kind==='架返'?.45:.25)*Math.exp(-t*180)
   let thud=(l*1.4+r*2.8)*weight*Math.exp(-t*(heavy(kind)?34:63))
   a[j]=.48*Math.tanh(click+thud)*Math.min(1,t*2900)
  }
  return a
 }
 function player(){
  let audio,nodes=[]
  function stop(){for(let n of nodes)try{n.stop()}catch{}nodes=[]}
  async function arm(){if(!audio)audio=new AudioContext();await audio.resume();return audio.state}
  function cue(which,sec=0){
   if(!audio||audio.state!=='running')return false
   const p=burst(which,audio.sampleRate),b=audio.createBuffer(1,p.length,audio.sampleRate),s=audio.createBufferSource()
   b.getChannelData(0).set(p);s.buffer=b;s.connect(audio.destination);nodes.push(s);s.onended=()=>{nodes=nodes.filter(n=>n!==s)};s.start(audio.currentTime+Math.max(0,sec));return true
  }
  return {arm,cue,stop}
 }
 return {take,accent,heavy,strip,at,shape,burst,player}
})()
if(typeof module!=='undefined')module.exports={TideFrame,QuayImpact}
