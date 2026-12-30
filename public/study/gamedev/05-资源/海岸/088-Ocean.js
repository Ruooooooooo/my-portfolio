/* 海面实验 088—090。单位 m, s。浏览器与 Node 共用，零依赖。
   网格 x,z 右手数据约定由查看器指定。实部和虚部都按行主序保存。
*/
(function(global){
'use strict';
const PI=Math.PI,TAU=2*PI,G=9.81;
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed+.5)/4294967296}}
function inverse1(real,imag,start,step,n){
  if(n<2||(n&(n-1)))throw Error('需要 2 的整数次幂');
  for(let i=1,j=0;i<n;i++){
    let bit=n>>1;while(j&bit){j^=bit;bit>>=1}j^=bit;
    if(j>i){let a=start+step*i,b=start+step*j;
      [real[a],real[b]]=[real[b],real[a]];[imag[a],imag[b]]=[imag[b],imag[a]]}
  }
  for(let size=2;size<=n;size*=2){
    let half=size>>1;
    for(let k=0;k<half;k++){
      let c=Math.cos(TAU*k/size),s=Math.sin(TAU*k/size);
      for(let p=k;p<n;p+=size){
        let a=start+step*p,b=a+step*half;
        let br=real[b]*c-imag[b]*s,bi=real[b]*s+imag[b]*c;
        real[b]=real[a]-br;imag[b]=imag[a]-bi;
        real[a]+=br;imag[a]+=bi;
      }
    }
  }
  for(let i=start;i<start+step*n;i+=step){real[i]/=n;imag[i]/=n}
}
function inverse2(r,i,n){
  for(let q=0;q<n;q++)inverse1(r,i,q*n,1,n);
  for(let q=0;q<n;q++)inverse1(r,i,q,n,n);
}
class Sea{
 constructor(n=64,size=24){
   if(n<8||n>512||(n&(n-1))||!(size>0))throw Error('请选择 8～512 间的 2 次幂和正宽度');
   this.n=n;this.size=size;this.dx=size/n;this.dt=1/60;
   for(let key of ['h','ox','oz','r','i','a','b','k','prev','pool','next','nx','ny','nz'])
     this[key]=new Float64Array(n*n);
   this.reset();
 }
 reset(){
   this.prev.fill(0);this.pool.fill(0);this.next.fill(0);this.poolAge=0;
   this.disturb(-.08*this.size,.04*this.size,.42);
   this.spectrum(7,32);
 }
 spectrum(speed,angle){
   let a=angle*PI/180,n=this.n,g=rng(5138),scale=TAU/this.size,L=speed**2/G;
   this.speed=speed;this.angle=angle;
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      let q=j*n+i,x=(i<n/2?i:i-n)*scale,z=(j<n/2?j:j-n)*scale,K=Math.hypot(x,z);
      this.k[q]=K;
      if(!K||j===n/2||i===n/2||speed<=0){this.a[q]=this.b[q]=0;continue}
      let mu=(x*Math.cos(a)+z*Math.sin(a))/K;
      // Finite periodic exercise with a Phillips-shaped envelope. The amplitude is artistic.
      let P=Math.exp(-1/(K*L)**2-.032*K*K)*mu*mu/(K**4);
      if(mu<0)P*=.083;
      let radius=Math.sqrt(-2*Math.log(g()))*Math.sqrt(P*.5)*scale*n*n*.026;
      let phi=TAU*g();this.a[q]=Math.cos(phi)*radius;this.b[q]=Math.sin(phi)*radius;
   }
 }
 freq(time,depth){
   let n=this.n;
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
     let a=j*n+i,b=((n-j)%n)*n+(n-i)%n;
     let ph=Math.sqrt(G*this.k[a]*Math.tanh(this.k[a]*depth))*time;
     let x=Math.cos(ph),y=Math.sin(ph);
     // h0(k) exp(-iwt) + conj(h0(-k)) exp(+iwt)
     this.r[a]=(this.a[a]+this.a[b])*x+(this.b[a]+this.b[b])*y;
     this.i[a]=(this.b[a]-this.b[b])*x-(this.a[a]-this.a[b])*y;
   }
 }
 disturb(x,z,A=.36){
   if(Math.abs(x)>=this.size/2||Math.abs(z)>=this.size/2)return;
   let n=this.n;
   for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){
     let d2=((i-n/2)*this.dx-x)**2+((j-n/2)*this.dx-z)**2;
     // Add to both states. Changes height with no initial velocity.
     let s=Math.exp(-d2/.54)*A;
     this.prev[j*n+i]+=s;this.pool[j*n+i]+=s;
   }
 }
 advance(depth,dt=this.dt){
   const n=this.n,r2=G*depth*(dt/this.dx)**2;
   if(r2>.5||!(depth>0&&dt>0))throw RangeError('波动网格越过稳定上限，请减小时间步');
   let a=this.prev,h=this.pool,b=this.next;
   for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){
     let q=j*n+i,d=Math.min(i,j,n-1-i,n-1-j);
     let vel=(h[q]-a[q])*Math.exp(-dt*(.24+14*Math.max(0,1-d/7)**2));
     b[q]=h[q]+vel+r2*(h[q-1]+h[q+1]+h[q-n]+h[q+n]-4*h[q]);
   }
   this.prev=h;this.pool=b;this.next=a;this.poolAge+=dt;
 }
 frame(mode,t,depth=3,chop=.74,gain=1){
   if(!(depth>0))throw RangeError('深度须为正');
   let n=this.n,h=this.h,u=this.ox,v=this.oz;
   h.fill(0);u.fill(0);v.fill(0);
   this.fold=0;this.imagError=0;
   if(mode<=2){
     let waves=[[2,1,.355],[1,-3,.169],[4,3,.113],[-6,4,.058],[3,9,.036]];
     for(let [a,b,amp] of waves.slice(0,mode===2?5:1)){
       let m=Math.hypot(a,b),k=TAU*m/this.size,w=Math.sqrt(G*k*Math.tanh(k*depth));
       let A=amp*gain,Q=mode===0?0:chop;
       this.fold+=k*A*Q;
       for(let j=0;j<n;j++)for(let i=0;i<n;i++){
         let q=j*n+i,theta=TAU*(i*a+j*b)/n-w*t,move=Q*A*Math.cos(theta);
         h[q]+=A*Math.sin(theta);u[q]+=move*a/m;v[q]+=move*b/m;
       }
     }
   }else if(mode===3){
     this.freq(t,depth);inverse2(this.r,this.i,n);
     for(let i=0;i<n*n;i++){
       this.imagError=Math.max(this.imagError,Math.abs(this.i[i]));
       h[i]=gain*this.r[i];
     }
   }else for(let i=0;i<n*n;i++)h[i]=gain*this.pool[i];
   this.maximum=-Infinity;this.minimum=Infinity;this.steep=0;this.rms=0;
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
     let q=j*n+i,l=j*n+(i+n-1)%n,r=j*n+(i+1)%n;
     let b=((j+n-1)%n)*n+i,f=((j+1)%n)*n+i;
     let x=2*this.dx+u[r]-u[l],y=h[r]-h[l],z=v[r]-v[l];
     let X=u[f]-u[b],Y=h[f]-h[b],Z=2*this.dx+v[f]-v[b];
     let nx=Y*z-Z*y,ny=Z*x-X*z,nz=X*y-Y*x,d=Math.max(1e-9,Math.hypot(nx,ny,nz));
     this.nx[q]=nx/d;this.ny[q]=ny/d;this.nz[q]=nz/d;
     this.rms+=h[q]**2;if(ny<0)this.steep++;
     this.maximum=Math.max(h[q],this.maximum);this.minimum=Math.min(h[q],this.minimum);
   }
   this.rms=Math.sqrt(this.rms/n/n);
   return this;
 }
}
const api={Sea,inverse1,inverse2};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else global.SeaLab=api;
})(globalThis);
