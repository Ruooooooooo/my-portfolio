// Non-absorbing exterior dielectric. Incident direction measured from the local normal.
// No complex IOR, polarisation input, multiple surfaces or microfacet distribution.
function Study118(){
 const {abs,min,max,cos,sin,acos,sqrt,PI}=Math
 function exact(c,n){
   if(n===1)return 0
   const t2=1-(1-c*c)/(n*n)
   if(t2<=0)return 1
   const t=sqrt(t2)
   return .5*(((c-n*t)/(c+n*t))**2+((n*c-t)/(n*c+t))**2)
 }
 const base=n=>((n-1)/(n+1))**2
 function approx(c,n,p=5){
    const f=base(n)
    return p===0?f:f+(1-f)*(1-c)**p
 }
 function study(n=1.5,p=5,N=9001,mode=0,limit=90){
   const rows=[],q=limit*PI/180
   let sum2=0,sum=0,maximum=-1,at=0,signed=0
   for(let i=0;i<N;i++){
      let x=i/(N-1)
      const theta=mode===0?q*x:mode===1?acos(1-(1-cos(q))*x):acos(sqrt(max(0,1-sin(q)**2*x)))
      const deg=theta*180/PI,c=cos(theta),reference=exact(c,n),candidate=approx(c,n,p),d=candidate-reference
      rows.push([n,p,mode,N,limit,i,deg,c,reference,candidate,d,abs(d)])
      sum2+=d*d;sum+=abs(d)
      if(abs(d)>maximum){maximum=abs(d);at=deg;signed=d}
   }
   return {rows,mae:sum/N,rmse:sqrt(sum2/N),maximum,at,signed}
 }
 const head='ior,power_zero_means_constant,measure,sampleCount,endDegrees,index,deg,cosInput,exact,estimate,signed,abs'
 const csv=a=>[head,...a.rows.map(v=>v.join(','))].join('\r\n')
 return {exact,approx,base,study,csv}
}
if(typeof module!=='undefined')module.exports=Study118
