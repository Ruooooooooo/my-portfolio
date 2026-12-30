const QuayAtmos=[{"name":"午后斜阳","sun":[-0.78,0.77,-0.48],"light":[1.26,0.93,0.62],"amb":[0.49,0.6,0.73],"top":[0.064,0.24,0.53],"sky":[1.35,1.14,0.72],"air":[0.72,0.75,0.67],"density":0.009,"ev":0,"lamp":0.84,"shop":0.12},{"name":"蓝暮候归","sun":[-0.78,0.31,0.66],"light":[0.66,0.304,0.148],"amb":[0.164,0.322,0.51],"top":[0.015,0.068,0.179],"sky":[0.83,0.59,0.28],"air":[0.212,0.325,0.345],"density":0.014,"ev":-0.08,"lamp":2.75,"shop":0.11},{"name":"夜里值守","sun":[0.32,0.83,0.61],"light":[0.085,0.176,0.312],"amb":[0.077,0.133,0.214],"top":[0.005,0.013,0.057],"sky":[0.071,0.17,0.265],"air":[0.028,0.074,0.119],"density":0.019,"ev":-0.18,"lamp":3.6,"shop":0.16},{"name":"雨后白雾","sun":[0.69,0.68,-0.3],"light":[0.29,0.32,0.41],"amb":[0.46,0.58,0.61],"top":[0.16,0.28,0.31],"sky":[0.758,0.854,0.83],"air":[0.46,0.58,0.64],"density":0.062,"ev":-0.2,"lamp":1.9,"shop":0.09}]
const glsl={"vertex":"#version 300 es\nprecision highp float;\nlayout(location=0) in vec3 aP;\nlayout(location=1) in vec3 aN;\nlayout(location=2) in vec3 aAlbedo;\nlayout(location=3) in float aType;\nlayout(location=4) in vec3 aClass;\nuniform vec3 uEye,uRight,uUp,uF;\nuniform vec2 uScale;\nuniform int uPass;\nuniform mat3 uSunView;\nout vec3 wPos,wN,albedo,shadePos,cls;\nflat out int tag;\nvoid main(){\n wPos=aP;wN=aN;albedo=aAlbedo;cls=aClass;tag=int(aType+.5);\n vec3 shadow=uSunView*(aP-vec3(0.,1.,13.))/vec3(25.,25.,55.);\n shadePos=.5+.5*shadow;\n if(uPass==0){gl_Position=vec4(shadow,1.);return;}\n vec3 ray=aP-uEye;\n float z=dot(uF,ray);\n float near=.06,far=174.;\n gl_Position=vec4(dot(uRight,ray)*uScale.x,dot(uUp,ray)*uScale.y,((far+near)*z-2.*far*near)/(far-near),z);\n}","pixel":"#version 300 es\nprecision highp float;\nprecision highp int;\nin vec3 wPos,wN,albedo,shadePos,cls;\nflat in int tag;\nout vec4 outC;\nuniform highp sampler2DShadow uDepth;\nuniform sampler2D uMirror;\nuniform vec3 uEye,uRight,uUp,uF;\nuniform vec2 uScale,uSize;\nuniform int uPass,uDebug;\nuniform vec3 uSun,uLight,uHorizon,uTop,uAir,uAmbient;\nuniform float uDensity,uEV,uLamp,uShop;\nuniform int uReflect,uShadows;\nvec3 display(vec3 c){\n c=max(c*exp2(uEV),vec3(0));\n return pow((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),vec3(1./2.2));\n}\nvec3 sky(vec3 dir){\n float t=pow(clamp(dir.y*1.14,0.,1.),.55);\n float sun=max(0.,dot(dir,uSun));\n vec3 c=mix(uHorizon,uTop,t);\n c+=uLight*(.26*pow(sun,10.)+.46*pow(sun,80.)+.7*smoothstep(.997,.999,sun));\n return c;\n}\nfloat shadowPCF(vec3 coords,float n){\n if(uShadows==0||any(lessThan(coords,vec3(0.)))||any(greaterThan(coords,vec3(1.))))return 1.;\n float z=coords.z-.00051-.00156*(1.-n);\n float p=0.;\n for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)p+=texture(uDepth,vec3(coords.xy+vec2(x,y)*.00052,z));\n return p/9.;\n}\nfloat sq(float x){return x*x;}\nfloat randomVal(vec2 p){return fract(sin(dot(p,vec2(248.2,178.7)))*42187.57);}\nfloat noise2(vec2 u){\n vec2 a=floor(u),f=fract(u);f=f*f*(3.-2.*f);\n return mix(mix(randomVal(a),randomVal(a+vec2(1,0)),f.x),mix(randomVal(a+vec2(0,1)),randomVal(a+vec2(1)),f.x),f.y);\n}\nvec3 glow(vec3 at,float w,vec3 n,vec3 base){\n vec3 r=at-wPos;\n float d=dot(r,r);\n return vec3(1.,.4,.113)*w*max(0.,dot(normalize(r+.0001),n))*base*(1.-smoothstep(1.,23.,d))/(.38+d);\n}\nfloat intX(float x,float d){\n    float k=floor(x);\n    return k*d+min(x-k,d);\n}\nfloat intXX(float x,float d){\n    float k=floor(x),u=x-k,m=min(u,d);\n    return d*k*(k-1.)*.5+k*(d-.5*d*d)+k*d*u+m*(u-.5*m);\n}\nfloat areaStripe(float x,float d,float a,float b,int mode){\n    float r=x-floor(x);\n    if(mode==0)return r<d?1.:0.;\n    float w=mode==1?a+b:max(a,b);\n    if(w<.0001)return r<d?1.:0.;\n    if(w>12.)return d;\n    if(mode==1||min(a,b)<.004)\n        return clamp((intX(r+.5*w,d)-intX(r-.5*w,d))/w,0.,1.);\n    float s=(a+b)*.5, t=(a-b)*.5;\n    float area=intXX(r+s,d)-intXX(r+t,d)-intXX(r-t,d)+intXX(r-s,d);\n    return clamp(area/(a*b),0.,1.);\n}\nuniform float uLines,uPigment,uDrift;\nuniform int uFilter,uLook,uAnchor;\nvec3 blueInk(vec3 src,float x,float y,int id,float dist){\n // 输入与输出均为本展示器的显示码。保留屏幕网点实验作为反例。\n float gx=abs(dFdx(x)),gy=abs(dFdy(x)),hx=abs(dFdx(y)),hy=abs(dFdy(y));\n float k=dot(src,vec3(.2126,.7152,.0722));\n float key=clamp(k*1.08+.012,0.,1.);\n vec3 dark=vec3(.042,.086,.183),blue=vec3(.075,.235,.343);\n vec3 jade=vec3(.23,.53,.589),shell=vec3(.97,.824,.606),ivory=vec3(1.,.942,.772);\n vec3 c=mix(dark,blue,smoothstep(.07,.29,key));\n c=mix(c,jade,smoothstep(.30,.53,key));\n c=mix(c,shell,smoothstep(.54,.85,key));\n c=mix(c,ivory,smoothstep(.80,.98,key));\n float lacquer=smoothstep(.065,.38,src.r-src.b)*smoothstep(.12,.33,key);\n vec3 rust=mix(vec3(.383,.139,.201),vec3(.824,.35,.212),smoothstep(.25,.7,key));\n c=mix(c,rust,.73*lacquer);\n float density=.065+.38*(1.-smoothstep(.12,.83,key));\n float m=areaStripe(x,density,gx,gy,uFilter);\n float n=areaStripe(y,.19,hx,hy,uFilter);\n float cuts=m+n*(1.-m)*(.65-.65*smoothstep(.17,.46,key));\n if(uLook==2)return vec3(m);\n if(uLook==3)return vec3(clamp(gx,0.,1.),clamp(gy,0.,1.),min(gx,gy)<.004?1.:0.);\n if(uLook==4)return vec3(abs(m-areaStripe(x,density,gx,gy,1))*3.);\n if(uLook==5)return id==1?vec3(1.,.58,.08):vec3(.03);\n float farfade=1.-.56*smoothstep(20.,54.,dist);\n vec3 groove=mix(dark*.6,c*.52+.025,.7);\n c=mix(c,groove,cuts*uPigment*farfade);\n if(id==3)c=mix(c,c*vec3(.7,1.,1.09),.68);\n if(id==1||id==2||id==4)c=mix(vec3(.98,.31,.09),vec3(1.,.963,.62),smoothstep(.43,.84,k));\n return clamp(c,0.,1.);\n}\nvoid main(){\n if(uPass==1&&wPos.y<-.74)discard;\n vec3 view=normalize(uEye-wPos),n=normalize(wN);\n if(tag==3)n=vec3(0.,1.,0.);\n if(dot(n,view)<-.001)n=-n;\n vec3 base=albedo;\n if(uDebug==1){outC=vec4(pow(base,vec3(1./2.2)),1);return;}\n if(uDebug==2){outC=vec4(cls*(.88+.12*n.y),1.);return;}\n if(uDebug==4){outC=tag==1?vec4(1,1,1,1):vec4(0,0,0,1);return;}\n float ndl=max(0.,dot(n,uSun)),vis=shadowPCF(shadePos,ndl);\n if(uDebug==3){outC=vec4(vec3(.12+.88*vis*ndl),1.);return;}\n float dist=length(uEye-wPos);\n float grain=noise2((wPos.xz+vec2(wPos.y*.13,wPos.y*.69))*vec2(1.3,5.));\n float mottle=noise2(wPos.xz*.68+vec2(wPos.y*.24,wPos.y*.51));\n base*=.92+.13*grain+.086*mottle;\n float ao=.76+.24*smoothstep(-.1,1.,wPos.y);\n if(n.y>.8&&wPos.y>=-.03&&wPos.y<.12){\n  float wall;\n  if(wPos.z<6.)wall=min(abs(abs(wPos.x)-1.79),abs(wPos.z-6.));\n  else wall=min(abs(abs(wPos.x)-5.92),abs(wPos.z-6.));\n  ao*=.55+.45*smoothstep(.05,1.55,wall);\n }\n vec3 amb=uAmbient*mix(vec3(.44,.29,.22),vec3(1.06,1.16,1.24),.5+.5*n.y);\n float diffuse=mix(ndl,smoothstep(.01,.24,ndl)*(.5+.5*ndl),.32);\n vec3 lit=base*(amb*ao+uLight*diffuse*vis);\n float spec=pow(max(0.,dot(n,normalize(view+uSun))),26.);\n lit+=.017*spec*uLight*vis;\n lit+=glow(vec3(4.,7.01,23.37),uLamp*4.,n,base);\n lit+=glow(vec3(-5.26,2.51,8.),uShop*2.1,n,base);\n lit+=glow(vec3(-5.26,2.49,12.8),uShop*2.1,n,base);\n if(tag==1)lit+=vec3(1.,.415,.066)*uLamp*2.72;\n if(tag==2)lit+=vec3(1.,.323,.071)*uLamp*.91;\n if(tag==4)lit+=vec3(1.,.253,.024)*uShop*2.12;\n float fog=1.-exp(-uDensity*dist);\n vec3 finalColor=display(mix(lit,uAir,fog));\n if(tag==3){\n  vec2 st=wPos.xz;float r0=noise2(st*vec2(1.8,9.)),r1=noise2(st*vec2(3.,18.));\n  vec3 worldRay=reflect(-view,normalize(vec3((r0-.5)*.1,1.,(r1-.5)*.11)));\n  vec2 uv=gl_FragCoord.xy/uSize;uv.y=1.-uv.y;uv+=vec2(r1-.5,r0-.5)*vec2(.014,.044);\n  vec3 reflectColor=display(sky(worldRay));\n  if(uReflect==1)reflectColor=texture(uMirror,uv).rgb;\n  float rim=.126+.74*pow(1.-max(0.,view.y),3.);\n  vec3 pool=display(mix(base*(uAmbient+uLight*.29*vis),uAir,fog));\n  finalColor=mix(pool,reflectColor,rim)+.07*smoothstep(.73,.9,r0)*r1;\n }\n if(uDebug==5)finalColor=vec3(dot(finalColor,vec3(.2126,.7152,.0722)));\n if(uLook!=0&&uPass==2){\n  vec3 p=wPos;\n  float x=dot(p,vec3(.853,.349,.563))*uLines+uDrift;\n  float y=dot(p,vec3(-.52,.825,.76))*uLines*.88;\n  if(tag==3){x=dot(p,vec3(.09,0.,1.))*uLines*.54+uDrift;y=.8*x;}\n  if(uAnchor==1){x=dot(gl_FragCoord.xy,vec2(.835,.48))*.017*uLines+uDrift;y=dot(gl_FragCoord.xy,vec2(-.6,.73))*.016*uLines;}\n  finalColor=blueInk(finalColor,x,y,tag,dist);\n }\n outC=vec4(finalColor,1.);\n}","sky":"#version 300 es\nprecision highp float;\nout vec4 outC;\nuniform vec3 uEye,uRight,uUp,uF;\nuniform vec2 uScale,uSize;\nuniform int uPass,uDebug;\nuniform vec3 uSun,uLight,uHorizon,uTop,uAir,uAmbient;\nuniform float uDensity,uEV,uLamp,uShop;\nuniform int uReflect,uShadows;\nvec3 display(vec3 c){\n c=max(c*exp2(uEV),vec3(0));\n return pow((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),vec3(1./2.2));\n}\nvec3 sky(vec3 dir){\n float t=pow(clamp(dir.y*1.14,0.,1.),.55);\n float sun=max(0.,dot(dir,uSun));\n vec3 c=mix(uHorizon,uTop,t);\n c+=uLight*(.26*pow(sun,10.)+.46*pow(sun,80.)+.7*smoothstep(.997,.999,sun));\n return c;\n}\nuniform int uLook;\nvoid main(){\n vec2 uv=(gl_FragCoord.xy/uSize*2.-1.)/uScale;\n vec3 dir=normalize(uRight*uv.x+uUp*uv.y+uF);\n vec3 c=display(sky(dir));\n if(uDebug==4)c=vec3(0.);\n else if(uDebug>0&&uDebug<4)c=vec3(.84,.88,.87);\n else if(uDebug==5)c=vec3(dot(c,vec3(.2126,.7152,.0722)));\n if(uLook>0&&uPass==2){\n   float r=clamp(dir.y*1.85,0.,1.),distSun=length(dir-uSun);\n   vec3 ink=mix(vec3(.97,.714,.486),vec3(.086,.252,.4),pow(r,.735));\n   ink+=.087*(1.-r)*vec3(1.,.65,.3)*sin(52.*dir.y+sin(9.*dir.x));\n   ink=mix(vec3(.99,.878,.585),ink,smoothstep(.094,.097,distSun));\n   c=uLook>1?vec3(.026,.044,.066):mix(ink,c,.22);\n  }\n  outC=vec4(c,1.);\n}"}
function Renderer(canvas,glsl){
 const gl=canvas.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true,alpha:false})
 if(!gl)throw Error('浏览器未打开 WebGL 2。可用附带的静帧、图纸与 Blender 场景练习。')
 const {norm,dot,cross,add,sub,mul}=Quay
 let look=null,vao=null,buff=null,scene=null,ranges=[]
 let D=1536
 const compile=(vs,fs)=>{
  let p=gl.createProgram()
  for(let [source,type] of [[vs,gl.VERTEX_SHADER],[fs,gl.FRAGMENT_SHADER]]){
   let sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh)
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
   gl.attachShader(p,sh);gl.deleteShader(sh)
  }
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  let names={}
  for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
   let info=gl.getActiveUniform(p,i)
   names[info.name]=[gl.getUniformLocation(p,info.name),info.type]
  }
  return opt=>{
   gl.useProgram(p)
   for(let [key,[loc,type]] of Object.entries(names)){
    let v=opt[key]
    if(v===undefined)throw Error('missing '+key)
    if(type===gl.FLOAT_VEC3)gl.uniform3fv(loc,v)
    else if(type===gl.FLOAT_VEC2)gl.uniform2fv(loc,v)
    else if(type===gl.FLOAT_MAT3)gl.uniformMatrix3fv(loc,false,v)
    else if(type===gl.FLOAT)gl.uniform1f(loc,v)
    else gl.uniform1i(loc,v)
   }
  }
 }
 const surface=compile(glsl.vertex,glsl.pixel),prepass=compile(glsl.vertex,'#version 300 es\nprecision highp float;void main(){}')
 const sky=compile('#version 300 es\nvoid main(){gl_Position=vec4((gl_VertexID==1)?3.:-1.,(gl_VertexID==2)?3.:-1.,1.,1.);}',glsl.sky)
 function target(w,h,shadow){
  let t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t)
  gl.texImage2D(gl.TEXTURE_2D,0,shadow?gl.DEPTH_COMPONENT24:gl.RGBA8,w,h,0,shadow?gl.DEPTH_COMPONENT:gl.RGBA,shadow?gl.UNSIGNED_INT:gl.UNSIGNED_BYTE,null)
  for(let attr of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,attr,gl.LINEAR)
  for(let attr of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,attr,gl.CLAMP_TO_EDGE)
  if(shadow)gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,shadow?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0)
  if(!shadow){
   let r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r)
   gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h)
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r)
  }else{gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)}
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Framebuffer')
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,null)
  return {w,h,t,f}
 }
 const depth=target(D,D,true),mirror=target(512,288,false),empty=target(1,1,false)
 function set(s){
  if(s===scene)return
  scene=s;look=null
  let data=new Float32Array(s.count*3*13),i=0,colors={}
  const rgb=(c,linear)=>{let k=c+linear;if(!colors[k])colors[k]=c.substring(1).match(/../g).map(a=>(parseInt(a,16)/255)**(linear?2.2:1));return colors[k]}
  ranges=[]
  for(let item of s.items){
   const start=i/13,cls=rgb(Quay.tint[item.layer],false)
   for(let f of item.faces){
    let [a,b,c]=[f.slice(0,3),f.slice(3,6),f.slice(6,9)]
    let n=norm(cross(sub(b,a),sub(c,a))),base=rgb(f[9],true)
    for(let v of [a,b,c]){
     data.set(v,i);data.set(n,i+3);data.set(base,i+6);data[i+9]=f[10];data.set(cls,i+10);i+=13
    }
   }
   ranges.push([start,i/13-start,item.name==='Estuary_Water'])
  }
  if(vao)gl.deleteVertexArray(vao)
  if(buff)gl.deleteBuffer(buff)
  vao=gl.createVertexArray();gl.bindVertexArray(vao)
  buff=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buff)
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
  let off=0
  ;[3,3,3,1,3].forEach((n,k)=>{gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,n,gl.FLOAT,false,13*4,off);off+=4*n})
  gl.bindVertexArray(null)
 }
 function basis(y,p){
  let a=y*Math.PI/180,b=p*Math.PI/180,right=[Math.cos(a),0,-Math.sin(a)]
  let fw=[Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)]
  return {uRight:right,uF:fw,uUp:cross(fw,right)}
 }
 function render(s,view,v){
  set(s)
  let [x,y,z,yaw,pitch]=view,ar=canvas.width/canvas.height,fy=1/Math.tan(v.fov*Math.PI/360)
  let sun=norm(v.sun),f=mul(sun,-1),a=norm(cross([0,1,0],f)),b=norm(cross(f,a))
  let common={uLines:v.lines,uPigment:v.pig,uFilter:v.mode,uDrift:v.drift,uAnchor:v.anchor,uLook:v.look,uSun:sun,uScale:[fy/ar,fy],uLight:v.light,uTop:v.top,uHorizon:v.sky,uEV:v.ev,uAir:v.air,uAmbient:v.amb,uDensity:v.density,uLamp:v.lamp,uShop:v.shop,uDepth:0,uMirror:1,uDebug:v.debug,uShadows:+v.shadow,uReflect:+v.reflect,uSunView:[0,1,2].flatMap(i=>[a[i],b[i],f[i]])}
  function bind(unit,t){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t)}
  let passes=0,calls=0,triangles=0
  function draw(dst,pass,opt){
   passes++
   gl.bindFramebuffer(gl.FRAMEBUFFER,dst.f);gl.viewport(0,0,dst.w,dst.h)
   gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT)
   let uniforms={...common,...opt,uPass:pass,uSize:[dst.w,dst.h]}
   if(pass!==0){
    gl.bindVertexArray(null);gl.disable(gl.DEPTH_TEST)
    sky(uniforms);gl.drawArrays(gl.TRIANGLES,0,3);calls++;triangles++
    surface(uniforms)
   }else prepass(uniforms)
   gl.enable(gl.DEPTH_TEST);gl.bindVertexArray(vao)
   for(let [start,n,water] of ranges)if(pass===2||!water){
    gl.drawArrays(gl.TRIANGLES,start,n);calls++;triangles+=n/3
   }
   gl.bindVertexArray(null)
  }
  bind(0,null);bind(1,null)
  let normal={uEye:[x,y,z],...basis(yaw,pitch)}
  let token=JSON.stringify(v.sun)
  if(v.shadow&&token!==look){
   draw(depth,0,normal);look=token
  }
  bind(0,depth.t);bind(1,empty.t)
  if(v.reflect&&[0,5].includes(v.debug))draw(mirror,1,{uEye:[x,-1.5-y,z],...basis(yaw,-pitch)})
  bind(1,mirror.t)
  draw({f:null,w:canvas.width,h:canvas.height},2,normal)
  let err=gl.getError()
  if(err)throw Error('WebGL '+err)
  return {passes,calls,triangles}
 }
 function sample(){
  let w=canvas.width,h=canvas.height,data=new Uint8Array(w*h*4)
  gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
  let total=0,bright=0,peak=0
  for(let i=0;i<data.length;i+=4){
   let l=.2126*data[i]+.7152*data[i+1]+.0722*data[i+2]
   total+=l;if(l>226)bright++;peak=Math.max(peak,l)
  }
  return {bright,peak,mean:total/(w*h)}
 }
 return {render,sample}
}
