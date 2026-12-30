function Streamers(canvas){
 const W=canvas.width=1200,H=canvas.height=840,g=canvas.getContext('2d',{alpha:false})
 const sky=AprilSky(),img=g.createImageData(W,H),dst=img.data
 const {nx,nv,vertices:v}=PaperCarp,dep=new Float32Array(W*H)
 const cloth=[false,true].map(r=>CarpPrint(r,.5).getContext('2d').getImageData(0,0,1024,768).data)
 const {max,min,ceil,floor,abs,cos,sin,PI,sqrt}=Math
 const stride=nv+1,points=v.map(()=>new Float64Array(10))
 const F=[...Array(nx+1)].map(()=>[0,0,0])
 function read(isRed,mode,t,s){
   // Raw file: Unity xyz in m, UE xyz in cm. Normalize both to right, up, forward in m.
   let key=isRed?mode:0
   if(key===3)t=(t+48)%64
   if(key===4)s=64-s
   t=t<0?(t%64+64)%64:t>64?t%64:t
   let j=floor(t),q=t-j,p=CarpProof[65*j+s],n=CarpProof[65*min(64,j+1)+s]
   function k(i){return p[i]*(1-q)+n[i]*q}
   if(!isRed)return [k(0),k(1),k(2)]
   if(key===2)return [k(5)*.01,k(3)*.01,k(4)*.01]
   let c=key===1?.0001:.01
   return [k(4)*c,k(5)*c,k(3)*c]
 }
 function render(t,mode,spin){
   const angle=spin*PI/180,cs=cos(angle),sn=sin(angle),scale=354
   let X0=188+(1-cs)*407
   dst.set(sky.data);dep.fill(Infinity)
   function thread(x,y,x1,y1,thick,rgb){
     const len=Math.ceil(Math.hypot(x-x1,y-y1))
     for(let i=0;i<=len;i++){
       let j=round(x+(x1-x)*i/len),k=round(y+(y1-y)*i/len)
       for(let yy=k-thick;yy<=k+thick;yy++){
         for(let xx=j-thick;xx<=j+thick;xx++){
           if(xx<0||xx>=W||yy<0||yy>=H)continue
           let q=(yy*W+xx)*4;dst[q]=rgb[0];dst[q+1]=rgb[1];dst[q+2]=rgb[2]
         }
       }
     }
   }
   function round(x){return Math.round(x)}
   function triangle(a,b,c,tex){
      // Orthographic 3D: scan a triangle and interpolate UVs, normal lighting and Z.
      if(a[1]>b[1]){let u=a;a=b;b=u}
      if(b[1]>c[1]){let u=c;c=b;b=u}
      if(a[1]>b[1]){let u=a;a=b;b=u}
      let A=a[0],B=a[1],x1=b[0]-A,y1=b[1]-B,x2=c[0]-A,y2=c[1]-B
      let det=x1*y2-x2*y1
      if(abs(det)<.00001)return
      const ax=y2/det,bx=-y1/det,ay=-x2/det,by=x1/det
      const u1=b[3]-a[3],u2=c[3]-a[3],v1=b[4]-a[4],v2=c[4]-a[4]
      const sx=1024*(ax*u1+bx*u2),sy=768*(ax*v1+bx*v2)
      const z1=b[2]-a[2],z2=c[2]-a[2],dz=ax*z1+bx*z2
      const l1=b[5]-a[5],l2=c[5]-a[5],dl=ax*l1+bx*l2
      let ym=min(H,ceil(c[1]-.5))
      for(let y=max(0,ceil(B-.5));y<ym;y++){
         let h=y+.5-B
         let r=A+x2*h/y2
         let s=h<y1?A+x1*h/y1:b[0]+(x2-x1)*(h-y1)/(y2-y1)
         let xl=max(0,ceil(min(r,s)-.5)),xr=min(W,ceil(max(r,s)-.5))
         let ba=(xl+.5-A)*ax+ay*h,bb=(xl+.5-A)*bx+by*h
         let u=(a[3]+ba*u1+bb*u2)*1024,vv=(a[4]+ba*v1+bb*v2)*768
         let z=a[2]+ba*z1+bb*z2,l=a[5]+ba*l1+bb*l2
         for(let x=xl,k=y*W+x;x<xr;x++,k++,z+=dz,u+=sx,vv+=sy,l+=dl){
           if(z>=dep[k])continue
           dep[k]=z
           let uu=min(1022.99999,max(0,u-.5)),tt=min(766.99999,max(0,vv-.5))
           let h=uu-floor(uu),v0=tt-floor(tt),j=4*(floor(tt)*1024+floor(uu)),d=4*k
           let w0=(1-h)*(1-v0)*l,w1=h*(1-v0)*l,w2=(1-h)*v0*l,w3=h*v0*l
           for(let ch=0;ch<3;ch++,j++)dst[d+ch]=tex[j]*w0+tex[j+4]*w1+tex[j+4096]*w2+tex[j+4100]*w3+(ch===0?9:ch===1?6:5)
         }
      }
   }
   for(let id=0;id<2;id++){
      let y0=248+id*305
      for(let i=0;i<=nx;i++)F[i]=read(id,mode,t,i)
      for(let i=0;i<v.length;i++){
         let e=points[i],p=v[i],d=F[floor(i/stride)]
         let x=p[0]+d[0],y=p[1]+d[1],z=p[2]+d[2]
         e[0]=X0+scale*(x*cs-z*sn);e[1]=y0-y*scale;e[2]=x*sn+z*cs
         e[3]=p[3];e[4]=p[4];e[6]=x;e[7]=y;e[8]=z
      }
      for(let j of [0,10,20,30]){
         let a=points[j]
         thread(95,y0,a[0],a[1],1,[114,83,55])
         thread(95,y0-1,a[0],a[1]-1,0,[251,222,153])
      }
      for(let i=0;i<v.length;i++){
         let u=floor(i/stride),j=i%stride,e=points[i]
         let r=points[i>=nx*stride?i:i+stride],l=points[i<stride?i:i-stride]
         let d=points[u*stride+(j+1)%nv],b=points[u*stride+(j+nv-1)%nv]
         let x=r[6]-l[6],y=r[7]-l[7],z=r[8]-l[8]
         let a=d[6]-b[6],h=d[7]-b[7],k=d[8]-b[8]
         let X=y*k-z*h,Y=z*a-x*k,Z=x*h-y*a
         let normal=1/sqrt(X*X+Y*Y+Z*Z+1e-16)
         let view=(sn*X+cs*Z)*normal
         let light=(.24*X+.815*Y-.52*Z)*normal
         let lit=.70+.27*light+.10*(1-abs(view))+.04*sin(e[4]*163.36+e[3]*11)
         e[5]=view>.035?lit*.43:max(.46,lit+.115)
      }
      for(let s=0;s<nx;s++)for(let j=0;j<nv;j++){
         let i=s*stride+j,p=points[i],q=points[i+1],r=points[i+stride+1],b=points[i+stride]
         triangle(p,q,r,cloth[id]);triangle(p,r,b,cloth[id])
      }
   }
   g.putImageData(img,0,0)
 }
 return {render,read}
}
