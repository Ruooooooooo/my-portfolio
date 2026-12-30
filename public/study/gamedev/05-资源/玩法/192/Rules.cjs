const Transit=(()=>{
 const bounds={n:[2,36],k:[1,6],pre:[0,18],batch:[1,8],h:[0,12],unit:[1,9],now:[1,18],target:[1,24]}
 const labels={n:'下一包总件数 N',k:'包内新品 K',pre:'架上旧件 p',batch:'每次取件 b',h:'还能取 H 次',unit:'新品单件分',now:'立刻拿分',target:'还差几分过线'}
 const base={n:10,k:2,pre:3,batch:5,h:2,unit:4,now:5,target:5}
 function choose(n,k){
  if(k<0||n<0||k>n)return 0
  let v=1
  for(let j=1;j<=Math.min(k,n-k);j++)v=Math.round(v*(n+1-j)/j)
  return v
 }
 function row(q){
  for(let [k,[lo,hi]] of Object.entries(bounds))if(!Number.isInteger(q[k])||q[k]<lo||q[k]>hi)throw Error('参数越界 '+k)
  const {n,k,pre,batch,h,unit,now,target}=q
  if(k>n)throw Error('新品不得超过总件数。')
  let d=Math.min(n,Math.max(0,h*batch-pre)),den=choose(n,d),dist=[],mean=0,win=0
  for(let i=0;i<=k;i++){
   let count=choose(k,i)*choose(n-k,d-i),p=count/den,score=i*unit
   dist.push({i,count,p,score})
   mean+=p*score
   if(score>=target)win+=p
  }
  return {h,d,den,dist,mean,win,sec:1-dist[0].p,nowWin:+(now>=target),excess:Math.max(0,h*batch-pre-n)}
 }
 function series(q){return Array.from({length:13},(_,h)=>row({...q,h}))}
 function describe(q){
  let r=row(q)
  return {params:{...q},cut:'one shuffled parcel only',point:r,curve:series(q).map(({h,d,mean,win,sec})=>({h,d,mean,win,sec}))}
 }
 return {bounds,labels,base,choose,row,series,describe}
})()
if(typeof module!=='undefined')module.exports=Transit
