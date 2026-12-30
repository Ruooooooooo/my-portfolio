// 可运行。平滑电介质，非偏振光，角度从入射侧法线量起。
function interfaceAt(deg,n1,n2){
  const angle=deg*Math.PI/180, ci=Math.cos(angle);
  const st=n1*Math.sin(angle)/n2;
  if(st>=1) return {F:1,angle:st===1?90:null};
  const ct=Math.sqrt(1-st*st);
  const rs=(n1*ci-n2*ct)/(n1*ci+n2*ct);
  const rp=(n2*ci-n1*ct)/(n2*ci+n1*ct);
  return {F:+((rs*rs+rp*rp)/2).toFixed(5),
          angle:+(Math.asin(st)*180/Math.PI).toFixed(2)};
}
for(const d of [0,45,60,80]) console.log(d,interfaceAt(d,1,1.333));
console.log("两米直达项",[.8,.25,.12].map(s=>+Math.exp(-2*s).toFixed(3)));
console.assert(interfaceAt(50,1.333,1).angle===null);
console.assert(interfaceAt(0,1,1.5).F===.04);
