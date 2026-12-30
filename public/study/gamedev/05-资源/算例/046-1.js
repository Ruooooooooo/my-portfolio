// 可运行。对照两个方向的解析导数与中心差分。
const u=.7,v=.4,A=.36,k=2*Math.PI*1.65,h=1e-4
const phase=(x,y)=>k*x+1.3*y+.2
const D=(x,y)=>A*x*x*Math.sin(phase(x,y))
const t=phase(u,v)
const exact=[A*(2*u*Math.sin(t)+u*u*k*Math.cos(t)),A*u*u*1.3*Math.cos(t)]
const approx=[(D(u+h,v)-D(u-h,v))/(2*h),(D(u,v+h)-D(u,v-h))/(2*h)]
console.log('解析',exact,'差分',approx)
console.assert(exact.every((n,i)=>Math.abs(n-approx[i])<1e-5),'解析式检查')
console.assert(D(0,.8)===0,'旗杆应固定')
