// 可运行。固定房间的四状态模型，作为通用光路的独立检查。
let face=3,n=0,open=false
for(const key of 'ab..a') {
  if(key==='a') face^=1
  if(key==='b') face^=2
  const lit=face===0
  n=lit?Math.min(3,n+1):0
  const raised=!open && n===3
  open=open||raised
  console.log(key,face,+lit,n,+open,+raised)
}
console.assert(open && n===0)
