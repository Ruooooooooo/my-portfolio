// 可运行。从小壳往大壳填写。负的余壳全部归零。
const p=[[6,0.32],[8,0.56],[11,0.12]]
const E=[0]
for(let h=1;h<=48;h++){
  E[h]=1+p.reduce((v,[d,q])=>v+q*E[Math.max(0,h-d)],0)
}
console.log(E[10].toFixed(2),E[48].toFixed(4))
console.assert(Math.abs(E[10]-1.88)<1e-8)
