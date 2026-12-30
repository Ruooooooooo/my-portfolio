// 可运行。二维截面，留着可查的未归一法线。
const transform=(m,p)=>[m[0]*p[0]+m[1]*p[1],m[2]*p[0]+m[3]*p[1]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
function normal(m,n){
  const [a,b,c,d]=m, det=a*d-b*c;
  if (Math.abs(det)<1e-9) throw Error("该示例要求可逆");
  return transform([d/det,-c/det,-b/det,a/det],n);
}
for (const m of [[2,0,0,1],[2,0.5,0,1],[0,-1,2,0]]) {
  const t=transform(m,[1,1]), n=[-1,1];
  const naive=transform(m,n), fixed=normal(m,n);
  console.log("切线",t,"普通变换的点积",dot(t,naive),"修正",dot(t,fixed));
  console.assert(Math.abs(dot(t,fixed))<1e-8);
}
