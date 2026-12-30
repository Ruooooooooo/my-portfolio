// 可运行。负 X 一侧到 x=40 这张面以外的对象要剔除。
function classify(c,e,p){
  const s=p[0]*c[0]+p[1]*c[1]+p[2]*c[2]+p[3]
  const r=e.reduce((v,t,i)=>v+Math.abs(p[i])*t,0)
  return s+r<0?"全外":s-r>=0?"全内":"跨面"
}
const plane=[1,0,0,-40]
for(let w of [39,40,46])console.log(w,classify([0,0,0],[w,1,1],plane))
console.assert(classify([0,0,0],[46,1,1],plane)==="跨面")
