const RelayKit=(()=>{
 const points=[[0,2],[2,2],[2,1],[0,0],[4,2],[4,4],[6,2],[6,4],[8,2]]
 const fields=['frame','source','target','due','visited','left','serial','events','last','probes']
 const words=['发射','到达','接通','取消','落空','次数用尽','无路','忙时拒绝']
 const labels=events=>words.filter((k,i)=>events&1<<i).join('，')||'·'
 const modes={normal:[],off:[[0,1,36]],guide:[[0,1,164]],drop:[[37,0,16]],late:[[39,0,16]],cancel:[[38,2,0]],over:[[32,1,0]],twice:[[51,1,0]],short:[[32,3,0]]}
 function preset(key){
  let event={0:[1,0]}
  for(let [t,c,b] of modes[key])event[t]=[c,b]
  return {id:'relay-1',budget:4,event}
 }
 function plan(x){
   if(!x||x.id!=='relay-1'||!Number.isInteger(x.budget)||x.budget<1||x.budget>8||!x.event||typeof x.event!=='object'||Array.isArray(x.event))throw Error('需要 relay-1 工单')
   let out={id:x.id,budget:x.budget,event:{}}
   for(let [k,row] of Object.entries(x.event)){
    if(!Number.isInteger(+k)||String(+k)!==k||+k<0||+k>127||!Array.isArray(row)||row.length!==2||row.some(x=>!Number.isInteger(x))||row[0]<0||row[0]>3||row[1]<0||row[1]>510||(row[1]&1))throw Error('不合规输入 F'+k)
    out.event[k]=row.slice()
   }
   return out
 }
 function run(w,x,policy=0){
  let p=plan(x)
  if(![0,1].includes(policy)||w.reset(policy,p.budget)!==0)throw Error('重置失败')
  let steps=[],hits=[],count=0,blocked=0,end=''
  for(let f=0;f<128;f++){
   let cmd=0
   if(p.event[f])[cmd,blocked]=p.event[f]
   if(w.tick(cmd,blocked)<0)throw Error('拒绝 F'+f)
   let s=Object.fromEntries(fields.map((k,i)=>[k,w.get(i)]));s.cmd=cmd;s.blocked=blocked
   if(s.last>=0)hits.push(s.last)
   count+=s.probes
   if(s.events&124)end='F'+f+' '+labels(s.events&124)
   steps.push(s)
  }
  return {policy,steps,hits,count,end}
 }
 return {plan,run,preset,labels,fields,modes,points}
})()
if(typeof module!=='undefined')module.exports=RelayKit
