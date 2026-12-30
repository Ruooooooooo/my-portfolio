function IslandRenderer(canvas,glsl){
 const gl=canvas.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true,alpha:false})
 if(!gl)throw Error('浏览器未打开 WebGL 2。可用附带的静帧、图纸与 Blender 场景练习。')
 const {norm,dot,cross,add,sub,mul}=Quay
 let look=null,scene=null,ranges=[]
 gl.disable(gl.DITHER)
 let D=2048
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
 const colors={},grass=new Map(),live=new Map()
 let mainGeo,waterGeo,extras,waterLevel=-1,loaded=0,brought=0,out=0,evicted=0,copy=0,since=0
 const rgb=(c,linear)=>{let k=c+linear;if(!colors[k])colors[k]=c.substring(1).match(/../g).map(a=>(parseInt(a,16)/255)**(linear?2.2:1));return colors[k]}
 function pack(items,water){
  let data=new Float32Array(items.reduce((t,m)=>t+m.faces.length,0)*39),i=0
  for(let item of items){
   let cls=rgb(Quay.tint[item.layer],false).slice()
   cls[0]=(item.poi||0)*19/255
   for(let f of item.faces){
     let [a,b,c]=[f.slice(0,3),f.slice(3,6),f.slice(6,9)]
     let n=norm(cross(sub(b,a),sub(c,a))),base=rgb(f[9],true)
     for(let v of [a,b,c]){
       data.set(v,i);if(water!==undefined)data[i+1]=water
       data.set(n,i+3);data.set(base,i+6);data[i+9]=f[10];data.set(cls,i+10);i+=13
     }
   }
  }
  return data
 }
 function send(data,existing){
    let [vao,buff]=existing?[existing.vao,existing.buff]:[gl.createVertexArray(),gl.createBuffer()]
    gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buff)
    gl.bufferData(gl.ARRAY_BUFFER,data,existing?gl.STREAM_DRAW:gl.STATIC_DRAW)
    let off=0
    if(!existing)[3,3,3,1,3].forEach((n,k)=>{gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,n,gl.FLOAT,false,13*4,off);off+=4*n})
    gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null)
    return {vao,buff,bytes:data.byteLength,n:data.length/13}
 }
 function free(b){
    if(!b)return
    gl.deleteVertexArray(b.vao);gl.deleteBuffer(b.buff)
 }
 function set(s,view,v){
   brought=0;out=0;copy=0;evicted=0
   if(s!==scene){
     look=null;scene=s
     for(let b of live.values())free(b)
     free(mainGeo);free(waterGeo)
     grass.clear();live.clear();waterLevel=-1
     let staticList=[]
     for(let item of s.items)if(item.name!=='Estuary_Water'){
         if(item.layer===3)grass.set(item.tile,item)
         else staticList.push(item)
     }
     mainGeo=send(pack(staticList))
     copy+=mainGeo.bytes
   }
   if(waterLevel!==s.state.tide){
     waterLevel=s.state.tide
     waterGeo=send(pack(s.items.filter(n=>n.name==='Estuary_Water'),waterLevel?1.88:0),waterGeo)
     copy+=waterGeo.bytes
   }
   let ix=Math.floor(view[0]/64),iz=Math.floor(view[2]/64),radius=v.radius
   const want=k=>radius<0||Math.max(Math.abs(k%9-ix),Math.abs(Math.floor(k/9)-iz))<=radius
   for(let [k,b] of live)if(!want(k)){
       live.delete(k);out+=b.bytes;evicted++;free(b);look=null
   }
   loaded=0
   for(let [k,q] of grass){
      if(!want(k))continue
      if(!live.has(k)){
         let b=send(pack([q]))
         live.set(k,b);brought+=b.bytes;loaded++;look=null
      }
   }
   if(v.extras&&since!==v.extras){
      extras=send(pack(v.extras.items),extras)
      copy+=extras.bytes;since=v.extras
   }
   ranges=[mainGeo,...Array.from(live.keys()).sort((a,b)=>a-b).map(k=>live.get(k)),waterGeo]
   if(v.extras)ranges.push(extras)
 }
 function basis(y,p){
  let a=y*Math.PI/180,b=p*Math.PI/180,right=[Math.cos(a),0,-Math.sin(a)]
  let fw=[Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)]
  return {uRight:right,uF:fw,uUp:cross(fw,right)}
 }
 function render(s,view,v){
  let t0=performance.now()
  set(s,view,v)
  let [x,y,z,yaw,pitch]=view,ar=canvas.width/canvas.height,fy=1/Math.tan(v.fov*Math.PI/360)
  let sun=norm(v.sun),f=mul(sun,-1),a=norm(cross([0,1,0],f)),b=norm(cross(f,a))
  let common={uWater:s.state.tide?1.88:0,uSun:sun,uScale:[fy/ar,fy],uLight:v.light,uTop:v.top,uHorizon:v.sky,uEV:v.ev,uAir:v.air,uAmbient:v.amb,uDensity:v.density,uLamp:v.lamp,uShop:v.shop,uDepth:0,uMirror:1,uDebug:v.debug,uShadows:+v.shadow,uReflect:+v.reflect,uSunView:[0,1,2].flatMap(i=>[a[i],b[i],f[i]])}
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
   gl.enable(gl.DEPTH_TEST)
   for(let blob of ranges){
     if(pass!==2&&blob===waterGeo||!pass&&blob===extras)continue
     gl.bindVertexArray(blob.vao);gl.drawArrays(gl.TRIANGLES,0,blob.n)
     calls++;triangles+=blob.n/3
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
  if(v.reflect&&[0,5].includes(v.debug))draw(mirror,1,{uEye:[x,(s.state.tide?3.76:0)-y,z],...basis(yaw,-pitch)})
  bind(1,mirror.t)
  draw({f:null,w:canvas.width,h:canvas.height},2,normal)
  let err=gl.getError()
  if(err)throw Error('WebGL '+err)
  return {passes,calls,triangles,main:ranges.reduce((t,b)=>t+b.n,0)/3,
   bytes:ranges.reduce((t,b)=>t+b.bytes,0),brush:[...live.values()].reduce((t,b)=>t+b.bytes,0),cells:live.size,
   total:grass.size,keys:Array.from(live.keys()).sort((a,b)=>a-b),loaded,evicted,brought,out,copy,cpu:performance.now()-t0}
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
 function ids(){
    let w=canvas.width,h=canvas.height,d=new Uint8Array(w*h*4),out=Array.from({length:12},()=>({n:0,left:w,right:-1,top:h,bottom:-1}))
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d)
    let x=0,y=h-1
    for(let i=0;i<d.length;i+=4){
      let v=out[Math.round(d[i]/19)-1]
      if(v){v.n++;v.left=Math.min(v.left,x);v.right=Math.max(v.right,x);v.top=Math.min(v.top,y);v.bottom=Math.max(v.bottom,y)}
      if(++x===w){x=0;y--}
    }
    return out.map(o=>o.n?{...o,w:o.right-o.left+1,h:o.bottom-o.top+1}:{n:0,w:0,h:0})
 }
 return {render,sample,ids}
}
const DistrictProps=(()=>{
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k)
 const dot=(a,b)=>a.reduce((t,v,i)=>t+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const norm=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,t)=>add(mul(a,1-t),mul(b,t))
 const up=[0,1,0],tau=Math.PI*2
 const boards=['#916039','#996842','#805233','#946743','#825737','#a07046']
 const wood='#703f29',umber='#452a20',indigo='#284051',tile='#374653',brick='#956041',cream='#e6d5a9',linen='#ead4a7',lacquer='#be4526',stone='#978876',rope='#c89a5e',moss='#6b7949'
 const tint=['#607a82','#b68648','#cc6443','#279080','#434952','#953b26','#8da69d','#bbd582']
 const defaults={stage:3,fix:true,block:false,docked:false,open:true,simple:true}
 function make(opts={}){
  const state={stage:2,simple:false,marks:1,tide:0,...opts}
  let seed=973
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  let items=[],bounds=[],item
  function group(name,layer){item={name,layer,faces:[]};items.push(item)}
  function tri(a,b,c,color,flag=0,dir){
   let n=cross(sub(b,a),sub(c,a))
   if(Math.hypot(...n)<1e-7)return
   if(dir&&dot(n,dir)<0){let tmp=b;b=c;c=tmp}
   item.faces.push([...a,...b,...c,color,flag])
  }
  function quad(a,b,c,d,color,flag=0,dir){tri(a,b,c,color,flag,dir);tri(a,c,d,color,flag,dir)}
  function prism(p,U,V,W,col,flag=0){
   let v=[]
   for(let i=0;i<8;i++)v.push(add(p,add(mul(U,i&1?1:-1),add(mul(V,i&2?1:-1),mul(W,i&4?1:-1)))))
   for(let [a,b,c,d] of [[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4],[0,2,3,1],[4,5,7,6]]){
    quad(v[a],v[b],v[c],v[d],col,flag,sub(v[a],p))
   }
  }
  function box(x,y,z,w,h,d,col,flag=0,ang=0){
   let c=Math.cos(ang),s=Math.sin(ang)
   prism([x,y,z],[c*w*.5,0,s*w*.5],[0,h*.5,0],[-s*d*.5,0,c*d*.5],col,flag)
  }
  function beam(a,b,w,h,col,flag=0){
   let axis=norm(sub(b,a)),v=norm(cross(Math.abs(axis[1])<.95?up:[1,0,0],axis)),y=cross(axis,v)
   prism(mix(a,b,.5),mul(v,w/2),mul(y,h/2),mul(sub(b,a),.5),col,flag)
  }
  function cyl(a,b,r,col,N=8,flag=0,rt=r){
   let k=norm(sub(b,a)),i=norm(cross(Math.abs(k[1])<.9?up:[1,0,0],k)),j=cross(k,i)
   function point(t){return add(mul(i,Math.cos(t)),mul(j,Math.sin(t)))}
   for(let l=0;l<N;l++){
    let u=point(l*tau/N),v=point((l+1)*tau/N),A=add(a,mul(u,r)),B=add(a,mul(v,r)),C=add(b,mul(v,rt)),D=add(b,mul(u,rt))
    quad(A,B,C,D,col,flag,u);tri(A,B,a,col,flag,mul(k,-1));tri(C,D,b,col,flag,k)
   }
  }
  function post(x,z,lo,hi,r,col=wood,n=8){cyl([x,lo,z],[x,hi,z],r,col,n)}
  function ring(x,y,z,r,w,col,n=16,axis=0){
   let fn=t=>{let a=Math.cos(t)*r,b=Math.sin(t)*r;return axis===0?[x,y+a,z+b]:axis===1?[x+a,y,z+b]:[x+a,y+b,z]}
   for(let i=0;i<n;i++)beam(fn(i*tau/n),fn((i+1)*tau/n),w,w,col)
  }
  function roof(x,y,z,hw,hd,rise,peak,axis=0,col=tile,ends=true){
   const P=(a,b,c)=>axis?[x+c,y+b,z+a]:[x+a,y+b,z+c]
   if(state.simple&&item.name==='Opposite_Village'){
    for(let k of [-1,1]){
     let a=P(-hw,.07,k*hd),b=P(hw,.07,k*hd),c=P(peak,rise,0),d=P(-peak,rise,0)
     quad(a,b,c,d,col,0,up)
     tri(P(k*hw,.07,-hd),P(k*hw,.07,hd),P(k*peak,rise,0),tile,0,up)
    }
    return
   }
   const cold=state.stage===0?'#879695':col
   for(let sign of [-1,1]){
    let at=(u,t)=>P(u*(peak+(hw-peak)*t),rise*((1-t)**1.45)+Math.pow(Math.abs(u),4)*t*t*.36,t*hd*sign)
    for(let i=0;i<8;i++)for(let j=0;j<3;j++){
     let a=i*.25-1,b=a+.25,l=j/3,h=l+1/3
     quad(at(a,l),at(b,l),at(b,h),at(a,h),cold,0,up)
     if(j===2)beam(at(a,h),at(b,h),.115,.14,umber)
     if(state.stage>=2){
      for(let q of [a,(a+b)/2])beam(at(q,l),at(q,h),.043,.05,indigo)
     }
    }
    for(let k of [-1,1])for(let j=0;j<3;j++)beam(at(k,j/3),at(k,(j+1)/3),.11,.11,indigo)
   }
   if(ends)for(let side of [-1,1]){
    let pt=(t,u)=>P(side*(peak+(hw-peak)*t),rise*((1-t)**1.45)+Math.pow(Math.abs(u),4)*t*t*.36,t*hd*u)
    for(let m=0;m<3;m++)for(let k=-3;k<3;k++){
     let A=pt(m/3,k/3),B=pt((m+1)/3,k/3),C=pt((m+1)/3,(k+1)/3),D=pt(m/3,(k+1)/3)
     quad(A,B,C,D,cold,0,up)
     if(m===2)beam(B,C,.11,.13,umber)
     if(k&&state.stage>=2)beam(A,B,.042,.046,indigo)
    }
   }
   beam(P(-peak-.12,rise+.03,0),P(peak+.12,rise+.03,0),.18,.17,indigo)
   if(state.stage>0)for(let k of [-1,1])beam(P(k*peak,rise+.04,0),P(k*(peak+.29),rise+.21,0),.105,.14,indigo)
  }
  function rail(a,b){
   let n=Math.ceil(Math.hypot(...sub(b,a))/1.55)
   for(let i=0;i<=n;i++){
    let p=mix(a,b,i/n);post(p[0],p[2],p[1]-.1,p[1]+.94,.067,wood)
    if(state.stage>=2)post(p[0],p[2],p[1]+.85,p[1]+.91,.077,rope)
   }
   for(let h of [.42,.78])beam(add(a,[0,h,0]),add(b,[0,h,0]),.08,.075,wood)
  }
  function lantern(x,y,z,w=.42){
   post(x,z,y+.22*w/.42,y+.57*w/.42,.017,umber,6)
   for(let k of [-1,1])post(x,z,y+k*w*.61-.05,y+k*w*.61+.05,w*.43,umber,10)
   cyl([x,y-w*.55,z],[x,y+w*.55,z],w*.52,'#ff9339',10,4)
   post(x,z,y-w*1.15,y-w*.61,.025,lacquer)
  }
  function crate(x,y,z,w,h,d,col,rot=0){
   box(x,y+h/2,z,w,h,d,col,0,rot)
   for(let m of [-1,1]){
    box(x,y+h*(.5+.4*m),z,w+.035,.08,d+.035,umber,0,rot)
    let c=Math.cos(rot),s=Math.sin(rot)
    for(let a of [-1,1])box(x+m*w*.3*c-a*d*.505*s,y+h/2,z+a*d*.505*c+m*w*.3*s,.045,h,.03,rope,0,rot)
   }
  }
  function bollard(x,z,r=.12){
   post(x,z,-1.6,.53,r,umber,10)
   for(let j of [.18,.23,.28])post(x,z,j,j+.043,r+.013,rope,10)
   post(x,z,.50,.56,r+.012,wood,10)
  }
  function block(x1,z1,x2,z2,label){bounds.push({x1,z1,x2,z2,label})}



  const H=ClockRiver,T=H.T,I=H.I,J=H.J
  let {v,subT=0,eye,focus,stamps=[],call=-1}=opts,t=v?.now||0,water=state.tide?1.88:0
  function arch(x,y,z){
    for(let d of [-1,1]){
      box(x+1.74*d,y+1.6,z,.21,4.7,.21,wood)
      box(x+1.74*d,y+1.38,z,.24,.11,.24,lacquer)
      beam([x+d*1.74,y+2.4,z],[x+d*.8,y+3.38,z],.18,.18,wood)
    }
    box(x,y+3.7,z,4.48,.25,.58,wood)
    box(x,y+3.91,z,4.72,.28,.9,indigo)
  }
  if(state.base){

    group('Temple_Wind',4)
    let ax=435,az=220.78,bottom=I.terrain(ax,az)
    post(ax,az,bottom-.36,bottom+4.72,.077,wood)
    beam([ax-.15,bottom+4.48,az],[ax+1.53,bottom+4.48,az],.085,.085,wood)
    cyl([ax,bottom+4.65,az],[ax,bottom+4.98,az],.15,rope,6,0,.035)
    const pin=(u,v)=>[ax+.11+u*1.23+v*.23,bottom+4.46-v*3.55,az+Math.sin(v*9+u*3.5)*(.04+.18*v)]
    for(let j=0;j<14;j++)for(let k=0;k<6;k++){
       if(j>11&&(k===2||k===3))continue
       let i=k/6,o=(k+1)/6,n=j/14,p=(j+1)/14
       let sw=j===1||j===10?'#e7bc6e':k===0||k===5?'#89261b':'#b33520'
       quad(pin(i,n),pin(o,n),pin(o,p),pin(i,p),sw)
    }
    let p=(u,v)=>add(pin(u,v),[0,0,.058])
    for(let s of [-1,1]){
       tri(p(.5,.5),p(.5+s*.37,.25),p(.5+s*.095,.42),cream)
       tri(p(.5,.51),p(.5+s*.335,.49),p(.5+s*.23,.44),linen)
    }
    beam(p(.5,.41),p(.5,.61),.044,.043,cream)
    post(ax,az,bottom+.18,bottom+.43,.127,rope)
    for(let i=0;i<4;i++){
       let x0=ax+.19+i*.33
       beam([x0,bottom+4.57,az],[x0,bottom+4.21,az+.04],.03,.05,rope)
    }
    group('River_Flock',4)
    for(let j=0;j<9;j++){
      let x0=395+j*4.3,y=18.4+2*Math.sin(j*1.77)+.74*j,z0=141+7*Math.cos(j)
      for(let d of [-1,1]){
        tri([x0,y,z0],[x0+d*.71,y+.32,z0+.14],[x0+d*.33,y+.32,z0],indigo)
        tri([x0+d*.33,y+.32,z0],[x0+d*.71,y+.32,z0+.14],[x0+d*1.39,y+.15,z0+.15],indigo)
      }
    }
    group('Bell_Frame',5)
    arch(320,3.58,166.76)
    group('Mountain_Signs',4)
    for(let i of [H.S,H.R]){
       let [x,z]=T.pos(i),y=T.grid[i],u=x+(i===H.S?1.37:-1.45)
       box(u,y+.04,z,.81,.55,.78,stone,0,.4)
       box(u,y+.48,z,.16,1.53,.16,wood)
       box(u,y+1.27,z,1.14,.45,.14,linen,0,.22)
       beam([u-.31,y+1.27,z-.15],[u+.38,y+1.27,z+.037],.11,.09,lacquer)
       for(let k=0;k<6;k++){
          let x0=x-1.33+k*.52,z0=z-1.2+.44*k
          box(x0,I.terrain(x0,z0)+.06,z0,.37,.12,.21,cream,0,.62)
       }
    }
    group('Gate_Tea_Clerk',4)
    let x=398,y=T.grid[H.C],z=127
    box(x,y+.46,z,1.41,.96,.6,wood)
    box(x,y+.98,z,1.64,.073,.74,cream)
    box(x+.22,y+1.15,z,.22,.29,.24,lacquer)
    cyl([x-.35,y+1.16,z-.24],[x-.35,y+1.16,z+.21],.135,cream,6)
  }else{
    group('Bell_and_ties',5)

    let x=320,y=6.17,z=166.76
    let teal='#385c51',bronze='#c28c48',rust='#443a22'
    post(x,z,y+.39,y+1.02,.045,umber)
    ring(x,y+.5,z,.15,.066,bronze,10,2)
    const bell=(lo,hi,r,rt,c)=>cyl([x,y+lo,z],[x,y+hi,z],r,c,20,0,rt)
    bell(-.43,.16,.51,.357,teal)
    bell(.16,.29,.357,.29,teal)
    bell(.29,.4,.29,.115,rust)
    bell(-.48,-.37,.565,.493,bronze)
    bell(-.507,-.48,.566,.565,umber)
    bell(-.243,-.211,.474,.467,rope)
    bell(.025,.051,.41,.392,bronze)
    bell(.124,.155,.39,.385,bronze)
    bell(.164,.203,.36,.345,rope)
    for(let j=0;j<18;j++){
       let a=tau*j/18,u=Math.cos(a),w=Math.sin(a)
       let P=(r,h,delta=0)=>[x+r*Math.cos(a+delta),y+h,z+r*Math.sin(a+delta)]
       cyl(P(.426,-.091),P(.456,-.084),.032,bronze,6)
       beam(P(.491,-.307,-.103),P(.506,-.367),.021,.021,rope)
       beam(P(.506,-.367),P(.491,-.307,.103),.021,.021,rope)
    }
    post(x,z,y-.69,y-.23,.098,wood)
    const cord='#af4529'
    beam([x,y-.58,z],[x+.188,y-1.21,z+.19],.049,.052,cord)
    if(call<0){
       box(x+.194,y-1.29,z+.24,.255,.36,.044,linen,0,-.18)
       box(x+.193,y-1.29,z+.276,.091,.10,.024,lacquer,0,-.18)
       box(x+.193,y-1.15,z+.279,.203,.018,.018,rope,0,-.18)
    }else{
       for(let j=-2;j<=2;j++)beam([x+.188,y-1.19,z+.19],[x+.19+j*.038,y-1.62+.034*Math.cos(j),z+.29],.025,.033,cord)
       lantern(x+1.15,y+.24,z,.54)
    }
    if(v?.open>=0&&t>=v.open&&!v.closed)lantern(x-1.15,y+.24,z,.54)
    for(let [i,d] of [[H.S,0],[H.R,1]])if(!stamps[d]){
       let [x,z]=T.pos(i),y=T.grid[i]
       beam([x+(d?-1.52:1.29),y+1.19,z],[x+(d?-1.63:1.22),y+.47,z+.21],.12,.11,lacquer)
    }
    if(v)for(let g of v.actors){
      let [i,j]=J.pos(g,t+subT),a=g.id,k=g.e,run=!!k
      let u=i*8,w=j*8
      let d=k?Math.atan2(T.x(k.to)-T.x(g.i),T.y(k.to)-T.y(g.i)):a*1.22+.48
      if(run){u+=.71*Math.cos(d);w-=.71*Math.sin(d)}
      else if(g.i===H.H){let X=[-2.34,-2.81,-2.42][a],Z=[-.88,.165,1.5][a];u+=X;w+=Z;d=Math.atan2(-X,-Z)}else{u+=[-1.44,1.23,-1.28,1.38][a];w+=[-.28,.82,1.13,-.81][a]}
      let foot=I.terrain(u,w)
      if(J.table(0).deck[g.i]>=0||k&&J.table(0).deck[k.to]>=0)foot=J.table(0).surface[g.i]+(J.table(0).surface[k?.to??g.i]-J.table(0).surface[g.i])*(k?T.cl((t+subT-k.start)/(k.end-k.start)):0)
      if(eye&&Math.hypot(u-eye[0],w-eye[2])<.9)continue
      let s=Math.sin(d),c=Math.cos(d),P=(x,y,z=0)=>[u+x*c+z*s,foot+y,w-x*s+z*c]
      group('Walker_'+a,6)
      if(!run&&J.table(0).deck[g.i]<0){
         let under=angle=>{
            let x=u+.41*Math.cos(angle),z=w+.305*Math.sin(angle)
            return [x,I.terrain(x,z)+.027,z]
         }
         for(let i=0;i<10;i++)tri([u,foot+.027,w],under(tau*i/10),under(tau*(i+1)/10),'#6c7048',0,up)
      }
      let ink=J.c[a],skin='#c78453',f=run?Math.sin((t+subT)*4.5):0,h=1.03+Math.abs(f)*.033
      for(let r of [-1,1]){
        let hip=P(.124*r,h-.25),knee=P(.14*r,.52,r*f*.16+.082),ankle=P(.13*r,.113+Math.max(f*r,0)*.13,r*f*.31)
        beam(hip,knee,.16,.18,indigo);beam(knee,ankle,.127,.14,umber)
        beam(ankle,add(ankle,[s*.19,0,c*.19]),.16,.12,umber)
        let arm=P(.245*r,h+.25),elbow=P(.327*r,h-.03,-f*r*.18),hand=P(.29*r,h-.26,.15-f*r*.32)
        beam(arm,elbow,.165,.165,ink);beam(elbow,hand,.14,.14,ink)
        cyl(hand,add(hand,[0,-.114,0]),.067,skin,5)
      }
      cyl(P(0,h-.42),P(0,h+.31),.321,ink,8,0,.236)
      cyl(P(0,h-.01),P(0,h+.078),.296,rope,8)
      for(let r of [-1,1])beam(P(r*.09,h+.31,.18),P(-r*.08,h+.112,.26),.033,.052,linen)
      cyl(P(0,h+.29),P(0,h+.63),.148,skin,8,0,.196)
      cyl(P(0,h+.57),P(0,h+.72),.2,umber,8,0,.126)
      if(a===2||a===0)cyl(P(0,h+.57),P(0,h+.8),.405,rope,10,0,.097)
      else cyl(P(0,h+.52),P(0,h+.6),.221,ink,8)
      for(let r of [-1,1])beam(P(r*.07,h+.48,.16),P(r*.107,h+.476,.164),.021,.024,umber)
      if(g.cargo){
         cyl(P(0,h-.19,-.43),P(0,h+.28,-.43),.195,rope,6,0,.291)
         cyl(P(0,h+.28,-.43),P(0,h+.41,-.43),.231,a===1?linen:moss,6)
      }
    }
    let floatAt=v?.who>=0?Math.max(0,t-352+subT)*1.56:0
    let zBoat=161-floatAt
    if(zBoat>112&&(!v?.closed||v?.who>=0)){
       group('Barge',6)
       let x=T.stream(zBoat/8)*8,y=water+.31
       box(x,y,zBoat,2.15,.75,6.9,wood)
       for(let r of [-1,1]){
         beam([x+.92*r,y+.53,zBoat-3.65],[x+.92*r,y+.53,zBoat+3.65],.14,.3,brick)
         beam([x,y,zBoat+r*2.63],[x,y+.72,zBoat+r*4.62],1.83,.43,wood)
       }
       post(x,zBoat,y+.15,y+4.84,.115,wood)
       if(v.who>=0){
         let a=[x,y+4.76,zBoat],b=[x,y+1.4,zBoat],c=[x+.3,y+1.4,zBoat-2.49]
         tri(a,b,c,J.c[v.who+1])
       }
    }
  }

   return {items,bounds,state,count:items.reduce((a,v)=>a+v.faces.length,0)}
 }
 return {tint,make,add,sub,cross,dot,norm,mul,mix}
})()
