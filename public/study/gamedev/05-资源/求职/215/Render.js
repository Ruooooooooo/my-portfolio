const extraVert="#version 300 es\nprecision highp float;\nlayout(location=0) in vec3 aP;\nlayout(location=1) in vec2 aUV;\nlayout(location=2) in vec4 aRGBA;\nlayout(location=3) in float aMode;\nuniform vec3 uEye,uRight,uUp,uF;\nuniform vec2 uScale;\nout vec2 uv;\nout vec4 tint;\nflat out int shape;\nvoid main(){\n vec3 rel=aP-uEye;\n float near=.06,far=174.,z=dot(uF,rel);\n gl_Position=vec4(dot(uRight,rel)*uScale.x,dot(uUp,rel)*uScale.y,((far+near)*z-2.*far*near)/(far-near),z);\n uv=aUV;tint=aRGBA;shape=int(aMode+.5);\n}",extraFrag="#version 300 es\nprecision highp float;\nin vec2 uv;\nin vec4 tint;\nflat in int shape;\nuniform int uCost;\nout vec4 outC;\nvoid main(){\n float m=shape==1?pow(max(0.,1.-abs(uv.y)),1.4):shape==2?pow(max(0.,1.-abs(uv.x)-abs(uv.y)),1.4):pow(max(0.,1.-dot(uv,uv)),3.);\n float a=tint.a*m;\n if(uCost==1){outC=vec4(8./255.,8./255.,8./255.,0.);return;}\n if(uCost==2){\n   if(a<.035)discard;\n   outC=vec4(8./255.,8./255.,8./255.,0.);return;\n }\n outC=vec4(tint.rgb*a,0.);\n}";
function Renderer(canvas,glsl){
 const gl=canvas.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true,alpha:false})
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
  let common={uSun:sun,uScale:[fy/ar,fy],uLight:v.light,uTop:v.top,uHorizon:v.sky,uEV:v.ev,uAir:v.air,uAmbient:v.amb,uDensity:v.density,uLamp:v.lamp,uShop:v.shop,uShaft:[0,8,32][v.mode],uOil:s.state.oil,uBounce:v.bounce,uDepth:0,uMirror:1,uDebug:v.debug,uShadows:+v.shadow,uReflect:+v.reflect,uSunView:[0,1,2].flatMap(i=>[a[i],b[i],f[i]])}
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

 const burn=compile(extraVert,extraFrag)
 let specks=gl.createBuffer(),pairs=gl.createVertexArray()
 gl.bindVertexArray(pairs);gl.bindBuffer(gl.ARRAY_BUFFER,specks)
 let start2=0
 for(let [i,n] of [3,2,4,1].entries()){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,4*start2);start2+=n
 }
 gl.bindVertexArray(null)
 function effects(d,view,c){
  let [x,y,z,a,b]=view,scale=1/Math.tan(56*Math.PI/360)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  if(c.debug){gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT)}
  gl.viewport(0,0,canvas.width,canvas.height)
  if(c.depth)gl.enable(gl.DEPTH_TEST);else gl.disable(gl.DEPTH_TEST)
  gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.DITHER)
  burn({uEye:[x,y,z],...basis(a,b),uScale:[scale*canvas.height/canvas.width,scale],uCost:c.debug>=2?c.debug-1:0})
  gl.bindVertexArray(pairs);gl.bindBuffer(gl.ARRAY_BUFFER,specks);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW)
  gl.drawArrays(gl.TRIANGLES,0,d.length/10)
  gl.bindVertexArray(null);gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST)
  let err=gl.getError();if(err)throw Error('VFX WebGL '+err)
 }
 return {render,sample,effects}
}
