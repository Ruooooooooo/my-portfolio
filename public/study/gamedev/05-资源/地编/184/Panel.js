const el=id=>document.getElementById(id)
const cv=el('view'),message=s=>el('msg').textContent=s
const names=['地基','屋墙','栈桥','灯塔','货物','故事','地景','植物']
const keys=Object.keys(Quay.defaults).filter(k=>k!=='stage')
const values=[['density','雾系数',0,.15,.001],['ev','曝光补偿',-3,3,.01],['lamp','塔灯',0,6,.01],['shop','店灯',0,4,.01],['fov','垂直视场',35,95,1],['eye','步行眼高',.9,2.2,.01]]
let scene=null,camera=Quay.shots[0].slice(1),at=0,onRoute=true,token=null,driver=null,frame=null,counter=0,pin=null
const rates=['午后','黄昏','夜间','雾天']
function snapshot(){
 let d={book:184,camera:camera.slice(),at,onRoute,route:+el('road').value}
 for(let k of [...keys,'shadow','reflect'])d[k]=el(k).checked
 for(let k of ['stage','debug','sky',...values.map(v=>v[0])])d[k]=+el(k).value
 return d
}
function valid(d){
 if(!d||d.book!==184||!Array.isArray(d.camera)||d.camera.length!==5||!d.camera.every(Number.isFinite))return false
 let [x,y,z,a,b]=d.camera
 if(Math.abs(x)>45||Math.abs(z)>50||y<.5||y>30||Math.abs(a)>360||Math.abs(b)>85||!Number.isInteger(d.at)||d.at< -1||d.at>=Quay.shots.length||!Number.isInteger(d.route)||d.route<0||d.route>100)return false
 for(let k of [...keys,'shadow','reflect','onRoute'])if(typeof d[k]!=='boolean')return false
 for(let [k,m] of [['stage',3],['debug',5],['sky',3]])if(!Number.isInteger(d[k])||d[k]<0||d[k]>m)return false
 for(let [k,l,a,b,t] of values)if(!Number.isFinite(d[k])||d[k]<a||d[k]>b||Math.abs((d[k]-a)/t-Math.round((d[k]-a)/t))>1e-5)return false
 return true
}
function schedule(){
 if(frame===null)frame=requestAnimationFrame(()=>{frame=null;draw()})
}
function apply(d){
 if(!valid(d))throw Error('请输入完整的旧埠机位单。')
 for(let k of [...keys,'shadow','reflect'])el(k).checked=d[k]
 for(let k of ['stage','debug','sky',...values.map(v=>v[0])])el(k).value=d[k]
 camera=d.camera.slice();at=d.at;onRoute=d.onRoute;el('road').value=d.route
 schedule()
}
function draw(){
 if(frame!==null){cancelAnimationFrame(frame);frame=null}
 el('readout').textContent='按当前完整画面计算。读数为显示值，周边取距离窗内像素 3 至 9 像素的方形环带。'
 let v=snapshot(),preset={...QuayAtmos[v.sky],...v,sky:QuayAtmos[v.sky].sky}
 let geometry=Object.fromEntries([...keys,'stage'].map(k=>[k,v[k]])),hash=JSON.stringify(geometry)
 if(token!==hash){scene=Quay.make(geometry);token=hash}
 let calls=driver.render(scene,camera,preset),numbers=driver.sample()
 let free=camera[1]>4||Quay.valid(scene,camera[0],camera[2])
 el('legend').hidden=v.debug!==2;el('step').textContent=onRoute?el('road').value+'%':'自由机位'
 for(let [k] of values)el(k+'N').textContent=el(k).value
 el('eye').disabled=camera[1]>4
 for(let [i,btn] of [...el('shots').children].entries())btn.setAttribute('aria-pressed',at===i)
 let q=camera.map(x=>x.toFixed(2))
 message((free?'':'机位进入占用区，切回院心后用步行验证。　')+'眼 ('+q.slice(0,3).join('，')+') m　转向 '+q[3]+'°　俯仰 '+q[4]+'°'+(v.stage<2?'　货物和来船在后两阶段显示。':''))
 el('stats').textContent='场景 '+scene.count.toLocaleString()+' 个三角形　·　'+calls.passes+' 遍，提交 '+calls.calls+' 次，共 '+calls.triangles.toLocaleString()+' 个三角形　·　显示均值 '+numbers.mean.toFixed(1)+'　·　亮部 '+numbers.bright+' 像素　·　1152 × 648'
 counter++
 return numbers
}
function choose(i){
 at=i;camera=Quay.shots[i].slice(1)
 if(i<8)el('eye').value=camera[1]
 onRoute=i===0;if(onRoute)el('road').value=0
 schedule()
}
function route(){
 camera=Quay.path(+el('road').value*.01)
 el('eye').value=+camera[1].toFixed(2);camera[1]=+el('eye').value
 at=-1;onRoute=true;schedule()
}
function turn(a,b){
 camera[3]=((camera[3]+a+5400+180)%360)-180
 camera[4]=Math.min(83,Math.max(-83,camera[4]+b));at=-1;onRoute=false;schedule()
}
function move(key){
 let r={ArrowLeft:[-7,0],ArrowRight:[7,0],ArrowUp:[0,5],ArrowDown:[0,-5]}[key]
 if(r){turn(...r);return}
 let [x,y,z,a]=camera
 if(y>4){message('高位只能转动。选地面机位后再走。');return}
 let u=a*Math.PI/180
 let dir={a:-Math.PI*.5,d:Math.PI*.5,s:Math.PI,w:0}[key]
 if(!Number.isFinite(dir))return
 let m=0
 for(let j=0;j<8;j++){
  let X=x+.04*Math.sin(u+dir),Z=z+.04*Math.cos(u+dir)
  if(!Quay.valid(scene,X,Z))break
  m++;x=X;z=Z
 }
 if(!m){message('前面是障碍或可走区边缘。请转头或侧移。');return}
 camera[0]=x;camera[2]=z;at=-1;onRoute=false;schedule()
}
function useSky(i){
 el('sky').value=i
 for(let k of ['ev','density','shop','lamp'])el(k).value=QuayAtmos[i][k]
 schedule()
}
function send(url,suffix){let a=document.createElement('a');a.download='OldQuay-View.'+suffix;a.href=url;a.click()}
function init(){
 Quay.shots.forEach(([name],i)=>{let b=document.createElement('button');b.textContent=name;b.id='s'+i;b.onclick=()=>choose(i);el('shots').append(b)})
 names.forEach((name,i)=>{let n=document.createElement('span');n.textContent=name;n.style.borderLeft='15px solid '+Quay.tint[i];el('legend').append(n)})
 QuayAtmos.forEach((v,i)=>el('sky').add(new Option(v.name,i)))
 for(let [k,title,min,max,step] of values){
  let l=document.createElement('label'),input=document.createElement('input'),v=document.createElement('output')
  l.textContent=title;input.type='range';Object.assign(input,{min,max,step,id:k})
  v.id=k+'N';l.append(v,input);el(['fov','eye'].includes(k)?'camera':'sliders').append(l)
  input.oninput=()=>{if(k==='eye'){camera[1]=+input.value;onRoute=false;at=-1}schedule()}
 }
 el('sky').oninput=()=>useSky(+el('sky').value)
 el('fov').value=58;el('eye').value=1.6
 for(let k of [...keys,'shadow','reflect','stage','debug'])el(k).oninput=schedule
 el('road').oninput=route
 cv.onkeydown=e=>{let k=e.key.length===1?e.key.toLowerCase():e.key;if(['w','a','s','d','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();move(k)}}
 document.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>move(b.dataset.key))
 let drag=null
 cv.onpointerdown=e=>{cv.focus({preventScroll:true});cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
 cv.onpointermove=e=>{if(!drag)return;turn((e.clientX-drag[0])*.24,(drag[1]-e.clientY)*.2);drag=[e.clientX,e.clientY]}
 cv.onlostpointercapture=()=>drag=null
 el('photo').onclick=()=>{draw();send(cv.toDataURL(),'png')}
 el('pin').onclick=()=>{
  draw();pin=snapshot();el('back').disabled=false;el('original').src=cv.toDataURL();el('original').hidden=false
  el('memo').textContent=rates[pin.sky]+'　雾 '+pin.density+'　EV '+pin.ev+'　塔灯 '+pin.lamp+'　店灯 '+pin.shop+'　'+el('stats').textContent
  el('previous').open=true
 }
 el('back').onclick=()=>{if(pin)apply(pin)}
 el('export').onclick=()=>{let u=URL.createObjectURL(new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'}));send(u,'json');setTimeout(()=>URL.revokeObjectURL(u),5000)}
 el('read').onclick=()=>el('file').click()
 el('file').onchange=async e=>{
  let f=e.target.files[0];if(!f)return
  try{if(f.size>32000)throw Error();apply(JSON.parse(await f.text()))}catch{message('机位单无效，当前画面未改。')}
  e.target.value=''
 }
 useSky(1);driver=Renderer(cv,glsl);draw()
}
try{init()}catch(err){message(err.message);console.error(err)}
function compareBeacon(pixels,binary,w,h){
 const n=w*h
 if(pixels.length!==4*n||binary.length!==4*n)throw Error('同尺寸 RGBA')
 let label=new Uint8Array(n),front=[]
 let total=0,high=0,center=0,dark=0
 const luma=i=>.2126*pixels[4*i]+.7152*pixels[4*i+1]+.0722*pixels[4*i+2]
 for(let i=0;i<n;i++){
  let y=luma(i);total+=y;if(y<38)dark++
  if(binary[4*i]>226){
   label[i]=1;front.push(i);center+=y
   if(pixels[4*i]>=254||pixels[4*i+1]>=254||pixels[4*i+2]>=254)high++
  }
 }
 let size=front.length
 if(size===0)return {area:0,mean:total/n,dark:dark/n}
 let ring=0,count=0
 for(let step=1;step<=9;step++){
  let next=[]
  const add=k=>{
   if(label[k])return
   label[k]=2;next.push(k)
   if(step>=3){ring+=luma(k);count++}
  }
  for(let i of front){
   let lo=Math.max(-1,-Math.floor(i/w)),hi=Math.min(1,h-1-Math.floor(i/w)),x=i%w
   for(let dy=lo;dy<=hi;dy++){
    if(x>0)add(i+dy*w-1)
    add(i+dy*w)
    if(x<w-1)add(i+dy*w+1)
   }
  }
  front=next
 }
 return {area:size,mean:total/n,dark:dark/n,nearClip:high/size,lamp:center/size,ringPixels:count,ring:count?ring/count:null,diff:count?center/size-ring/count:null}
}
if(typeof module!=='undefined')module.exports=compareBeacon
function meter(){
 draw()
 const params=snapshot(),w=cv.width,h=cv.height,gl=cv.getContext('webgl2')
 const get=()=>{const a=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);return a}
 const show=debug=>driver.render(scene,camera,{...QuayAtmos[params.sky],...params,sky:QuayAtmos[params.sky].sky,debug})
 let result
 try{
  show(0);let pixels=get()
  show(4);let mask=get()
  result=compareBeacon(pixels,mask,w,h)
 }finally{draw()}
 let s='完整画面均值 '+result.mean.toFixed(1)+'　低于 38 的像素 '+(result.dark*100).toFixed(1)+'%。'
 if(result.area&&result.ringPixels){
  s+='双窗 '+result.area+' 像素，均值 '+result.lamp.toFixed(1)+'，周边 '+result.ring.toFixed(1)+'，差 '+result.diff.toFixed(1)+'。双窗内任一通道至少 254 的比例 '+(100*result.nearClip).toFixed(1)+'%。'
 }else s+='双窗或周边样点不足，不能求差。'
 el('readout').textContent=s
 return {params,result}
}
el('measure').onclick=()=>meter()
el('saveLight').onclick=()=>{let s=meter();let u=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)],{type:'application/json'}));send(u,'light.json');setTimeout(()=>URL.revokeObjectURL(u),5000)}
