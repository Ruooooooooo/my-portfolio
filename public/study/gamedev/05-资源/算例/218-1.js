// 可运行。一次胜利两种补给同时到账。
function least(P,N,c,d,m,minimum){
  return Math.max(minimum,Math.ceil((P-c)/6),Math.ceil((N-d-m)/6))
}
console.log([5,7,8].map(fee=>least(2*fee,8,2,0,0,1)))
console.assert(least(10,8,6,0,2,1)===1)
