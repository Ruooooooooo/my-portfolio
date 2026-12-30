const id=k=>document.getElementById(k),F=Laundry,C=id('v'),renderer=Renderer(C,glsl)
const knobs={x:['东西 X',-4,4,.1],z:['南北 Z',8.7,13,.1],h:['横杆高',2.6,4.5,.1],depth:['布长',1.35,2.3,.05]}
let state,v,world,check,out,ref={},step,token,dots,origin
for(let [i,[n]] of F.views.entries())id('shot').add(new Option(n,i))
for(let [k,[label,lo,hi,d]] of Object.entries(knobs)){
 id('tune').insertAdjacentHTML('beforeend','<label>'+label+'<output id="o'+k+'"></output><input id="'+k+'" type="range" min="'+lo+'" max="'+hi+'" step="'+d+'"></label>')
}
for(let [n,label] of Object.entries({bare:'撤下',gate:'挡灯',trap:'挤路',fit:'西让',side:'转向'})){
 let b=document.createElement('button');b.type='button';b.textContent=label;b.id=n;b.onclick=()=>set(F.preset[n]);id('pre').append(b)
}
function plan(){
 let c=id('map').getContext('2d')
 const X=x=>320+48*x,Z=z=>444-48*(z-6),rect=(a,b,d,e,col)=>{c.fillStyle=col;c.fillRect(X(a),Z(e),48*(d-a),48*(e-b))}
 c.fillStyle='#f1e9d6';c.fillRect(0,0,640,444)
 for(let k=-6;k<=6;k++)rect(k-.01,6,k+.01,16,'#d6c8b2')
 for(let k=6;k<=15;k++)rect(-7,k-.01,7,k+.01,'#d6c8b2')
 c.strokeStyle='#38877e';c.beginPath();F.road.forEach(([x,z],i)=>i?c.lineTo(X(x),Z(z)):c.moveTo(X(x),Z(z)));c.lineWidth=5;c.stroke()
 for(let b of world.bounds)rect(b.x1,b.z1,b.x2,b.z2,b.label==='Dye_Rack'?'#af4a2a':'#937b62')
 function dot(x,z,r,k){c.fillStyle=k;c.beginPath();c.arc(X(x),Z(z),r,0,Math.PI*2);c.fill()}
 for(let m of check.meets)dot(...m.p,12,'#a72c25')
 dot(v[0],v[2],9,'#102d3f')
 let a=v[3]*Math.PI/180
 c.strokeStyle='#102d3f';c.beginPath();c.moveTo(X(v[0]),Z(v[2]));c.lineTo(X(v[0])+31*Math.sin(a),Z(v[2])-31*Math.cos(a));c.stroke()
 c.font='23px sans-serif';c.fillStyle='#223f47';c.fillText('北 ↑',25,30);c.fillText('桥',494,30);c.fillText('入口',288,430)
}
function draw(){
 let p=QuayAtmos[+id('sun').value],dbg=+id('debug').value
 out=renderer.render(world,v,{...p,fov:58,debug:dbg,shadow:true,reflect:true})
 id('stats').textContent='眼位 '+v.map(k=>k.toFixed(2)).join(' / ')+'　·　'+out.calls+' 次绘制　'+out.triangles+' 个三角形提交'+(Quay.valid(world,v[0],v[2],.24)?'':'　观察机位超出步行区')
 plan()
}
function stop(){cancelAnimationFrame(token);step=null;id('tour').textContent='沿车线走'}
function home(){stop();v=F.views[+id('shot').value].slice(1);dots=null;id('message').textContent='';draw()}
function set(o){
 state=F.rack(o)
 let knobsState=state??F.rack()
 for(let k in knobs){id(k).value=knobsState[k];id('o'+k).textContent=knobsState[k]+' m'}
 id('rich').checked=knobsState.rich;id('turn').checked=knobsState.turn;id('palette').selectedIndex=knobsState.palette
 world=F.make(state);check=F.study(world)
 id('report').textContent='布置新增 '+check.tri+' 三角形。'+(check.overlap.length?'代理相交 '+check.overlap.join('，')+'。':'未交叠已登记的道具。')+(check.meets.length?'车线遇阻，第 '+check.meets[0].step+' 段，中心到 '+check.meets[0].p.map(x=>x.toFixed(2)).join(' / ')+'。':'指定车线未触登记障碍。')
 home()
}
function edit(){
 let o=F.rack();for(let k in knobs)o[k]=+id(k).value
 set({...o,turn:id('turn').checked,rich:id('rich').checked,palette:id('palette').selectedIndex})
}
function countLamp(s,view){
 let o={...QuayAtmos[0],fov:58,debug:4,shadow:false,reflect:false}
 renderer.render(s,view,o)
 const gl=C.getContext('webgl2'),pixels=new Uint8Array(C.width*C.height*4)
 gl.readPixels(0,0,C.width,C.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
 let white=0
 for(let i=0;i<pixels.length;i+=4)white+=+(pixels[i]>=128)
 return white
}
function measure(){
 stop()
 let p=v.slice(),base=countLamp(F.make(null),p),live=countLamp(world,p)
 dots={v:p,base,live,width:C.width,height:C.height}
 id('message').textContent='亮窗像素 '+live+' / 撤下后 '+base+'　'+(base?'保留 '+(100*live/base).toFixed(1)+'%':'分母为零，换机位')
 draw();return dots
}
for(let k of [...Object.keys(knobs),'turn','rich','palette'])id(k).onchange=edit
for(let k in knobs)id(k).oninput=()=>id('o'+k).textContent=id(k).value+' m'
id('map').onclick=e=>{
 let t=e.currentTarget.getBoundingClientRect()
 id('x').value=((e.clientX-t.left)/t.width*640-320)/48
 id('z').value=6+(1-(e.clientY-t.top)/t.height)*444/48;edit()
}
id('sun').onchange=id('debug').onchange=draw;id('shot').onchange=id('ret').onclick=home;id('count').onclick=measure
function next(){
 let i=step/200,h=check.meets[0]
 if(h&&i>=((h.step-1)+h.enter)/5){id('message').textContent='下一步会碰到 '+h.label+'。';stop();return}
 v=F.path(i);draw()
 if(step++<200)token=requestAnimationFrame(next);else stop()
}
id('tour').onclick=()=>{
 if(step!=null){stop();return}
 clear();step=0;id('tour').textContent='停步';next()
}
function move(x,y){v[3]+=x;v[4]=Math.max(-78,Math.min(78,v[4]+y))}
function clear(){dots=null;id('message').textContent=''}
C.onkeydown=e=>{
 let k=e.key.toLowerCase(),keys=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright']
 if(!keys.includes(k))return
 e.preventDefault();stop();clear()
 let i=keys.indexOf(k)
 if(i<4){if(!F.walk(world,v,[1,0,-1,0][i],[0,-1,0,1][i]))id('message').textContent='当前方向受阻或在观察机位外。'}
 else move([0,0,-3,3][i-4],[2,-2,0,0][i-4]);draw()
}
C.onpointerdown=e=>{stop();C.setPointerCapture(e.pointerId);origin=e}
C.onpointermove=e=>{if(!origin||!C.hasPointerCapture(e.pointerId))return;clear();move((e.clientX-origin.clientX)*.3,(origin.clientY-e.clientY)*.3);origin=e;draw()}
C.onlostpointercapture=()=>origin=null
function get(name,href){let a=document.createElement('a');a.download=name;a.href=href;a.click()}
id('snap').onclick=()=>get('晾染.png',C.toDataURL())
id('save').onclick=()=>{
 let uri=URL.createObjectURL(new Blob([JSON.stringify({...check,view:v,atmo:+id('sun').value,lamp:dots,submission:out},null,2)],{type:'application/json'}))
 get('晾染工单.json',uri);setTimeout(()=>URL.revokeObjectURL(uri),3000)
}
id('load').onclick=()=>id('src').click()
id('src').onchange=async e=>{
 let f=e.target.files[0];e.target.value=''
 try{if(!f||f.size>2e5)throw Error('文件无效')
 let j=JSON.parse(await f.text())
 if(!('rack'in j)||j.rack!==null&&(!j.rack||typeof j.rack.rich!=='boolean'||typeof j.rack.turn!=='boolean'||!['x','z','h','depth'].every(k=>Number.isFinite(j.rack[k]))))throw Error('缺染架字段')
 let r=F.rack(j.rack)
 if(!Array.isArray(j.view)||j.view.length!==5||j.view.some(x=>!Number.isFinite(x)||Math.abs(x)>10000)||![0,1,2].includes(j.atmo))throw Error('视点无效')
 set(r);v=j.view;id('sun').value=j.atmo;draw()
 }catch(e){id('message').textContent='未读取 · '+e.message}
}
set(F.preset.fit)
