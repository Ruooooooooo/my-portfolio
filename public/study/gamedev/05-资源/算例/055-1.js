// 可运行。检验 GGX 投影面积和一个对称反射像素
const pi=Math.PI
function dist(c,a){
  const q=1-c*c+c*c*a*a
  return a*a/(pi*q*q)
}
for(let a of [.12,.25,.5,1]){
  let total=0, n=65536
  for(let i=0;i<n;i++){
    const u=(i+.5)/n
    total+=2*pi*dist(u,a)*u/n
  }
  console.log("alpha",a,"投影面积",total.toFixed(7))
  console.assert(Math.abs(total-1)<1e-5)
}
let G=.5/Math.sqrt(.25*.25+(1-.25*.25)*.5*.5)
let f=dist(1,.25)*G*.07
console.log("G",G.toFixed(5),"BRDF",f.toFixed(5),"出射",(f*.5).toFixed(5))
console.assert(Math.abs(f-.3271533)<1e-5)
