const Egret=(()=>{
 const base={avoid:1.8,align:.8,join:.45,r:78,count:64}
 function initial(count){
  let seed=3412
  function u(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  return Array.from({length:count},(_,i)=>{let a=(u()-.5)*5;return {i,x:120+640*u(),y:102+266*u(),dx:1.8*Math.cos(a),dy:1.8*Math.sin(a)}})
 }
 function apart(a,b){return Math.hypot(b.x-a.x,b.y-a.y)}
 function steer(s,q){
  let pos=[]
  for(let a of s){
   let nei=[],sx=0,sy=0,cx=0,cy=0,vx=0,vy=0
   for(let b of s){
    if(a.i===b.i)continue
    let d=apart(a,b)
    if(d>q.r)continue
    nei.push(b.i)
    let dx=b.x-a.x,dy=b.y-a.y
    cx+=dx;cy+=dy;vx+=b.dx-a.dx;vy+=b.dy-a.dy
    if(d>1e-5&&d<28){sx-=dx/d*(28-d)/28;sy-=dy/d*(28-d)/28}
   }
   let n=nei.length||1
   sx*=q.avoid*.13;sy*=q.avoid*.13;vx*=q.align*.085/n;vy*=q.align*.085/n;cx*=q.join*.006/n;cy*=q.join*.006/n
   let edge=(p,L)=>.005*(Math.max(0,100-p)-Math.max(0,100+p-L))
   let ax=sx+vx+cx+edge(a.x,900),ay=sy+vy+cy+edge(a.y,480)
   let k=Math.min(1,.21/Math.max(1e-5,Math.hypot(ax,ay)))
   let dx=a.dx+k*ax,dy=a.dy+k*ay,r=Math.hypot(dx,dy)
   if(r<.8){let z=Math.hypot(a.dx,a.dy);dx=a.dx*.8/z;dy=a.dy*.8/z}
   else if(r>2.8){dx*=2.8/r;dy*=2.8/r}
   let x=a.x+dx,y=a.y+dy
   if(x<8||x>892){x=Math.min(892,Math.max(8,x));dx=-dx}
   if(y<8||y>472){y=Math.min(472,Math.max(8,y));dy=-dy}
   pos.push({i:a.i,x,y,dx,dy,nei,vec:[[sx,sy],[vx,vy],[cx,cy]]})
  }
  return pos
 }
 function stats(s){
  let close=0,dx=0,dy=0,d=Infinity
  for(let a of s){
   let z=Math.hypot(a.dx,a.dy)
   dx+=a.dx/z;dy+=a.dy/z
   for(let b of s)if(b.i>a.i){let dist=apart(a,b);if(dist<12)close++;d=Math.min(d,dist)}
  }
  return {close,d,align:Math.hypot(dx,dy)/s.length}
 }
 return {base,initial,steer,stats}
})()
if(typeof module!=='undefined')module.exports=Egret
