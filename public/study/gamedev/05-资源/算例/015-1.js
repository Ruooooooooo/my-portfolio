// 可运行。只绕 Z，四元数的 x、y 为 0，这里只存 z、w。
const rad=d=>d*Math.PI/180;
const quat=d=>[Math.sin(rad(d)/2),Math.cos(rad(d)/2)];
function turn(from,to,t,spherical){
  const p=quat(from), q=quat(to);
  let cos=p[0]*q[0]+p[1]*q[1];
  if(cos<0){ q[0]*=-1; q[1]*=-1; cos=-cos; }
  const angle=Math.acos(Math.min(1,cos));
  const wt=x=>spherical&&angle>1e-5?Math.sin(x*angle)/Math.sin(angle):x;
  let z=wt(1-t)*p[0]+wt(t)*q[0], w=wt(1-t)*p[1]+wt(t)*q[1];
  const n=Math.hypot(z,w);
  return 2*Math.atan2(z/n,w/n)*180/Math.PI;
}
for(const t of [0,.25,.5,.75,1]) console.log(t,
  "归一线性",turn(0,160,t,false).toFixed(2),
  "球面",turn(0,160,t,true).toFixed(2));
console.assert(Math.abs(turn(0,160,.25,true)-40)<1e-8);
console.assert(Math.abs(Math.sin(rad(turn(350,10,.5,true))/2))<1e-8);
