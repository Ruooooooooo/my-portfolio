(function(root){
'use strict'
const filter=`#version 300 es
precision highp float;
const vec3 fogCol=vec3(.3450,.5862,.6126);
uniform vec3 eye,initial,forward,rightward,vertical;
uniform float density;
uniform vec2 spread;
vec3 encode(vec3 v){
 vec3 x=max(vec3(0.),v);
 return mix(1.055*pow(x,vec3(1./2.4))-.055,12.92*x,lessThanEqual(x,vec3(.0031308)));
}
vec3 decode(vec3 x){return mix(pow((x+.055)/1.055,vec3(2.4)),x/12.92,lessThanEqual(x,vec3(.04045)));}
vec3 wetAir(vec3 land,vec3 point,vec3 base){
 float transmission=exp(-density*length(point-base));
 return mix(fogCol,land,transmission);
}
float random2(vec2 p){return fract(sin(dot(p,vec2(32.1571,71.2767)))*1524.827);}
float noise2(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(random2(i),random2(i+vec2(1,0)),f.x),mix(random2(i+vec2(0,1)),random2(i+vec2(1)),f.x),f.y);
}
const vec3 sun=normalize(vec3(-.515,.304,1.));
vec3 sky(vec3 ray){
  float y=max(ray.y,0.);
  float halo=length(ray-sun);
  vec3 blue=mix(vec3(1.16,.600,.304),vec3(.003,.080,.143),smoothstep(-.012,.436,y));
  blue+=vec3(.89,.25,.057)*exp(-7.*halo);
  float sunDisk=1.-smoothstep(.081,.083,halo);
  blue=mix(blue,vec3(1.35,1.11,.745),sunDisk);
  vec2 horizon=vec2(ray.x,ray.y*3.1+.17*ray.x)*5.3;
  float cirrus=noise2(horizon)*.54+noise2(horizon*3.3)*.3+noise2(horizon*9.)*.16;
  float clouds=smoothstep(.565,.575,cirrus)*.68*smoothstep(.05,.18,ray.y);
  blue=mix(blue,mix(vec3(.897,.465,.303),vec3(.989,.751,.416),smoothstep(.612,.627,cirrus)),clouds);
  return mix(fogCol,blue,smoothstep(-.052,.22,y));
}
vec3 rayAt(vec2 uv){return normalize(forward+rightward*spread.x*(2.*uv.x-1.)+vertical*spread.y*(2.*uv.y-1.));}
const float near=.8,far=530.;
float clipZ(float d){return d*(far+near)/(far-near)-2.*near*far/(far-near);}
`
const gbuffer=`
layout(location=0) out vec4 anchored;
layout(location=1) out vec4 moving;
void pairOut(vec3 a,vec3 b){
 anchored=vec4(encode(a),1.);
 moving=vec4(encode(b),1.);
}
`
const fullscreen=`#version 300 es
precision highp float;
out vec2 st;
void main(){
 st=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(st*2.-1.,0.,1.);
}`
const worldVS=filter+`
layout(location=0) in vec3 xyz;
layout(location=1) in vec3 surface;
uniform float flip;
out vec3 world,paint;
void main(){
 world=vec3(xyz.x,xyz.y*flip,xyz.z);
 vec3 d=world-eye;
 paint=surface;
 float f=dot(d,forward);
 gl_Position=vec4(dot(d,rightward)/spread.x,dot(d,vertical)/spread.y,clipZ(f),f);
}`
const worldFS=filter+gbuffer+`
in vec3 world,paint;
uniform float flip;
void main(){
 if(world.y*flip<0.)discard;
 pairOut(wetAir(paint,world,initial),wetAir(paint,world,eye));
}`
const skyFS=filter+gbuffer+`
in vec2 st;
uniform float flip;
void main(){
 vec3 ray=rayAt(st);ray.y*=flip;
 vec3 v=sky(ray);
 pairOut(v,v);
}`
const lakeFS=filter+gbuffer+`
in vec2 st;
uniform sampler2D refA,refB;
void main(){
 vec3 ray=rayAt(st);
 if(ray.y>=-.0001)discard;
 float t=-eye.y/ray.y;
 vec3 p=eye+t*ray;
 if(t>510.)discard;
 float z=dot(forward,ray)*t;
 gl_FragDepth=.5+.5*clipZ(z)/z;
 vec2 xz=p.xz;
 float f=noise2(xz*vec2(.37,2.15))-.5;
 float u=noise2(xz*vec2(.073,1.15))-.5;
 float wave=(f+u*.59)*.96;
 vec2 shift=vec2(.0043*f,.039*wave)*clamp(52./t,.15,1.);
 vec2 tex=st+shift;
 vec3 a=decode(texture(refA,tex).rgb);
 vec3 b=decode(texture(refB,tex).rgb);
 float fres=clamp(.16+.83*pow(1.+ray.y,4.)+wave*.16,.03,.95);
 float sunStrip=exp(-22.*abs(ray.x*sun.z-sun.x*ray.z));
 float sheen=smoothstep(.134,.24,wave)*sunStrip*2.3;
 vec3 deep=vec3(.018,.096,.147)+wave*vec3(.018,.11,.104);
 vec3 colA=mix(wetAir(deep,p,initial),a*.93,fres);
 vec3 colB=mix(wetAir(deep,p,eye),b*.93,fres);
 vec3 glint=vec3(1.,.796,.417)*sheen;
 pairOut(colA+glint,colB+glint);
}`
const finalFS=`#version 300 es
precision highp float;
in vec2 st;
uniform sampler2D plateA,plateB;
uniform float cut;
uniform int mode;
out vec4 pixel;
void main(){
 vec3 a=texture(plateA,st).rgb,b=texture(plateB,st).rgb;
 vec3 result=st.x<cut?a:b;
 if(mode==1)result=a;
 if(mode==2)result=b;
 if(mode==3)result=4.*abs(a-b);
 pixel=vec4(result,1.);
}`

function create(canvas){
 let gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true})
 if(!gl)throw Error("WebGL 2 不可用")
 let w=canvas.width,h=canvas.height
 const gpu=ListenPost.build()
 const tan=Math.tan(24*Math.PI/180),scale=[tan*w/h,tan]
 const initial=[0,12,0]
 let view,last
 function pose(z=0,angle=0,sigma=.01){
    const y=(-7+angle)*Math.PI/180,p=.016
    let sy=Math.sin(y),cy=Math.cos(y),sp=Math.sin(p),cp=Math.cos(p)
    return {eye:[0,12,z],initial,forward:[sy*cp,sp,cy*cp],rightward:[cy,0,-sy],vertical:[-sy*sp,cp,-cy*sp],density:sigma,spread:scale}
 }
 function program(v,f){
    let program=gl.createProgram()
    for(let [stage,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
       let shader=gl.createShader(stage)
       gl.shaderSource(shader,src);gl.compileShader(shader)
       if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
       gl.attachShader(program,shader)
       gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    let map={}
    for(let j=0;j<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);j++){
       const field=gl.getActiveUniform(program,j)
       map[field.name]=[gl.getUniformLocation(program,field.name),field.type]
    }
    return opts=>{
      gl.useProgram(program)
      for(let [k,[u,t]] of Object.entries(map)){
         let v=opts[k]
         if(v===undefined)throw Error('缺少参数 '+k)
         if(t===gl.FLOAT_VEC3)gl.uniform3fv(u,v)
         else if(t===gl.FLOAT_VEC2)gl.uniform2fv(u,v)
         else if(t===gl.INT||t===gl.SAMPLER_2D)gl.uniform1i(u,v)
         else gl.uniform1f(u,v)
      }
    }
 }
 const skyPass=program(fullscreen,skyFS),pass=program(worldVS,worldFS),lake=program(fullscreen,lakeFS),final=program(fullscreen,finalFS)
 const vao=gl.createVertexArray()
 gl.bindVertexArray(vao)
 let buffer=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,gpu.vertices,gl.STATIC_DRAW)
 for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
 gl.bindVertexArray(null)
 let count=gpu.vertices.length/6
 function pair(){
    let fbo=gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
    let surfaces=[]
    for(let i=0;i<2;i++){
       let t=gl.createTexture()
       gl.bindTexture(gl.TEXTURE_2D,t)
       gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
       gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
       gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0)
       surfaces.push(t)
    }
    let rb=gl.createRenderbuffer()
    gl.bindRenderbuffer(gl.RENDERBUFFER,rb)
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb)
    gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1])
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('当前设备不能同时绘制两张底片')
    return {fbo,surfaces}
 }
 const reflect=pair(),land=pair()
 gl.disable(gl.DITHER);gl.disable(gl.BLEND);gl.viewport(0,0,w,h)
 function bind(t){
   for(let i=0;i<2;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t.surfaces[i])}
 }
 function scene(target,config){
   gl.bindFramebuffer(gl.FRAMEBUFFER,target.fbo)
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.disable(gl.DEPTH_TEST)
   skyPass(config);gl.drawArrays(gl.TRIANGLES,0,3)
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS)
   gl.bindVertexArray(vao);pass(config)
   gl.drawArrays(gl.TRIANGLES,0,count);gl.bindVertexArray(null)
 }
 function draw(z=0,angle=0,density=.01){
   let key=[z,angle,density].join(',')
   if(last===key)return
   view=pose(z,angle,density)
   scene(reflect,{...view,flip:-1})
   scene(land,{...view,flip:1})
   bind(reflect)
   lake({...view,refA:0,refB:1})
   gl.drawArrays(gl.TRIANGLES,0,3)
   gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   last=key
 }
 function present(mode=0,cut=.5){
   gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   bind(land)
   final({plateA:0,plateB:1,mode,cut})
   gl.drawArrays(gl.TRIANGLES,0,3)
 }
 function position(point=ListenPost.point){
    let d=point.map((v,i)=>v-view.eye[i])
    const dot=a=>a.reduce((s,v,i)=>s+v*d[i],0)
    let z=dot(view.forward)
    return [.5+.5*dot(view.rightward)/(z*scale[0]),.5-.5*dot(view.vertical)/(z*scale[1])]
 }
 function pixels(k,x=0,y=0,width=w,height=h){
   gl.bindFramebuffer(gl.FRAMEBUFFER,land.fbo)
   gl.readBuffer(gl.COLOR_ATTACHMENT0+k)
   let out=new Uint8Array(width*height*4)
   gl.readPixels(x,h-y-height,width,height,gl.RGBA,gl.UNSIGNED_BYTE,out)
   gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   return out
 }
 function sample(){
   let [x,y]=position()
   let px=Math.floor(x*w),py=Math.floor(y*h)
   if(px<0||py<0||px>=w||py>=h)return null
   return {x,y,rgb:[0,1].map(k=>[...pixels(k,px,py,1,1)].slice(0,3))}
 }
 function compare(){
   let a=pixels(0),b=pixels(1)
   let changed=0,max=0,sum=0
   for(let i=0;i<a.length;i+=4){
      let d0=Math.abs(a[i]-b[i]),d1=Math.abs(a[i+1]-b[i+1]),d2=Math.abs(a[i+2]-b[i+2])
      if(d0+d1+d2)changed++
      max=Math.max(max,d0,d1,d2)
      sum+=d0+d1+d2
   }
   return {changed,total:w*h,mae:sum/(w*h*3),max,probe:sample()}
 }
 return {draw,present,compare,position,sample,gl,triangles:count/3}
}
root.Hear={create}
})(window)
