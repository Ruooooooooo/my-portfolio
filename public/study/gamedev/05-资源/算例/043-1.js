// 可运行。把三个局部覆盖范围换成纹素与理想层号。
const wh=[512,512]
for(const [du,dv] of [[1/1024,1/1024],[6/512,6/512],[2/512,32/512]]) {
  const x=wh[0]*du,y=wh[1]*dv
  const l=Math.max(0,Math.log2(Math.max(x,y)))
  console.log('横向',x,'纵向',y,'近似层号',l.toFixed(4))
}
let texels=0
for(let side=512;side>=1;side/=2)texels+=side*side
console.assert(texels*4===1398100,'mip 链总量')
console.log('RGBA8 全链字节',texels*4)
