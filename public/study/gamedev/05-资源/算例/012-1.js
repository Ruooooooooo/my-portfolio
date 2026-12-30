// 可运行。A=(100,0)，B 的两分量来自当前视角标定。
function drag(dx,dy,bx,by){
  if (Math.abs(by)<4) return {mode:"换视角或改用单轴"};
  const v=dy/by, u=(dx-bx*v)/100;
  const err=Math.hypot(100*u+bx*v-dx,by*v-dy);
  return {u,v,err};
}
for (const d of [[100,0],[110,40],[-60,-80],[0,0]]) {
  const q=drag(...d,60,80);
  console.log(d,q);
  console.assert(q.err<1e-8);
}
console.log("近乎重合",drag(100,1,99.999,0.5));
