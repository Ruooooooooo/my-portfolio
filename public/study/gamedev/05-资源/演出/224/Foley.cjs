// Nonmusical procedural foley. Fixed seed. Samples are in stereo at 48 kHz.
const DockFoley=(()=>{
 const rate=48000,per=2000
 const notes=[
 ['wood',32,.81,-.4,'旧桩受力'],
 ['spray',80,1.34,.4,'船首水花'],
 ['wood',135,.62,.42,'船帮触水'],
 ['gear',165,.36,.35,'颈轴轻响'],
 ['gear',272,.34,-.45,'抬头'],
 ['wood',390,.32,-.22,'木座晃动'],
 ['gear',466,.5,-.51,'低头'],
 ['lock',511,.68,-.15,'左端扣住'],
 ['wood',526,.45,-.27,'灯脚离座'],
 ['air',679,1.47,.1,'风起'],
 ['wood',724,.45,-.47,'灯架被吹'],
 ['spray',739,1.18,.5,'浪过船底'],
 ['air',826,.62,-.49,'翼片展开'],
 ['gear',856,.64,-.51,'翼轴抵住'],
 ['flame',881,1.31,-.26,'火苗回起'],
 ['gear',1039,.38,.3,'伸颈'],
 ['lock',1152,1,.11,'右端扣住'],
 ['gear',1205,.5,-.19,'左端松开'],
 ['wood',1274,.57,.42,'收灯'],
 ['spray',1308,1.21,.64,'离岸'],
 ['gear',1347,.29,-.52,'挥翼'],
 ['spray',1386,.74,.81,'远去']
 ]
 const bound=x=>Math.min(1,Math.max(0,x)),ease=(t,a,b)=>{let x=bound((t-a)/(b-a));return x*x*(3-2*x)}
 function random(seed){
  return ()=>{seed=Math.imul(seed,1664525)+1013904223|0;return seed/2147483648}
 }
 function sea(n0,n,L,R,weather){
  // 短窗口从更早几秒预热滤波器。初值差只在极短的起始段出现。
  let lo=0,mid=0,high=0,br=0,b=0,ss=0,rr=0,slow=0
  let noise=random(12021)
  let k=0,start=Math.max(0,n0-rate)
  for(;k<start;k++){noise();noise()}
  for(let i=start;i<n0+n;i++){
    let a=noise(),c=noise()
    lo+=.023*(a-lo);mid+=.12*(a-mid);br+=.007*(a-br)
    b+=.024*(c-b);high+=.21*(c-high);ss+=.07*(c-ss);slow+=.002*(c-slow)
    let t=i/rate,storm=ease(t,27.17,30.5)*(1-ease(t,36.2,41.66))
    let tide=.49+.29*Math.sin(1.25*t+.177*Math.sin(t*3.53))+.13*Math.sin(2.26*t+.42)
    let base=weather*(.027+.021*tide),wind=weather*(.179+.065*Math.sin(t*4.3)+.023*Math.sin(t*11.2))*storm
    let surge=(mid-lo)*.38*(.36+tide)+lo+br*.75,other=(high-b)*.17+ss*.61+b
    if(i>=n0){
      L[i-n0]+=(surge*.92+other*.22)*base+(lo*1.55+br*1.6+mid*.16+slow)*wind
      R[i-n0]+=(surge*.49+other*.73)*base+(lo*1.16+b*.54+br*1.36+ss*.15+slow*1.2)*wind
    }
  }
 }
 function hit(arr,start,n0,force,pan,type,key){
   let [L,R]=arr,l=L.length,g=Math.sqrt(.5-.5*pan)*force,h=Math.sqrt(.5+.5*pan)*force
   let sigma=random(193*key+97801),t0=0,t1=0,t2=0,dry=0,rub=0,wave=0
   let dur=type==='spray'?1.88:type==='air'?1.45:type==='gear'?.43:type==='wood'?.52:.68
   if(start>=n0+l||start+rate*dur<n0)return
   for(let i=0;i<rate*dur;i++){
    let t=i/rate,a=sigma()
    t0+=.051*(a-t0);t1+=.36*(a-t1);t2+=.012*(a-t2);dry+=.65*(a-dry);rub+=.16*(a-rub)
    let y=0,tap=t-.039
    if(type==='lock'){
     let transient=(dry-t1)*.73+t1*.64
     y=(transient+.183*Math.sin(16382*t+.2)*Math.exp(-40*t))*Math.exp(-t*273)
     y+=.29*Math.sin(4044*t+.08)*Math.exp(-t*52)+.16*Math.sin(9621*t+.23)*Math.exp(-t*41)
     if(tap>=0)y+=.57*(t1+.41*Math.sin(3032*tap))*Math.exp(-tap*131)
    }else if(type==='wood'){
     y=(.39*Math.sin(986*t)+.18*Math.sin(2761*t)+.43*t1)*Math.exp(-t*34)
     y+=(t0+rub*.17)*Math.exp(-t*11)*.58
    }else if(type==='gear'){
     let r=(t1-t0)*(.26+.16*Math.sin(234*t+42*Math.sin(t*4)))
     y=(r+.276*dry)*Math.exp(-t*20)+.27*(rub-t0)*Math.sin(541*t)*Math.exp(-t*10)
     if(t>.093)y+=.24*t1*Math.exp(-(t-.093)*112)
    }else if(type==='air'){
     y=(1.56*t2+.71*t0+.12*rub)*Math.pow(Math.sin(t/dur*Math.PI),2)
    }else if(type==='flame'){
     y=(rub*.34+.52*t0+dry*.086)*ease(t,0,.082)*Math.exp(-t*6)
    }else{
     let gate=(.74+.16*Math.sin(26*t+Math.sin(t*18))+.12*Math.sin(14*t))
     y=(t2+t0*.69+.19*t1)*gate*ease(t,0,.169)*Math.exp(-t*1.97)
     if(i%733===0)wave=Math.max(0,sigma()-.58)*.87
     y+=wave*t1*Math.exp(-t*1.7);wave*=.987
    }
    let j=i+start-n0;if(j>=0&&j<l){L[j]+=g*y;R[j]+=h*y}
   }
 }
 function mix(from=0,to=1440,opt={}){
  if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<=from||to>1440)throw Error('声音区间不正确')
  let n0=from*per,n=(to-from)*per,a=[new Float32Array(n),new Float32Array(n)]
  let o={weather:1,body:1,lock:1,delay:0,saved:true,...opt}
  if(o.weather)sea(n0,n,a[0],a[1],o.weather)
  for(let [type,f,size,p] of notes){
   if(!o.saved&&f>=881)continue
   let v=type==='lock'?o.lock:['air','spray'].includes(type)?o.weather:o.body
   if(v)hit(a,Math.round((f+(type==='lock'?o.delay:0))*per),n0,v*size,p,type,f)
  }
  if(!o.saved&&o.body)hit(a,46*rate,n0,.54*o.body,-.26,'wood',779)
  let peak=0,sq=0
  for(let j=0;j<n;j++){
   let fade=Math.min(1,(j+n0)/4608,(rate*60-n0-j)/8600)
   for(let v of a){
    v[j]=.89*Math.tanh(v[j]*1.25)*fade
    peak=Math.max(peak,Math.abs(v[j]));sq+=v[j]*v[j]
   }
  }
  return {rate,from,to,L:a[0],R:a[1],peak,rms:Math.sqrt(sq/(n*2))}
 }
 function pcm(m){
  let n=m.L.length,v=new DataView(new ArrayBuffer(44+n*4)),p=0
  const w=s=>{for(let c of s)v.setUint8(p++,c.charCodeAt(0))}
  const x=q=>{v.setUint32(p,q,true);p+=4},s=q=>{v.setUint16(p,q,true);p+=2}
  w('RIFF');x(n*4+36);w('WAVEfmt ');x(16);s(1);s(2);x(rate);x(rate*4);s(4);s(16);w('data');x(n*4)
  for(let i=0;i<n;i++){s(Math.round(32767*m.L[i]));s(Math.round(32767*m.R[i]))}
  return v.buffer
 }
 return {rate,per,notes,mix,pcm}
})()
if(typeof module!=='undefined')module.exports=DockFoley
