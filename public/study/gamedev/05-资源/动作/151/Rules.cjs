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
