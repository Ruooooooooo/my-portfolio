const Sleeve=(()=>{
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),scale=(a,t)=>a.map(v=>v*t),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),mix=(a,b,t)=>add(scale(a,1-t),scale(b,t))
const mul=(a,b)=>[
 a[3]*b[0]+b[3]*a[0]+a[1]*b[2]-a[2]*b[1],
 a[3]*b[1]+b[3]*a[1]+a[2]*b[0]-a[0]*b[2],
 a[3]*b[2]+b[3]*a[2]+a[0]*b[1]-a[1]*b[0],
 a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]]
const conj=q=>[-q[0],-q[1],-q[2],q[3]]
function rot(q,p){return mul(mul(q,[...p,0]),conj(q)).slice(0,3)}
function rigid(q,t){return {q,d:scale(mul([...t,0],q),.5)}}
function apply(a,p){return add(rot(a.q,p),scale(mul(a.d,conj(a.q)).slice(0,3),2))}
function blend(A,B,t,fix=true){
 let sign=fix&&dot(A.q,B.q)<0?-1:1
 let real=mix(A.q,scale(B.q,sign),t),dual=mix(A.d,scale(B.d,sign),t),m=Math.hypot(...real)
 if(m<1e-7)throw Error('混合实部接近零。检查四元数符号。')
 let q=scale(real,1/m),s=scale(dual,1/m)
 return {q,d:sub(s,scale(q,dot(q,s)))}
}
const count=24,rows=41,pivot=[.40,0,0],offset=[.02,.013,-.011],R=.075
function sample({bend=0,twist=160,width=.14,flip=false,fix=true,correct=0}={}){
 let h=bend*Math.PI/360,g=twist*Math.PI/360
 let z=[0,0,Math.sin(h),Math.cos(h)],x=[Math.sin(g),0,0,Math.cos(g)],q=mul(z,x)
 let A=rigid([0,0,0,1],offset)
 let B=rigid(scale(q,flip?-1:1),add(offset,sub(pivot,rot(q,pivot))))
 let rest=[],raw=[],linear=[],dual=[],wts=[],faces=[]
 for(let i=0;i<rows;i++){
   let s=(i-20)*.015,u=Math.min(1,Math.max(0,.5+.5*s/width)),w=u*u*(3-2*u),M=blend(A,B,w,fix)
   for(let j=0;j<count;j++){
     let a=j*2*Math.PI/count,y=Math.cos(a),z=Math.sin(a),p=[.4+s,R*y,R*z]
     let strength=correct*Math.sin(h)**2*4*w*(1-w)*Math.max(0,-y)
     let input=[p[0],p[1]*(1+strength),p[2]*(1+strength)]
     raw.push(p);rest.push(input);wts.push(w)
     linear.push(mix(apply(A,input),apply(B,input),w))
     dual.push(apply(M,input))
     if(i===rows-1)continue
     let l=i*count+j,r=i*count+(j+1)%count
     faces.push([l,r,l+count],[l+count,r,r+count])
   }
 }
 function metrics(pts){
   let at=j=>pts[count*20+j],span=j=>Math.hypot(...sub(at(j),at(j+12)))
   let area=0,axis=at(0)
   for(let j=1;j<count-1;j++){
     let u=sub(at(j),axis),v=sub(at(j+1),axis)
     area+=.5*Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])
   }
   return {dy:span(0),dz:span(6),area}
 }
 return {raw,rest,wts,linear,dual,faces,A,B,rawStats:metrics(raw),l:metrics(linear),d:metrics(dual)}
}
function obj(v){
 const points=v.dual,base=points.length
 let s=['# Two methods. Y up. Shift Z by 0.30 for comparison.']
 for(let i=0;i<2;i++){
  s.push('o '+['LBS','DQS'][i])
  for(let [x,y,z]of (i?points:v.linear))s.push('v '+[x,y,z+.30*i].map(n=>n.toFixed(8)).join(' '))
  for(let f of v.faces)s.push('f '+f.map(n=>n+i*base+1).join(' '))
 }
 return s.join('\n')
}
return {add,sub,scale,dot,mul,conj,rot,rigid,apply,blend,sample,count,rows,R,obj}
})()
if(typeof module==='object')module.exports=Sleeve
