// CPU teaching geometry. Coordinates in metres, ray directions normalised.
// Triangle test is two-sided. The toy scene assumes no coincident surfaces.
function Crossing115(){
 const {min,max,sqrt,abs,PI,sin,cos}=Math
 const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
 const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s]
 const product=(a,b)=>[a[0]*b[0],a[1]*b[1],a[2]*b[2]]
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const unit=a=>mul(a,1/sqrt(dot(a,a))), at=(p,d,t)=>[p[0]+d[0]*t,p[1]+d[1]*t,p[2]+d[2]*t]
 const reflect=(d,n)=>at(d,n,-2*dot(d,n))
 function refract(d,n,eta){
    const c=min(1,max(0,-dot(n,d))),k=1-eta*eta*max(0,1-c*c)
    return k<0?null:unit(at(mul(d,eta),n,eta*c-sqrt(k)))
 }
 function camera(o,target,fov=41){
    let d=unit(sub(target,o)),r=unit(cross(d,[0,1,0])),u=cross(r,d),s=Math.tan(PI*fov/360)
    return {o,d,ray:(x,y,w,h)=>unit(at(at(d,r,(2*x-w)*s/h),u,(h-2*y)*s/h))}
 }
 const shapes=[]
 function insert(g,material,points){
    g.id=shapes.length;g.m=material
    g.lo=[0,1,2].map(k=>min(...points.map(p=>p[k]))-1e-8)
    g.hi=[0,1,2].map(k=>max(...points.map(p=>p[k]))+1e-8)
    g.c=mul(plus(g.lo,g.hi),.5)
    shapes.push(g);return g
 }
 function ball(p,r,m){return insert({p,r},m,[p.map(v=>v-r),p.map(v=>v+r)])}
 function tri(p,q,r,m){let e=sub(q,p),f=sub(r,p);return insert({p,e,f,n:unit(cross(e,f))},m,[p,q,r])}
 function quad(a,b,c,d,m){tri(a,b,c,m);tri(a,c,d,m)}
 let root,counts
 function clear(){counts={rays:0,boxes:0,primitives:0,hits:0}}
 clear()
 function build(list=shapes){
    function split(group){
      const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x)
      for(let g of group)for(let k=0;k<3;k++){lo[k]=min(lo[k],g.lo[k]);hi[k]=max(hi[k],g.hi[k])}
      if(group.length<=3)return {lo,hi,group}
      const ext=sub(hi,lo),k=ext.indexOf(max(...ext)),half=group.length>>1
      group.sort((a,b)=>a.c[k]-b.c[k]||a.id-b.id)
      return {lo,hi,l:split(group.slice(0,half)),r:split(group.slice(half))}
    }
    root=split(list.slice());return root
 }
 function boxNear(o,d,g,t0,t1){
    counts.boxes++
    for(let k=0;k<3;k++){
       if(d[k]===0){if(o[k]<g.lo[k]||o[k]>g.hi[k])return Infinity;continue}
       let a=(g.lo[k]-o[k])/d[k],b=(g.hi[k]-o[k])/d[k]
       t0=max(t0,min(a,b));t1=min(t1,max(a,b))
       if(t0>t1)return Infinity
    }
    return t0
 }
 function intersect(o,d,g,t0,t1){
    counts.primitives++
    let q=sub(o,g.p)
    if(g.r){
      let b=dot(q,d),c=dot(q,q)-g.r*g.r,det=b*b-c
      if(det<0)return Infinity
      let t=-b-sqrt(det)
      if(t<=t0)t=-b+sqrt(det)
      return t>t0&&t<=t1?t:Infinity
    }
    const p=cross(d,g.f),det=dot(g.e,p)
    if(abs(det)<1e-10)return Infinity
    const u=dot(q,p)/det
    if(u<0||u>1)return Infinity
    const h=cross(q,g.e),v=dot(d,h)/det
    if(v<0||v+u>1)return Infinity
    const t=dot(g.f,h)/det
    return t>t0&&t<=t1?t:Infinity
 }
 function hit(o,d,cap=1e9,bvh=true,eps=1e-5){
    counts.rays++
    let chosen=null,t=cap
    function scan(group){
       for(let g of group){
          const v=intersect(o,d,g,eps,t)
          if(v<t||v===t&&chosen&&g.id<chosen.id){chosen=g;t=v}
       }
    }
    function visit(node){
       if(node.group){scan(node.group);return}
       let a=boxNear(o,d,node.l,eps,t),b=boxNear(o,d,node.r,eps,t)
       if(a<b){if(a<=t)visit(node.l);if(b<=t)visit(node.r)}
       else {if(b<=t)visit(node.r);if(a<=t)visit(node.l)}
    }
    if(!bvh)scan(shapes)
    else if(boxNear(o,d,root,eps,t)<=t)visit(root)
    if(!chosen)return null
    counts.hits++
    const p=at(o,d,t),ng=chosen.r?unit(sub(p,chosen.p)):chosen.n,inside=dot(d,ng)>0
    return {p,n:inside?mul(ng,-1):ng,t,ng,inside,g:chosen,m:chosen.m}
 }
 return {plus,sub,mul,product,dot,cross,unit,at,reflect,refract,camera,ball,tri,quad,shapes,build,clear,hit,intersect,boxNear,stats:()=>({...counts})}
}
if(typeof module!=='undefined')module.exports=Crossing115
