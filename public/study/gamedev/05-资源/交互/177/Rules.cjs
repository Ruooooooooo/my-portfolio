const Experiment=(()=>{
 const z=1.959963984540054
 function ok(k,n){return Number.isInteger(k)&&Number.isInteger(n)&&n>0&&n<=10000&&k>=0&&k<=n}
 function wilson(k,n){
  if(!ok(k,n))throw Error('每组人数 1 到 10000，成功数是 0 到该组人数的整数。')
  let p=k/n,q=z*z/n,c=(p+q/2)/(1+q),r=z*Math.sqrt((p*(1-p)+q/4)/n)/(1+q)
  return {p,lo:k?c-r:0,hi:k===n?1:c+r}
 }
 function fisher(a,n,b,m){
   if(!ok(a,n)||!ok(b,m))throw Error('列联表无效')
   let k=a+b,begin=Math.max(0,k-m),end=Math.min(n,k)
   let log=[0]
   for(let x=begin;x<end;x++){
    log.push(log.at(-1)+Math.log((n-x)*(k-x)/((x+1)*(m-k+x+1))))
   }
   let peak=Math.max(...log),observed=log[a-begin],den=0,num=0
   for(let lw of log){let mass=Math.exp(lw-peak);den+=mass;if(lw<=observed+1e-9)num+=mass}
   return num/den
 }
 function ab(a,n,b,m){
   let A=wilson(a,n),B=wilson(b,m),diff=B.p-A.p
   return {a,n,b,m,A,B,diff,lo:diff-Math.hypot(B.p-B.lo,A.hi-A.p),hi:diff+Math.hypot(B.hi-B.p,A.p-A.lo),p:fisher(a,n,b,m),ratio:A.p===0?null:B.p/A.p}
 }
 function tcrit(df){
  if(!Number.isInteger(df)||df<1||df>17)throw Error('本工具自由度 1 到 17')
  function integral(u){
   let prev=u,val=Math.sin(u)
   if(df===1)return prev
   for(let n=2;n<df;n++){
    let cur=Math.sin(u)*Math.cos(u)**(n-1)/n+(n-1)/n*prev
    prev=val;val=cur
   }
   return val
  }
  let m=integral(Math.PI/2),a=0,b=Math.PI/2
  for(let i=0;i<52;i++){
   let t=(a+b)/2
   if(integral(t)<.95*m)a=t;else b=t
  }
  return Math.sqrt(df)*Math.tan((a+b)/2)
 }
 function paired(rows){
  if(rows.length<2||rows.length>18||rows.some(r=>r.length!==2||r.some(v=>!Number.isFinite(v)||v<0||v>100000)))throw Error('每人一行，A B 各一个秒数。限 2 到 18 对，秒数 0 到 100000。')
  let d=rows.map(([a,b])=>b-a),n=d.length,sum=d.reduce((a,b)=>a+b,0),avg=sum/n
  let sd=Math.sqrt(d.reduce((r,x)=>r+(x-avg)**2,0)/(n-1)),se=sd/Math.sqrt(n),tc=tcrit(n-1)
  let total=2**n,tail=0,limit=d.reduce((a,b)=>a+Math.abs(b),0),tol=Number.EPSILON*128*limit,dist=Array(35).fill(0)
  function walk(k,s){
   if(k===n){
    let index=limit?Math.round(17+17*s/limit):17
    dist[index]++
    if(Math.abs(s)+tol>=Math.abs(sum))tail++
    return
   }
   walk(k+1,s+d[k]);walk(k+1,s-d[k])
  }
  walk(0,0)
  return {n,d,sum,sd,avg,tc,se,lo:sd?avg-tc*se:null,hi:sd?avg+tc*se:null,dz:sd?avg/sd:null,p:tail/total,tail,total,dist,limit:limit/n}
 }
 function sample(p,q){
  if(!(p>0&&q>0&&p<1&&q<1)||Math.abs(q-p)<1e-8)throw Error('两种预期概率应在 0 与 1 之间且不同。')
  let r=(p+q)/2
  return Math.ceil(((z*Math.sqrt(2*r*(1-r))+.8416212335729143*Math.sqrt(p*(1-p)+q*(1-q)))/(p-q))**2)
 }
 return {wilson,fisher,ab,tcrit,paired,sample}
})()
if(typeof module==='object')module.exports=Experiment
