const BuildPlan=(()=>{
 const name={scene:'逐间脚本',data:'读配置',graph:'图和预览'}
 const who={P:'程序',Q:'技术策划',A:'美术'}
 const cases=[
   ['A','01110',[0,0,0,1,1],'满三拍后断光'],
   ['B','11011',[0,0,0,0,0],'中间一拍暗'],
   ['C','111',[0,0,1],'最短成功'],
   ['D','110111',[0,0,0,0,0,1],'两拍后重来']
 ]
 function trace(bits,need=3,breaks='reset',latch=true,restore=-1,forget=false){
   if(!/^[01]{1,24}$/.test(bits)||!Number.isInteger(need)||need<1||need>8)throw Error('用 1 和 0 写 1 至 24 拍，阈值 1 至 8')
   let n=0,on=false
   return [...bits].map((k,i)=>{
    if(restore===i&&forget)n=0
    n=k==='1'?Math.min(need,n+1):breaks==='reset'?0:n
    on=(latch&&on)||n===need
    return {i:i+1,n,on:+on}
   })
 }
 function work(key='data',rooms=4,extra=0){
  if(!Object.hasOwn(name,key)||!Number.isInteger(rooms)||rooms<1||rooms>30||!Number.isInteger(extra)||extra<0||extra>24)throw Error('条件超出试算范围')
  let s=key==='scene',g=key==='graph',make=(id,title,who,hrs,prev='')=>({id,title,who,hrs,prev:[...prev]})
  return [
   make('A','验收样例','Q',2),
   make('B','光路原型','P',4,'A'),
   make('C','亮拍与存档','P',3,'B'),
   make('D','镜门与灯效','A',6,'A'),
   make('E',s?'单屋接线':g?'节点与预览':'读表与报错','P',(s?1:g?22:8)+extra,'A'),
   make('F','逐间布置',s?'P':'Q',(s?5:g?1:2)*rooms,'BE'),
   make('G','接总场景','P',3,'CDF'),
   make('H','回归和交接','Q',2+rooms,'G')
  ]
 }
 function check(jobs){
  let ids=new Set(jobs.map(j=>j.id))
  if(ids.size!==jobs.length||jobs.some(q=>!Object.hasOwn(who,q.who)||!Number.isInteger(q.hrs)||q.hrs<=0||!q.prev.every(k=>ids.has(k))))throw Error('工序标识、耗时或依赖有误')
 }
 function path(jobs){
  check(jobs)
  let rows=[],done={}
  while(rows.length<jobs.length){
   let r=jobs.find(q=>!done[q.id]&&q.prev.every(k=>done[k]))
   if(!r)throw Error('依赖中有环')
   let start=Math.max(0,...r.prev.map(k=>done[k].end)),p={...r,start,end:start+r.hrs}
   rows.push(p);done[r.id]=p
  }
  let end=Math.max(...rows.map(r=>r.end))
  for(let r of [...rows].reverse()){
    let next=rows.filter(k=>k.prev.includes(r.id))
    r.latest=Math.min(end,...next.map(k=>k.latest))-r.hrs
    r.slack=r.latest-r.start
  }
  return {rows,end,work:rows.reduce((a,b)=>a+b.hrs,0)}
 }
 function fit(jobs,pc=1,reverse=false){
   let best=null,count=0
   if(![1,2].includes(pc))throw Error('只试算一或两名程序')
   let q=path(jobs),seq=reverse?[...jobs].reverse():jobs
   function walk(done,avail,out){
     if(out.length===jobs.length){
      count++
      let end=Math.max(...out.map(v=>v.end))
      if(!best||end<best.end)best={rows:out,end}
      return
     }
     for(let job of seq){
       if(done[job.id]||!job.prev.every(k=>done[k]))continue
       let ready=Math.max(0,...job.prev.map(k=>done[k]))
       let seats=job.who==='P'&&pc===2?['P1','P2']:[job.who+'1']
       for(let [j,seat] of seats.entries()){
        if(j===1&&(avail.P2||0)===(avail.P1||0))continue
        let start=Math.max(ready,avail[seat]||0),end=start+job.hrs
        walk({...done,[job.id]:end},{...avail,[seat]:end},[...out,{...job,seat,start,end}])
       }
     }
   }
   walk({},{},[])
   return {...best,ideal:q.end,work:q.work,count,by:q.rows,pc}
 }
 function compare(n=4,pc=1,risk=0){
  return Object.keys(name).map(k=>({...fit(work(k,n,k==='scene'?0:risk),pc),key:k}))
 }
 return {name,who,cases,trace,work,path,fit,compare}
})()
if(typeof module!=='undefined')module.exports=BuildPlan
