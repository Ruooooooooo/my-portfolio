// 可运行。对 16 条射线重复 4096 轮，固定种子可复算。
let seed=7919;
function rnd(){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  return seed/4294967296;
}
for(const method of ["独立","分层","重复同一点","偏向右侧未校正"]){
  let sum=0, square=0;
  for(let j=0;j<4096;j++){
    const once=rnd(); let k=0;
    for(let i=0;i<16;i++){
      let x=rnd();
      if(method==="分层") x=(i+x)/16;
      if(method==="重复同一点") x=once;
      if(method==="偏向右侧未校正") x=(i<4?0:.5)+x/2;
      if(x>=.75) k++;
    }
    const v=k/16; sum+=v; square+=v*v;
  }
  let m=sum/4096, sd=Math.sqrt(Math.max(0,square/4096-m*m));
  console.log(method,"平均",m.toFixed(4),"波动",sd.toFixed(4));
  if(method==="分层") console.assert(m===.25 && sd===0);
}
