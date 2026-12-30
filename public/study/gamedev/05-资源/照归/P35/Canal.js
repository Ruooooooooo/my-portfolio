function LitCanal(canvas,glsl=MoonShader){
 const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true})
 if(!gl)throw Error('没有可用的 WebGL 2')
 const K=Kite,H=ReturnLight,R=LightRun,{add,sub,norm,cross,mul,mat}=K
 const compile=(vs,fs)=>{
   let p=gl.createProgram()
   for(let [src,t] of [[vs,gl.VERTEX_SHADER],[fs,gl.FRAGMENT_SHADER]]){
     let sh=gl.createShader(t);gl.shaderSource(sh,src);gl.compileShader(sh)
     if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
     gl.attachShader(p,sh);gl.deleteShader(sh)
   }
   gl.linkProgram(p)
   if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
   let desc=[]
   for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
     let {name,type}=gl.getActiveUniform(p,i)
     desc.push([name,gl.getUniformLocation(p,name),type])
   }
   return opt=>{
     gl.useProgram(p)
     for(let [name,u,t] of desc){
       let v=opt[name]
       if(v===undefined)throw Error('missing: '+name)
       if(t===gl.FLOAT_VEC2)gl.uniform2fv(u,v)
       else if(t===gl.FLOAT_VEC3)gl.uniform3fv(u,v)
       else if(t===gl.FLOAT_MAT3)gl.uniformMatrix3fv(u,false,v)
       else if(t===gl.FLOAT_MAT4)gl.uniformMatrix4fv(u,false,v)
       else if(t===gl.FLOAT)gl.uniform1f(u,v)
       else gl.uniform1i(u,v)
     }
   }
 }
 const lit=compile(glsl.vs,glsl.fs),shadow=compile(glsl.vs,'#version 300 es\nvoid main(){}'),sky=compile(glsl.full,glsl.sky),beam=compile(glsl.beam,glsl.gold),finish=compile(glsl.full,glsl.post)
 function bind(i,tex){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex)}
 function texture(width,height,depth=false,sky=false){
    let tex=gl.createTexture()
    bind(6,tex)
    if(sky){
       let archive=azureHill()
       gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,archive)
       gl.generateMipmap(gl.TEXTURE_2D)
    }else if(!depth)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    else gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,width,height,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,sky?gl.REPEAT:gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,sky?gl.LINEAR_MIPMAP_LINEAR:depth?gl.NEAREST:gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,depth?gl.NEAREST:gl.LINEAR)
    bind(6,null)
    return tex
 }
 function target(w,h,simple=false){
    let fb=gl.createFramebuffer(),d=texture(w,h,true),image=simple?null:texture(w,h)
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,d,0)
    if(simple){gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)}
    else gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,image,0)
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('附件不全')
    return {w,h,d,image,begin:()=>{
       gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h)
       gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    },release:()=>{gl.deleteTexture(d);if(image)gl.deleteTexture(image);gl.deleteFramebuffer(fb)}}
 }
 const azure=texture(0,0,false,true)
 function mesh(lens){
   let va=gl.createVertexArray(),buf=gl.createBuffer(),stride=lens.reduce((a,b)=>a+b,0)
   gl.bindVertexArray(va)
   gl.bindBuffer(gl.ARRAY_BUFFER,buf)
   let n=0
   for(let [i,w] of lens.entries()){
      gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,w,gl.FLOAT,false,4*stride,4*n)
      n+=w
   }
   return {va,buf,set:(v,dynamic=false)=>{
       gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,buf)
       gl.bufferData(gl.ARRAY_BUFFER,v,dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW)
   }}
 }
 let bank=mesh([3,3,3,1,1]),ray=mesh([3,2]),sunMap,pool,paper,stamp='',index=-1,data=new Float32Array(44*16),tags,count,water,geometry,rayCount=0
 function loadBay(c,i){
   if(index===i)return
   const groups=R.field(c,i)
   tags=groups.map(g=>g.name)
   if(tags.length>44)throw Error('骨架组过多')
   count=groups.reduce((n,g)=>n+3*g.faces.length,0)
   geometry=new Float32Array(count*11)
   let ptr=0
   for(let [j,group] of groups.entries()){
     if(group.name==='Lake')water=ptr/11
     for(let raw of group.faces){
        let a=raw.slice(0,3),b=raw.slice(3,6),p=raw.slice(6,9)
        let n=norm(cross(sub(b,a),sub(p,a))),v=parseInt(raw[9].slice(1),16),co=[v>>16,v>>8&255,v&255].map(t=>t/255)
        for(let x of [a,b,p]){
           geometry.set([...x,...n,...co,raw[10],j],ptr);ptr+=11
        }
     }
   }
   bank.set(geometry);index=i
 }
 function prepareBeam(g){
    let list=[],length=0,eye=g.C.eye,world=g.beams
    for(let j=1;j<world.length;j++){
       let a=world[j-1],b=world[j],d=sub(b,a),v=norm(cross(d,sub(eye,a))),side=mul(v,.218)
       let end=length+Math.hypot(...d)
       function p(x,u,t){list.push(...add(x,mul(side,u)),t,u)}
       p(a,-1,length);p(a,1,length);p(b,-1,end)
       p(b,-1,end);p(a,1,length);p(b,1,end)
       length=end
    }
    rayCount=list.length/5
    if(rayCount)ray.set(new Float32Array(list),true)
 }
 function draw(b,t,o={}){
   let {width:w,height:h}=canvas,ratio=w/h,lite=o.lite?1:0
   let g=R.scene(b,t,ratio,o),C=g.C
   loadBay(b.c,b.index)
   let D=o.mapSize??(lite?768:1792),div=o.div??(lite?4:2),id=[w,h,D,div].join()
   if(stamp!==id){
      
      sunMap?.release();pool?.release();paper?.release()
      sunMap=target(D,D,true);pool=target(Math.round(w/div),Math.round(h/div))
      paper=target(w,h);stamp=id
   }
   for(let j=0;j<tags.length;j++)data.set(g.beats[tags[j]]||mat(),16*j)
   let forward=mul(g.sun,-1),a=norm(cross(forward,[0,1,0])),u=cross(a,forward)
   let solar=[0,1,2].flatMap(i=>[a[i]/14,u[i]/14,forward[i]/29])
   let uv=pos=>{let [x,y]=R.project(C,pos,ratio);return [x,1-y]}
   const common={...C,front:C.forward,scale:[C.q/ratio,C.q],size:[w,h],lamp:g.light,sun:g.sun,solar,goal:g.goalP,boat:g.vessel,mask:o.rayMask??b.r.mask,seconds:t,'world[0]':data,mode:o.mode||0,glow:1.,selected:o.selected??-1,opened:o.power??+b.r.reach,lite:o.compare??lite,depth:0,skyTex:1,reflectTex:2}
   let calls=0,triangles=0
   const send=n=>{gl.drawArrays(gl.TRIANGLES,0,n);calls++;triangles+=n/3}
   prepareBeam(g)
   bind(0,null);bind(1,azure);bind(2,null);bind(3,null);bind(4,null)
   sunMap.begin()
   gl.enable(gl.DEPTH_TEST);gl.bindVertexArray(bank.va)
   shadow({...common,stage:1});send(water)
   bind(0,sunMap.d)
   function paint(stage){
      let o={...common,stage,mode:stage===2?0:common.mode}
      gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null)
      sky(o);send(3)
      gl.enable(gl.DEPTH_TEST);gl.bindVertexArray(bank.va)
      lit(o);send(stage===2?water:count)
      if(rayCount&&(!o.mode||o.mode===5)){
        gl.bindVertexArray(ray.va);gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE,gl.ONE)
        gl.depthMask(false);beam(o);send(rayCount);gl.depthMask(true)
        gl.disable(gl.BLEND)
      }
   }
   pool.begin();paint(2)
   bind(2,pool.image);paper.begin();paint(0)
   gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h)
   bind(3,paper.image);bind(4,paper.d)
   gl.bindVertexArray(null)
   finish({imageTex:3,zTex:4,size:[w,h],targetUV:uv(g.goalP),holderUV:uv(g.light),mode:o.mode||0,t,fire:o.power??+b.r.reach,look:g.open});send(3)
   let err=gl.getError()
   if(err)throw Error('绘制失败 '+err)
   return {...g,stats:{w,h,vertices:count,bytes:geometry.byteLength,shadows:sunMap.w,reflections:[pool.w,pool.h],triangles,calls}}
 }
 return {gl,draw}
}
