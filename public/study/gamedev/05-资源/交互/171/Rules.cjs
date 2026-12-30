const FerryTree=(()=>{
const cards=['我的留座','当日时刻','我的船签','船签收支','同行邀请','队员就绪','副本进度','掉落记录','常用路线','屏幕文字大小','按键配置','断线帮助']
const trees=[
 [['玩法',[1,6,7]],['角色',[2,3,8]],['社交',[4,5]],['系统',[9,10,11,0]]],
 [['出发与行程',[0,1,8]],['财物与收获',[2,3,7]],['结伴挑战',[4,5,6]],['设置与帮助',[9,10,11]]]
]
const jobs=[
 ['你刚才为今晚那班船办过手续。队友问你现在有没有位子。你会去哪儿确认？',0],
 ['昨天有两笔退还，你想核对每一笔的时间。你会去哪儿看？',3],
 ['出发前，你想知道还有哪个同伴没点头。你会去哪儿找？',5],
 ['你要把原来用空格做的动作换到鼠标侧键。你会去哪儿改？',10]
]
const examples=[
 [0,0,1,1,2,2,2,1,0,3,3,3],
 [0,0,0,1,2,2,2,1,0,3,3,3],
 [1,0,1,1,2,2,2,2,0,3,3,3],
 [0,0,1,1,2,2,2,2,0,3,3,0],
 [0,1,0,0,2,2,2,0,1,3,3,3],
 [1,1,0,0,2,2,2,2,1,3,3,3]
]
function pair(groups,a,b){
 let n=0,k=0
 for(let g of groups)if(Number.isInteger(g[a])&&Number.isInteger(g[b])&&g[a]>=0&&g[b]>=0){n++;if(g[a]===g[b])k++}
 return {k,n}
}
function start(version,job){
 if(!trees[version]||!jobs[job])throw Error('题号不存在')
 return {version,job,branch:null,steps:[],result:null}
}
function move(s,value,ms=0){
 if(s.result)throw Error('本题已结束')
 let t=trees[s.version],goal=jobs[s.job][1],target=t.findIndex(b=>b[1].includes(goal))
 let v={...s},state=s.branch,ok=false,first=s.steps[0]?.to??null,done=false
 if(value==='quit')done=true
 else if(value==='up'&&state!==null)v.branch=null
 else if(Number.isInteger(value)&&state===null&&t[value]){v.branch=value;if(!s.steps.length)first=value}
 else if(state!==null&&t[state][1].includes(value)){done=true;ok=value===goal}
 else throw Error('不可达')
 v.steps=s.steps.concat({kind:value==='quit'?'quit':value==='up'?'up':state===null?'branch':'leaf',to:value,ms})
 if(done){
  v.result={ok,firstOK:first===target,direct:ok&&s.steps.length===1,back:s.steps.filter(x=>x.kind==='up').length,quit:value==='quit',target,first,ms}
 }
 return v
}
function summary(rows){
 let v=rows.filter(a=>a.result).map(a=>a.result)
 return {n:v.length,first:v.filter(x=>x.firstOK).length,success:v.filter(x=>x.ok).length,direct:v.filter(x=>x.direct).length,giveup:v.filter(x=>x.quit).length}
}
return {cards,trees,jobs,examples,pair,start,move,summary}
})()
if(typeof module==='object')module.exports=FerryTree
