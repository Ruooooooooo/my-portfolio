const CargoDynamics=(()=>{
 const add=(u,v)=>[u[0]+v[0],u[1]+v[1]],mul=(v,k)=>[v[0]*k,v[1]*k],sub=(u,v)=>add(u,mul(v,-1))
 const cross=(a,b)=>a[0]*b[1]-a[1]*b[0],spin=(w,p)=>[-w*p[1],w*p[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
 function spring({dt=1/30,steps=60,k=100,m=1,x0=.1,v0=0}={}){
   if(!(dt>0&&m>0&&k>0&&Number.isInteger(steps)&&steps>=0&&steps<=4096))throw Error('spring')
   function integrate(mode){
     let x=x0,v=v0,r=[]
     let A=x=>-k*x/m
     for(let i=0;i<=steps;i++){
       let E=.5*(m*v*v+k*x*x)
       if(!Number.isFinite(E))break
       r.push({i,x,v,E,t:i*dt})
       let a=A(x)
       if(mode==='explicit'){x+=dt*v;v+=dt*a}
       if(mode==='semi'){v+=dt*a;x+=dt*v}
       if(mode==='verlet'){v+=.5*dt*a;x+=dt*v;v+=.5*dt*A(x)}
     }
     return r
   }
   return {explicit:integrate('explicit'),semi:integrate('semi'),verlet:integrate('verlet')}
 }
 function barrier({x=.11,speed=30,dt=1/30,half=.1,lo=.61,hi=.65,e=.25}={}){
   if(!(dt>0&&speed>0&&x+half<lo&&half>0&&hi>lo&&e>=0&&e<=1))throw Error('approach from left only')
   let free=x+speed*dt,tHit=(lo-half-x)/speed,hit=tHit<=dt
   let end=hit?lo-half-e*speed*(dt-tHit):free
   let discrete=free+half>=lo&&free-half<=hi
   return {x,speed,dt,half,lo,hi,e,tHit,hit,discrete,free,end,velocity:hit?-e*speed:speed}
 }
 function box(m,w,h,p,v,ang=0){return {m,w,h,I:m*(w*w+h*h)/12,p,v,ang,rot:0}}
 function disk(m,R,p,v){return {m,R,I:m*R*R/2,p,v,ang:0,rot:0}}
 function impulse(o,r,J){o.v=add(o.v,mul(J,1/o.m));o.ang+=cross(r,J)/o.I}
 function invariant(objs){
   let v=[0,0],H=0,K=0
   for(let o of objs){v=add(v,mul(o.v,o.m));H+=cross(o.p,mul(o.v,o.m))+o.I*o.ang;K+=.5*(dot(o.v,o.v)*o.m+o.ang*o.ang*o.I)}
   return {P:v,H,K}
 }
 function breakBox(b){
   if(b.rot!==0||!b.w)throw Error('split requires initial box orientation')
   return [-1,1].map(i=>{
     let r=[0,i*b.h/4]
     return box(b.m/2,b.w,b.h/2,add(b.p,r),add(b.v,spin(b.ang,r)),b.ang)
   })
 }
 function hit({vx=6,vy=1,offset=.3,mu=.35,e=.3,threshold=9,rounds=12,cap=false}={}){
   if(![vx,vy,offset,mu,e,threshold].every(Number.isFinite)||vx<=0||Math.abs(offset)>.5||mu<0||e<0||e>1||!Number.isInteger(rounds)||rounds<1||rounds>64)throw Error('contact')
   let point=[-.4,offset],a=disk(2,.15,[-.55,offset],[vx,vy]),b=box(6,.8,1,[0,0],[0,0]),A=sub(point,a.p),B=sub(point,b.p)
   let initial=structuredClone([a,b]),before=invariant(initial)
   const N=[1,0],T=[0,1]
   let inv=d=>1/a.m+1/b.m+cross(A,d)**2/a.I+cross(B,d)**2/b.I
   let rel=()=>sub(add(b.v,spin(b.ang,B)),add(a.v,spin(a.ang,A)))
   let apply=(d,j)=>{impulse(a,A,mul(d,-j));impulse(b,B,mul(d,j))}
   let goal=-e*Math.min(0,dot(rel(),N)),jn=0,jt=0,log=[]
   for(let i=0;i<rounds;i++){
     let old=jn;jn=Math.max(0,jn+(goal-dot(rel(),N))/inv(N))
     apply(N,jn-old)
     old=jt;jt=clamp(jt-dot(rel(),T)/inv(T),-mu*jn,mu*jn)
     apply(T,jt-old)
     log.push({i:i+1,jn,jt,rel:rel(),goal})
   }
   let pair=[a,b],unbounded=invariant(pair),factor=1
   if(cap&&unbounded.K>before.K+1e-10){
     const linear=-vx*jn-vy*jt,quadratic=unbounded.K-before.K-linear
     factor=linear<0&&quadratic>0?clamp(-linear/quadratic,0,1):0
     apply(N,(factor-1)*jn);apply(T,(factor-1)*jt)
     jn*=factor;jt*=factor
   }
   let contact=invariant(pair),broken=jn>=threshold
   let after=broken?[a,...breakBox(b)]:pair
   return {initial,before,pair,unbounded,factor,contact,broken,after,final:invariant(after),log,point,jn,jt,goal,rel:rel(),kn:inv(N),kt:inv(T)}
 }
 function sample(hit,t){
   return (t<0?hit.initial:hit.after).map(o=>({...o,p:add(o.p,mul(o.v,t)),rot:o.ang*t}))
 }
 function broad(n=240,h=.6){
   if(!Number.isInteger(n)||n<1||n>10000||!Number.isFinite(h)||h<.05)throw Error('grid')
   let s=784,rand=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}
   let hull=[]
   for(let i=0;i<n;i++){
     let x=rand()*16-8,y=rand()*9-4.5,vx=rand()*1.3-.65,vy=rand()*.5-.25,r=.08+.19*rand()
     hull.push([Math.min(x,x+vx)-r,Math.min(y,y+vy)-r,Math.max(x,x+vx)+r,Math.max(y,y+vy)+r])
   }
   let cells=new Map,pairs=new Set,entries=0,raw=0
   hull.forEach(([x,y,z,w],i)=>{
    for(let a=Math.floor(x/h);a<=Math.floor(z/h);a++)for(let b=Math.floor(y/h);b<=Math.floor(w/h);b++){
     let key=a+','+b;if(!cells.has(key))cells.set(key,[])
     let list=cells.get(key)
     for(let j of list){pairs.add(j*n+i);raw++}
     list.push(i);entries++
    }
   })
   function overlap(k){let a=hull[Math.floor(k/n)],b=hull[k%n];return a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1]}
   let exact=[...pairs].filter(overlap)
   return {hull,possible:n*(n-1)/2,cellCount:cells.size,entries,raw,unique:pairs.size,exact}
 }
 return {spring,barrier,hit,sample,invariant,broad,spin,breakBox}
})()
if(typeof module==='object')module.exports=CargoDynamics
