// 可运行。坐标依次为东、北。角从正前量，正值向右。
const delta=[-1,-2]
for (let f of [[0,1],[1,0],[0,-1],[-1,0]]) {
  let r=[f[1],-f[0]]
  let along=u=>delta[0]*u[0]+delta[1]*u[1]
  let angle=Math.atan2(along(r),along(f))*180/Math.PI
  console.log('前',along(f),'右',along(r),'角',angle.toFixed(1))
}
