// 可运行。统一每米消光 0.28，总长 4 米，ωJ=0.6，墙面亮度为 2。
for (const n of [1,6,40,96]){
  let T=1,S=0,t=Math.exp(-.28*4/n);
  for(let k=0;k<n;k++){S+=T*(1-t)*.6;T*=t;}
  console.log(n,T.toFixed(6),S.toFixed(6),(S+2*T).toFixed(6));
  console.assert(Math.abs(S+2*T-(.6+1.4*Math.exp(-1.12)))<1e-9);
}
