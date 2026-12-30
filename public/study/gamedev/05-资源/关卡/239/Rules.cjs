const OneSpan=(()=>{
const names=['动作 · 拆钳','潜行 · 借暗','射击 · 鸣锣','平台 · 踏空','解谜 · 倒水']
const aims=[
'引铜蟹出钳，避开砸落，在它收钳时靠近用 J 挑断锁。K 可闪身。随后到东亭。',
'灯灭时过桥。最后 45 格裸板会响，按住 K 轻走。J 掷一次墨丸，遮灯十二拍。',
'走到射位，W/S 调高度，J 发纸箭。锣在上下移动。红线扫过时退到 310 或按住 K 躲，命中后跑到东亭。',
'跑到岸边，轻按 J 跳一次。起跳后继续走，脚底的白点要落在实地。试一试晚按两拍。',
'在左岸按 K 拿簪，找两只轮。J 转轮，涨水走浮桥、退水走石梁。要是门不开，看看哪一半路还没换。']
const cap=900,cl=(n,a,b)=>Math.max(a,Math.min(b,n)),end=890
function start(m=0,span=150,ext=0){
 if(!(Number.isInteger(m)&&m>=0&&m<5&&[120,150,180,210,240].includes(span)&&[0,30,60].includes(ext)))throw Error('关型或尺寸无效')
 const l=360+ext,r=360+span
 return {m,span,ext,l,r,mid:(l+r)/2,x:90,h:0,face:1,t:0,bits:[],events:[],over:'',win:false,open:false,
 strike:-1,roll:-500,cut:-500,hooks:0,parried:0,
 alarm:0,peak:0,noisy:0,lit:0,ink:-1000,
 arrows:[],aim:190,shot:-1000,ammo:3,
 flying:0,air:0,land:null,pin:false,water:0,flips:0}
}
function add(z,label){z.events.push({tick:z.t,x:z.x,label})}
function finish(z,s,win=false){z.over=s;z.win=win;add(z,s)}
const gong=t=>130+3*Math.min(t%80,80-t%80),beam=t=>t%75===71,lit=(z,t)=>t%60<24&&t-z.ink>=12
function walk(z,d,v=5,a=70,b=905){z.x=cl(z.x+v*d,a,b)}
function step(z,c=0){
 if(z.over)return z
 if(!Number.isInteger(c)||c<0||c>63)throw Error('输入超出六键范围')
 const prev=z.bits.at(-1)||0,t=z.t,d=+(!!(c&2))-(!!(c&1)),j=!!(c&4)&&!(prev&4),k=!!(c&8),roll=k&&!(prev&8),dy=+(!!(c&32))-(!!(c&16))
 z.bits.push(c)
 if(d)z.face=d
 if(z.open)walk(z,d)
 else if(z.m===0){
  if(roll&&t-z.roll>=24&&t-z.cut>=10){z.roll=t;add(z,'闪身')}
  let ev=t-z.roll<6
  walk(z,d,ev?10:5,70,z.r-45)
  if(z.strike<0&&z.x>=z.l){z.strike=t+18;add(z,'举钳')}
  let dt=t-z.strike
  if(z.strike>=0&&dt===0){
    z.hooks++
    if(z.r-z.x>110)add(z,'砸空')
    else if(ev){z.parried++;add(z,'闪过')}
    else finish(z,'被钳击中')
  }
  if(!z.over&&j&&t-z.cut>=10&&t-z.roll>=9){
    z.cut=t
    if(z.strike>=0&&dt>=0&&dt<22&&z.r-z.x<=65){z.open=true;add(z,'挑断铜锁')}
    else add(z,'挑空')
  }
  if(z.strike>=0&&dt>=21&&!z.open){z.strike=-1;add(z,'收好钳')}
 }else if(z.m===1){
  if(j&&z.ink<0){z.ink=t;add(z,'墨丸遮光')}
  walk(z,d,k?3:5)
  const seen=z.x>z.l&&z.x<z.r&&lit(z,t),heard=z.x>z.r-45&&z.x<z.r&&d&&!k
  z.lit+=+seen;z.noisy+=+!!heard
  z.alarm=Math.max(0,z.alarm+(seen||heard?(seen?2:0)+(heard?1:0):-1))
  z.peak=Math.max(z.alarm,z.peak)
  if(z.alarm>=8)finish(z,'惊动巡灯')
  else if(z.x>=z.r){z.open=true;add(z,'入东棚')}
 }else if(z.m===2){
  walk(z,d,5,70,z.l)
  z.aim=cl(z.aim+dy*3,112,268)
  if(j&&!k&&t-z.shot>=15&&z.ammo){
   z.shot=t;z.ammo--;z.arrows.push({x:z.x,y:z.aim,from:t});add(z,'放箭 y='+z.aim)
  }
  if(beam(t)&&z.x>310&&!k)finish(z,'被墨线扫中')
  if(!z.over){
   for(let a of z.arrows){
    a.x+=15
    if(a.x>=z.r){
     let e=a.y-gong(t)
     add(z,'箭到　差 '+e+' 格')
     if(Math.abs(e)<=10){z.open=true;add(z,'鸣锣开道');break}
    }
   }
   z.arrows=z.arrows.filter(a=>a.x<z.r&&!z.open)
   if(!z.open&&!z.ammo&&!z.arrows.length)finish(z,'纸箭用完')
  }
 }else if(z.m===3){
   if(j&&!z.flying&&z.air<=2){z.flying=1;add(z,'起跳 x='+z.x)}
   walk(z,d)
   let gap=z.x>z.l&&z.x<z.r
   if(z.flying){
    let n=z.flying++
    z.h=.35*n*(36-n)
    if(n===36){
      z.flying=0;z.air=0;z.land=z.x;add(z,'落脚 x='+z.x)
      if(gap)finish(z,'落脚点在水里')
      else if(z.x>=z.r)z.open=true
    }
   }else if(gap){z.air++;z.h=-z.air*1.8;if(z.air>2)finish(z,'走出边沿')}
   else{z.air=0;z.h=0}
 }else{
   if(j){
    if(Math.abs(z.x-(z.l-20))<=20){z.water^=1;z.flips++;add(z,z.water?'西轮升水':'西轮降水')}
    else if(Math.abs(z.x-z.mid)<=15){
      if(z.pin){z.water^=1;z.flips++;add(z,z.water?'中轮升水':'中轮降水')}
      else add(z,'轮孔里缺一枚簪')
    }else add(z,'没有够着轮')
   }
   let min=70,max=905
   if(z.x<=z.l&&!z.water)max=z.l
   if(z.x>z.l&&!z.water)min=z.mid-15
   if(z.water)max=z.mid+15
   walk(z,d,5,min,max)
   if(k&&Math.abs(z.x-228)<=12&&!z.pin){z.pin=true;add(z,'收簪')}
   if(z.x>=z.r&&!z.water){z.open=true;add(z,'踏上东岸')}
 }
 if(!z.over&&z.x>=end)finish(z,'抵达东亭',true)
 z.t++
 if(!z.over&&z.t===cap)finish(z,'三十秒收摊')
 return z
}
function run(m,span,ext,keys=[]){
 let z=start(m,span,ext)
 for(let c of keys){if(z.over)break;step(z,c)}
 return z
}
function data(z){return {format:'span/1',m:z.m,span:z.span,ext:z.ext,keys:z.bits.slice()}}
function read(a){
 if(!a||a.format!=='span/1'||!Array.isArray(a.keys)||a.keys.length>cap||!['m','span','ext'].every(k=>Number.isInteger(a[k])))throw Error('请用 span/1 记录')
 let z=run(a.m,a.span,a.ext,a.keys)
 if(z.t!==a.keys.length)throw Error('结局之后还有动作')
 return z
}
function practice(m,span,ext,variant=0){
 let z=start(m,span,ext)
 while(!z.over&&z.t<325){
   let {x,t,l,r,strike,mid}=z, c=2
   if(!z.open&&variant!==1){
    if(m===0){
     if(strike>=0&&t===strike-2&&variant!==2)c+=8
     if(strike>=0&&t===strike+10)c+=4
    }else if(m===1){
     if(x===l&&t%60!==(r-l>=240&&variant===0?21:24))c=0
     if(x===l-5&&t%60===23)c=2
     if(x>=r-45)c|=8
     if(x>l&&t%60===0&&variant!==2)c|=4
    }else if(m===2){
     if(x===l){
       let flight=Math.ceil((r-x)/15),desired=gong(t+(variant===2?0:flight-1))
       c=0
       if(beam(t))c|=8
       else if(z.aim===desired&&t-z.shot>=15)c|=4
     }
    }else if(m===3){
      if(x===l+(variant===2?10:0))c|=4
    }else{
      if(x===220&&variant!==2)c|=8
      if(x===l-20||x===mid)c|=4
    }
   }
   step(z,c)
 }
 return z
}
return {start,step,run,practice,data,read,names,aims,end,cap,gong,beam,lit}
})()
if(typeof module!=='undefined')module.exports=OneSpan
