const Lift=(()=>{
const fps=24,last=48,reach=8,foot=[-.21,.238]
const ankle=[0,.112],L={thigh:.41,shin:.415,torso:.46,upper:.40,lower:.39}
const keys={
 heavy:[
 // f    hip x/y   tilt   box x/y   hand x/y (until contact)
 [0,-.025,.881,8,.59,.53,.33,.77],
 [8,-.117,.678,37,.59,.53,.59,.53],
 [16,-.16,.619,39,.59,.53],
 [34,-.162,.893,3,.411,1.16],
 [42,-.129,.858,5,.423,1.12],
 [48,-.129,.858,5,.423,1.12]],
 light:[
 [0,-.025,.881,8,.59,.53,.33,.77],
 [8,-.10,.67,38,.59,.53,.59,.53],
 [10,-.108,.659,37,.59,.53],
 [24,-.074,.9,3,.40,1.145],
 [31,-.048,.866,5,.423,1.12],
 [48,-.048,.866,5,.423,1.12]],
 even:[
 [0,-.025,.881,8,.59,.53,.33,.77],
 [8,-.117,.678,37,.59,.53,.59,.53],
 [34,-.129,.858,5,.423,1.12],
 [48,-.129,.858,5,.423,1.12]]
}
const clamp=t=>Math.min(1,Math.max(0,t)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t)
function limb(a,b,U,V,sign){
 let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)
 if(d<Math.abs(U-V)||d>U+V||d<1e-8)throw Error('reach '+d)
 let t=(U*U-V*V+d*d)/(2*d),h=Math.sqrt(Math.max(0,U*U-t*t))*sign
 return [a[0]+(dx*t-dy*h)/d,a[1]+(dy*t+dx*h)/d]
}
function pose(frame,mode='heavy',cargo=mode==='light'?2:16){
 let A=keys[mode]
 if(!A||!Number.isFinite(frame)||frame<0||frame>last||!Number.isFinite(cargo)||cargo<0)throw Error('range')
 let j=A.findIndex(a=>a[0]>=frame);if(!j)j=1
 let a=A[j-1],b=A[j],raw=(frame-a[0])/(b[0]-a[0]),t=mode==='even'?raw:smooth(raw)
 function lerp(i){return mix(a[i],b[i],t)}
 let hip=[lerp(1),lerp(2)],theta=lerp(3)*Math.PI/180,box=[lerp(4),lerp(5)]
 let hand=frame<reach?[lerp(6),lerp(7)]:box.slice()
 let shoulder=[hip[0]+L.torso*Math.sin(theta),hip[1]+L.torso*Math.cos(theta)]
 let knee=limb(hip,ankle,L.thigh,L.shin,1),elbow=limb(shoulder,hand,L.upper,L.lower,-1)
 let head=[shoulder[0]+.177*Math.sin(.5*theta)+.018,shoulder[1]+.177*Math.cos(.5*theta)]
 let mid=(a,b)=>a.map((v,i)=>(v+b[i])*.5)
 let mass=[[14,mid(hip,shoulder)],[4,head],[5,hip],[6,mid(hip,knee)],[4,mid(knee,ankle)],[4,[.012,.058]],[3,mid(shoulder,elbow)],[2,mid(elbow,hand)],[1,hand]]
 let sum=mass.reduce((t,m)=>t+m[0],0),balance=items=>[0,1].map(i=>items.reduce((t,[m,p])=>t+m*p[i],0)/items.reduce((t,m)=>t+m[0],0))
 let actor=balance(mass),combined=balance(mass.concat([[cargo,box]])),leaves=mode==='heavy'?16:mode==='light'?10:8
 let airborne=frame>leaves,margin=Math.min(combined[0]-foot[0],foot[1]-combined[0])
 return {frame,mode,cargo,hip,knee,ankle,theta,shoulder,head,elbow,hand,box,actor,combined,sum,leaves,airborne,margin}
}
function series(mode,cargo){
 let poses=Array.from({length:49},(_,i)=>pose(i,mode,cargo))
 return poses.map((p,i)=>({...p,vy:i?(p.box[1]-poses[i-1].box[1])*fps:null}))
}
return {pose,series,foot,fps,keys,last,limb,L}
})()
if(typeof module==='object')module.exports=Lift
const Courier=(()=>{
const fps=24,clamp=t=>Math.max(0,Math.min(t,1)),smooth=t=>clamp(t)**2*(3-2*clamp(t))
function weights(s){
 s=Math.max(0,Math.min(1.8,s))
 let u=clamp((s-.60)/.6),v=clamp((s-1.20)/.60)
 return [1-u,u-v,v]
}
function track({speed=1.5,scale=1,owner='clip',cancel=-1,mask=true,look=true,fade=12}={}){
 if(speed<.6||speed>1.8||scale<.7||scale>1.3||!Number.isFinite(speed+scale)||!['clip','input','twice'].includes(owner)||!Number.isInteger(fade)||fade<0||fade>24)throw Error('settings')
 let rows=[],events=[],hold=false,retract=-1,anim=0,control=0,stride=0,w=weights(speed)
 let avg=w[0]*.6+w[1]*1.2+w[2]*1.8
 let fire=(f,name)=>events.push({f,name})
 for(let f=0;f<=144;f++){
   if(f===0)fire(f,'进入抬箱')
   if(f===cancel){
     if(f<8){retract=f;fire(f,'提前撤回')}
     else if(f===8){fire(f,'交给接触裁决')}
     else fire(f,'持有中，拒绝取消')
   }
   if(f===8&&retract<0){hold=true;fire(f,'抓住');if(f===cancel)fire(f,'持有中，拒绝取消')}
   if(f===48&&hold)fire(f,'进入搬运')
   if(f===121&&hold)fire(f,'松开方向')
   let cmd=hold&&f>48&&f<=120?speed:0
   let a=hold&&f>48?(fade===0?(f<=120?1:0):Math.min(clamp((f-48)/fade),clamp((120+fade-f)/fade))):0
   anim+=a*avg/fps*scale;control+=cmd/fps
   let x=owner==='clip'?anim:owner==='input'?control:anim+control
   let phase=Math.max(0,f-48)/16
   let occupied=hold?smooth((f-36)/12):0
   let wave=look&&hold?smooth((f-64)/8)*(1-smooth((f-94)/10)):0
   let local=retract<0?Math.min(48,f):Math.min(f,Math.max(0,2*retract-f))
   let state=retract>=0?(local>0?'撤回':'空手待机'):f<48?'抬箱':f===48?'持箱待机':cmd?'搬运':a>0?'制动':'持箱待机'
   let pose=Lift.pose(local),upper=mask?1:1-occupied
   let [hx,hy]=pose.hip
   let add=(p,q)=>[p[0]+q[0],p[1]+q[1]]
   let shift=[-hx*a,(-.035+.012*Math.cos(phase*4*Math.PI))*a]
   let hip=add(pose.hip,shift),shoulder=add(pose.shoulder,shift)
   let foot=t=>{
      t-=Math.floor(t)
      let step=avg/1.5
      let dx=step*(t<.5?.25-t:smooth(2*t-1)*.5-.25)
      return [a*dx,.112+a*(t<.5?0:.102*Math.sin(Math.PI*(2*t-1))**2)]
   }
   let feet=[foot(phase),foot(phase+.5)],knees=feet.map(p=>Lift.limb(hip,p,.41,.415,1))
   let box=add(pose.box,shift)
   let armFree=add(shoulder,[.05+.28*Math.sin(2*Math.PI*phase),-.637])
   let hand=add(pose.hand,shift).map((v,i)=>armFree[i]*(1-upper)+upper*v)
   let elbow=Lift.limb(shoulder,hand,.40,.39,-1)
   let head=add(shoulder,[.018+.177*Math.sin(pose.theta*.5-.4*wave),.177*Math.cos(pose.theta*.5-.4*wave)])
   let miss=hold?Math.hypot(hand[0]-box[0],hand[1]-box[1]):null
   let leg=phase%1<.5?0:1
   let worldFoot=x+feet[leg][0]*scale
   let z=rows.at(-1),drift=z&&leg===z.leg&&a===1&&z.a===1?worldFoot-z.worldFoot:null
   if(drift!=null)stride+=Math.abs(drift)
   let worldBox=x+box[0]*scale
   rows.push({f,state,cmd,a,w,phase,x,anim,control,scale,hip,shoulder,elbow,hand,head,box,knees,feet,leg,hold,miss:miss==null?null:miss*scale,worldBox,worldFoot,drift,stride,wave})
 }
 return {rows,events}
}
return {weights,track,fps}
})()
if(typeof module==='object')module.exports=Courier
