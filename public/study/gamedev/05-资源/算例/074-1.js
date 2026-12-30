// 可运行。先验证第一格暗部，再用恒定白场检查权重归一化。
const kernels=[[1,2,3,4,3,2,1],[0,1,2,4,2,1,0],[0,0,1,4,1,0,0]];
const mean=(samples,w)=>samples.reduce((v,q,k)=>v+q*w[k],0)/w.reduce((a,b)=>a+b);
for(const w of kernels){
  console.log("边缘",mean([1,1,1,0,0,0,0],w).toFixed(4),"白场",mean(Array(7).fill(1),w));
  console.assert(mean(Array(7).fill(1),w)===1);
}
