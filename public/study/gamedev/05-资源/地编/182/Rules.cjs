const GatePlan=(()=>{
 const lamps=[[3.3,3.85,6.5,7.9],[4.15,4.7,6.5,7.9]]
 const first={x:0,y:1.6,z:0,mid:0,width:2.4,head:3.2}
 const edit={...first,mid:.4,head:3.6}
 const map={axes:'X east, Y up, Z north, metres',gate:[5.8,6.2],entry:[-1.8,-3,1.8,5.8],court:[-6,6.2,6,15],path:[2,15,6,21],platform:[0,21,8,29],tower:[2.5,24,5.5,27],stores:[[-10,7,-6,14],[6,7,10,14]],lamps,plane:24}
 function scan(q){
  let {x,y,z,mid,width,head}=q
  if(![x,y,z,mid,width,head].every(Number.isFinite)||z>=5.8||width<=0||head<=0)throw Error('相机须在门南，门洞为正。')
  let left=mid-width/2,right=mid+width/2
  let planes=map.gate.map(Z=>{
   let t=(Z-z)/(map.plane-z)
   return {Z,t,center:[x+(4-x)*t,y+(7.2-y)*t],range:[x+(3.3-x)*t,x+(4.7-x)*t,y+(6.5-y)*t,y+(7.9-y)*t],
    bound:[x+(left-x)/t,x+(right-x)/t,y+(0-y)/t,y+(head-y)/t]}
  })
  let shown=lamps.map(([l,r,b,u])=>{
   let low=(i,V)=>Math.max(V,...planes.map(v=>v.bound[i]))
   let high=(i,V)=>Math.min(V,...planes.map(v=>v.bound[i]))
   let rect=[low(0,l),high(1,r),low(2,b),high(3,u)]
   let amount=Math.max(0,rect[1]-rect[0])*Math.max(0,rect[3]-rect[2])/((r-l)*(u-b))
   return {rect,amount,center:planes.every(v=>(l+r)/2>=v.bound[0]&&(l+r)/2<=v.bound[1]&&(b+u)/2>=v.bound[2]&&(b+u)/2<=v.bound[3])}
  })
  let margin=Math.min(...planes.flatMap(({range:v})=>[v[0]-left,right-v[1],head-v[3],v[2]]))
  return {left,right,planes,shown,margin}
 }
 function span(q,xs=[-.45,0,.45],ys=[1.4,1.6,1.9],zs=[0,2,4]){
  let checks=[]
  for(let z of zs)for(let y of ys)for(let x of xs){
   const r=scan({...q,x,y,z})
   checks.push({x,y,z,margin:r.margin,amount:r.shown.map(i=>i.amount)})
  }
  return {tests:checks.length,full:checks.filter(t=>t.margin>=-1e-8).length,worst:checks.reduce((p,t)=>t.margin<p.margin?t:p),checks}
 }
 return {first,edit,map,lamps,scan,span}
})()
if(typeof module!=='undefined')module.exports=GatePlan
