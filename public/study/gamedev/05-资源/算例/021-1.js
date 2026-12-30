// 可运行。用相同的物理秒数比较，最后单独演示浮点分辨率。
function run(dt,kind,c=0){
  let x=1,v=0,high=8;
  for(let i=0;i<Math.round(2/dt);i++){
    const a=-16*x-c*v, old=v;
    v+=a*dt;
    x+=(kind==="显式"?old:v)*dt;
    high=Math.max(high,8*x*x+.5*v*v);
  }
  return [x,8*x*x+.5*v*v,high].map(t=>+t.toFixed(5));
}
for(const dt of [.1,.05,.01])
  for(const method of ["显式","半隐式"])
    console.log(dt,method,"终点、末能量、峰值",run(dt,method));
console.log("32 位下保留的增量",Math.fround(1e6+.01)-Math.fround(1e6));
console.assert(run(.1,"显式")[1]>100);
console.assert(run(.01,"半隐式")[2]<8.3);
