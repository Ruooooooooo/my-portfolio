// 110. Full-resolution TAA or 2x per-axis temporal reconstruction.
// Four phases of samples. The unjittered history uses output pixel centres.
function Ferry110(geometry){
 const W=320,H=180,N=W*H
 const {abs,min,max,sin,cos,round,floor,sqrt}=Math
 const clamp=(x,u=0,v=1)=>min(max(u,x),v),frac=x=>x-floor(x)
 const lut=[[0,0,0],[.37,.62,.73],[1,.85,.56],[.077,.246,.282],[.036,.219,.28],
 [.934,.173,.042],[.03,.083,.093],[.016,.024,.04],[.99,.615,.169]]
 const phases=[[-.25,-.25],[.25,.25],[.25,-.25],[-.25,.25]]
 const frames=(n,frozen)=>geometry.frame(frozen?37:n)
 function bilerp(p,u,v,f,w=W,h=H,D=3){
   let a=clamp(u,0,w-1),b=clamp(v,0,h-1),x=floor(a),y=floor(b),t=a-x,r=b-y
   let i=D*(y*w+x)+f,j=x===w-1?0:D,k=y===h-1?0:D*w
   return (p[i]*(1-t)+p[i+j]*t)*(1-r)+(p[i+k]*(1-t)+p[i+k+j]*t)*r
 }
 function context(n,opt){
    let s=frames(n,opt.still)
    return {s,T:lut.map((_,k)=>geometry.projection(s,k)),n}
 }
 function shade(field,x,y,p,k,opt){
    let {s,n,T}=field,id=geometry.coord(s,x,y),[a,b,z]=T[id],u=(x-a)/z,v=(y-b)/z
    let color=lut[id],f=1
    if(id===1)f=.57+.37*y/100+.06*sin(.15*y+.01*u)
    if(id===3)f=.85+.18*cos(u*.05)
    if(id===4){
       f=.74+.49*frac(sin(u*.018+floor(y*.71)*14.745)*13.1)
       if(sin(u*.86+floor(y*.4)*.59)>.58)color=[.225,.44,.477]
    }
    if(id===6)f=.87+.56*cos(v*.45)
    if(id===5||id===8){
       let d=frac((u+.23*v)/3.67)
       f=d<.54?.35:1
       if(id===5&&opt.flash&&n>=37)color=[.087,.697,.55]
    }
    for(let c=0;c<3;c++)p[k+c]+=color[c]*f
    return id
 }
 function low(n,opt){
    let step=opt.scale||2,w=W/step,h=H/step,src=new Float32Array(3*w*h),id=new Uint8Array(w*h)
    let phase=(n%4+4)%4,[jx,jy]=opt.jitter?phases[phase]:[0,0],world=context(n,opt)
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
        id[i]=shade(world,(x+.5+jx)*step,(y+.5+jy)*step,src,i*3,opt)
    }
    return {src,id,jx,jy,step,w,h,world,n}
 }
 function resolve(a,last,opt){
   let {src,id,jx,jy,step,w,h,world,n}=a,mode=opt.mode
   let out=new Float32Array(N*3),keep=new Uint8Array(N),visible=new Uint8Array(N),direct=new Uint8Array(N),
     reason=new Uint8Array(N),current=new Float32Array(N*3),history=new Float32Array(N)
   let hit=0,propagated=0,reject=0,clipped=0
   for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
      let u=(x+.5)/step-.5-jx,v=(y+.5)/step-.5-jy
      let ix=clamp(round(u),0,w-1),iy=clamp(round(v),0,h-1),k=iy*w+ix
      let j=visible[i]=id[k],loc=world.T[j],old=last?last.world.T[j]:loc
      let measured=step===1||!opt.jitter||(abs(u-ix)<.01&&abs(v-iy)<.01)
      if(measured){hit++;direct[i]=1}
      let sign=mode===1?0:opt.reverse?-1:1
      let X=x+sign*((x+.5-loc[0])*old[2]/loc[2]+old[0]-.5-x)
      let Y=y+sign*((y+.5-loc[1])*old[2]/loc[2]+old[1]-.5-y)
      let valid=!!(last&&mode&&X>=0&&Y>=0&&X<=W-1&&Y<=H-1),idx=round(X)+W*round(Y)
      if(valid&&mode>=3&&last.visible[idx]!==j)valid=false
      if(valid&&mode>=3&&opt.reactive&&opt.flash&&n===37&&j===5)valid=false
      if(!valid&&mode&&last){reason[i]=1;reject++}
      let use=valid&&last.keep[idx]
      let hWeight=use?(measured?opt.weight:1):0
      if(use){propagated++;history[i]=hWeight}
      keep[i]=measured||use?1:0
      if(!measured&&use)visible[i]=last.visible[idx]
      let clippedHere=false
      for(let t=0;t<3;t++){
         let base=current[3*i+t]=step===1?src[k*3+t]:bilerp(src,u,v,t,w,h),prior=0
         if(use){
           prior=bilerp(last.out,X,Y,t)
           if(mode===4){
             let mn=1e5,mx=-1e5
             for(let b=-1;b<=1;b++)for(let d=-1;d<=1;d++){
                let value=src[3*(clamp(iy+b,0,h-1)*w+clamp(ix+d,0,w-1))+t]
                mn=min(mn,value);mx=max(mx,value)
             }
             let limited=clamp(prior,mn-.008,mx+.008)
             if(abs(limited-prior)>.00001)clippedHere=true
             prior=limited
           }
         }
         out[i*3+t]=base*(1-hWeight)+prior*hWeight
      }
      if(clippedHere){clipped++;reason[i]=2}
   }
   return {world,out,visible,keep,current,history,reason,direct,n,jx,jy,counts:[hit,propagated,reject,clipped]}
 }
 function check(a,opt){
    // Compare to single high-resolution pixel centres for reconstruction, or 4 samples for native AA.
    let ref=new Float32Array(N*3),cost=0,area=0,sail=0
    let points=opt.scale===1?phases:[[0,0]]
    for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k++){
       let id
       for(let [u,v] of points)id=shade(a.world,x+.5+u,y+.5+v,ref,3*k,opt)
       for(let j=3*k;j<3*k+3;j++){
          ref[j]/=points.length
          let e=abs(ref[j]-a.out[j])
          cost+=e;if(id===5){area++;sail+=e}
       }
    }
    return Object.assign(a,{ref,error:cost/(N*3),sail:sail/max(1,area)})
 }
 function run(n,o={}){
   let opt={scale:2,mode:4,steps:8,weight:.78,still:false,jitter:true,flash:false,reactive:false,reverse:false,...o}
   let last=null
   for(let j=max(0,n-opt.steps+1);j<=n;j++)last=resolve(low(j,opt),last,opt)
   return check(last,opt)
 }
 function picture(a,m=0){
    let out=new Uint8ClampedArray(N*4)
    for(let i=0;i<N;i++){
       for(let c=0;c<3;c++){
         let k=i*3+c,val=a.out[k]
         if(m===1)val=a.current[k]
         if(m===2)val=a.ref[k]
         if(m===3)val=abs(a.out[k]-a.ref[k])*4
         if(m===4)val=a.direct[i]?[.97,.49,.08][c]:.025
         if(m===5)val=a.reason[i]===1?[.94,.123,.017][c]:a.reason[i]===2?[.067,.67,.77][c]:.013
         if(m===6)val=a.history[i]
         out[i*4+c]=255*(val<.0031308?12.92*clamp(val):1.055*clamp(val)**(1/2.4)-.055)
       }
       out[i*4+3]=255
    }
    return out
 }
 return {run,picture,resolve,low,check}
}
if(typeof module!=='undefined')module.exports=Ferry110
