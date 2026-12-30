// 可运行。薄凸起的第一个交点与粗采样找到的位置
function layer(t){
  return .82-.66*Math.exp(-(((t-.29)/.026)**2))
}
function trace(n){
  let lo=0
  for(let j=1;j<=n;j++){
    let hi=j/n
    if(hi>=layer(hi)){
      for(let k=0;k<12;k++){
        let mid=(lo+hi)*.5
        if(mid>=layer(mid))hi=mid
        else lo=mid
      }
      return (lo+hi)/2
    }
    lo=hi
  }
}
for(let n of [4,8,16,24,32,512]) console.log(n,trace(n).toFixed(5))
console.assert(trace(8)>.8 && trace(24)<.3)
