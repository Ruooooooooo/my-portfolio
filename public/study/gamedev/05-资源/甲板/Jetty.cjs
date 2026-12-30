const Jetty=(()=>{
 const add=(p,q)=>p.map((x,k)=>x+q[k]),sub=(p,q)=>p.map((x,k)=>x-q[k]),mul=(p,t)=>p.map(x=>x*t),dot=(p,q)=>p.reduce((s,x,k)=>s+x*q[k],0),len=p=>Math.hypot(...p)
 const cross=(p,q)=>p[0]*q[1]-p[1]*q[0]
 const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const unit=p=>len(p)?mul(p,1/len(p)):null
 const cap=(v,a,b)=>Math.min(Math.max(v,a),b)
 const point=(a,b,f)=>add(mul(a,f[0]),mul(b,f[1]))
 function analyse(a,b,d){
   let u=dot(a,a),v=dot(b,b),w=dot(a,b),det=cross(a,b)
   // σmax 来自 Gram 的较大特征值。用乘积 |det| 避免小特征值的相减消去。
   let hi=Math.sqrt((u+v+Math.hypot(u-v,2*w))*.5),lo=hi?Math.abs(det)/hi:0
   let rank=!hi?0:lo<=hi*1e-12?1:2
   const old=u&&v?[dot(a,d)/u,dot(b,d)/v]:null
   const misplaced=old?point(a,b,old):null
   const rows=rank===2?[[b[1]/det,-b[0]/det],[-a[1]/det,a[0]/det]]:null
   let solve=rows?rows.map(r=>dot(r,d)):null
   // 恰好秩一时 M⁺ = Mᵀ / ||M||²_F。仅供解释最小范数，不作为拖动指令。
   const least=solve||(rank===1?[dot(a,d)/(u+v),dot(b,d)/(u+v)]:[0,0])
   const result=point(a,b,least)
   return {a,b,d,old,misplaced,wrong:old?len(sub(d,misplaced)):null,rank,rows,solve,least,result,residual:len(sub(d,result)),det,hi,lo,condition:rank===2?hi/lo:null,maxStep:rank===2?1/lo:null}
 }
 function protect(q,last={hold:false,uv:[0,0]}){
   // 1 px 抖动最多 1/4 格。已暂停时，回到每格至少 6 px 才重开。
   const hold=q.rank!==2||q.lo<(last.hold?6:4)
   const uv=hold?last.uv.slice():q.solve.slice()
   return {hold,uv,screen:point(q.a,q.b,uv)}
 }
 function axis(angle,span=100){
   let t=angle*Math.PI/180
   return [Math.cos(t),Math.sin(t)].map(x=>Math.abs(x)<1e-14?0:Math.abs(x-1)<1e-14?span:span*x)
 }
 function rig(deg=35,ortho=false,yaw=23,width=860,height=526){
   const t=deg*Math.PI/180,m=yaw*Math.PI/180
   const distance=9.5
   const eye=[distance*Math.cos(t)*Math.sin(m),distance*Math.sin(t),distance*Math.cos(t)*Math.cos(m)]
   const fwd=unit(mul(eye,-1)),right=[Math.cos(m),0,-Math.sin(m)],up=cross3(right,fwd)
   const f=height/(2*Math.tan(43*Math.PI/360)),center=[width/2,height/2+9]
   function project(p){
     let t=sub(p,eye),w=ortho?distance:dot(t,fwd)
     if(w<=1e-6)return null
     return [center[0]+f*dot(t,right)/w,center[1]-f*dot(t,up)/w]
   }
   function beam(s){
     let offset=add(mul(right,(s[0]-center[0])/f),mul(up,(center[1]-s[1])/f))
     return ortho?{o:add(eye,mul(offset,distance)),n:fwd}:{o:eye,n:unit(add(fwd,offset))}
   }
   function intersect(s,h=.78){
     let {o,n}=beam(s)
     if(Math.abs(n[1])<1e-6)return {reason:'平行'}
     let k=(h-o[1])/n[1]
     if(k<0)return {reason:'背向'}
     return {world:add(o,mul(n,k)),k}
   }
   // 同一张平面上，投影关于 X、Z 的偏导。给错误对照用。
   function tangent(p){
     let t=sub(p,eye),w=ortho?distance:dot(t,fwd)
     const d=x=>{
       let z=ortho?0:dot(x,fwd)
       return [right,up].map((u,k)=>(k?-1:1)*f*(dot(x,u)*w-dot(t,u)*z)/(w*w))
     }
     return [d([1,0,0]),d([0,0,1])]
   }
   function drag(spawn,offset,where,extent=[3.86,2.46]){
      let initial=add(spawn,offset),s=project(initial)
      if(!s)return {reason:'在相机后'}
      let aim=intersect(where,initial[1])
      if(!aim.world)return {reason:aim.reason}
      let exact=sub(aim.world,offset)
      if(Math.abs(exact[0])>extent[0]||Math.abs(exact[2])>extent[1])return {reason:'出界'}
      exact[1]=spawn[1]
      let [a,b]=tangent(initial),q=analyse(a,b,sub(where,s))
      let fixed=q.solve?add(spawn,[q.solve[0],0,q.solve[1]]):null
      const miss=p=>p&&project(add(p,offset))?len(sub(where,project(add(p,offset)))):null
      return {initial,where,offset,exact,fixed,error:miss(exact),drift:miss(fixed)}
   }
   return {project,intersect,beam,drag,tangent,eye,fwd,up,right,ortho,deg,yaw,width,height,center}
 }
 return {add,sub,mul,dot,cross,cross3,len,unit,cap,analyse,point,protect,axis,rig}
})()
if(typeof module!=='undefined')module.exports=Jetty
