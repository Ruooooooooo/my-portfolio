// 可运行。按整数加 2 再整除 4，对非负亮度做最近舍入。
function step(inPlace,reverse){
  const a=[100,0,0,0],b=inPlace?a:new Array(4)
  for(let q=0;q<4;q++){
    const i=reverse?3-q:q
    b[i]=Math.floor((a[(i+3)%4]+2*a[i]+a[(i+1)%4]+2)/4)
  }
  return b
}
for(const inplace of [true,false]){
  console.log('原地',inplace,'正序',step(inplace,false),'反序',step(inplace,true))
}
console.assert(String(step(false,true))==='50,25,0,25')
