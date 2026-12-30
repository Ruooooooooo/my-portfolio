// 107. Input row 0 at top, RGBA = unbounded linear RGB and exact part ID (0..4).
function Bench107(model,n=256){
 const {min,max,floor,exp,sqrt,round,abs,log,sin,cos}=Math,N=n*n
 const geo=model.render(model.model(32),{side:n,cut:32})
 const clean=new Float32Array(N*4),boundary=new Uint8Array(N)
 const decode=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4
 const at=(x,y)=>(min(n-1,max(0,y))*n+min(n-1,max(0,x)))*4
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let i=at(x,y),c=geo.pixel(x,n-1-y),id=geo.pixel(x,n-1-y,3)[0]/51
    for(let j=0;j<3;j++)clean[i+j]=decode(c[j]/255)
    clean[i+3]=id
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let i=at(x,y)
    for(let p of [at(x-1,y),at(x+1,y),at(x,y-1),at(x,y+1)])
        if(clean[p+3]!==clean[i+3])boundary[i/4]=1
 }
 function input(noise=.06,seed=531,point=false){
    const f=new Float32Array(clean)
    const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)+.5)/4294967296
    for(let i=0;i<N*4;i+=4){
       let t=noise*sqrt(-2*log(rand()))*cos(rand()*6.2831853)
       for(let j=0;j<3;j++)f[i+j]+=t
    }
    if(point)for(let j=0;j<3;j++)f[at(n>>1,n>>1)+j]=.019
    return f
 }
 function settings(opt={}){
    let {r=3,s=1.6,q=.095,mode=3}=opt
    let spatial=[],inv=1/(2*q*q)
    for(let t=-r;t<=r;t++)spatial.push(mode===1?1:exp(-t*t/(2*s*s)))
    return {r,s,q,mode,spatial,inv}
 }
 function atPixel(src,x,y,state,dst,trace){
    let {r,mode,spatial:k,inv}=state
    let i=at(x,y),id=src[i+3],L=src[i]*.2126+src[i+1]*.7152+src[i+2]*.0722
    let den=0,a=0,b=0,c=0
    for(let h=-r;h<=r;h++)for(let u=-r;u<=r;u++){
       let p=at(x+u,y+h),w=k[h+r]*k[u+r]
       if(mode===0)w=h||u?0:1
       if(mode===3){
          let d=src[p]*.2126+src[p+1]*.7152+src[p+2]*.0722-L
          w*=exp(-d*d*inv)
       }
       if(mode===4&&src[p+3]!==id)w=0
       den+=w;a+=src[p]*w;b+=src[p+1]*w;c+=src[p+2]*w
       if(trace)trace.push([u,h,w,p])
    }
    dst[i]=a/den;dst[i+1]=b/den;dst[i+2]=c/den;dst[i+3]=id
    return den
 }
 function run(src,opt={}){
    let state=settings(opt),dst=new Float32Array(src.length)
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)atPixel(src,x,y,state,dst)
    return dst
 }
 function metric(out){
    let sum=[0,0],num=[0,0]
    for(let i=0;i<N;i++)for(let j=0;j<3;j++){
       let b=boundary[i],d=clean[i*4+j]-out[i*4+j]
       sum[b]+=d*d;num[b]++
    }
    return [sqrt((sum[0]+sum[1])/(num[0]+num[1])),sqrt(sum[0]/num[0]),sqrt(sum[1]/num[1]),num[1]/3]
 }
 function inspect(src,x,y,opt){
    let data=[],out=new Float32Array(src.length),den=atPixel(src,x,y,settings(opt),out,data)
    return {data,den,i:at(x,y),out}
 }
 function picture(out,view=0){
    let p=new Uint8ClampedArray(out.length)
    for(let k=0;k<N;k++){
       let i=k*4
       for(let j=0;j<3;j++){
          let v=max(0,out[i+j])
          if(view===1)v=4*abs(clean[i+j]-out[i+j])
          if(view===2)v=boundary[k]?[.89,.199,.027][j]:.014
          p[i+j]=255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055)
       }
       p[i+3]=255
    }
    return p
 }
 return {n,clean,boundary,at,input,run,inspect,metric,picture}
}
if(typeof module!=='undefined')module.exports=Bench107
