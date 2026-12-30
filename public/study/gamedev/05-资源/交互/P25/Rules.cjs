const Muster=(()=>{
 const crew=['松蘅','清舟','南砚','井墨']
 const labels={yes:'已就绪',no:'请稍等',nil:'尚无回复'}
 const answers=['全员已就绪','有人请稍等，其他人已就绪','只有人没回，已到时','轮次还在收集','名单变化，结果失效','既有人请等，也有人没回']
 const actLabels=['进入出发流程','先协调或确认意愿','继续等这一轮','按现名单重新发起']
 function start(round=1){
   return {round,t:0,group:crew.slice(),res:['yes','nil','nil','nil'],phase:'open',limit:20,ignored:0,events:[]}
 }
 function send(s,who,value='yes',round=s.round){
   let v=JSON.parse(JSON.stringify(s)),valid=round===s.round&&s.phase==='open'&&s.t<s.limit&&Number.isInteger(who)&&who>0&&who<4&&s.res[who]==='nil'&&['yes','no'].includes(value)
   if(valid){v.res[who]=value;if(!v.res.includes('nil'))v.phase='closed'}
   else v.ignored++
   v.events.push({type:'reply',round,at:v.t,who,value,valid});return v
 }
 function advance(s,t){
  if(!Number.isInteger(t)||t<s.t)throw Error('时间不能后退')
  let v=JSON.parse(JSON.stringify(s));v.t=t
  if(t>=s.limit&&s.phase==='open')v.phase='timeout'
  v.events.push({type:'time',t});return v
 }
 function change(s){
  let v=JSON.parse(JSON.stringify(s));v.phase='void';v.group[3]='初晴';v.events.push({type:'replace',at:v.t});return v
 }
 function again(s){return {...start(s.round+1),group:s.group.slice()}}
 function info(s){
  let yes=s.res.filter(k=>k==='yes').length,no=s.res.includes('no'),nil=s.res.includes('nil')
  let answer=s.phase==='void'?4:s.phase==='open'?3:no&&nil?5:no?1:nil?2:0
  let act=[0,1,1,2,3,1][answer]
  return {yes,no,nil,answer,act}
 }
 function example(k){
   let s=start(7),Y=(i,q='yes')=>{s=send(s,i,q)}
   s=advance(s,8)
   if(k===0){Y(1);Y(2);Y(3)}
   if(k===1){Y(1);Y(2);Y(3,'no')}
   if(k===2){Y(1);Y(2);s=advance(s,20);Y(3)}
   if(k===3){Y(1);Y(2)}
   if(k===4){Y(1);Y(2);Y(3);s=change(s)}
   if(k===5){Y(1);Y(2,'no');s=advance(s,20)}
   return s
 }
 function shuffle(){
  let q=[0,1,2,3,4,5]
  for(let k=5;k>0;k--){let i=Math.floor(Math.random()*(k+1));[q[k],q[i]]=[q[i],q[k]]}
  return q
 }
 return {crew,labels,answers,actLabels,start,send,advance,change,again,info,example,shuffle}
})()
if(typeof module==='object')module.exports=Muster
