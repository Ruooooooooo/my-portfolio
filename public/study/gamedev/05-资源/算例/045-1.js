// 可运行。同一组红蓝片元，对比精确顺序与等权近似。背景取黑。
const front=[1,0,0],back=[0,0,1],a=.6,b=.6
const exact=(f,g)=>f.map((x,i)=>a*x+(1-a)*b*g[i])
const R=(1-a)*(1-b)
const avg=front.map((x,i)=>(a*x+b*back[i])/(a+b)*(1-R))
console.log('红在前',exact(front,back),'蓝在前',exact(back,front))
console.log('等权近似',avg,'背景剩余',R)
console.assert(Math.abs(avg[0]-.42)<1e-9,'等权结果')
