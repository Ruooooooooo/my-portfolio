// 可运行。列 A=(a,c)，B=(b,d)。
function inspect(a,b,c,d){
  const p=a*a+c*c,q=b*b+d*d,r=a*b+c*d;
  const high=Math.sqrt((p+q+Math.hypot(p-q,2*r))/2);
  const low=high?Math.abs(a*d-b*c)/high:0;
  return [high,low,low?high/low:"不可逆",low?1/low:"无唯一界"];
}
for(const m of [[3,1,1,3],[100,0,0,.01],[.01,0,0,.01],[1,1,0,0]])
  console.log(m,inspect(...m));
const s=inspect(3,1,1,3);
console.assert(s[0]===4 && s[1]===2);
console.assert(inspect(1,1,0,0)[1]===0);
