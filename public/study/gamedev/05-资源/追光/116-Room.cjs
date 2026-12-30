// Fixed pixel centre, diffuse surfaces, rectangular emitter. Linear radiance everywhere until display.
// method 0 BSDF, 1 light (NEE), 2 MIS (power), 3 deliberate double counting.
function Room116(create){
 const geo=create(),{plus,sub,mul,product,dot,cross,unit,at,camera,ball,tri,quad,shapes,build,clear,hit,stats}=geo
 const {min,max,sqrt,cos,sin,exp,pow,PI}=Math
 const eye=camera([0,1.52,5.5],[0,1.39,0],35)
 let white=[.758,.743,.689],ruby=[.78,.084,.032],jade=[.034,.56,.47],honey=[.89,.44,.08]
 const a=2.1,f=1.32,g=-2.65,h=3
 quad([-a,0,g],[a,0,g],[a,0,f],[-a,0,f],white)
 quad([-a,h,g],[a,h,g],[a,h,f],[-a,h,f],white)
 quad([-a,0,g],[a,0,g],[a,h,g],[-a,h,g],white)
 quad([-a,0,g],[-a,0,f],[-a,h,f],[-a,h,g],ruby)
 quad([a,0,g],[a,0,f],[a,h,f],[a,h,g],jade)
 ball([-.87,.85,-1.14],.85,white)
 ball([.75,.61,.16],.61,white)
 ball([-.47,.29,.51],.29,honey)
 // A small emitter facing down. Only the front side emits.
 const size=1.02,area=size**2,light=[0,2.96,-.54],emission=[15,13.2,10.2]
 const lamp=(u,v)=>[light[0]+size*(u-.5),light[1],light[2]+size*(v-.5)]
 quad(lamp(0,0),lamp(1,0),lamp(1,1),lamp(0,1),emission)
 build()
 const power=(p,q)=>p*p/(p*p+q*q)
 function cosine(n,u,v){
    let t=unit(cross(n,Math.abs(n[1])<.95?[0,1,0]:[1,0,0])),b=cross(n,t),r=sqrt(u),phi=2*PI*v
    return at(at(mul(n,sqrt(1-u)),t,r*cos(phi)),b,r*sin(phi))
 }
 function draw(w=144,height=108,{method=2,spp=1,seed=5,start=0,depth=3}={}){
   clear()
   const N=w*height,rgb=new Float64Array(N*3),norm=new Float32Array(N*3),dist=new Float32Array(N),id=new Int16Array(N)
   let s=0,firstHits=0,directHits=0
   function random(){
      s=(Math.imul(s,1664525)+1013904223)>>>0
      let k=s;k=Math.imul(k^(k>>>16),0x7feb352d);k=Math.imul(k^(k>>>15),0x846ca68b)
      return (((k^(k>>>16))>>>0)+.5)/4294967296
   }
   for(let i=0,y=0;y<height;y++)for(let x=0;x<w;x++,i++){
      let d=eye.ray(x+.5,y+.5,w,height),first=hit(eye.o,d)
      id[i]=-1
      if(!first)continue
      firstHits++
      let j=i*3;norm.set(first.n,j);dist[i]=first.t
      id[i]=first.m===emission?9:first.m===white?0:first.m===honey?3:first.m===jade?2:1
      if(first.m===emission){
         if(d[1]>0)rgb.set(emission,j)
         continue
      }
      for(let n=start;n<start+spp;n++){
        s=(Math.imul(i+1,0x9e3779b1)^Math.imul(n+1,0x75bd64bb)^Math.imul(seed,0x27100001))>>>0
        let q=first,beta=[1,1,1],sum=[0,0,0]
        for(let k=0;k<depth;k++){
           beta=product(beta,q.m)
           let o=at(q.p,q.n,2e-5)
           // Consume four numbers in all methods for paired directions.
           let u=random(),v=random(),u2=random(),v2=random()
           if(method!==0){
              let point=lamp(u,v),l=sub(point,o),r2=dot(l,l),r=sqrt(r2),wi=mul(l,1/r)
              let cosL=wi[1],pb=dot(q.n,wi)/PI
              if(cosL>0&&pb>0&&!hit(o,wi,r-1e-5)){
                 let pl=r2/(area*cosL),wL=method===2?power(pl,pb):1
                 sum=at(sum,product(beta,emission),pb*wL/pl)
                 directHits++
              }
           }
           if(method===1&&k===depth-1)break
           let dir=cosine(q.n,u2,v2),pb=max(0,dot(q.n,dir)/PI)
           q=hit(o,dir)
           if(!q)break
           if(q.m===emission){
              if(dir[1]>0&&method!==1){
                 let pl=q.t*q.t/(area*dir[1]),wB=method===2?power(pb,pl):1
                 sum=at(sum,product(beta,emission),wB);directHits++
              }
              break
           }
        }
        for(let channel=0;channel<3;channel++)rgb[j+channel]+=sum[channel]/spp
      }
   }
   return {w,h:height,rgb,norm,dist,id,stats:{...stats(),firstHits,directHits,spp,seed,start,depth,method}}
 }
 function filter(a,mode=1,radius=2){
    if(!mode)return a
    let {w,h,rgb,norm,dist,id}=a,vec=new Float64Array(rgb.length)
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
       let W=0
       for(let v=max(0,y-radius);v<=min(h-1,y+radius);v++)for(let u=max(0,x-radius);u<=min(w-1,x+radius);u++){
           let j=u+v*w,weight=exp(-((u-x)**2+(v-y)**2)/(radius*radius))
           if(mode===2){
               if(id[i]!==id[j])continue
               let cosine=norm[i*3]*norm[j*3]+norm[i*3+1]*norm[j*3+1]+norm[i*3+2]*norm[j*3+2]
               weight*=pow(max(0,cosine),36)*exp(-Math.abs(dist[i]-dist[j])*7)
               if(i===j)weight=1
           }
           W+=weight
           for(let k=0;k<3;k++)vec[i*3+k]+=weight*rgb[j*3+k]
       }
       for(let k=0;k<3;k++)vec[i*3+k]/=W
    }
    return {...a,rgb:vec}
 }
 function picture(a,ref=null){
    let {w,h,rgb}=a,data=new Uint8ClampedArray(w*h*4)
    for(let i=0;i<w*h;i++){
       for(let k=0;k<3;k++){
          let c=rgb[i*3+k]
          data[i*4+k]=ref?255*min(1,Math.abs(c-ref.rgb[i*3+k])*6):255*pow(1-exp(-1.36*c),1/2.2)
       }
       data[i*4+3]=255
    }
    return {w,h,data}
 }
 function error(a,b){
    let sq=0,m=0,target=0,n=0
    for(let i=0;i<a.rgb.length;i++){
       if(a.id[Math.floor(i/3)]<0||a.id[Math.floor(i/3)]===9)continue
       let v=a.rgb[i],t=b.rgb[i]
       m+=v;target+=t;sq+=(v-t)**2;n++
    }
    return {mean:m/n,refMean:target/n,rmse:sqrt(sq/n)}
 }
 return {draw,filter,picture,error,cosine,power,geo}
}
if(typeof module!=='undefined')module.exports=Room116
