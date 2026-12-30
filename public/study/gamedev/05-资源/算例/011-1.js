// 可运行。约定平面 x 向东、y 向北，光线向界面传播。
const dot = (a,b) => a[0]*b[0] + a[1]*b[1];
const times = (v,k) => [v[0]*k,v[1]*k];
const sub = (u,v) => [u[0]-v[0],u[1]-v[1]];
const f=[0.6,0.8], r=[0.8,-0.6], v=[4,3];
const h=times(f,dot(v,f)), side=sub(v,h);
console.log("前、右",dot(v,f).toFixed(2),dot(v,r).toFixed(2));
console.log("垂足",h.map(x=>+x.toFixed(3)));
console.assert(Math.abs(dot(side,f))<1e-9);
function rays(I,N,eta){
  const n=times(N,dot(I,N));
  const s=times(sub(I,n),eta);
  const k=1-dot(s,s);
  return {refl:sub(I,times(n,2)),
          trans:k<0?null:sub(s,times(N,Math.sqrt(k)))};
}
const air=rays([.6,-.8],[0,1],1/1.333);
console.log("反射",air.refl,"入水",air.trans.map(x=>+x.toFixed(3)));
console.assert(rays([.8,.6],[0,-1],1.333).trans===null);
