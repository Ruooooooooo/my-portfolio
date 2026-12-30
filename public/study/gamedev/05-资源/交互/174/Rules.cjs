const Harbor=(()=>{
const places=[
 {title:'灯楼埠',x:95,y:299,to:[1,2]},
 {title:'纸铺',x:259,y:107,to:[0,2,3],item:'paper'},
 {title:'油坊',x:340,y:351,to:[0,1,3],item:'oil'},
 {title:'石桥',x:514,y:219,to:[1,2,4]},
 {title:'潮灯塔',x:703,y:106,to:[3,5]},
 {title:'接船台',x:840,y:304,to:[4]}
]
const names={paper:'灯纸',oil:'桐油',shell:'旧贝壳'}
function start(steps=6){return {at:0,turn:steps,limit:steps,bag:['shell'],stored:false,light:false,ready:false,coin:30,owned:false,equipped:false,xp:85,claim:false,won:false,route:[0],events:[]}}
function finished(s){return s.won||s.turn===0}
function rank(s){return Math.floor(s.xp/100)+1}
function need(s){return s.light?[]:['paper','oil'].filter(k=>!s.bag.includes(k))}
function task(s){
 if(s.claim)return '已靠岸，报酬已领取。可复看记录。'
 if(s.won)return '渡船已靠岸，领取本次巡灯报酬。'
 if(!s.turn)return '航次已过。复查路线，重开试一次。'
 if(!s.light){
  if(need(s).length&&s.bag.includes('shell')&&s.bag.length===2)return '背包已满，先将旧贝壳存入随船箱。'
  if(need(s).length)return '备料　'+need(s).map(k=>(k==='paper'?'纸铺取':'油坊取')+names[k]).join('、')
  return s.at===4?'两件已齐，在此修复潮灯。':'两件已齐，经石桥去潮灯塔。'
 }
 if(!s.ready)return '打开队伍，给船夫发靠岸信号。'
 return '到接船台迎船。'
}
function apply(s,op,arg){
 let v=JSON.parse(JSON.stringify(s)),msg='',done=false
 const yes=t=>{msg=t;done=true}
 if(op==='buy'){
  if(v.owned)msg='已拥有这件装饰。'
  else if(v.coin<20)msg='铜钱不足。'
  else{v.owned=true;v.coin-=20;yes('获得朱红灯罩。可在背包切换外观。')}
 }else if(op==='wear'){
  if(!v.owned)msg='尚未取得灯罩。'
  else{v.equipped=!v.equipped;yes(v.equipped?'已换朱红灯罩。':'已还原灯罩。')}
 }else if(op==='receipt'){
  if(!v.claim)msg='尚无领取记录。'
  else yes('记录已核对，本次巡灯报酬 +10 铜钱，已入账一次。')
 }else if(op==='claim'){
  if(!v.won)msg='本航次尚未靠岸。'
  else if(v.claim)msg='已领取。'
  else{v.claim=true;v.coin+=10;yes('收到 10 枚铜钱，已入账。')}
 }else if(finished(s))msg='本次航行已结束。'
 else if(op==='go'){
  if(!places[s.at].to.includes(arg))msg='只能走到相邻地点。'
  else if(arg===5&&(!s.ready||!s.light))msg=!s.light?'需先修灯。':'先给船夫发靠岸信号。'
  else{
    v.at=arg;v.route.push(arg);v.turn--
    if(arg===5){v.won=true;yes('灯已点亮，船已靠岸。打开任务领取报酬。')}
    else yes('抵达'+places[arg].title+'。'+(v.turn===0?'本航次结束。':''))
  }
 }else if(op==='take'){
  let k=places[s.at].item
  if(!k||s.light)msg='这里没有待拿材料。'
  else if(s.bag.includes(k))msg='已经收好'+names[k]+'。'
  else if(s.bag.length>=2)msg='背包满了。打开背包把旧贝壳放进随船箱，再回来拿。'
  else{v.bag.push(k);yes('取到'+names[k]+'。')}
 }else if(op==='store'){
  if(!v.bag.includes('shell'))msg='已经寄存。'
  else{v.stored=true;v.bag=v.bag.filter(x=>x!=='shell');yes('贝壳在随船箱里，空出一格。')}
 }else if(op==='fix'){
  if(s.at!==4)msg='修灯要在潮灯塔。'
  else if(s.light)msg='潮灯已亮。'
  else if(need(s).length)msg='还缺'+need(s).map(k=>names[k]).join('、')+'。'
  else{v.light=true;v.bag=v.bag.filter(k=>k==='shell');v.xp+=20;yes('消耗灯纸和桐油，巡灯经验 +20。已到 2 级，解锁巡灯人称号。')}
 }else if(op==='notify'){
  if(!s.light)msg='先修复潮灯，再发信号。'
  else if(s.ready)msg='船夫已经收到。'
  else{v.ready=true;yes('模拟队友已确认，去接船台。')}
 }else throw Error('unknown command')
 v.events.push({op,arg,ok:done,msg,at:v.at,turn:v.turn})
 return v
}
function invariant(s){
 return s.bag.length<=2&&new Set(s.bag).size===s.bag.length&&s.turn===s.limit+1-s.route.length&&s.turn>=0&&s.at===s.route[s.route.length-1]&&s.stored!==s.bag.includes('shell')&&s.coin===30-20*Number(s.owned)+10*Number(s.claim)&&(!s.claim||s.won)&&(!s.equipped||s.owned)&&s.xp===85+20*Number(s.light)&&(!s.ready||s.light)&&(!s.won||(s.at===5&&s.ready))
}
return {places,names,start,finished,rank,need,task,apply,invariant}
})()
if(typeof module==='object')module.exports=Harbor
