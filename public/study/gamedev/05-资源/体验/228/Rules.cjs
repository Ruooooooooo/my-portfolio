// 飞简。从 F0 到每一步末端按 60 Hz 记状态。在 F0 收到操作，首先影响 F1。
const PaperAir=(()=>{
 const labels={hold:'按住牵线',pulse:'一拍借力',aim:'点选高度'}
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),u=(v)=>clamp(v,-1,1)
 const field=(g,w=[],a=48,name='试飞')=>({g:g.map(([x,y,alt,flag],i)=>({x,y,alt,flag,i})),w,a,name})
 const trial=field([[525,146],[957,320],[1389,128],[1821,302]],[[660,870,-.125],[1077,1293,.096]],48,'四封试投')
 function fresh(o={},road=trial){
   let cfg={mode:'hold',pan:245,wind:1,gain:1,smooth:.15,style:'open',...o}
   if(!Object.hasOwn(labels,cfg.mode)||![cfg.pan,cfg.gain,cfg.smooth,cfg.wind].every(Number.isFinite)||cfg.pan<140||cfg.pan>600||cfg.gain<.5||cfg.gain>2||cfg.smooth<.02||cfg.smooth>.4||cfg.wind<0||cfg.wind>2)throw Error('控制参数越界')
   return {cfg,road,x:132,y:240,v:0,f:0,dir:0,goal:240,pulse:0,edges:[],stamps:[],trail:[[132,240,0,0,0,0]],clampN:0,done:false}
 }
 function key(z,input){
   if(z.done)return false
   if(!Number.isInteger(input))throw Error('输入须整格')
   let m=z.cfg.mode
   if(![-1,0,1].includes(input)){
    if(m!=='aim'||input<52||input>404)throw Error('目标越界')
    if(z.goal===input)return false
    z.goal=input
   }else{
    if(input===z.dir)return false
    z.dir=input
    if(m==='aim')z.goal=clamp(z.goal+input*54,52,404)
    if(m==='pulse'&&input)z.pulse=input
   }
   z.edges.push([z.f,input])
   return true
 }
 function air(z){
   return z.road.w.reduce((a,[j,k,v])=>a+(z.x>=j&&z.x<k?v*z.cfg.wind:0),0)
 }
 function step(z){
   if(z.done)return false
   let {mode:m,smooth:r,gain:g}=z.cfg,t=air(z),dir=z.dir
   let v=z.v
   if(m==='hold')v+=r*(4*g*dir-v)
   if(m==='pulse')v=z.pulse?5.4*z.pulse*g:v*.95
   if(m==='aim')v+=r*(clamp(.072*(z.goal-z.y),-4*g,4*g)-v)
   v=clamp(v+t,-8,8)
   z.v=v;z.x+=3;z.f++;z.y+=v
   if(z.y<52||z.y>404){z.y=clamp(z.y,52,404);z.v=0;z.clampN++}
   z.trail.push([z.x,z.y,z.v,dir,t,z.goal]);z.pulse=0
   let h=z.road.g[z.stamps.length]
   if(h&&h.x<=z.x){
    let dy=z.y-h.y,hit=Math.abs(dy)<=z.road.a,wrong=!hit&&h.alt!==undefined&&Math.abs(z.y-h.alt)<=z.road.a
    z.stamps.push({i:h.i,f:z.f,y:z.y,dy,hit,wrong,close:Math.abs(dy)<=z.road.a*.36})
   }
   if(z.x>=z.road.g.at(-1).x+135)z.done=true
   return true
 }
 function advance(z,count=1){for(let k=0;k<count&&step(z);k++);return z}
 function stats(z){
  let arr=z.stamps
  return {f:z.f,hits:arr.filter(a=>a.hit).length,wrong:arr.filter(a=>a.wrong).length,center:arr.filter(a=>a.close).length,gates:arr.length,mean:arr.length?arr.reduce((v,h)=>v+Math.abs(h.dy),0)/arr.length:null,cmd:z.edges.filter(a=>a[1]!==0).length,bump:z.clampN}
 }
 function pack(z){return {format:'wind-run/1',cfg:{...z.cfg},course:z.road.name,f:z.f,edges:z.edges.map(p=>p.slice())}}
 function replay(rec,road=trial,change={}){
  let d=typeof rec==='string'?JSON.parse(rec):rec
  if(!d||d.format!=='wind-run/1'||d.course!==road.name||!Number.isInteger(d.f)||d.f<0||d.f>2000||!Array.isArray(d.edges)||d.edges.length>10000||!d.cfg)throw Error('航线或记录格式不符')
  let z=fresh({...d.cfg,...change},road)
  for(let pair of d.edges){
   if(!Array.isArray(pair)||pair.length!==2||!Number.isInteger(pair[0])||pair[0]<z.f||pair[0]>d.f)throw Error('输入先后有误')
   advance(z,pair[0]-z.f)
   if(!key(z,pair[1]))throw Error('重复或无效的边沿')
  }
  advance(z,d.f-z.f)
  if(z.f!==d.f)throw Error('终点越界')
  return z
 }
 function back(z){return Math.max(0,z.x-z.cfg.pan)}
 function window(z,h){
  return [Math.max(0,Math.ceil((h.x+z.cfg.pan-1000-132)/3)),Math.ceil((h.x-132)/3)]
 }
 function clone(z,f){return replay({...pack(z),f,edges:z.edges.filter(a=>a[0]<=f)},z.road)}
 return {labels,field,trial,clamp,fresh,step,advance,key,stats,pack,replay,air,back,window,clone}
})()
if(typeof module!=='undefined')module.exports=PaperAir
const LetterSigns=(()=>{
 const H=PaperAir,styles={card:'左角提示',lamp:'驿灯',relay:'边缘接力'}
 function upper(n){return (n>>2)===(n&1)}
 const defaultBits=[5,6,2,3]
 function twin(bits=defaultBits,name='两层风驿',wx=H.trial.w){
  return H.field(H.trial.g.map(({x},i)=>[x,upper(bits[i])?128:320,upper(bits[i])?320:128,bits[i]]),wx,48,name)
 }
 function box(f,pan,h){return h.x-Math.max(0,132+3*f-pan)}
 function type(style,x,end,guard=54){
   if(style==='card')return 'card'
   return x+guard<=end?'lamp':style==='relay'?'relay':'hidden'
 }
 function eta(f,h){return Math.ceil((h.x-132)/3)-f}
 function visible(road,i,pan,w,style){
   let h=road.g[i],on=i?Math.ceil((road.g[i-1].x-132)/3):0,cut=eta(0,h)
   let f=on
   while(f<cut&&type(style,box(f,pan,h),1000-w)==='hidden')f++
   return {on,cut,first:f,lead:cut-f}
 }
 // 诊断桩。已在 F275 交第二封，令横风为零，纸鸢 y=320，旧速度为零。
 function probe({style='lamp',pan=525,w=300,reaction=0,override}={}){
   let road=twin(defaultBits,'定点试验',[]),cfg={pan,wind:0,style,w}
   let z=H.fresh(cfg,road)
   H.advance(z,275)
   z.y=320;z.v=0;z.trail[z.f]=[z.x,z.y,0,0,0,0]
   for(let i=0;i<2;i++){let r=z.stamps[i];r.y=road.g[i].y;r.dy=0;r.hit=r.close=true}
   let times=visible(road,2,pan,w,style)
   let ask=override??Math.min(419,times.first+reaction)
   for(let f=275;f<419;f++){
    if(f===ask)H.key(z,-1)
    if(f===ask+48)H.key(z,0)
    H.step(z)
   }
   return {z,times,ask,final:z.stamps[2]}
 }
 function bound(){
   let r=H.fresh({wind:0})
   r.y=320
   H.key(r,-1)
   while(r.f<144&&r.y>176)H.step(r)
   return {n:r.f,last:419-r.f,at:r.y}
 }
 function rgb(hex){
   let a=hex.match(/[0-9a-f]{2}/ig).map(h=>parseInt(h,16)/255).map(v=>v>.04045?((v+.055)/1.055)**2.4:v/12.92)
   return .2126*a[0]+.7152*a[1]+.0722*a[2]
 }
 function ratio(a,b){let q=[rgb(a),rgb(b)].sort((a,b)=>a-b);return (q[1]+.05)/(q[0]+.05)}
 return {upper,twin,styles,defaultBits,type,box,eta,visible,probe,bound,rgb,ratio}
})()
if(typeof module!=='undefined')module.exports=LetterSigns
