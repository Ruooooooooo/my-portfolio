const PortFlow=(()=>{
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(x,y,u)=>x+(y-x)*u
const metrics=a=>{
 let max=0,s=0,mean=0
 for(let v of a){max=Math.max(max,Math.abs(v));s+=v*v;mean+=v}
 return {max,rms:Math.sqrt(s/a.length),mean:mean/a.length}
}
function make(nx=48,ny=48,h=1/48){
 if(!Number.isInteger(nx)||nx<3||nx>512||!Number.isInteger(ny)||ny<3||ny>512||!(h>0))throw Error('size')
 let n=nx*ny,N=()=>new Float64Array(n),u=N(),v=N(),smoke=N(),pressure=N(),scratch=N(),d=N(),curl=N(),frame=0,clock=0,last=null
 function sample(a,x,y,k=2){
    const loX=k===0?-1:0,loY=k===1?-1:0
    x=clamp(x,loX,nx-1);y=clamp(y,loY,ny-1)
    let i=Math.floor(x),j=Math.floor(y),l=Math.min(i+1,nx-1),r=Math.min(j+1,ny-1)
    function at(x,y){return x<0||y<0?0:a[y*nx+x]}
    return mix(mix(at(i,j),at(l,j),x-i),mix(at(i,r),at(l,r),x-i),y-j)
 }
 function trace(arr,k,dt){
   let out=N(),ox=k===0?.5:0,oy=k===1?.5:0
   for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
     if((k===0&&i===nx-1)||(k===1&&j===ny-1))continue
     let x=i+ox,y=j+oy,X=sample(u,x-.5,y,0),Y=sample(v,x,y-.5,1)
     out[i+j*nx]=sample(arr,i-dt*X/h,j-dt*Y/h,k)
   }
   return out
 }
 function calc(){
    let f=N(),c=N()
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
       let z=i+nx*j
       f[z]=(u[z]-(i?u[z-1]:0)+v[z]-(j?v[z-nx]:0))/h
       const right=x=>(v[x+nx*j]+(j?v[x+nx*(j-1)]:0))*.5,top=y=>(u[i+nx*y]+(i?u[i-1+nx*y]:0))*.5
       c[z]=(right(Math.min(nx-1,i+1))-right(Math.max(0,i-1))-top(Math.min(ny-1,j+1))+top(Math.max(0,j-1)))/(2*h)
    }
    return {div:f,curl:c}
 }
 function project(rounds=40){
   if(!Number.isInteger(rounds)||rounds<0||rounds>4096)throw Error('rounds')
   const measured=calc();d=measured.div
   pressure.fill(0);scratch.fill(0)
   for(let z=0;z<rounds;z++){
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
     let k=i+j*nx,s=0,m=0
     if(i>0){s+=pressure[k-1];m++}
     if(i+1<nx){s+=pressure[k+1];m++}
     if(j>0){s+=pressure[k-nx];m++}
     if(j+1<ny){s+=pressure[k+nx];m++}
     scratch[k]=mix(pressure[k],(s-d[k]*h)/m,2/3)
    }
    let a=pressure;pressure=scratch;scratch=a
   }
   for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
     let k=i+j*nx
     u[k]=i===nx-1?0:u[k]-(pressure[k+1]-pressure[k])
     v[k]=j===ny-1?0:v[k]-(pressure[k+nx]-pressure[k])
   }
   let q=calc();curl=q.curl
   last={before:metrics(d),after:metrics(q.div),post:q.div,pre:d,curl,pressure,rounds}
   return last
 }
 function init(kind='jet'){
   frame=0;clock=0;u=N();v=N();smoke=N();pressure=N();last=null
   if(kind==='jet')return
   if(kind==='split'){
    let j=Math.floor(ny/2),i=Math.floor(nx/2)-1;u[i+j*nx]=.5;smoke[i+j*nx]=1
   }else if(kind==='spot'){
     for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)smoke[i+nx*j]=Math.exp(-180*((i/nx-.68)**2+(j/ny-.54)**2))
   }else if(kind==='eddy'||kind==='still'){
      let psi=(i,j)=>i===0||i===nx||j===0||j===ny?0:(.07/h)*Math.sin(2*Math.PI*i/nx)*Math.sin(Math.PI*j/ny)
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
       let k=i+j*nx
       u[k]=psi(i+1,j+1)-psi(i+1,j)
       v[k]=psi(i,j+1)-psi(i+1,j+1)
       smoke[k]=Math.exp(-190*((i/nx-.68)**2+(j/ny-.54)**2))
      }
   }
 }
 function addSource(dt,power,xpos=.5,ypos=.095){
   let xo=xpos+.068*Math.sin(clock*5.3)
   for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
     let k=i+nx*j,x=(i+.5)/nx-xo,y=(j+.5)/ny-ypos,r=Math.exp(-295*(x*x+y*y))
     smoke[k]=Math.min(1,smoke[k]+r*dt*13*power)
     if(j<ny-1)v[k]+=dt*power*6.7*r
     if(i<nx-1)u[k]+=dt*power*(1.35*Math.cos(clock*6.3)-y*22)*r
   }
   // Both adjacent centre values must be at the same time level.
   for(let k=0;k<n-nx;k++)v[k]+=dt*.415*(smoke[k]+smoke[k+nx])
 }
 function step({dt=1/30,rounds=40,power=1,inject=true,advect=true,dissipation=.18,xpos=.5,ypos=.095}={}){
   if(!(Number.isFinite(dt)&&dt>0&&dt<=.2))throw Error('dt')
   if(advect){let a=trace(u,0,dt),b=trace(v,1,dt);u=a;v=b}
   if(inject)addSource(dt,power,xpos,ypos)
   let measure=project(rounds),mass0=metrics(smoke).mean
   smoke=trace(smoke,2,dt)
   for(let k=0;k<n;k++)smoke[k]*=Math.exp(-dt*dissipation)
   frame++;clock+=dt
   return {...measure,mass0,mass:metrics(smoke).mean}
 }
 return {nx,ny,h,n,init,calc,step,project,sample,trace,addSource,get u(){return u},get v(){return v},get smoke(){return smoke},get p(){return pressure},get frame(){return frame},get t(){return clock},get last(){return last}}
}
return {make,metrics}
})()
if(typeof module==='object')module.exports=PortFlow
const Particles=(()=>{
 function make({spacing=.045,H=.102,rho0=1,K=32,visc=2.4,fall=true}={}){
  if(!(spacing>.01&&spacing<.055&&H>.01&&H<.25&&K>=0&&K<=250&&rho0>0&&visc>=0))throw Error('fluid settings')
  const mass=rho0*spacing**2,norm=7/(Math.PI*H*H),points=[]
  let time=0
  const kernel=r=>{let q=r/H;return q<1?norm*(1-q)**4*(1+4*q):0}
  for(let j=0;j<14;j++)for(let i=0;i<9;i++)points.push({x:.073+spacing*i,y:.150+spacing*j,vx:0,vy:0,rho:0,P:0})
  function evaluate(){
   let list=[],ax=new Float64Array(points.length),ay=new Float64Array(points.length)
   for(let p of points)p.rho=mass*kernel(0)
   for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
     let a=points[i],b=points[j],x=a.x-b.x,y=a.y-b.y,r=Math.sqrt(x*x+y*y)
     if(r>=H)continue
     let w=mass*kernel(r)
     a.rho+=w;b.rho+=w
     list.push({i,j,x,y,r})
   }
   for(let p of points)p.P=K*Math.max(0,p.rho-rho0)
   for(let {i,j,x,y,r} of list){
     let a=points[i],b=points[j],z=1-r/H
     let f=mass*(a.P/(a.rho*a.rho)+b.P/(b.rho*b.rho))*20*norm*z**3/(H*H)
     let drag=visc*z
     let X=f*x+drag*(b.vx-a.vx),Y=f*y+drag*(b.vy-a.vy)
     ax[i]+=X;ay[i]+=Y;ax[j]-=X;ay[j]-=Y
   }
   return {list,ax,ay}
  }
  let state=evaluate()
  function step(dt=1/480){
    if(!(dt>0&&dt<=.05))throw Error('step')
    let r=.42*spacing
    for(let [i,p] of points.entries()){
      p.vx+=state.ax[i]*dt;p.vy+=(state.ay[i]-(fall?9.81:0))*dt
      p.x+=dt*p.vx;p.y+=dt*p.vy
      if(p.x<r){p.x=r;p.vx=.22*Math.abs(p.vx)}
      if(p.x>1-r){p.x=1-r;p.vx=-.22*Math.abs(p.vx)}
      if(p.y<r){p.y=r;p.vy=.22*Math.abs(p.vy);p.vx*=.997}
      if(p.y>1-r){p.y=1-r;p.vy=-.22*Math.abs(p.vy)}
    }
    state=evaluate();time+=dt
  }
  return {points,H,K,mass,spacing,kernel,step,evaluate,get state(){return state},get t(){return time}}
 }
 return {make}
})()
if(typeof module==='object')module.exports={PortFlow,Particles}
