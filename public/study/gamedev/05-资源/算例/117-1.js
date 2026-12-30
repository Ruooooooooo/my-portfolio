// 可运行。两段介质的颜色与未耗尽的背景份额。
let trans=1, value=0
for(const [density,length,color] of [[Math.log(2),1,.8],[Math.log(4),1,.2]]){
  const alpha=1-Math.exp(-density*length)
  value+=trans*alpha*color
  trans*=1-alpha
}
console.log('两段贡献',value,'背景剩余权重',trans)
console.assert(Math.abs(value-.475)<1e-10 && Math.abs(trans-.125)<1e-10)
