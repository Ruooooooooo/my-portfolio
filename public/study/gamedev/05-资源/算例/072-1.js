// 可运行。室外进入舱门后停下，比较两个帧率下三个时间常数的响应。
for(const fps of [40,80]){
  let current=0;
  const dt=1/fps,tau=.45,k=1-Math.exp(-dt/tau);
  for(let n=0;n<Math.round(1.35*fps);n++)current+=(1-current)*k;
  console.log(fps,"帧/秒",current.toFixed(6));
  console.assert(Math.abs(current-(1-Math.exp(-3)))<1e-7);
}
