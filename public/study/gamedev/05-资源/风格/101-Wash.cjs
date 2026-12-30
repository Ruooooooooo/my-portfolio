// A two-colour conservative teaching model. Unit square cells with closed walls.
// One tick is one explicit step. Field units are arbitrary and do not specify real materials.
function Wash101(w=300,h=200,seed=13){
const n=w*h,{sin,cos,exp,min,max,sqrt,hypot,abs}=Math
const unit=x=>min(1,max(0,x)),buf=()=>new Float64Array(n)
let water=buf(),a=buf(),b=buf(),dryA=buf(),dryB=buf(),paper=buf(),dw=buf(),da=buf(),db=buf()
let tick=0,putA=0,putB=0,putW=0,lost=0
const options={flow:.149,evap:.004,edge:.084,bind:.019,grain:.67,tilt:0,mix:.055}
for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  paper[i+w*j]=unit(.09+.63*seed/4294967296+.105*sin(.571*i+.783*j)+.093*cos(.362*i-.257*j)+.134*sin(.221*j+cos(i*.32)))
}
function clear(){
 for(let f of [water,a,b,dryA,dryB])f.fill(0)
 tick=putA=putB=putW=lost=0
}
function dab(x,y,r,wet,mass,colour=0,dry=0,angle=0,ratio=1){
 r=max(1,r);ratio=max(.08,min(1,ratio))
 for(let j=max(0,Math.floor(y-r));j<=min(h-1,Math.ceil(y+r));j++)
 for(let i=max(0,Math.floor(x-r));i<=min(w-1,Math.ceil(x+r));i++){
    let u=(i-x)*cos(angle)+(j-y)*sin(angle),v=(j-y)*cos(angle)-(i-x)*sin(angle)
    let d=hypot(u,v/ratio)/r;if(d>=1)continue
    let k=i+j*w
    let cover=unit((1-d)*4.7),comb=.51+.46*sin(v*3.04+.7*sin(u*.43+v))
    let imprint=unit(cover*3.2-1.18*dry-1.9*dry*paper[k]-1.18*dry*comb)
    let pigment=mass*cover*imprint
    water[k]+=wet*cover;putW+=wet*cover
    if(colour===0){a[k]+=pigment;putA+=pigment}
    if(colour===1){b[k]+=pigment;putB+=pigment}
 }
}
// Only a single signed flux per undirected pair. Positive means i to j.
function edge(i,j,vertical){
 let k=options.flow*(1-options.grain*.53*abs(paper[i]-paper[j]))
 let f=k*(water[i]-water[j]+(vertical?options.tilt:0)*min(water[i],water[j]))
 f=min(.19*water[i],max(-.19*water[j],f))
 let src=f>=0?i:j
 if(water[i]+water[j]<1e-11)return
 let ratio=f/max(1.e-14,water[src])
 let exchange=min(.056,options.mix)*min(water[i],water[j])
 let ua=exchange/max(1.e-14,water[i]),ub=exchange/max(1.e-14,water[j])
 let qa=ratio*a[src]+ua*a[i]-ub*a[j],qb=ratio*b[src]+ua*b[i]-ub*b[j]
 dw[i]-=f;dw[j]+=f;da[i]-=qa;da[j]+=qa;db[i]-=qb;db[j]+=qb
}
function step(nSteps=1){
 for(let it=0;it<nSteps;it++){
   dw.fill(0);da.fill(0);db.fill(0)
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      let v=i+w*j
      if(i+1<w)edge(v,v+1,false)
      if(j+1<h)edge(v,v+w,true)
   }
   for(let i=0;i<n;i++){
     let wet=water[i]+dw[i],ev=min(wet,options.evap*(.8+.38*paper[i]))
     water[i]=wet-ev;lost+=ev
     let bite=options.bind*(1+options.grain*(paper[i]*2.8-1))
     let rim=options.edge*(1-unit(water[i]*5))
     let rate=water[i]<1e-7?1:unit(bite+rim)
     let x=a[i]+da[i],y=b[i]+db[i]
     dryA[i]+=rate*x;dryB[i]+=rate*y
     a[i]=x*(1-rate);b[i]=y*(1-rate)
   }
   tick++
 }
}
function stats(){
 let wa=0,m=0,p=0,s=0,floor=1e20,maxW=0
 for(let i=0;i<n;i++){
  wa+=water[i];maxW=max(water[i],maxW)
  m+=a[i]+b[i];p+=dryA[i]+dryB[i];s+=a[i]+dryA[i]
  floor=min(floor,a[i],b[i],dryA[i],dryB[i],water[i])
 }
 return {tick,added:putA+putB,wet:wa,mobile:m,fixed:p,peak:maxW,floor,
  error:max(abs(putA-s),abs(putB-(m+p-s)),abs(wa+lost-putW))/max(1,putA+putB+putW)}
}
let pigments=[[1.78,.613,.369],[.184,1.153,1.777]]
function pixel(i,mode=0,ink=false){
 let g=paper[i],u=a[i]+dryA[i],v=b[i]+dryB[i]
 if(mode===1){let q=1-exp(-1.91*water[i]);return [31+67*q,41+163*q,61+180*q,255]}
 if(mode===2||mode===3){
   let p=mode===2?a[i]:dryA[i],r=mode===2?b[i]:dryB[i]
   return [249*exp(-1.5*p-.1*r),245*exp(-.63*p-.89*r),231*exp(-.13*p-1.72*r),255]
 }
 if(mode===4)return [255*g,255*g,255*g,255]
 let p=ink?[1.66,1.62,1.4]:pigments[0],r=pigments[1]
 let t=.991-.046*g
 return [250,245,225].map((x,c)=>x*t*exp(-.79*(p[c]*u+r[c]*v))).concat(255)
}
function setup(id){
 clear();let dim=min(w,h)
 if(id<2){
   if(id===1)dab(.5*w,.5*h,.425*dim,.42,0,2)
   dab(.396*w,.5*h,.178*dim,.84,1.45,0)
   dab(.604*w,.5*h,.178*dim,.84,1.12,1)
 }else if(id===2){
   for(let k=0;k<30;k++){let t=k/29;dab(w*(.14+.69*t),h*(.66-.257*t-.129*sin(t*6.28)),dim*(.04+.156*sin(t*3.14)),.034,.7,0,t*.95, -.18+.22*sin(5*t),.33)}
 }else{
   dab(.51*w,.5*h,dim*.24,.77,1.31,0)
 }
}
return {w,h,options,water,a,b,dryA,dryB,paper,dab,clear,step,stats,pixel,setup}
}
if(typeof module!=="undefined")module.exports=Wash101
