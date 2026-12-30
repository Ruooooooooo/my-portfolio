// 可运行。A、B 是两列，所有坐标已换到同一屏幕方向。
function solve(A,B,P) {
  const [a,c]=A, [b,d]=B, [x,y]=P;
  const delta=a*d-b*c, scale=Math.hypot(a,c)*Math.hypot(b,d);
  if (!scale || Math.abs(delta)/scale < 0.02)
    return {state:"轴过近或长度为零"};
  const u=(d*x-b*y)/delta, v=(a*y-c*x)/delta;
  const error=Math.hypot(a*u+b*v-x,c*u+d*v-y);
  return {u,v,delta,error};
}
for (const args of [
  [[80,20],[20,60],[180,100]],
  [[20,60],[80,20],[180,100]],
  [[0,1],[1,0],[2,3]],
  [[80,20],[40,10],[160,41]]
]) {
  const r=solve(...args);
  console.log(r);
  if (!r.state) console.assert(r.error<1e-8);
}
