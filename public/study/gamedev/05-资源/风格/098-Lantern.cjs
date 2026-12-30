// 098 • No dependencies. Object is in right-handed space and looks along +Z.
// The viewer uses an orthographic camera, y points up in raster buffers.
function Lantern98(){
const tau=Math.PI*2,{sin,cos,abs,max,min,floor,ceil,sqrt,hypot,PI}=Math
const sub=(a,b)=>a.map((v,i)=>v-b[i]),unit=a=>a.map(x=>x/max(1e-10,hypot(...a)))
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
const sat=x=>max(0,min(1,x)),rad=t=>t*PI/180
function model(n=32){
 const P=[],F=[],E=new Map()
 const point=v=>P.push(v)-1
 function tri(a,b,c,id){
   let r=cross(sub(P[b],P[a]),sub(P[c],P[a])),len=hypot(...r)
   if(len<1e-8)return
   let k=F.push({v:[a,b,c],n:unit(r),id})-1
   for(let [u,v] of [[a,b],[b,c],[c,a]]){
      let key=min(u,v)+','+max(u,v)
      if(!E.has(key))E.set(key,{a:u,b:v,f:[]})
      E.get(key).f.push(k)
   }
 }
 function run(rows,cols,f,id,cap=true){
   let r=Array.from({length:rows},(_,j)=>Array.from({length:cols},(_,i)=>point(f(i/cols,j))))
   for(let j=1;j<rows;j++)for(let i=0;i<cols;i++){
      let a=r[j-1],b=r[j],k=(i+1)%cols
      tri(a[i],a[k],b[k],id);tri(a[i],b[k],b[i],id)
   }
   if(cap)for(let j of [0,rows-1]){
      let v=r[j],m=point([0,1,2].map(t=>v.reduce((s,k)=>s+P[k][t]/cols,0)))
      v.forEach((a,i)=>{let b=v[(i+1)%cols];if(j===0)tri(m,b,a,id);else tri(m,a,b,id)})
   }
 }
 function lathe(profile,id,cols=n,x=0,z=0){
  run(profile.length,cols,(u,j)=>[x+sin(tau*u)*profile[j][0],profile[j][1],z+cos(tau*u)*profile[j][0]],id)
 }
 // Plinth, dark inset, brass ring, milk glass and cap.
 lathe([[.306,-.75],[.344,-.729],[.349,-.672],[.306,-.648],[.298,-.591],[.265,-.527],[.258,-.49]],0)
 lathe([[.301,-.634],[.321,-.626],[.321,-.599],[.301,-.593]],1)
 lathe([[.263,-.534],[.318,-.514],[.318,-.476],[.282,-.457]],1)
 let glass=Array.from({length:14},(_,i)=>[.228+.037*sin(PI*i/13),-.46+.702*i/13])
 lathe(glass,2)
 for(let y of [-.361,-.164,.067,.205])lathe([[.26,y-.013],[.276,y-.007],[.276,y+.007],[.26,y+.013]],1)
 lathe([[.275,.229],[.324,.242],[.324,.277],[.309,.299],[.17,.363],[.159,.396]],0)
 lathe([[.135,.364],[.143,.47],[.192,.485],[.193,.512],[.136,.54],[.111,.591],[.071,.616]],1)
 lathe([[.142,.405],[.148,.417],[.148,.441],[.142,.452]],3)
 lathe([[.065,.615],[.069,.634],[.044,.658],[.023,.684]],0,16)
 for(let i=0;i<4;i++){let u=(i+.5)/4*tau
    lathe([[.016,-.482],[.025,-.456],[.016,-.388],[.016,.188],[.025,.223],[.02,.245]],0,10,.27*sin(u),.27*cos(u))
 }
 // The handle is swept around a semicircle. A shared angular index closes each tube.
 run(43,10,(u,j)=>{
    let angle=(j/42*1.15-.075)*PI
    let w=.382+.018*cos(tau*u)
    return [w*cos(angle),.322+w*sin(angle)*1.33,.018*sin(tau*u)]
 },1)
 for(let s of [-1,1])lathe([[.048,.186],[.048,.293],[.033,.333]],1,10,.348*s,0)
 // Each side of the switch has a distinct material identity.
 lathe([[.04,-.678],[.054,-.639],[.04,-.568]],3,12,.084,.306)
 const edges=[...E.values()]
 let counts=[0,0,0,0]
 for(let e of edges){
    counts[min(e.f.length,3)]++
    if(e.f.length===2){
      let a=F[e.f[0]],b=F[e.f[1]]
      e.cos=min(1,max(-1,dot(a.n,b.n)));e.angle=Math.acos(e.cos)*180/PI
    }
 }
 return {P,F,edges,counts}
}
function render(mesh,{side=640,yaw=23,pitch=15,cut=32,width=2.8,mode=0,bias=.002,hide=true,precise=true,zoom=.55}={}){
 let m=side*zoom,{P,F,edges}=mesh
 let c=cos(rad(yaw)),s=sin(rad(yaw)),a=cos(rad(pitch)),b=sin(rad(pitch))
 function rotate([x,y,z]){let w=x*s+z*c;return [x*c-z*s,a*y-b*w,b*y+a*w]}
 let screen=P.map(p=>{let [x,y,z]=rotate(sub(p,[0,.025,0]));return [side*.5+m*x,side*.5+m*y,z]})
 let fs=F.map(f=>rotate(f.n)),ori=fs.map(n=>n[2]),size=side*side
 let z=new Float32Array(size).fill(-2),idx=new Int32Array(size).fill(-1)
 const cells=ceil(side/8),lists=Array.from({length:cells*cells},()=>[]),planes=[]
 function nearer(X,Y,Z,i,j){
   for(let k of lists[(X>>3)+cells*(Y>>3)]){
     if(k===i||k===j)continue
     let {p,e,f,det}=planes[k]
     let u=X-p[0],v=Y-p[1]
     let l=(u*f[1]-v*f[0])/det,h=(v*e[0]-u*e[1])/det
     if(l<0||h<0||l+h>1)continue
     if(p[2]+l*e[2]+h*f[2]>Z+bias)return true
   }
   return false
 }
 // Rasterize at pixel centres. Larger view z means nearer.
 for(let k=0;k<F.length;k++){
  if(ori[k]<=1e-6)continue
  let [p,q,r]=F[k].v.map(v=>screen[v]),e=sub(q,p),f=sub(r,p),det=e[0]*f[1]-e[1]*f[0]
  if(det<=1e-7)continue
  let x0=max(0,floor(min(p[0],q[0],r[0]))),x1=min(side-1,ceil(max(p[0],q[0],r[0])))
  let y0=max(0,floor(min(p[1],q[1],r[1]))),y1=min(side-1,ceil(max(p[1],q[1],r[1])))
  if(precise){
    planes[k]={p,e,f,det}
    for(let j=y0>>3;j<=(y1>>3);j++)for(let i=x0>>3;i<=(x1>>3);i++)lists[i+j*cells].push(k)
  }
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    let u=x+.5-p[0],v=y+.5-p[1]
    let l=(u*f[1]-v*f[0])/det,h=(v*e[0]-u*e[1])/det
    if(l<0||h<0||l+h>1)continue
    let d=p[2]+l*e[2]+h*f[2],t=x+side*y
    if(d>z[t]){z[t]=d;idx[t]=k}
  }
 }
 let lines=[],counts=[0,0,0,0],pass=0,tested=0
 for(let e of edges){
    if(e.f.length>2)continue
    let [i,j]=e.f,A=ori[i]>1e-6,B=j!=null&&ori[j]>1e-6
    let t=j==null?2:A!==B?0:(A&&e.angle>=cut)?1:3
    if(t===3&&mode!==2)continue
    if(t===1&&mode===1)continue
    counts[t]++
    let p=screen[e.a],d=sub(screen[e.b],p),L=hypot(d[0],d[1])
    if(L<.01)continue
    let steps=max(1,ceil(L*1.55)),start=-1
    const segment=(u,v)=>lines.push({a:[p[0]+d[0]*u,side-p[1]-d[1]*u],b:[p[0]+d[0]*v,side-p[1]-d[1]*v],t,w:width*[1,.56,.83,.19][t]})
    for(let k=0;k<steps;k++){
       let u=(k+.5)/steps,X=p[0]+d[0]*u,Y=p[1]+d[1]*u,Z=p[2]+d[2]*u
       let x=floor(X),y=floor(Y),visible=false
       if(x>=0&&x<side&&y>=0&&y<side){
         let h=x+y*side
         // Edges bordering the first-hit face are kept even when the sample centre is slightly off the edge.
         visible=!hide||(precise?!nearer(X,Y,Z,i,j):(idx[h]===i||idx[h]===j||Z+bias>=z[h]))
       }
       if(visible&&start<0)start=k
       if(!visible&&start>=0){segment(start/steps,k/steps);start=-1}
       pass+=+visible;tested++
    }
    if(start>=0)segment(start/steps,1)
 }
 const colors=[[.09,.157,.183],[.67,.306,.086],[1.,.763,.368],[.661,.062,.024]]
 const light=unit([-.68,.78,.65])
 let shades=fs.map((n,k)=>{
    let id=F[k].id,bright=max(0,dot(light,n)),glow=id===2
    let l=glow?.89+.1*bright:.263+.756*bright
    let spec=glow?0:.46*Math.pow(max(0,dot(n,unit([-.372,.43,1]))),42)
    return colors[id].map((x,i)=>sat(x*l+spec))
 })
 let enc=c=>Math.round(255*(c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055))
 function pixel(x,y,what=0){
    let h=x+side*y,k=idx[h],valid=k>=0
    if(what===1){let v=valid?Math.round((.5+.45*z[h])*255):0;return [v,v,v,255]}
    if(what===2)return valid?[...fs[k].map(q=>Math.round((q*.5+.5)*255)),255]:[128,128,128,255]
    if(what===3)return [valid?(F[k].id+1)*51:0,0,0,255]
    if(!valid)return [241,233,211,255]
    let t=.95+.095*sin(y*.21+x*.015)
    return [...shades[k].map(q=>enc(min(1,q*t))),255]
 }
 return {z,idx,lines,counts,pass,tested,pixel,side}
}
const inks=['#152a36','#8f412d','#1b8078','#8e9693']
function svg(result,mono=false){
 let {lines,side}=result,paths=new Map()
 for(let e of lines){
   let t=e.t
   if(!paths.has(t))paths.set(t,{d:'',w:e.w})
   let pair=p=>p.map(v=>v.toFixed(2)).join(' ')
   paths.get(t).d+='M'+pair(e.a)+'L'+pair(e.b)
 }
 let a='<svg xmlns="http://www.w3.org/2000/svg" width="'+side+'" height="'+side+'" viewBox="0 0 '+side+' '+side+'">'
 for(let t of [3,1,2,0])if(paths.has(t)){
    let p=paths.get(t)
    a+='<path id="class'+t+'" fill="none" stroke="'+inks[mono?0:t]+'" stroke-width="'+p.w.toFixed(3)+'" stroke-linecap="round" d="'+p.d+'"/>'
 }
 return a+'</svg>'
}
return {model,render,svg,inks}
}
if(typeof module!=="undefined")module.exports=Lantern98
