const PierStudy=(()=>{
 const kinds=['join','battle','win','credit','board','active']
 const labels=['进入','出战','破门','到账','修桥','活跃']
 const sign=s=>typeof s==='string'&&/^[A-Za-z0-9_.-]{1,50}$/.test(s)
 function mock(mode='field'){
  let data={format:'pier-events-v1',until:2,plan:'half',synthetic:true,events:[]}
  let out=data.events
  for(let arm of ['A','B']){
   let count=mode==='ratio'&&arm==='B'?70:100
   for(let i=0;i<count;i++){
    let fresh=mode==='balanced'?i<50:i<(arm==='A'?20:80)
    let offset=mode==='balanced'?50:arm==='A'?20:80
    let part=fresh?offset:100-offset,index=fresh?i:i-offset
    let success=index<Math.round(part*(arm==='A'?(fresh?.3:.7):(fresh?.4:.8)))
    let u=arm+(i+1),run='G'+u,d=i<90?0:2
    let push=(kind,t,day=d,suffix='')=>out.push({id:u+'-'+kind+suffix,u,run,day,t,arm,skill:fresh?'new':'old',kind})
    push('join',0);push('battle',10)
    if(success){
      push('win',40)
      if(i%5!==0){
       push('credit',50)
       if(i%3!==0)push('board',60)
      }
    }
    if(d===0&&i%10<(arm==='A'?4:5))push('active',0,1)
    if(mode==='dirty'&&i===1){
     if(arm==='B')push('credit',55,d,'-again')
     push('win',40)
    }
   }
  }
  if(mode==='dirty'){
   let b=out.find(x=>x.u==='A2'&&x.kind==='win');out.push({...b,id:'orphan',u:'NoJoin',run:'no'})
   let row=out.find(x=>x.u==='B3'&&x.kind==='battle');out.push({...row,t:11})
   let flow=out.find(x=>x.u==='A2'&&x.kind==='board');flow.t=45
   out.push({...b,id:'other',u:'B12',run:'GB12',arm:'A'})
  }
  data.events.reverse()
  return data
 }
 function clean(data){
  if(!data||data.format!=='pier-events-v1'||!['half','observe'].includes(data.plan)||!Number.isInteger(data.until)||data.until<0||data.until>5000||!Array.isArray(data.events)||data.events.length>50000)throw Error('检查格式、截止日和事件数')
  let pool=new Map(),dup=0,bad=new Set(),format=0,invalid=[]
  for(let r of data.events){
   if(!r||!sign(r.id)||!sign(r.u)||!sign(r.run)||!kinds.includes(r.kind)||!['A','B'].includes(r.arm)||!['new','old'].includes(r.skill)||!Number.isInteger(r.day)||r.day<0||r.day>data.until||!Number.isInteger(r.t)||r.t<0||r.t>86399){format++;continue}
   let {id,u,run,day,t,arm,skill,kind}=r
   let key=JSON.stringify([u,run,day,t,arm,skill,kind])
   if(pool.has(id)){if(pool.get(id).key===key)dup++;else bad.add(id)}
   else pool.set(id,{key,r:{id,u,run,day,t,arm,skill,kind}})
  }
  let by=new Map()
  for(let [id,{r}] of pool)if(!bad.has(id)){let rows=by.get(r.u)||[];rows.push(r);by.set(r.u,rows)}
  let people=[],double=[],broken=[]
  for(let [u,rows] of by){
   rows.sort((a,b)=>a.day-b.day||a.t-b.t||kinds.indexOf(a.kind)-kinds.indexOf(b.kind)||a.id.localeCompare(b.id))
   let join=rows.find(x=>x.kind==='join')
   if(!join||rows.some(x=>x.arm!==join.arm||x.skill!==join.skill||x.day<join.day)){invalid.push(u);continue}
   let recovered=rows.some(x=>x.kind==='active'&&x.day===join.day+1),mature=join.day<data.until
   let p=1,credits=new Map()
   for(let r of rows){
    if(r.day!==join.day||r.run!==join.run||r.kind==='join'||r.kind==='active')continue
    if(r.kind==='credit')credits.set(r.run,(credits.get(r.run)||0)+1)
    let n=kinds.indexOf(r.kind)
    if(n===p)p++;else if(n>p)broken.push([u,r.id,kinds[p]])
   }
   if((credits.get(join.run)||0)>1)double.push(u)
   people.push({u,run:join.run,arm:join.arm,skill:join.skill,day:join.day,stage:p,mature,recovered,rows})
  }
  people.sort((a,b)=>a.u.localeCompare(b.u,'en',{numeric:true}))
  return {people,issues:{dup,conflicts:[...bad],format,invalid,double,broken}}
 }
 function group(people,arm,skill='all'){
  let members=people.filter(q=>q.arm===arm&&(skill==='all'||q.skill===skill))
  let counts=kinds.slice(0,5).map((k,i)=>members.filter(x=>x.stage>i).length)
  let n=counts[0],m=members.filter(x=>x.mature),d=m.filter(x=>x.recovered).length
  return {arm,skill,counts,n,rate:n?counts[2]/n:null,mature:m.length,d1:d,ret:m.length?d/m.length:null}
 }
 const normalize=(newRate,oldRate,w)=>newRate==null||oldRate==null?null:newRate*w+oldRate*(1-w)
 function analyze(data,wt=.5){
  if(!Number.isFinite(wt)||wt<0||wt>1)throw Error('检查权重')
  let {people,issues}=clean(data)
  let arms=['A','B'].map(k=>{
   let old=group(people,k,'old'),fresh=group(people,k,'new'),total=group(people,k)
   return {old,fresh,total,value:normalize(fresh.rate,old.rate,wt)}
  })
  let n=people.length,srm=data.plan==='half'&&n?(arms[0].total.n-arms[1].total.n)**2/n:null
  return {people,issues,arms,wt,srm}
 }
 return {kinds,labels,mock,clean,group,normalize,analyze}
})()
if(typeof module!=='undefined')module.exports=PierStudy
