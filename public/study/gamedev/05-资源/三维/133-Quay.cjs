// Harbour platform. 2D metres, Z-up for picks. Numerical teaching examples, simple polygons.
const plan=[[0,0],[12,0],[12,4],[8,4],[8,8],[0,8]],hole=[4,2,6,4]
const EPS=1e-9
const sq=(p,q)=>(p[0]-q[0])**2+(p[1]-q[1])**2
const orient=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
const sub=(p,q)=>p.map((a,i)=>a-q[i])
const dot=(a,b)=>a.reduce((s,t,i)=>s+t*b[i],0)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const at=(p,q,t)=>p.map((a,i)=>a+t*(q[i]-a))
const area=p=>p.reduce((s,a,i)=>s+orient([0,0],a,p[(i+1)%p.length]),0)*.5
const total=polys=>polys.reduce((s,p)=>s+Math.abs(area(p)),0)
function nearest(p,a,b){
 let d=sub(b,a),l=dot(d,d),t=l>EPS*EPS?Math.max(0,Math.min(1,dot(sub(p,a),d)/l)):0
 let x=at(a,b,t)
 return {x,t,distance:Math.sqrt(sq(p,x))}
}
function rayTri(o,d,a,b,c){
 let e=sub(b,a),f=sub(c,a),p=cross(d,f),det=dot(e,p)
 if(Math.abs(det)<EPS)return null
 let u=dot(sub(o,a),p)/det,q=cross(sub(o,a),e),v=dot(d,q)/det,t=dot(f,q)/det
 return t>=0&&u>=-EPS&&v>=-EPS&&u+v<=1+EPS?{t,u,v,point:o.map((x,i)=>x+t*d[i])}:null
}
function hull(points){
 let a=[...new Map(points.map(p=>[p.join(','),p])).values()].sort((p,q)=>p[0]-q[0]||p[1]-q[1])
 if(a.length<3)return a
 function half(list){
   let chain=[]
   for(let p of list){
     while(chain.length>1&&orient(chain.at(-2),chain.at(-1),p)<=EPS)chain.pop()
     chain.push(p)
   }
   chain.pop();return chain
 }
 return half(a).concat(half(a.slice().reverse()))
}
function ears(poly){
 let pts=area(poly)>0?poly.slice():poly.slice().reverse(),out=[]
 if(pts.length<3)throw Error('no polygon')
 while(pts.length>3){
   let i=pts.findIndex((b,j)=>{
     let a=pts[(j+pts.length-1)%pts.length],c=pts[(j+1)%pts.length]
     return orient(a,b,c)>EPS&&!pts.some(p=>p!==a&&p!==b&&p!==c&&orient(a,b,p)>=-EPS&&orient(b,c,p)>=-EPS&&orient(c,a,p)>=-EPS)
   })
   if(i<0)throw Error('degenerate or non-simple polygon')
   out.push([pts[(i+pts.length-1)%pts.length],pts[i],pts[(i+1)%pts.length]])
   pts.splice(i,1)
 }
 if(area(pts)<=EPS)throw Error('degenerate last ear')
 out.push(pts);return out
}
// Clip a convex patch against implicit signed distance >= 0.
function clip(poly,fn){
 let z=[]
 for(let j=0;j<poly.length;j++){
  let a=poly[j],b=poly[(j+1)%poly.length],x=fn(a),y=fn(b)
  if(x>=0)z.push(a)
  if((x<0)!==(y<0))z.push(at(a,b,x/(x-y)))
 }
 return z
}
const edges=([x,y,u,v])=>[p=>p[0]-x,p=>u-p[0],p=>p[1]-y,p=>v-p[1]]
const inside=(poly,r)=>edges(r).reduce((p,fn)=>clip(p,fn),poly)
function subtractRect(poly,rect){
 let out=[],rest=poly
 for(let f of edges(rect)){
    let outside=clip(rest,p=>-f(p))
    if(Math.abs(area(outside))>EPS)out.push(outside)
    rest=clip(rest,f)
 }
 return out
}
function cells(patches,seeds){
 if(seeds.some((s,i)=>seeds.slice(i+1).some(p=>sq(p,s)<EPS)))throw Error('Coincident seeds')
 return seeds.map((s,i)=>patches.map(poly=>seeds.reduce((p,q,j)=>j===i?p:clip(p,x=>sq(x,q)-sq(x,s)),poly)).filter(p=>Math.abs(area(p))>EPS))
}
const tris=ears(plan),patches=tris.flatMap(t=>subtractRect(t,hole))
function position(x,y,w=2.4,h=1.8){
 let r=[x-w/2,y-h/2,x+w/2,y+h/2]
 let validArea=total(patches.map(p=>inside(p,r)))
 let missing=Math.max(0,w*h-validArea)
 let [l,t,u,v]=hole,ring=[[l,t],[u,t],[u,v],[l,v]]
 let close=[plan,ring].flatMap(a=>a.map((p,i)=>nearest([x,y],p,a[(i+1)%a.length]))).sort((p,q)=>p.distance-q.distance)[0]
 return {r,validArea,missing,ok:missing<1e-7,close}
}
function checks(){
 const eq=(x,y)=>{if(Math.abs(x-y)>1e-7)throw Error(x+' vs '+y)}
 eq(total(tris),80);eq(area(hull(plan)),88);eq(total(patches),76)
 eq(total(ears(plan.slice().reverse())),80)
 let h=rayTri([1,1,3],[0,0,-1],[0,0,0],[4,0,0],[0,4,0]);eq(h.u,.25);eq(h.v,.25);eq(h.t,3)
 if(rayTri([1,1,3],[1,0,0],[0,0,0],[4,0,0],[0,4,0]))throw Error('parallel')
 eq(nearest([7,4],[0,0],[0,0]).distance,Math.sqrt(65))
 const overlap=(l,u,a,b)=>Math.max(0,Math.min(u,b)-Math.max(l,a))
 let n=0
 for(let i=0;i<=60;i++)for(let j=0;j<=40;j++){
   let q=position(i/5,j/5),[x,y,X,Y]=q.r
   let box=(l,t,r,b)=>overlap(x,X,l,r)*overlap(y,Y,t,b)
   eq(q.validArea,box(0,0,12,8)-box(8,4,12,8)-box(4,2,6,4));n++
 }
 for(let i=0;i<36;i++)eq(cells(patches,[[1+i/8,1],[10,2],[5,6]]).reduce((s,r)=>s+total(r),0),76)
 return n
}
if(typeof module!=='undefined'){
 module.exports={checks,position,hull,rayTri,nearest,plan,ears,cells,patches}
 if(require.main===module){
   console.log('compared',checks(),'placements')
   for(let q of [[2,1.5],[5,3],[8,4],[8.7,4.1],[2,6]])console.log(q,position(...q))
   console.log('cells',cells(patches,[[2,1.5],[10,2],[5,6]]).map(total))
 }
}
