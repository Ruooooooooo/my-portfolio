const Usability=(()=>{
const cases=[
 ['solo',18,0,'未走错。寄存后直接取油。','4242435342'],
 ['solo',23,1,'先查任务，再进背包。','4342424341'],
 ['assist',61,2,'你可以看背包。提示后寄存。','3332423433'],
 ['solo',38,1,'担心寄存丢失，读了说明。','4242424242'],
 ['quit',47,3,'以为要放弃已有材料，主动停止。','2423322424'],
 ['solo',26,1,'误入灯铺后在背包找到寄存。','4142424252'],
 ['assist',74,3,'指给他看寄存按钮后拿到油。','3433432333'],
 ['solo',15,0,'一次找到。','5151525141'],
 ['late',90,4,'截止时尚未拿油。',''],
 ['solo',30,1,'寄存后先去了地图，又回到原地。','3242435342'],
 ['tech',7,0,'外接显示器断电，试次按预案作废。','']
]
const label={solo:'独立成功',assist:'协助成功',quit:'主动放弃',late:'到时未成',tech:'外部故障'}
function seed(){
 return cases.map(([outcome,sec,wrong,note,v],i)=>({id:'R'+String(i+1).padStart(2,'0'),outcome,sec,wrong,note,sus:v?[...v].map(Number):Array(10).fill(null)}))
}
function score(a){
 if(!Array.isArray(a)||a.length!==10||a.some(x=>x!==null&&(!Number.isInteger(x)||x<1||x>5)))throw Error('十题须为 1–5 整数或缺项')
 if(a.some(x=>x===null))return null
 const parts=a.map((x,i)=>i%2===0?x-1:5-x)
 return {parts,value:parts.reduce((a,b)=>a+b,0)*2.5}
}
function median(a){
 if(!a.length)return null
 let b=a.slice().sort((x,y)=>x-y),k=Math.floor(b.length/2)
 return b.length%2?b[k]:(b[k-1]+b[k])/2
}
function report(rows){
 const ids=new Set()
 let hist=Object.fromEntries(Object.keys(label).map(k=>[k,0])),success=[],assisted=[],all=[],scale=[],errors=0
 for(let r of rows){
  if(typeof r.id!=='string'||!/^R[0-9]{2,4}$/.test(r.id)||ids.has(r.id))throw Error('匿名编号须为 R 加 2–4 位数字，禁止重复')
  ids.add(r.id)
  if(!Object.hasOwn(label,r.outcome)||!Number.isInteger(r.wrong)||r.wrong<0||r.wrong>999||!Number.isFinite(r.sec)||r.sec<0||r.sec>90||r.outcome==='late'&&r.sec!==90||typeof r.note!=='string'||r.note.length>350)throw Error(r.id+' 检查结局、时间、偏离次数或记录长度。到时未成填写 90 秒。')
  let sc=score(r.sus)
  hist[r.outcome]++
  if(r.outcome==='tech')continue
  all.push(r.sec);errors+=r.wrong
  if(r.outcome==='solo')success.push(r.sec)
  if(['solo','assist'].includes(r.outcome))assisted.push(r.sec)
  if(sc)scale.push(sc.value)
 }
 const n=all.length
 return {hist,n,errors,single:n?success.length/n:null,inclusive:n?assisted.length/n:null,medianSolo:median(success),medianSuccess:median(assisted),scaleN:scale.length,meanSUS:scale.length?scale.reduce((a,b)=>a+b,0)/scale.length:null}
}
return {label,seed,score,median,report}
})()
if(typeof module==='object')module.exports=Usability
