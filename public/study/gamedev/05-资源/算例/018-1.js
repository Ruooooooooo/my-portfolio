// 可运行。比较不同半距的斜率和不同网格的水量。
const h=x=>.4*Math.sin(Math.PI*x);
for(const e of [1,.5,.1,.05,.01]){
  const slope=(h(e)-h(-e))/(2*e);
  console.log(e,slope.toFixed(5),"偏差",Math.abs(slope-.4*Math.PI).toFixed(5));
}
function volume(n){
  let total=0;
  for(let i=0;i<n;i++) for(let j=0;j<n;j++){
    const x=(i+.5)*2/n,z=(j+.5)*3/n;
    total+=(1+.5*x+.1*z*z)*(2/n)*(3/n);
  }
  return total;
}
for(const n of [1,4,16,64]) console.log(n,volume(n).toFixed(5));
console.assert(Math.abs(volume(64)-10.8)<.001);
