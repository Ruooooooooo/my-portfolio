// 108. Simple SDR demo graph with HDR intermediate fields. RGB is scene-linear until tone mapping.
function Lens108(scene,opt={}){
 const {rgb,W,H,z,dx}=scene,N=W*H,scale=W/480
 const {ev=-.2,threshold=1.14,amount=.36,focus=12,aperture=1.6,travel=.6,
        grade=.7,vig=.36,warp=.02,fringe=.23,flare=.22,early=false}=opt
 const {exp,floor,cos,sin,max,min,abs,round,sqrt}=Math
 const clamp=(x,u=0,v=1)=>min(max(u,x),v),mix=(a,b,t)=>a+t*(b-a)
 const F=(w=W,h=H)=>new Float32Array(3*w*h),balance=2**ev
 const index=(x,y,w=W,h=H)=>3*(clamp(x,0,w-1)+w*clamp(y,0,h-1))
 function bilerp(b,x,y,c,w=W,h=H){
    x=clamp(x,0,w-1);y=clamp(y,0,h-1)
    let i=floor(x),j=floor(y),k=(j*w+i)*3+c,r=i===w-1?0:3,s=j===h-1?0:3*w
    return mix(mix(b[k],b[k+r],x-i),mix(b[k+s],b[k+s+r],x-i),y-j)
 }
 function down(b,w,h){
    let u=Math.ceil(w/2),v=Math.ceil(h/2),d=F(u,v)
    for(let j=0;j<v;j++)for(let i=0;i<u;i++){
       let p=index(i*2,j*2,w,h),q=index(i*2+1,j*2,w,h),r=index(i*2,j*2+1,w,h),s=index(i*2+1,j*2+1,w,h)
       for(let c=0;c<3;c++)d[3*(j*u+i)+c]=.25*(b[p+c]+b[q+c]+b[r+c]+b[s+c])
    }
    let out=F(u,v),a=F(u,v),coef=[1,4,6,4,1]
    for(let axis=0;axis<2;axis++)for(let j=0;j<v;j++)for(let i=0;i<u;i++){
       for(let t=-2;t<=2;t++){
          let p=index(i+(axis?0:t),j+(axis?t:0),u,v),f=coef[t+2]/16
          for(let c=0;c<3;c++)(axis?out:a)[3*(j*u+i)+c]+=f*(axis?a:d)[p+c]
       }
    }
    return [out,u,v]
 }
 const moving=F(),optical=F(),bright=F(),bloom=F(),post=F(),display=F(),vel=F(),coc=F()
 const tone=x=>max(0,x)/(1+max(0,x))
 const disc=Array.from({length:12},(_,j)=>[cos(j*2.4)*sqrt((j+.5)/12),sin(j*2.4)*sqrt((j+.5)/12)])
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let i=y*W+x,p=3*i,d=travel*dx[i]
    for(let c=0;c<3;c++){
       vel[p+c]=clamp(abs(d)/(scale*5))
       if(!d)moving[p+c]=rgb[p+c]
       else for(let j=0;j<7;j++)moving[p+c]+=bilerp(rgb,x-d*(j/6-.5),y,c)/7
    }
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let i=y*W+x,p=3*i,r=clamp(aperture*(12/z[i]-12/focus),-9,9)*scale
    coc[p]=clamp(r/scale/5);coc[p+2]=clamp(-r/scale/5)
    for(let c=0;c<3;c++)optical[p+c]=moving[p+c]
    if(abs(r)>.45){
       let count=1
       for(let [u,v] of disc){
          let k=index(round(x+u*r),round(y+v*r))
          if(z[k/3]<z[i]*.8)continue
          for(let c=0;c<3;c++)optical[p+c]+=moving[k+c]
          count++
       }
       for(let c=0;c<3;c++)optical[p+c]/=count
    }
    let peak=0
    for(let c=0;c<3;c++){
       let a=balance*optical[p+c]
       optical[p+c]=early?tone(a):a
       peak=max(peak,optical[p+c])
    }
    let a=max(0,peak-threshold)/max(.000001,peak)
    for(let c=0;c<3;c++)bright[p+c]=optical[p+c]*a
 }
 let levels=[],cur=[bright,W,H]
 for(let i=0;i<4;i++)levels.push(cur=down(...cur))
 let weights=[.4,.3,.2,.1]
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let p=3*(y*W+x)
    for(let j=0;j<levels.length;j++){
       let [b,w,h]=levels[j],d=2**(j+1)
       for(let c=0;c<3;c++)bloom[p+c]+=weights[j]*bilerp(b,(x+.5)/d-.5,(y+.5)/d-.5,c,w,h)
    }
    let X=(x+.5)/scale,Y=(y+.5)/scale,g=0
    for(let k of [.44,1.16]){
       let r=((X-(240-122*k))**2+(Y-(135+60*k))**2)/((10+9*k)**2)
       g+=exp(-1.66*r)+.37*exp(-21*(r-1)*(r-1))
    }
    for(let c=0;c<3;c++)post[p+c]=optical[p+c]+amount*bloom[p+c]+flare*g*[.081,.163,.095][c]
 }
 // 3D display-linear LUT. Use a distinct target grade. Trilinear interpolation over 8 integer vertices.
 const n=17,lut=new Float32Array(n*n*n*3)
 function addr(r,g,b){return 3*(r+g*n+b*n*n)}
 for(let b=0;b<n;b++)for(let g=0;g<n;g++)for(let r=0;r<n;r++){
   let i=addr(r,g,b),x=r/16,y=g/16,v=b/16,l=.2126*x+.7152*y+.0722*v
   lut[i]=clamp((1.13*x-.04*y)*(1+.154*l)-.006)
   lut[i+1]=clamp(1.12*y+.022*x-.003)
   lut[i+2]=clamp(.945*v+.107*y+.011-.182*l)
 }
 function lookup(r,g,b,c){
   let x=min(15,floor(r*16)),y=min(15,floor(g*16)),z=min(15,floor(b*16)),v=0
   for(let k=0;k<8;k++){
      let i=k&1,j=(k>>1)&1,l=(k>>2)&1
      v+=lut[addr(x+i,y+j,z+l)+c]*(i?r*16-x:1+x-r*16)*(j?g*16-y:1+y-g*16)*(l?b*16-z:1+z-b*16)
   }
   return v
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   let p=3*(y*W+x),XX=x+.5-W*.5,YY=y+.5-H*.5,u=2*XX/W,v=2*YY/H
   let r2=(u*u+v*v)*.5,fall=max(.08,1-vig*r2*r2),f=1+warp*r2
   for(let c=0;c<3;c++){
      let k=f+fringe*(c-1)*r2*.016
      let e=fall*bilerp(post,W*.5+XX*k-.5,H*.5+YY*k-.5,c)
      display[p+c]=early?clamp(e):tone(e)
   }
   let a=display[p],b=display[p+1],d=display[p+2]
   if(grade)for(let c=0;c<3;c++)display[p+c]=mix(display[p+c],lookup(a,b,d,c),grade)
 }
 const fields=[display,rgb,moving,optical,bright,bloom,coc,vel,post]
 function picture(view=0){
   let a=fields[view],p=new Uint8ClampedArray(N*4)
   for(let i=0;i<N;i++){
     for(let c=0;c<3;c++){
       let t=a[3*i+c]
       if(view===1||view===2||view===4||view===5||((view===3||view===8)&&!early))t=tone(t)
       p[i*4+c]=255*(t<=.0031308?12.92*t:1.055*t**(1/2.4)-.055)
     }
     p[i*4+3]=255
   }
   return p
 }
 let count=0,peak=0
 for(let p=0;p<3*N;p+=3){
    let a=max(bright[p],bright[p+1],bright[p+2])
    if(a>0)count++;peak=max(peak,a)
 }
 return {fields,levels,lut,lookup,picture,count,peak,display}
}
if(typeof module!=='undefined')module.exports=Lens108
