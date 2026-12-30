const ReceiptKit=(()=>{
const tokens={
 palette:{ink:'#14343e',deep:'#0f2c37',paper:'#fff9ed',muted:'#415c62',jade:'#075750',warm:'#94380e',night:'#132f39',ivory:'#fff0d0',mint:'#9fe3d6',cloud:'#cadcde',apricot:'#ffba85'},
 day:{surface:'paper',text:'ink',help:'muted',action:'jade',onAction:'paper',warning:'warm'},
 night:{surface:'night',text:'ivory',help:'cloud',action:'mint',onAction:'deep',warning:'apricot'},
 spacing:{unit:4,inline:12,inset:20},size:{body:16,action:48,code:14},radius:{panel:6,action:5}
}
const states={
 empty:['无可查看的航次','换个日期或回到行程，暂无这一笔的航次信息。','返回明细'],
 before:['结果未确认','还不知道有没有留座。查询只核对这一次的记录，不会再扣签。','查询席位，不扣签'],
 pending:['正在核对','尚不知道是否留座。离开页面不取消已经保留的席位。','等待结果'],
 held:['已为你留座','本人已留座，等候同伴不影响本次查询。出发前请核对航次。','登船'],
 absent:['这次没有留座','请求未生效，本次未扣签。可回到行程重新选择。','返回明细'],
 expired:['本班已结束','未使用，船签已归还。你查看的是当时的记录。','返回明细'],
 timeout:['仍未取得结果','没有新回信，留座情况仍未知。可稍后再次核对。','重新查询'],
 used:['已登船','本次席位已使用，没有再次扣签。','返回明细']
}
function colors(mode){return Object.fromEntries(Object.entries(tokens[mode]).map(([k,v])=>[k,tokens.palette[v]]))}
function lum(hex){
 let a=hex.match(/[\da-f]{2}/gi).map(x=>parseInt(x,16)/255).map(t=>t<=.04045?t/12.92:Math.pow((t+.055)/1.055,2.4))
 return a[0]*.2126+a[1]*.7152+a[2]*.0722
}
const contrast=(a,b)=>(.05+Math.max(lum(a),lum(b)))/(.05+Math.min(lum(a),lum(b)))
function start(){return {user:0,seq:0,row:null,view:'list',person:['before','before'],status:null,stale:0}}
function act(s,op,p=null){
 let v=JSON.parse(JSON.stringify(s))
 function close(){v.view='list';v.row=null;v.seq++;v.status=null}
 if(op==='switch'){close();v.user=1-v.user}
 else if(op==='reset'){v.person[v.user]='before';close()}
 else if(op==='back')close()
 else if(op==='open'){
  if(!['T07','Y07','none'].includes(p))throw Error('未知明细')
  v.row=p;v.view='seat';v.seq++;v.status=p==='T07'?v.person[v.user]:p==='Y07'?'expired':'empty'
 }else if(op==='read'&&['before','timeout'].includes(v.status)){
  v.status='pending';v.seq++
 }else if(op==='result'){
  if(!p||!['held','absent','timeout','expired'].includes(p.status))throw Error('结果无效')
  if(v.view==='seat'&&v.status==='pending'&&p.user===v.user&&p.row===v.row&&p.seq===v.seq){
    v.status=p.status
    if(v.status!=='timeout')v.person[v.user]=p.status
  }else v.stale++
 }else if(op==='enter'&&v.status==='held'){
  v.status=p==='closed'?'expired':'used';v.person[v.user]=v.status
 }
 return v
}
return {tokens,colors,contrast,states,start,act}
})()
if(typeof module==='object')module.exports=ReceiptKit
