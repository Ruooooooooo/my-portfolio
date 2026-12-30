// A self-contained distance-constraint lab. +Y is up, +Z faces the viewer.
const CapeLab=(()=>{
 const W=29,H=35, COUNT=W*H, PI=Math.PI;
 const rings=[
   [.80,.294,.181],[.87,.366,.214],[.99,.38,.226],[1.15,.342,.21],
   [1.33,.275,.182],[1.48,.292,.198],[1.66,.359,.227],
   [1.82,.415,.233],[1.96,.47,.208],[2.02,.494,.19],
   [2.095,.404,.17],[2.154,.228,.137],[2.22,.135,.122],
   [2.355,.126,.115]
 ];
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function radii(y){
   for(let n=1;n<rings.length;n++){
     const p=rings[n-1],q=rings[n];
     if(y<=q[0]){const u=clamp((y-p[0])/(q[0]-p[0]),0,1);
       return [p[1]+(q[1]-p[1])*u,p[2]+(q[2]-p[2])*u];}
   }
   return [.126,.115];
 }
 // A reproducible turn with continuous angular velocity at the joins.
 const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
 function turn(t){return -1.28*ease(t/.36)+1.72*ease((t-.46)/.53)-.44*ease((t-1.03)/.43)}
 const rest=new Float64Array(COUNT*3);
 const massInv=new Float64Array(COUNT);
 const edges=[],links=[];
 function join(a,b,c,list=links){
    let i=a*3,j=b*3;
    list.push([i,j,Math.hypot(rest[i]-rest[j],rest[i+1]-rest[j+1],rest[i+2]-rest[j+2]),c]);
 }
 for(let r=0;r<H;r++)for(let c=0;c<W;c++){
   const u=c/(W-1)*2-1,t=r/(H-1),idx=r*W+c,k=3*idx;
   rest[k]=u*(.483+.31*t);
   rest[k+1]=2.115-.104*u*u-1.675*t+.19*t*u*u;
   rest[k+2]=.065+.215*Math.sqrt(1-.89*u*u)+.38*t+(.028+.026*t)*Math.cos((3.5*u+.07)*PI)+.017*t*Math.sin(u*15+t*2);
   massInv[idx]=r===0?0:500;
   if(c)join(idx,idx-1,.0004,edges);
   if(r)join(idx,idx-W,.0004,edges);
 }
 for(let r=0;r<H;r++)for(let c=0;c<W;c++){
   const id=r*W+c;
   if(c&&r) {join(id,id-W-1,.003);join(id-1,id-W,.003)}
   if(c>=2)join(id,id-2,.14);
   if(r>=2)join(id,id-2*W,.14);
 }
 const leash=new Float64Array(COUNT);
 for(let id=W;id<COUNT;id++){
   const i=id*3,j=i-W*3;
   leash[id]=leash[id-W]+1.025*Math.hypot(rest[i]-rest[j],rest[i+1]-rest[j+1],rest[i+2]-rest[j+2]);
 }
 const total=edges.concat(links),nc=total.length,ne=edges.length;
 const first=Int32Array.from(total,a=>a[0]),second=Int32Array.from(total,a=>a[1]);
 const len=Float64Array.from(total,a=>a[2]),compliance=Float64Array.from(total,a=>a[3]);
 const rx=new Float64Array(2500),rz=rx.slice();
 for(let i=0;i<2500;i++){
   const a=radii(i*.001);
   const mix=ease((i-730)/90);
   rx[i]=.067+mix*(a[0]-.067)+.023;
   rz[i]=.067+mix*(a[1]-.067)+.023;
 }
 class Cloth {
   constructor(){
     this.p=rest.slice();this.v=new Float64Array(COUNT*3);this.old=this.p.slice();
     this.lag=new Float64Array(nc);this.strains=new Float32Array(COUNT);
     this.tether=true;this.yaw=0;this.time=0;this.grab=null;this.collision=true;this.iterations=5;
   }
   reset(){this.p.set(rest);this.old.set(rest);this.v.fill(0);this.lag.fill(0);this.strains.fill(0);this.yaw=0;this.time=0;this.grab=null}
   step(h,angle,wind=0){
     const {p,v,old,lag,grab}=this, s=Math.sin(angle), c=Math.cos(angle);
     const invH=1/h,invH2=invH*invH,drag=Math.exp(-1.65*h);
     this.yaw=angle;this.time+=h;const t=this.time;
     old.set(p);lag.fill(0);
     for(let i=0;i<W*3;i+=3){
        p[i]=c*rest[i]+s*rest[i+2];p[i+1]=rest[i+1];p[i+2]=c*rest[i+2]-s*rest[i];
     }
     for(let k=W*3;k<p.length;k+=3){
       const y=p[k+1],x=p[k],q=wind*(1-.27*y);
       const wx=q*(7.4+2.45*Math.sin(3.7*t+4*y-3*x)+1.48*Math.sin(6.2*t+8*x+4*y));
       const wz=q*(4.4+3.6*Math.sin(4.15*t+5.1*y+3*x)+1.75*Math.cos(7.2*t+6*y-9*x));
       p[k]+=(v[k]*drag+wx*h)*h;
       p[k+1]+=(v[k+1]*drag+(-9.81+q*(.95+.38*Math.cos(6*t+6*x)))*h)*h;
       p[k+2]+=(v[k+2]*drag+wz*h)*h;
     }
     for(let iter=0;iter<this.iterations;iter++){
       const rev=iter%2;
       for(let m=0;m<nc;m++){
         const k=rev?nc-1-m:m,i=first[k],j=second[k];
         const wi=massInv[(i/3)|0],wj=massInv[(j/3)|0];if(wi+wj===0)continue;
         const dx=p[i]-p[j],dy=p[i+1]-p[j+1],dz=p[i+2]-p[j+2];
         const d=Math.sqrt(dx*dx+dy*dy+dz*dz);
         if(d<1e-9)continue;
         const alpha=compliance[k]*invH2;
         const dl=(-(d-len[k])-alpha*lag[k])/(wi+wj+alpha);
         lag[k]+=dl;
         const a=wi*dl/d,b=wj*dl/d;
         p[i]+=dx*a;p[i+1]+=dy*a;p[i+2]+=dz*a;
         p[j]-=dx*b;p[j+1]-=dy*b;p[j+2]-=dz*b;
       }
       if(this.tether){
         for(let j=W;j<COUNT;j++){
           const k=3*j,top=(j%W)*3,dx=p[k]-p[top],dy=p[k+1]-p[top+1],dz=p[k+2]-p[top+2];
           const d2=dx*dx+dy*dy+dz*dz,lim=leash[j];
           if(d2>lim*lim){
             const f=lim/Math.sqrt(d2);
             p[k]=p[top]+dx*f;p[k+1]=p[top+1]+dy*f;p[k+2]=p[top+2]+dz*f;
           }
         }
       }
       if(grab){
         // A finite speed and radius prevent an extreme pointer jump from launching the sheet.
         for(const item of grab.affected){
            const k=item.k,targetX=grab.x+item.dx,targetY=grab.y+item.dy,targetZ=grab.z+item.dz;
            const dx=targetX-p[k],dy=targetY-p[k+1],dz=targetZ-p[k+2];
            const f=Math.min(item.weight, .028/(Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-6));
            p[k]+=dx*f;p[k+1]+=dy*f;p[k+2]+=dz*f;
         }
       }
       for(let k=W*3;k<p.length;k+=3){
         if(p[k+1]<.086)p[k+1]=.086;
         const iy=(p[k+1]*1000)|0;
         if(!this.collision||iy>2380)continue;
         const x=p[k]*c-p[k+2]*s,z=p[k]*s+p[k+2]*c;
         const ux=x/rx[iy],uz=z/rz[iy],q=ux*ux+uz*uz;
         if(q<1){
           const inv=1/Math.sqrt(Math.max(1e-12,q));
           const a=q<1e-12?0:x*inv,b=q<1e-12?rz[iy]:z*inv;
           p[k]=a*c+b*s;p[k+2]=b*c-a*s;
         }
       }
     }
     for(let k=W*3;k<p.length;k+=3){
        const vx=(p[k]-old[k])*invH,vy=(p[k+1]-old[k+1])*invH,vz=(p[k+2]-old[k+2])*invH;
        const q=vx*vx+vy*vy+vz*vz, f=q>121?11/Math.sqrt(q):1;
        v[k]=vx*f;v[k+1]=vy*f;v[k+2]=vz*f;
     }
   }
   stats(){
     const {p,strains}=this;strains.fill(0);let peak=0,sum=0;
     for(let k=0;k<ne;k++){
       const i=first[k],j=second[k],dx=p[i]-p[j],dy=p[i+1]-p[j+1],dz=p[i+2]-p[j+2];
       const strain=Math.max(0,Math.sqrt(dx*dx+dy*dy+dz*dz)/len[k]-1);
       peak=Math.max(peak,strain);sum+=strain;
       strains[i/3]=Math.max(strain,strains[i/3]);strains[j/3]=Math.max(strain,strains[j/3]);
     }
     return {peak,mean:sum/ne}
   }
   begin(node){
     node=clamp(node,W,COUNT-1);const k=node*3,p=this.p;
     const cx=node%W,cy=Math.floor(node/W);
     const affected=[];
     for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
       if(cx+a<0||cx+a>=W||cy+b<1||cy+b>=H||a*a+b*b>5)continue;
       const n=k+(b*W+a)*3;
       affected.push({k:n,dx:p[n]-p[k],dy:p[n+1]-p[k+1],dz:p[n+2]-p[k+2],weight:.54*Math.exp(-.72*(a*a+b*b))});
     }
     return this.grab={node,x:p[k],y:p[k+1],z:p[k+2],affected}
   }
   release(){this.grab=null}
 }
 function benchmark(fps,locked){
   const c=new Cloth(),rate=locked?120:fps,h=1/rate;
   let peak=0,mean=0,samples=0,tip=0;
   for(let i=0;i<rate*2;i++){
     c.step(h,turn((i+1)/rate),0);
     if((i+1)%(rate/30)===0){
       const st=c.stats();peak=Math.max(peak,st.peak);mean+=st.mean;samples++;
       tip=Math.max(tip,Math.abs(c.p[(COUNT-1-(W-1)/2)*3]));
     }
   }
   return {fps,locked,rate,steps:rate*2,samples,peak,mean:mean/samples,tip}
 }
 return {Cloth,W,H,COUNT,rings,rest,turn,ease,clamp,benchmark,ne,nc,rx,rz}
})();
if(typeof module!=="undefined"&&module.exports)module.exports=CapeLab;
