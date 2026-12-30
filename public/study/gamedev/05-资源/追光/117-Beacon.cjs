// Two independent differentiable examples, no downloads or training data.
// 1. Project one isotropic 3D Gaussian orthographically and align to generated targets.
// 2. Fit a directional RGB swatch with a small neural network.
function Beacon117(){
 const {cos,sin,PI,pow,exp,tanh,sqrt,abs,max,min}=Math
 const TAU=2*PI
 function beacon(){
   let truth=[-.18,.09,.36],pos=[-.35,-.13,-.36],radius=.247,iter=0
   const axis=theta=>[cos(theta*PI/180),sin(theta*PI/180)]
   const image=(p,angle,x,y)=>{let [c,s]=axis(angle),u=p[0]*c+p[2]*s
      return exp(-((x-u)**2+(y-p[1])**2)/(2*radius*radius))}
   function loss(angles,pt=pos){
      let N=32,gradient=[0,0,0],total=0
      for(let angle of angles){
         let [c,s]=axis(angle),u=pt[0]*c+pt[2]*s
         for(let i=0;i<N*N;i++){
            let x=(i%N+.5)*2/N-1,y=1-(Math.floor(i/N)+.5)*2/N
            let val=image(pt,angle,x,y),tar=image(truth,angle,x,y),d=val-tar
            total+=d*d
            let k=2*d*val/(radius*radius)
            gradient[0]+=k*(x-u)*c;gradient[1]+=k*(y-pt[1]);gradient[2]+=k*(x-u)*s
         }
      }
      let count=N*N*angles.length
      return {mse:total/count,gradient:gradient.map(v=>v/count)}
   }
   function step(views,n,rate=.85){
      for(let k=0;k<n;k++){
        let g=loss(views).gradient
        for(let j=0;j<3;j++)pos[j]-=rate*g[j]
        iter++
      }
   }
   function value(x,y,t,real=false){
      let blob=image(real?truth:pos,t,x*2-1,1-2*y)
      return [.017+.98*blob,.05+.46*blob,.065+.069*blob]
   }
   return {truth,pos,step,loss,value,get iter(){return iter}}
 }
 function paint(u,v,t){
    let wave=sin(TAU*v),phase=TAU*(u+.083*wave+.095*t)
    let a=.5+.5*cos(3*phase),k=pow(.5+.5*cos(phase+.67*t),9)
    return [.052+.63*a+.21*k,.096+.26*a+.47*k,.115+.23*(1-a)+.35*k]
 }
 function neural(encoding=true,H=16){
    let state=20137,rand=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return (state+.5)/4294967296}
    const feat=encoding?(u,v,t)=>[2*u-1,2*v-1,t,sin(3*TAU*u),cos(3*TAU*u),sin(TAU*u),cos(TAU*u),sin(TAU*v),1]:(u,v,t)=>[2*u-1,2*v-1,t,1]
    const N=feat(0,0,0).length,O=H*N,count=O+(H+1)*3
    let weights=Float64Array.from({length:count},()=>rand()*1.1-.55)
    let first=new Float64Array(count),second=new Float64Array(count),iter=0
    const views=[-.8,-.4,.4,.8]
    function forward(x){
        let h=new Float64Array(H+1),y=[0,0,0];h[H]=1
        for(let j=0;j<H;j++){
           let z=0;for(let i=0;i<N;i++)z+=weights[j*N+i]*x[i]
           h[j]=tanh(z)
        }
        for(let k=0;k<3;k++){
           let z=0;for(let j=0;j<=H;j++)z+=h[j]*weights[O+k*(H+1)+j]
           y[k]=1/(1+exp(-z))
        }
        return {h,y}
    }
    function single(u,v,t,g){
        const x=feat(u,v,t),{h,y}=forward(x),tar=paint(u,v,t)
        let hidden=new Float64Array(H),total=0
        for(let k=0;k<3;k++){
           let d=y[k]-tar[k],dz=2*d*y[k]*(1-y[k])/3
           total+=d*d/3
           for(let j=0;j<=H;j++){
              let i=O+k*(H+1)+j
              g[i]+=dz*h[j]
              if(j<H)hidden[j]+=dz*weights[i]
           }
        }
        for(let j=0;j<H;j++)for(let i=0;i<N;i++)g[j*N+i]+=x[i]*hidden[j]*(1-h[j]*h[j])
        return total
    }
    // Adam on 32 independent procedural samples, fixed seed.
    state=891
    function step(n,rate=.016){
       for(let k=0;k<n;k++){
          iter++
          let g=new Float64Array(count)
          for(let b=0;b<32;b++)single(rand(),rand(),views[Math.floor(rand()*4)],g)
          for(let i=0;i<count;i++){
             let d=g[i]/32
             first[i]=.9*first[i]+.1*d;second[i]=.999*second[i]+.001*d*d
             weights[i]-=rate*(first[i]/(1-pow(.9,iter)))/(sqrt(second[i]/(1-pow(.999,iter)))+1e-8)
          }
       }
    }
    const value=(u,v,t,real=false)=>real?paint(u,v,t):forward(feat(u,v,t)).y
    function error(t,side=28){
       let total=0
       for(let y=0;y<side;y++)for(let x=0;x<side;x++){
          let uv=[(x+.5)/side,(y+.5)/side,t],out=value(...uv),tar=paint(...uv)
          for(let k=0;k<3;k++)total+=(out[k]-tar[k])**2
       }
       return sqrt(total/(side*side*3))
    }
    const training=()=>sqrt(views.reduce((s,t)=>s+error(t)**2,0)/views.length)
    function gradCheck(){
       let g=new Float64Array(count),eps=1e-5,delta=0
       const sample=v=>single(.27,.4,.325,v)
       sample(g)
       for(let i=0;i<count;i++){
          let t=weights[i];weights[i]=t+eps;let f=sample(new Float64Array(count))
          weights[i]=t-eps;let b=sample(new Float64Array(count));weights[i]=t
          delta=max(delta,abs((f-b)/(2*eps)-g[i]))
       }
       return delta
    }
    return {training,step,gradCheck,value,error,weights,count,get iter(){return iter}}
 }
 function picture(model,t,show=0,w=144,h=w){
   let data=new Uint8ClampedArray(w*h*4)
   for(let y=0,j=0;y<h;y++)for(let x=0;x<w;x++){
      let args=[(x+.5)/w,(y+.5)/h,t],r=model.value(...args,true),val=model.value(...args)
      for(let k=0;k<3;k++){
         let v=show===0?r[k]:show===1?val[k]:min(1,abs(r[k]-val[k])*4)
         data[j++]=255*pow(v,1/2.2)
      }
      data[j++]=255
   }
   return {w,h,data}
 }
 return {beacon,paint,neural,picture}
}
if(typeof module!=='undefined')module.exports=Beacon117
