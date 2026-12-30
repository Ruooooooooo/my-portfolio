// 可运行。缩小到单通道、三个图形，演示插值和方向求值怎样交换。
const C=[[.6,-.32,.10],[.3,.11,.02],[.5,.05,-.06],[.7,-.12,.17]];
const w=[.5,.25,.1,.15], dot=(u,v)=>u.reduce((s,x,i)=>s+x*v[i],0);
const coeff=[0,1,2].map(k=>dot(w,C.map(q=>q[k])));
for (const x of [-1,0,1]) {
  const basis=[1,x,x*x-1/3];
  const a=dot(coeff,basis), b=dot(w,C.map(q=>dot(q,basis)));
  console.log("法线 x",x,"两条路径",a.toFixed(4),b.toFixed(4));
  console.assert(Math.abs(a-b)<1e-10);
}
