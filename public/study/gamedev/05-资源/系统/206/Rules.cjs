const TideNumbers=(()=>{
 const base={hp:48,armor:0,fast:60,crit:20,life:24,extra:2,rounds:6,n:5000,seed:161}
 const limits={hp:[10,200],armor:[0,150],fast:[0,100],crit:[0,100],life:[10,60],extra:[0,8],rounds:[1,25],n:[10,20000],seed:[0,9999999]}
 function check(raw={}){
  let c={...base,...raw}
  for(let [k,v] of Object.entries(c)){let m=limits[k];if(!m||!Number.isInteger(v)||v<m[0]||v>m[1])throw Error('检查 '+k+' 的范围')}
  return c
 }
 function rng(seed){let r=seed>>>0;return ()=>{r=(Math.imul(1664525,r)+1013904223)>>>0;return r/4294967296}}
 const sample=(rnd,c)=>({gap:rnd()<c.fast/100?17+Math.floor(4*rnd()):26+Math.floor(20*rnd()),crit:rnd()<c.crit/100})
 const scale=(x,c)=>Math.max(1,Math.floor(x*100/(100+c.armor)))
 function deal(c,wet,crit){return scale(2,c)+scale((4+(wet?c.extra:0))*(crit?1.5:1),c)}
 function prob(c){
  const f=c.fast/100,p=c.crit/100,inside=(v,a,n)=>Math.max(0,Math.min(1,(v-a)/n))
  let wet=f*inside(c.life,17,4)+(1-f)*inside(c.life,26,20),table=[],dist=new Map()
  for(let w of [false,true])for(let k of [false,true]){
   let mass=(w?wet:1-wet)*(k?p:1-p),d=deal(c,w,k)
   table.push({w,k,mass,d})
   if(mass>0)dist.set(d,(dist.get(d)||0)+mass)
  }
  let avg=table.reduce((s,r)=>s+r.mass*r.d,0)
  let variance=table.reduce((s,r)=>s+r.mass*(r.d-avg)**2,0)
  return {wet,table,dist:[...dist],avg,variance}
 }
 function exact(raw={}){
  let c=check(raw),p=prob(c),h=c.hp,ex=[0],success=Array(h+1).fill(0);success[0]=1
  for(let i=1;i<=h;i++)ex[i]=1+p.dist.reduce((v,[d,m])=>v+m*ex[Math.max(0,i-d)],0)
  let cdf=[0]
  for(let r=1;r<=Math.max(c.rounds,Math.ceil(h/2));r++){
   let next=[1]
   for(let i=1;i<=h;i++)next[i]=p.dist.reduce((v,[d,m])=>v+m*success[Math.max(0,i-d)],0)
   cdf.push(Math.min(1,next[h]));success=next
  }
  return {config:c,...p,expect:ex[h],by:cdf[c.rounds],cdf,p90:cdf.findIndex(v=>v>=.9-1e-10)}
 }
 function sim(raw={},alt={}){
  let c=check(raw),b=check({...c,...alt})
  if(c.fast!==b.fast||c.crit!==b.crit)throw Error('配对试验保持操作和暴击分布相同')
  let rnd=rng(c.seed),rows=[],hist=[],sum=0,sum2=0,good=0,good2=0,paired=0,square=0,changed=0
  for(let i=0;i<c.n;i++){
   let a=c.hp,t=b.hp,u=0,v=0,k=0
   while(a>0||t>0){
    let x=sample(rnd,c);k++
    if(a>0){a-=deal(c,x.gap<c.life,x.crit);if(a<=0)u=k}
    if(t>0){t-=deal(b,x.gap<b.life,x.crit);if(t<=0)v=k}
   }
   sum+=u;sum2+=v;good+=Number(u<=c.rounds);good2+=Number(v<=b.rounds)
   let diff=u-v;paired+=diff;square+=diff*diff;changed+=Number(diff!==0)
   hist[u]=(hist[u]||0)+1
   if(i<24)rows.push({i:i+1,before:u,after:v})
  }
  let n=c.n,s2=Math.max(0,(square-paired*paired/n)/(n-1))
  return {n,mean:sum/n,meanAlt:sum2/n,by:good/n,byAlt:good2/n,diff:paired/n,se:Math.sqrt(s2/n),changed,hist:Array.from(hist,x=>x||0),rows}
 }
 function inspect(raw={}){
  let before=exact(raw),c=before.config,alt={life:Math.min(60,c.life+12)},after=exact({...c,...alt})
  let sweep=[]
  for(let life=10;life<=60;life++){let z=exact({...c,life});sweep.push({life,mean:z.avg,wet:z.wet,expect:z.expect,by:z.by})}
  return {before,after,sim:sim(c,alt),sweep}
 }
 return {base,limits,check,rng,sample,scale,deal,prob,exact,sim,inspect}
})()
if(typeof module!=='undefined')module.exports=TideNumbers
