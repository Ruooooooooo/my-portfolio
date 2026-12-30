const TicketSpace=(()=>{
 const rad=a=>a*Math.PI/180,deg=a=>a*180/Math.PI
 const names=['时刻','留座','帮助']
 const opt={x:0,head:0,gaze:0,dist:200,w:12,drift:0,mode:'world',tracked:true,wall:false}
 function project(o={}){
  let q={...opt,...o}
  if(![q.x,q.head,q.gaze,q.dist,q.w,q.drift].every(Number.isFinite)||q.dist<=0||q.w<=0||!['world','head'].includes(q.mode))throw Error('参数无效')
  let h=rad(q.head),eye={x:q.x*.01,z:0},d=q.dist*.01,w=q.w*.01
  let dir=t=>({x:Math.sin(t),z:Math.cos(t)}),axis=dir(h),right=dir(h+Math.PI/2),ray=dir(h+rad(q.gaze))
  let shift=(p,v,s)=>({x:p.x+v.x*s,z:p.z+v.z*s})
  let diff=(a,b)=>({x:a.x-b.x,z:a.z-b.z})
  let dot=(a,b)=>a.x*b.x+a.z*b.z
  let center=q.mode==='world'?{x:.01*q.drift,z:d}:shift(eye,axis,d)
  let u=q.mode==='world'?{x:1,z:0}:right,n=q.mode==='world'?{x:0,z:1}:axis
  let denom=dot(ray,n),t=Math.abs(denom)<1e-7?null:dot(diff(center,eye),n)/denom
  let pt=t>0?shift(eye,ray,t):null,local=pt?dot(diff(pt,center),u):null
  let wallZ=.55*d,tw=ray.z>0?wallZ/ray.z:Infinity,wallHit=tw>0&&t>tw&&Math.abs(eye.x+ray.x*tw)<=.085+1e-10
  let wallEnds=[{x:-.085,z:wallZ},{x:.085,z:wallZ}]
  function view(p){
   let r=diff(p,eye),z=dot(axis,r),x=dot(right,r)
   return {z,x,angle:deg(Math.atan2(x,z)),ratio:z>1e-5?x/z:null}
  }
  function side(dx){return shift(center,u,dx)}
  let half=w*1.5+.12
  let targets=names.map((label,i)=>{
   let a=(i-1)*(w+.04),left=side(a-w/2),right=side(a+w/2)
   let from=view(left),to=view(right)
   return {label,a,left,right,from,to,degrees:Math.abs(to.angle-from.angle),hit:local!==null&&Math.abs(a-local)<=w/2+1e-9}
  })
  let target=targets.find(p=>p.hit)?.label||null
  let reason=!q.tracked?'追踪无效':Math.abs(q.gaze)>32?'指向在模拟视野外':!pt?'无正向交点':q.wall&&wallHit?'被遮挡':!target?'未落入按钮':'可以确认'
  return {q,axis,eye,ray,pt,t,local,center,u,n,left:side(-half),right:side(half),targets,wallEnds,wallHit,wallZ,target,reason,allow:reason==='可以确认',view,side,shift}
 }
 function act(s,o,command){
   let v={...s},p=project(o)
   let key=p.allow?JSON.stringify([p.target,p.center,p.n,p.q.w]):''
   if(command==='down'){v.on=key;v.msg=key?'按下 '+p.target+'，松开才提交。':'不能按下。'+p.reason}
   else if(command==='up'){
     if(key&&v.on===key){v.count++;v.last=p.target;v.msg='已确认 '+p.target}
     else v.msg='本次取消。需要在同一有效目标上按下与松开。'
     v.on=''
   }else if(command==='cancel'||!key||v.on&&v.on!==key){
    if(v.on)v.msg='目标或姿态发生变化，撤销本次按下。'
    v.on=''
   }
   return v
 }
 return {project,rad,deg,act,names,opt}
})()
if(typeof module==='object')module.exports=TicketSpace
