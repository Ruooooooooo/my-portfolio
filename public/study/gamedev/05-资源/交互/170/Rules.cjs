const FerryStudy=(()=>{
const rows=[
['A1','初版 · 回信丢失','观察','00:04','出现连接异常。关闭提示，回大厅，余额由 2 变成 1。'],
['A2','初版 · 回信丢失','口述','00:07','少了一枚，应该是占到了吧。'],
['A3','初版 · 回信丢失','观察','00:15','指针越过预约区域三次，未按下，给队友发“等下”。'],
['A4','初版 · 回信丢失','访谈','事后','我怕那一下又要一枚。上回另一个活动是这样。'],
['B1','初版 · 未到站','观察','00:06','关闭提示，返回大厅，余额仍为 2，按下预约。'],
['B2','初版 · 未到站','口述','00:08','我就再按一次，队里在喊了。'],
['B3','初版 · 未到站','记录','00:09','第二次预约留座 T07-01。本轮扣签一次。'],
['C1','改版 · 回信丢失','观察','00:05','按“查我的航次”，出现已留座，读出 T07。'],
['C2','改版 · 回信丢失','口述','00:06','好，给我留着了。'],
['C3','改版 · 回信丢失','观察','00:12','关闭窗口，回队伍。直到本段录屏结束未登船。'],
['C4','改版 · 回信丢失','访谈','事后','我等队长说开再进，早了他们找不到我。'],
['D1','改版 · 未到站','观察','00:03','“结果还没查到”出现后停留六秒。'],
['D2','改版 · 未到站','口述','00:09','它说没查到，那我肯定没位子。'],
['D3','改版 · 未到站','观察','00:10','未按查询，离开大厅。'],
['E1','初版 · 回信丢失','观察','00:04','错误后立即再次提交，随后出现已留座。'],
['E2','初版 · 回信丢失','访谈','事后','这种提示我一般就连点，没看过扣几个。'],
['E3','初版 · 回信丢失','记录','00:05','返回已存在的 T07-01。本轮扣签一次。']
].map(([id,task,kind,time,text])=>({id,person:id[0],task,kind,time,text}))
const book=[
 ['余额','明说用余额或签数推断状态','只看到余额变动'],
 ['顾虑','当事人明确表达再次付出成本的担忧','悬停、犹豫、解释者猜测'],
 ['队伍','提及、联系队友，或随队伍安排动作','独自返回大厅'],
 ['再交','实际再次提交预约','口头设想、只读查询'],
 ['误解','本人明确把尚无结果说成确定无座','核对后确实没有留座'],
 ['核对','有主动取得航次结果的操作','程序自动返回、重复提交']
]
const blank=()=>({version:1,items:rows.map(r=>({id:r.id,checked:false,codes:[],memo:''})),finding:'',support:'',counter:'',test:''})
function check(s){
 if(s.version!==1||!Array.isArray(s.items)||s.items.length!==rows.length)throw Error('请使用本练习导出的编码表')
 const str=q=>typeof q==='string'&&q.length<=1200
 if(!['finding','support','counter','test'].every(k=>str(s[k])))throw Error('检查总结文本')
 s.items.forEach((x,i)=>{
  if(x.id!==rows[i].id||!str(x.memo)||typeof x.checked!=='boolean'||!Array.isArray(x.codes)||x.codes.length>book.length||x.codes.some(v=>!Number.isInteger(v)||!book[v])||new Set(x.codes).size!==x.codes.length)throw Error('编码表格式不符')
 })
 return s
}
function matrix(s){
 check(s)
 return book.map((q,i)=>{
  let a=s.items.filter(x=>x.checked&&x.codes.includes(i))
  return {tag:q[0],persons:[...new Set(a.map(x=>x.id[0]))],ids:a.map(x=>x.id)}
 })
}
function validate(s){
 check(s)
 let find=k=>s[k].trim().toUpperCase().split(/[,，、\s]+/).filter(Boolean),a=find('support'),b=find('counter'),problems=[]
 if(!s.finding.trim()||!s.test.trim())problems.push('补一条可被推翻的解释和一种查证方法。')
 if(!a.length||!b.length)problems.push('填支持与限制各至少一条编号。')
 for(let id of [...a,...b]){
  if(!s.items.some(r=>r.id===id&&r.checked))problems.push(id+' 不存在或还没有审过。')
 }
 if(a.some(id=>b.includes(id)))problems.push('给本次练习再找一条不同的限制证据。')
 return problems
}
return {rows,book,blank,check,matrix,validate}
})()
if(typeof module==='object')module.exports=FerryStudy
