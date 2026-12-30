const Reach=(()=>{
 const rad=Math.PI/180,deg=1/rad
 const add=(p,q)=>p.map((v,i)=>v+q[i]),sub=(p,q)=>p.map((v,i)=>v-q[i]),mul=(p,t)=>p.map(x=>x*t),len=p=>Math.hypot(...p)
 const angle=p=>Math.atan2(p[1],p[0]),dir=t=>[Math.cos(t),Math.sin(t)],unit=(p,q)=>len(p)<1e-10?q:mul(p,1/len(p))
 const wrap=t=>Math.atan2(Math.sin(t),Math.cos(t)),clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
 function fk(L,q,origin=[0,0]){
   let a=0,p=[origin]
   L.forEach((r,i)=>{a+=q[i];p.push(add(p[i],mul(dir(a),r)))})
   return p
 }
 function base(preset='hand'){
  let S={origin:[0,0],target:[.460513,-.446487],L:[.4,.39],q:[-96*rad,95*rad],side:1,limit:155*rad,lambda:.06,n:12,preset}
  if(preset==='far')S.target=[.86,0]
  if(preset==='straight')Object.assign(S,{target:[.60,0],q:[0,0]})
  if(preset==='foot')Object.assign(S,{origin:[-.162,.893],target:[0,.112+.12],L:[.41,.415],q:[-47*rad,-62*rad],side:-1})
  if(preset==='crane')Object.assign(S,{L:[.30,.28,.21],q:[-92*rad,76*rad,42*rad],target:[.43,-.09]})
  return S
 }
 function restrict(v,i,s){
   let a=wrap(v)
   if(!i||s.limit==null)return a
   return s.side*clamp(s.side*a,0,s.limit)
 }
 function direct(s){
  let [a,b]=s.L,d=sub(s.target,s.origin),r=len(d)
  if(s.L.length!==2)throw Error('two bones only')
  let g=s.side*Math.acos(clamp((r*r-a*a-b*b)/(2*a*b),-1,1))
  g=restrict(g,1,s)
  let beta=r<1e-10?s.q[0]:angle(d)
  if(Math.abs(a-b)<1e-10&&Math.abs(Math.abs(g)-Math.PI)<1e-8)return [s.q[0],g]
  return [wrap(beta-Math.atan2(b*Math.sin(g),a+b*Math.cos(g))),g]
 }
 function jacobian(p){
  let end=p[p.length-1]
  return p.slice(0,-1).map(u=>[u[1]-end[1],end[0]-u[0]])
 }
 function step(s,q,method){
  let {L,origin,target}=s,n=L.length,p=fk(L,q,origin),e=sub(target,p[n]),u=q.slice()
  if(method==='CCD'){
    for(let i=n-1;i>=0;i--){
      let v=sub(p[n],p[i]),w=sub(target,p[i])
      if(len(v)*len(w)<1e-13)continue
      u[i]=restrict(u[i]+wrap(angle(w)-angle(v)),i,s)
      p=fk(L,u,origin)
    }
  }else if(method==='FABRIK'){
    let old=p.map(v=>v.slice())
    p[n]=target.slice()
    for(let i=n-1;i>=0;i--)p[i]=add(p[i+1],mul(unit(sub(p[i],p[i+1]),unit(sub(old[i],old[i+1]),[-1,0])),L[i]))
    p[0]=origin.slice()
    let a=0
    for(let i=0;i<n;i++){
      let d=unit(sub(p[i+1],p[i]),unit(sub(old[i+1],old[i]),[1,0]))
      u[i]=restrict(angle(d)-a,i,s);a+=u[i]
      p[i+1]=add(p[i],mul(dir(a),L[i]))
    }
  }else if(method==='DLS'){
    let J=jacobian(p),xx=s.lambda*s.lambda,yy=xx,xy=0
    J.forEach(([x,y])=>{xx+=x*x;yy+=y*y;xy+=x*y})
    let det=xx*yy-xy*xy
    if(det<1e-16)throw Error('singular')
    let v=[(yy*e[0]-xy*e[1])/det,(xx*e[1]-xy*e[0])/det]
    let dq=J.map(([x,y])=>x*v[0]+y*v[1]),scale=.25/Math.max(.25,...dq.map(Math.abs))
    u=u.map((x,i)=>restrict(x+dq[i]*scale,i,s))
  }else throw Error('method')
  return u
 }
 function solve(s,method){
  if(!s.L.every(x=>Number.isFinite(x)&&x>0)||s.q.length!==s.L.length||![...s.origin,...s.target,...s.q,s.lambda].every(Number.isFinite)||s.lambda<=0||!Number.isInteger(s.n)||s.n<0||s.n>1024)throw Error('input')
  let q=s.q.map((a,i)=>restrict(a,i,s))
  let log=[]
  function record(){let p=fk(s.L,q,s.origin);log.push({p,q:q.slice(),mm:len(sub(s.target,p[p.length-1]))*1000})}
  record()
  if(method==='解几何'){q=direct(s);record()}
  else if(method!=='FK')for(let i=0;i<s.n;i++){q=step(s,q,method);record()}
  return {...log[log.length-1],log}
 }
 return {base,add,sub,rad,deg,len,angle,fk,jacobian,direct,step,solve}
})()
if(typeof module==='object')module.exports=Reach
