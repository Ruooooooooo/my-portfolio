'use strict';
try{start()}catch(e){document.getElementById('err').textContent='启动失败，请保留两个同目录脚本并使用支持 WebGL 2 的浏览器。'+e.message;throw e}
function start(){
const $=id=>document.getElementById(id);
const main=$('main'),ctx=$('cut').getContext('2d'),gl=main.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true,alpha:false});
if(!gl)throw Error('WebGL 2 未就绪');
const sea=new SeaLab.Sea(),n=sea.n,span=sea.size,m=n+1;
let mode=2,frame=0,playing=false,carry=0,last=0,cam=[0,0,0],forward=[0,0,1],up=[0,1,0],ratio=1,lens=1.68;
const vert='#version 300 es\n'+[
'precision highp float;',
'layout(location=0) in vec3 p;',
'layout(location=1) in vec3 n;',
'layout(location=2) in vec2 st;',
'uniform vec3 eye,up,fwd;uniform vec2 offset;',
'uniform float ratio,lens;uniform bool plate;',
'out vec3 ray;out vec3 normal;out vec2 uv;',
'void main(){',
'vec3 pos=p+vec3(offset.x,0.,offset.y);',
'vec3 v=pos-eye;float z=dot(v,fwd);',
'ray=v;uv=st;normal=n;',
'gl_Position=vec4(lens*v.x/ratio,lens*dot(v,up),1.001*z-.1,z);',
'if(plate){',
' vec2 b=vec2((gl_VertexID==1)?3.:-1.,(gl_VertexID==2)?3.:-1.);',
' gl_Position=vec4(b,0.,1.);',
' ray=fwd*lens+vec3(b.x*ratio,0.,0.)+up*b.y;',
'}',
'}'].join('\n');
const frag='#version 300 es\n'+[
'precision highp float;',
'in vec3 ray;in vec3 normal;in vec2 uv;uniform vec3 eye;',
'uniform bool plate;uniform int mode;uniform int view;',
'out vec4 finalColor;',
'vec3 sun=normalize(vec3(.28,.197,1.));',
'vec3 sky(vec3 d){',
' float k=max(0.,d.y);float a=clamp(dot(sun,d),0.,1.);',
' vec3 haze=mix(vec3(.92,.67,.489),vec3(.19,.55,.76),smoothstep(.0,.48,k));',
' vec3 s=mix(haze,vec3(.023,.133,.34),smoothstep(.17,1.,k));',
' return s+vec3(1.,.59,.25)*(pow(a,15.)*.24+pow(a,260.)*.94+smoothstep(.9989,.99918,a)*6.);',
'}',
'vec3 outColor(vec3 c){c=max(c,vec3(0.));return pow(c*(1.25+.52*c)/(1.+.95*c+.53*c*c),vec3(.4545));}',
'void main(){',
' vec3 rd=normalize(ray);vec3 col=sky(rd);',
' if(!plate){',
'  vec3 N=normalize(normal);vec3 v=-rd;vec3 r=reflect(rd,N);',
'  float NoV=clamp(dot(N,v),0.,1.);float F=.021+.979*pow(1.-NoV,5.);',
'  float h=(ray+eye).y;',
'  float diffuse=clamp(dot(N,sun)*.6+.4,0.,1.);',
'  vec3 deep=vec3(.004,.057,.088),crest=vec3(.027,.419,.44);',
'  vec3 body=mix(deep,crest,smoothstep(-.56,.62,h))*(diffuse*.53+.53);',
'  vec3 water=mix(body,sky(r),F);',
'  float glint=pow(max(dot(sun,r),0.),480.);',
'  water+=vec3(1.,.63,.276)*glint*2.6;',
'  float fog=1.-exp(-.00049*pow(length(ray),2.));',
'  col=outColor(mix(water,sky(rd),fog));',
'  if(view==1)col=.5+.5*N;',
'  if(view==2)col=mix(vec3(.016,.116,.208),vec3(1.,.736,.269),smoothstep(-.62,.62,h));',
'  if(view==3){',
'    vec2 p=uv*64.;vec2 g=abs(fract(p-.5)-.5)/max(fwidth(p),vec2(1.e-4));',
'    vec3 bg=N.y<0.?vec3(1.,.28,.08):vec3(.045,.205,.236);',
'    col=mix(bg,vec3(.74,.91,.80),1.-smoothstep(.1,.85,min(g.x,g.y)));',
'  }',
' }else{col=(mode==4||view!=0)?vec3(.09,.18,.207):outColor(col);}',
' finalColor=vec4(col,1.);',
'}'].join('\n');
function compile(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
let program=gl.createProgram();
gl.attachShader(program,compile(gl.VERTEX_SHADER,vert));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,frag));gl.linkProgram(program);
if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
let loc={};for(let key of ['eye','up','fwd','offset','plate','ratio','lens','mode','view'])loc[key]=gl.getUniformLocation(program,key);
const buf=gl.createBuffer(),eb=gl.createBuffer(),values=new Float32Array(m*m*8),tri=[];
gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,values.byteLength,gl.DYNAMIC_DRAW);
for(let j=0;j<3;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===2?2:3,gl.FLOAT,false,32,12*j)}
for(let j=0;j<n;j++)for(let i=0;i<n;i++){let q=i+j*m;tri.push(q,q+m,q+1,q+1,q+m,q+m+1)}
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(tri),gl.STATIC_DRAW);
const num=k=>Number($(k).value),fmt=(k,n=2)=>k.toFixed(n);
function fit(canvas,scale){
  let s=Math.min(devicePixelRatio,scale),w=Math.max(1,Math.round(canvas.clientWidth*s)),h=Math.max(1,Math.round(canvas.clientHeight*s));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  return s;
}
function render(){
 let theta=num('angle')*Math.PI/180,ca=Math.cos(theta),sa=Math.sin(theta),d=mode===4?19.8:12.7;
 cam=[0,sa*d,-ca*d];forward=[0,-sa,ca];up=[0,ca,sa];
 fit(main,1.65);
 ratio=main.width/main.height;
 gl.viewport(0,0,main.width,main.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
   let a=(i+j*m)*8,q=i%n+(j%n)*n;
   values[a]=(i/n-.5)*span+sea.ox[q];values[a+1]=sea.h[q];values[a+2]=(j/n-.5)*span+sea.oz[q];
   values[a+3]=sea.nx[q];values[a+4]=sea.ny[q];values[a+5]=sea.nz[q];values[a+6]=i/n;values[a+7]=j/n;
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,values);
 gl.uniform3fv(loc.eye,cam);gl.uniform3fv(loc.fwd,forward);gl.uniform3fv(loc.up,up);
 gl.uniform1f(loc.ratio,ratio);gl.uniform1f(loc.lens,lens);gl.uniform1i(loc.view,$('view').selectedIndex);gl.uniform1i(loc.mode,mode);
 gl.disable(gl.DEPTH_TEST);gl.uniform1i(loc.plate,1);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.enable(gl.DEPTH_TEST);gl.uniform1i(loc.plate,0);
 let r=mode===4?0:2;
 for(let j=r?-1:0;j<=r+1;j++)for(let i=-r;i<=r;i++){
   if(!r&&j)break;
   gl.uniform2f(loc.offset,i*span,j*span);
   gl.drawElements(gl.TRIANGLES,tri.length,gl.UNSIGNED_SHORT,0);
 }
 if(gl.getError()!==gl.NO_ERROR)throw Error('着色器输出出现错误');
}
function section(){
 let c=$('cut'),s=fit(c,2),w=c.width/s,h=c.height/s,mid=h*.52;
 ctx.setTransform(s,0,0,s,0,0);ctx.fillStyle='#efede2';ctx.fillRect(0,0,w,h);
 ctx.strokeStyle='#d4d8c8';ctx.lineWidth=1;ctx.beginPath();
 for(let j=1;j<8;j++){let x=j*w/8;ctx.moveTo(x,0);ctx.lineTo(x,h)}ctx.moveTo(0,mid);ctx.lineTo(w,mid);ctx.stroke();
 let a=0,max=Math.max(.5,Math.ceil(Math.max(-sea.minimum,sea.maximum)*2)/2),m=h*.36/max;
 ctx.strokeStyle='#176b68';ctx.lineWidth=2.3;ctx.beginPath();
 for(let i=0;i<=n;i++){let q=n*n/2+i%n,x=(i/n+sea.ox[q]/span)*w,y=mid-sea.h[q]*m;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)}ctx.stroke();
 let q=n*(n+1)/2,y=mid-sea.h[q]*m;
 ctx.strokeStyle='#8b4e36';ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(w/2,0);ctx.lineTo(w/2,h);ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle='#c55432';ctx.beginPath();ctx.arc(w/2+w*sea.ox[q]/span,y,5.4,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#24454d';ctx.font='12px "Microsoft YaHei",system-ui,sans-serif';ctx.fillText('±'+fmt(max,1)+' m',7,15);
 ctx.fillText('X 位移 '+fmt(sea.ox[q],3)+' m 　高度 '+fmt(sea.h[q],3)+' m',9,h-7);
}

const lessons=[
 ['先盯住橙点','单波只改变高度。橙点跟着同一个顶点走，竖虚线是这个点原来的 X。','任意暂停，切到第二项，比较同一时刻的橙点。'],
 ['波峰为什么会尖','让水面点沿传播方向前后移动，波峰附近的点会挤在一起。把水平移动系数退到零，就会还原第一项。','水平系数越大，越要查网格是否翻折。'],
 ['同一片海有几组方向','主涌浪负责轮廓，四组短波打破规律。调大波幅和水平移动，切网格视图。','橙红区域代表采样法线已朝下。没有红色也不能保证采样点之间安全。'],
 ['频谱怎样长成海面','每组空间频率都有一对共轭分量。固定随机种子，旋转风向，比较同一时间截面。风速为零时海面变平。','这里用随风向变化的教学波谱做逆变换，未加入水平位移。'],
 ['按一下面前的水','点水面或按中央落水。暂停也能加扰动，再单步看它传播。落点由静水面反投影估计。','保持同样的落点，比较两种水深。固定边界带阻尼，残余反射仍可见。']
];
function read(){
 if(mode===3&&(num('wind')!==sea.speed||num('turn')!==sea.angle))sea.spectrum(num('wind'),num('turn'));
 sea.frame(mode,frame/60,num('depth'),num('chop'),num('gain'));
 for(let [id,unit] of Object.entries({angle:'°',wind:' m/s',turn:'°',gain:' 倍',depth:' m',chop:''}))$(id+'N').textContent=num(id)+unit;
 $('time').textContent=fmt(frame/60,3)+' s';
 $('mark').textContent=$('mode').selectedOptions[0].textContent+'　·　'+$('view').selectedOptions[0].textContent;
 $('stats').textContent='高程 '+fmt(sea.minimum)+' 至 '+fmt(sea.maximum)+' m　均方根 '+fmt(sea.rms,3)+' m';
 let tip=mode<3?'水平压缩上界 '+fmt(sea.fold,3)+'　翻折采样 '+sea.steep:mode===3?'逆变换最大虚部 '+sea.imagError.toExponential(2):'每步传播 '+fmt(Math.sqrt(9.81*num('depth'))/60/sea.dx,3)+' 格　上限约 0.707 格';
 $('detail').textContent=tip;
 $('detail').style.color=sea.fold>1?'#ae3a20':'#086a68';
 render();section()
}
function stop(){playing=false;$('play').textContent='播放';carry=0}
function choose(){
 let old=mode;mode=$('mode').selectedIndex;
 $('showChop').hidden=mode===0||mode>=3;
 $('showWind').hidden=$('showTurn').hidden=mode!==3;
 $('drop').hidden=mode!==4;main.classList.toggle('press',mode===4);
 if(old===4||mode===4){frame=0;carry=0;sea.reset();$('angle').value=mode===4?52:15}
 let q=lessons[mode];$('name').textContent=q[0];$('summary').textContent=q[1];$('prompt').textContent=q[2];read();
}
function advance(){if(mode===4)sea.advance(num('depth'));frame++}
function tick(now){
 if(!playing)return;
 let elapsed=now-last;last=now;
 carry+=Math.min(.1,elapsed*.001);
 if(carry>=1/60){while(carry>=1/60){advance();carry-=1/60}read()}
 requestAnimationFrame(tick);
}
$('play').onclick=()=>{if(playing)stop();else{playing=true;$('play').textContent='暂停';last=performance.now();requestAnimationFrame(tick)}};
$('step').onclick=()=>{stop();advance();read()};
$('reset').onclick=()=>{stop();for(let q of document.querySelectorAll('input'))q.value=q.defaultValue;frame=0;sea.reset();$('view').selectedIndex=0;choose()};
$('drop').onclick=()=>{sea.disturb(0,0);read()};
main.addEventListener('click',e=>{
 if(mode!==4)return;
 let rect=main.getBoundingClientRect(),x=2*(e.clientX-rect.left)/rect.width-1,y=1-2*(e.clientY-rect.top)/rect.height;
 let ax=forward[1]*lens+up[1]*y;if(ax>-.001)return;
 let t=-cam[1]/ax;
 sea.disturb(cam[0]+x*ratio*t,cam[2]+(forward[2]*lens+up[2]*y)*t);read();
});
$('save').onclick=()=>{let a=document.createElement('a');a.href=main.toDataURL();a.download='海湾-'+mode+'-'+frame+'.png';a.click()};
$('mode').onchange=choose;$('view').onchange=read;
for(let q of document.querySelectorAll('input'))q.addEventListener('input',read);
window.addEventListener('resize',()=>requestAnimationFrame(read));document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('error',e=>{$('err').textContent=e.message;stop()});
choose()
}
