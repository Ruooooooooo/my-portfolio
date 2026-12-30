const LastBoat=(()=>{
const events=['join','retry','restore','cancel','launch','reopen','back','end','timeout']
const setup=(fault='after',version=1)=>({fault,version,server:{stock:2,pass:null,charge:0,refund:0,round:0,closed:false},client:{page:'desk',stock:2,last:'',hint:'',uncertain:false},faultUsed:false,actions:[],history:[]})
function apply(s,type){
 if(!events.includes(type))throw Error('unknown command')
 let h=JSON.parse(JSON.stringify(s)),a=h.server,b=h.client
 let row={step:s.actions.length+1,type,intent:'',visible:'',backstage:'',stock:a.stock}
 h.actions.push(type)
 function show(view,note=''){
  b.page=view;b.hint=note
  row.visible=note||({desk:'航班详情',confirm:'预约成功',inside:'副本内',uncertain:'结果未确认',closed:'本轮已关闭'}[view])
 }
 function sync(){
  b.stock=a.stock;b.uncertain=false
  if(a.pass?.state==='held'){b.last=a.pass.id;show('confirm','席位已确认，等你登船')}
  else if(a.pass?.state==='used'){b.last=a.pass.id;show('inside','已进本，本轮登船已核销')}
  else if(a.closed)show('closed','航班结束，未使用的席位已释放')
  else show('desk',a.pass?.state==='returned'?'船签已归还，可重新预约':'未查到席位，未扣签')
 }
 function returned(){
  a.pass.state='returned';a.stock++;a.refund++
 }
 if(type==='join'||type==='retry'){
  row.intent=type==='join'?'用一枚船签预约':'核对并继续'
  let failed=!h.faultUsed&&h.fault!=='none';h.faultUsed=true
  let status='收到预约'
  if(failed&&h.fault==='before'){status='请求没有到站'}
  else if(a.closed){status='本轮已结束'}
  else if((type==='retry'&&a.pass?.state==='returned')||a.pass?.state==='held'||a.pass?.state==='used'){status='已有本轮记录，返回原结果'}
  else if(a.stock>0){
    a.stock--;a.charge++;a.round++
    a.pass={id:'T07-'+String(a.round).padStart(2,'0'),state:'held'}
    status='保留席位 '+a.pass.id+'，扣 1 签'
  }else status='余量不足'
  row.backstage=status
  if(failed){
   row.backstage+=h.fault==='after'?'，确认消息未送达':'，等待超时'
   b.uncertain=true
   show('uncertain',s.version===1?'连接异常，请稍后再试':'结果还没查到，先核对这趟船的席位')
  }else sync()
 }else if(type==='restore'){
  row.intent='查我的航次';row.backstage='读取本轮最新记录，不扣签';sync()
 }else if(type==='reopen'){
  row.intent='回到大厅';row.backstage='丢弃未同步的临时界面，仅取当前余额'
  b.stock=a.stock;b.last=''
  if(s.version===2){row.backstage+='，再查航次';sync()}else show('desk','回到大厅')
 }else if(type==='back'){
  row.intent='离开提示';row.backstage='本地返回，未取消席位';show('desk','返回航班')
 }else if(type==='cancel'){
  row.intent='退还本轮席位'
  if(a.pass?.state==='held'){returned();row.backstage='释放席位，返 1 签'}
  else row.backstage='无可退席位'
  sync()
 }else if(type==='launch'){
  row.intent='登船'
  if(a.pass?.state==='held'){a.pass.state='used';row.backstage='消耗保留的席位，不再扣签'}
  else row.backstage='没有待登席位'
  sync()
 }else if(type==='end'){
  row.intent='本轮到时';a.closed=true;row.backstage='关闭本轮'
  if(a.pass?.state==='held'){returned();row.backstage+='，过期未登，返 1 签'}
  if(s.version===2)sync();else row.visible='大厅未刷新'
 }else if(type==='timeout'){
  row.intent='查询也超时';row.backstage='读请求暂未返回，账本不变';b.uncertain=true
  show('uncertain',s.version===1?'连接异常，请稍后再试':'查询仍未返回，暂保留上次余额。可稍后再查')
 }
 row.stock=a.stock;row.round=a.pass?.id??'—';row.state=a.pass?.state??'—';row.display=b.stock;row.page=b.page
 h.history.push(row);return h
}
function check(s){
 let a=s.server
 return a.stock===2-a.charge+a.refund&&a.refund<=a.charge&&a.stock>=1&&a.stock<=2&&
  a.charge-a.refund===+(a.pass?.state==='held'||a.pass?.state==='used')&&!(a.closed&&a.pass?.state==='held')
}
return {setup,apply,check,events}
})()
if(typeof module==='object')module.exports=LastBoat
