// 可运行。向上为负，从零速度起步。用与收信规则相同的包含边界。
let y=320,v=0,n=0,prev=y
while (y>176 && n<144) {
  prev=y
  v+=0.15*(-4-v)
  y+=v
  n++
}
console.log(n,prev,y,419-n)
console.assert(n===42 && prev>176 && y<=176)
