// A15 / Only decodes the exact GLB subset emitted by Build.py.
// No import of external URLs or attached scripts.
function decodeAutumn(raw){
 const bytes=Uint8Array.from(atob(raw),x=>x.charCodeAt(0)),v=new DataView(bytes.buffer)
 const n=v.getUint32(12,true),d=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+n)))
 const view=i=>{const f=d.bufferViews[i];return bytes.subarray(f.byteOffset+28+n,f.byteOffset+28+n+f.byteLength)}
 function take(i){
   const a=d.accessors[i], b=view(a.bufferView)
   return new ({5126:Float32Array,5123:Uint16Array,5121:Uint8Array})[a.componentType](b.buffer,b.byteOffset,a.count*({SCALAR:1,VEC2:2,VEC3:3,VEC4:4})[a.type])
 }
 const parts=d.meshes[0].primitives.map(p=>({name:d.materials[p.material].name,idx:take(p.indices),...Object.fromEntries(Object.entries(p.attributes).map(([k,v])=>[k,take(v)]))}))
 const clip=d.animations[0],t=take(clip.samplers[0].input),Q=[null]
 for(const ch of clip.channels)Q[ch.target.node-1]=take(clip.samplers[ch.sampler].output)
 const image=new Blob([view(d.images[0].bufferView)],{type:'image/png'})
 return {parts,t,Q,image}
}
function atTime(model,t,stride){
 const T=model.t,K=model.Q
 let a=0
 while(a+stride<T.length-1&&T[a+stride]<t)a+=stride
 let b=a+stride,f=(t-T[a])/(T[b]-T[a]),poses=[[0,0,0,1]]
 for(let k=1;k<K.length;k++){
   let q=K[k],i=a*4,j=b*4,x=q[i],y=q[i+1],z=q[i+2],w=q[i+3],X=q[j],Y=q[j+1],Z=q[j+2],W=q[j+3]
   let n=1/Math.hypot(x,y,z,w),m=1/Math.hypot(X,Y,Z,W)
   let d=(x*X+y*Y+z*Z+w*W)*n*m
   if(d<0){m=-m;d=-d}
   let angle=Math.acos(Math.min(1,d)),s=Math.sin(angle)
   n*=s<1e-9?1-f:Math.sin((1-f)*angle)/s
   m*=s<1e-9?f:Math.sin(f*angle)/s
   let r=[x*n+X*m,y*n+Y*m,z*n+Z*m,w*n+W*m],norm=1/Math.hypot(...r)
   poses.push([r[0]*norm,r[1]*norm,r[2]*norm,r[3]*norm])
 }
 return poses
}
function corner(part,rot,i){
 const p=part.POSITION,x=p[3*i],y=p[3*i+1],z=p[3*i+2],r=rot[part.JOINTS_0[4*i]]
 const a=r[0],b=r[1],c=r[2],d=r[3]
 const X=2*(b*z-c*y+d*x),Y=2*(c*x-a*z+d*y),Z=2*(a*y-b*x+d*z)
 return [x+b*Z-c*Y,y+c*X-a*Z,z+a*Y-b*X]
}
function biggest(part,rot){
 let val=-1,where=0,ends
 for(let j=1;j<=23;j++)for(let i=0;i<=1;i++){
    const p=corner(part,rot,j*4-3+i),q=corner(part,rot,j*4+3*i)
    const mm=1000*Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])
    if(mm>val){val=mm;where=j;ends=[p,q]}
 }
 return {mm:val,where,ends}
}
function trace(model,stride){
 let peak=-1,when=0,above=0,mm=[]
 for(let i=0;i<=960;i++){
    const sample=biggest(model.parts[0],atTime(model,i/480,stride))
    mm.push(sample.mm)
    if(sample.mm>peak){peak=sample.mm;when=i}
    if(sample.mm>.1)above++
 }
 return {peak,when,above,mm}
}
function lens(yaw,pitch,W,H){
 const a=yaw*Math.PI/180,b=pitch*Math.PI/180
 let ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b)
 // Fit the oblique envelope as well as the fan. The turn centre is y=.116.
 const vert=.313*Math.abs(sb*sa)+.210*Math.abs(cb)+.034*Math.abs(sb*ca)
 const scale=Math.min(W/.665,H/Math.max(.466,vert*2+.043))
 const M=[ca,sb*sa,-cb*sa,0,cb,sb,sa,-sb*ca,cb*ca]
 return {M,scale,x:W/2,y:H/2,
    proj:([x,y,z])=>[W/2+scale*(M[0]*x+M[3]*(y-.116)+M[6]*z),H/2-scale*(M[1]*x+M[4]*(y-.116)+M[7]*z)]}
}
async function liveFan(canvas,model){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true})
 if(!gl)throw Error("此浏览器没有可用的 WebGL 2。可用 Blender 打开同目录的 Autumn.glb。")
 const vertex="#version 300 es\n"+"precision highp float;\nlayout(location=0) in vec3 p;\nlayout(location=1) in vec3 normal;\nlayout(location=2) in vec4 joints;\nlayout(location=3) in vec2 uv;\nlayout(location=4) in vec3 pigment;\nuniform vec4 spin[38];\nuniform mat3 viewM;\nuniform vec2 fit;\nout vec2 st;\nout vec3 P,N,C;\nflat out int J;\nvec3 rotateQ(vec3 u,vec4 q){return u+2.*cross(q.xyz,cross(q.xyz,u)+q.w*u);}\nvoid main(){\n  J=int(joints.x);\n  vec4 q=spin[J];\n  P=rotateQ(p,q);\n  vec3 vv=viewM*(P-vec3(0,.116,0));\n  N=viewM*rotateQ(normal,q);\n  gl_Position=vec4(vv.xy*fit,-vv.z*2.,1.);\n  C=pigment;st=uv;\n}"
 const fragment="#version 300 es\n"+"precision highp float;\nuniform sampler2D albedo;\nuniform int layer,mode,cut;\nin vec2 st;\nin vec3 P,N,C;\nflat in int J;\nout vec4 paint;\nvec3 srgb(vec3 c){return mix(12.92*c,1.055*pow(max(vec3(0.),c),vec3(1./2.4))-.055,step(vec3(.0031308),c));}\nvoid main(){\n  vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);\n  vec3 l=normalize(vec3(-.48,.36,.93));\n  float diffuse=max(0.,dot(n,l));\n  float high=max(0.,dot(n,normalize(l+vec3(0.,0.,1.))));\n  vec3 c=layer==0?texture(albedo,st).rgb:C;\n  if(layer==0){\n     c*=vec3(.45,.446,.432)+.65*diffuse;\n     if(!gl_FrontFacing)c=mix(c,vec3(.69,.61,.50),.34);\n     if(mode==1&&J!=cut&&J!=cut+1)c=mix(c,vec3(.09,.145,.124),.52);\n  }else if(layer==2){\n     c=c*(.45+.65*diffuse)+vec3(1.,.83,.4)*(.75*pow(high,36.)+.24*pow(high,8.));\n  }else{\n     c=c*(.39+.88*diffuse)+vec3(.58,.37,.135)*.24*pow(high,20.);\n  }\n  if(mode==2){\n     bvec3 lo=lessThan(P,vec3(-.3124101,-.090535,-.017001));\n     bvec3 hi=greaterThan(P,vec3(.3124101,.320001,.003601));\n     if(any(lo)||any(hi))c=mix(c,vec3(.95,.083,.01),.82);\n  }\n  paint=vec4(srgb(c),1.);\n}"
 const program=gl.createProgram()
 for(let [t,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   let s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
   gl.attachShader(program,s)
 }
 gl.linkProgram(program);gl.useProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 const loc=Object.fromEntries(['spin[0]','viewM','fit','layer','mode','cut'].map(k=>[k,gl.getUniformLocation(program,k)]))
 let tex=gl.createTexture(),img=new Image(),url=URL.createObjectURL(model.image)
 try{img.src=url;await img.decode()}finally{URL.revokeObjectURL(url)}
 gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.SRGB8_ALPHA8,gl.RGBA,gl.UNSIGNED_BYTE,img)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 gl.generateMipmap(gl.TEXTURE_2D)
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
 const va=model.parts.map(p=>{
   let vao=gl.createVertexArray();gl.bindVertexArray(vao)
   for(let [i,k,n] of [[0,'POSITION',3],[1,'NORMAL',3],[2,'JOINTS_0',4],[3,'TEXCOORD_0',2],[4,'COLOR_0',3]]){
     if(!p[k])continue
     gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,p[k],gl.STATIC_DRAW)
     gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,i===2?gl.UNSIGNED_BYTE:gl.FLOAT,false,0,0)
   }
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,p.idx,gl.STATIC_DRAW)
   return vao
 })
 return (r,cam,mode,cut)=>{
   let W=canvas.width,H=canvas.height
   gl.viewport(0,0,W,H)
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.uniform4fv(loc['spin[0]'],r.flat())
   gl.uniformMatrix3fv(loc.viewM,false,cam.M);gl.uniform2f(loc.fit,cam.scale*2/W,cam.scale*2/H)
   gl.uniform1i(loc.mode,mode);gl.uniform1i(loc.cut,cut)
   va.forEach((v,i)=>{
     gl.bindVertexArray(v);gl.uniform1i(loc.layer,i)
     gl.drawElements(gl.TRIANGLES,model.parts[i].idx.length,gl.UNSIGNED_SHORT,0)
   })
   gl.bindVertexArray(null)
 }
}
