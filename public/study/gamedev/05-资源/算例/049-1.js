// 可运行。约定 sRGB，D65 二度观察者。XYZ 尺度 Y 白为 1。
function decode(x){return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}
function encode(y){return y<=.0031308?12.92*y:1.055*y**(1/2.4)-.055}
function describe(bytes){
  const rgb=bytes.map(x=>x/255),[r,g,b]=rgb
  const v=Math.max(...rgb),d=v-Math.min(...rgb)
  const h=!d?null:(60*(v===r?(g-b)/d:v===g?(b-r)/d+2:(r-g)/d+4)+360)%360
  const hsv=[h,v?d/v:0,v]
  const lin=rgb.map(decode)
  const mat=[[.4124564,.3575761,.1804375],
             [.2126729,.7151522,.0721750],
             [.0193339,.1191920,.9503041]]
  const xyz=mat.map(row=>row.reduce((s,c,i)=>s+c*lin[i],0))
  const delta=6/29,white=[.95047,1,1.08883]
  const f=x=>x>delta**3?Math.cbrt(x):x/(3*delta*delta)+4/29
  const [x,y,z]=xyz.map((n,i)=>f(n/white[i]))
  const lab=[116*y-16,500*(x-y),200*(y-z)]
  return {bytes,hsv,lin,xyz,lab}
}
let A=describe([188,120,72]),B=describe([223,182,145])
const E=Math.hypot(...A.lab.map((n,i)=>n-B.lab[i]))
console.log(A,B,'ΔE76',E)
console.assert(describe([128,128,128]).hsv[0]===null,'中性灰色相未定义')
console.assert(Math.abs(describe([255,255,255]).lab[0]-100)<.001,'白点')
for(let i=0;i<256;i++)console.assert(Math.round(255*encode(decode(i/255)))===i,'往返 '+i)
