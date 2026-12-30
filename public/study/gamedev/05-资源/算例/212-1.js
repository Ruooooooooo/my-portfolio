// 可运行。只抽出落桥前的几拍，第一次凑齐就停止。
let charge=0
const input=[1,0,1,1,1]
for(let i=0;i<input.length;i++){
  charge=input[i]?charge+1:0
  console.log(i+1,charge)
  if(charge===3){console.assert(i+1===5);break}
}
