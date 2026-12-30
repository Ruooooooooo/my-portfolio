// 可运行。对线性相对亮度取平均。输出只解释本例的测光差别。
const scene=Array(99).fill(.1).concat(100);
const mean=q=>q.reduce((x,y)=>x+y,0)/q.length;
const meters=[mean(scene),2**mean(scene.map(x=>Math.log2(Math.max(x,1e-6)))),mean(scene.slice(0,99))];
for (const y of meters){
  const e=Math.log2(.18/y);
  console.log("测光",y.toFixed(5),"补偿档",e.toFixed(3),"墙面",(.1*2**e).toFixed(4));
}
console.assert(Math.abs(meters[0]-1.099)<1e-8);
