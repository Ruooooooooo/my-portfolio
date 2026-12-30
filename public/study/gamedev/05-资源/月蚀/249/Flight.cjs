// JSON.parse 先核语法；核对原文中每个对象的键，拒收重复与转义别名。
// 此接口只给本册定长整数配置。遇有小数、指数或超出安全范围的数拒收。
function plainTable(s,cap=35000,depth=24) {
 if(typeof s!=='string'||s.length>cap)throw Error('需 '+cap+' 字符以内的 JSON')
 s=s.replace(/^\uFEFF/,'')
 const tree=JSON.parse(s)
 let stack=[]
 let tokens=/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+\-]?\d+)?|[{}[\]]/g,m
 while((m=tokens.exec(s))){
  let t=m[0],offset=m.index
  if(t==='{'||t==='['){
   stack.push(t==='{'?new Set():null)
   if(stack.length>depth)throw Error('层级超过 '+depth)
  }else if(t==='}'||t===']')stack.pop()
  else if(t.startsWith('"')){
    if(!/^\s*:/.test(s.slice(tokens.lastIndex)))continue
    const key=JSON.parse(t),scope=stack[stack.length-1]
    if(scope.has(key))throw Error('重复字段 '+key.slice(0,42)+'，偏移 '+offset)
    scope.add(key)
  }else if(!/^-?\d+$/.test(t)||!Number.isSafeInteger(Number(t)))throw Error('请用安全的十进制整数，偏移 '+offset)
 }
 return tree
}
function exactFields(v,fields,at){
 if(!v||Array.isArray(v)||typeof v!=='object')throw Error(at+' 需要对象')
 const names=fields.split(' ')
 for(let k of names)if(!Object.prototype.hasOwnProperty.call(v,k))throw Error(at+' 缺少字段 '+k)
 for(let k of Object.keys(v))if(!names.includes(k))throw Error(at+' 未知字段 '+k.slice(0,40))
}

const MoonMoth=(()=>{
 const cabinet=[
   ['暮春',[8,1,7,6,4,5]],
   ['浅秋',[8,1,2,3,6,7]],
   ['短夜',[5,2,4,6]],
   ['长夏',[6,4,1,8,7,5,2,3]],
   ['重月',[6,6,3,5,3,5]]
 ]
 const directions=['不遮月','顺时针','金顺青逆','逆时针']
 const initial={format:'moth/1',values:cabinet[0][1].slice(),style:1}
 const check=(yes,reason)=>{if(!yes)throw Error(reason)}
 const letter=i=>'ABCDEFGH'[i]||'—'
 const label=(q,i)=>i>=0?letter(i)+'·'+q.values[i]:'无'
 const valid=q=>{
   exactFields(q,'format values style','月盘')
   check(q.format===initial.format,'月盘版本不符')
   check(Array.isArray(q.values)&&[4,6,8].includes(q.values.length),'每盘放四、六或八枚月')
   check(q.values.every(v=>Number.isInteger(v)&&v>=1&&v<=9),'月光须为 1 到 9')
   check([0,1,2,3].includes(q.style),'请选一种影子规则')
   return {...q,values:q.values.slice()}
 }
 function game(q=initial){
   q=valid(q)
   const v=q.values,n=v.length,full=(1<<n)-1,all=v.map((_,i)=>i),memo=new Map()
   const start={bits:full,shade:-1,player:0}
   const way=p=>q.style===1?1:q.style===2?(p?-1:1):q.style===3?-1:0
   const alive=s=>all.filter(i=>(s.bits>>i)&1)
   const options=s=>{
     let a=alive(s),d=way(s.player)
     return a.filter(i=>i!==s.shade).map(i=>{
       let shade=d&&a.length>2?a[(a.indexOf(i)+d+a.length)%a.length]:-1
       return {i,bits:s.bits^(1<<i),player:1-s.player,shade}
     })
   }
   function move(s,i){
     let t=options(s).find(b=>b.i===i)
     check(t,'月已空、蒙影或没有这个位置')
     return t
   }
   function diff(s){
     if(!s.bits)return 0
     let key=s.bits*20+(s.shade+1)*2+s.player
     if(!memo.has(key)){
       let best=-Infinity
       for(let t of options(s))best=Math.max(best,v[t.i]-diff(t))
       memo.set(key,best)
     }
     return memo.get(key)
   }
   function inspect(s){
     return options(s).map(t=>({...t,diff:v[t.i]-diff(t),gain:v[t.i]}))
   }
   function pick(s,kind='wise'){
     return inspect(s).sort((a,b)=>(kind==='wise'?b.diff-a.diff:0)||b.gain-a.gain||a.i-b.i)[0]
   }
   function line(s,kind='wise'){
     let his=[]
     while(s.bits){s=pick(s,kind);his.push(s.i)}
     return his
   }
   function run(his=[]){
     check(Array.isArray(his)&&his.length<=n,'步数有误')
     let s=start,score=[0,0],track=[]
     for(let i of his){
       let t=move(s,i)
       score[s.player]+=v[i]
       track.push({before:s,after:t,i,who:s.player,gain:v[i],score:score.slice()})
       s=t
     }
     return {q,s,history:his.slice(),score,track,end:s.bits===0,delta:score[0]-score[1]}
   }
   function save(his){return {format:'eclipse/1',board:q,steps:run(his).history}}
   return {q,n,start,way,alive,options,move,diff,inspect,line,pick,run,save,memo}
 }
 function load(p){
   exactFields(p,'format board steps','对局');check(p.format==='eclipse/1','棋谱版本不合')
   return game(p.board).run(p.steps)
 }
 return {cabinet,directions,initial,valid,game,load,letter,label,check}
})()
if(typeof module!=='undefined')module.exports=MoonMoth


const FlightTest=(()=>{
 const G=MoonMoth.game(),letter=MoonMoth.letter,check=MoonMoth.check
 const seats=['A','B','C','D','E','F','不遮','跳过','未作答']
 const plan=[
   [[],2,'练习一','相邻'],
   [[1,4],0,'练习二','跳空'],
   [[0,2],5,'试题一','越过顶点'],
   [[2,0,3],1,'试题二','旧影重落'],
   [[1,5],2,'试题三','相邻对照'],
   [[0,2,5,3],1,'试题四','仅剩一枚']
 ].map(([steps,take,title,tag],k)=>{
   let s=G.run(steps).s,answer=G.move(s,take).shade
   return {steps,take,title,tag,k,s,answer:answer<0?6:answer}
 })
 const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b
 const body=(id,group,origin=0)=>({format:'moth-observation/1',id,group,origin,steps:[],ended:0})
 const key=o=>o.origin+'-'+o.id
 const parse=o=>{
   exactFields(o,'format id group origin steps ended','试飞记录')
   check(o.format==='moth-observation/1','记录版本不符')
   check(int(o.id,1,999)&&int(o.group,0,1)&&int(o.origin,0,1)&&int(o.ended,0,1),'号段、版本或来源不符')
   check(Array.isArray(o.steps)&&o.steps.length<=6,'不能多于六题')
   check(o.ended===+(o.steps.length===6),'终止标记和题数不合')
   let rows=o.steps.map((e,k)=>{
     exactFields(e,'index picks ms away help','第 '+(k+1)+' 行')
     check(e.index===k&&Array.isArray(e.picks)&&e.picks.length>=1&&e.picks.length<=50,'回答需顺序且完整')
     check(int(e.ms,0,7200000)&&int(e.away,0,1)&&int(e.help,0,1),'时长或标记越界')
     check(e.picks.every(p=>int(p,0,7)),'无效选项')
     let answer=e.picks.at(-1)
     return {k,correct:answer===plan[k].answer,answer,first:e.picks[0],edits:e.picks.length-1,away:e.away,help:e.help,ms:e.ms}
   })
   let focus=rows.slice(2,4),both=focus.length===2&&focus.every(a=>a.correct)
   return {o,rows,both,paired:focus.length===2,free:both&&!focus.some(a=>a.help),skip:focus.some(a=>a.answer===7)}
 }
 function summarize(list){
   let ids=new Set(),by=[[],[]],rows=[],origin=null
   for(let e of list){
     let r=parse(e)
     if(origin===null)origin=e.origin
     check(e.origin===origin,'演练与现场记录须分开')
     check(!ids.has(key(e)),'编号重复 '+e.id)
     ids.add(key(e));rows.push(r);by[e.group].push(r)
   }
   let groups=by.map(all=>{
     let count=f=>all.filter(f).length
     let detail=plan.map(p=>{
       let tests=all.map(r=>r.rows[p.k]).filter(Boolean)
       let tally=f=>tests.filter(f).length
       let times=tests.filter(r=>r.correct&&!r.away&&!r.help).map(r=>r.ms).sort((a,b)=>a-b),n=times.length
       let median=n?(times[(n-1)>>1]+times[n>>1])/2:null
       return {n:tests.length,right:tally(r=>r.correct),pass:tally(r=>r.answer===7),help:tally(r=>r.help),edits:tally(r=>r.edits>0),away:tally(r=>r.away),timed:n,median}
     })
     return {n:all.length,ended:count(r=>r.o.ended),paired:count(r=>r.paired),both:count(r=>r.both),free:count(r=>r.free),skip:count(r=>r.skip),detail}
   })
   return {origin,groups,rows}
 }
 function mock(){
   return [
     [0,[3,2,1,4,3,6]],
     [1,[3,2,1,4,3,6]],
     [1,[3,2,1,4,3,4]],
     [0,[3,1,0,4,3,6]],
     [0,[3,2,1,4,3,6]],
     [1,[3,2,1,4,3,6]],
     [1,[3,2,1,7,3,6]],
     [0,[3,1,1]]
   ].map(([group,ans],i)=>{
     let o=body(i+1,group,1)
     o.ended=+(ans.length===6)
     o.steps=ans.map((v,index)=>({index,picks:i===2&&index===3?[2,4]:[v],ms:1000+400*i+100*index,away:+(i===5&&index===2),help:+(i===4&&index===3)}))
     return o
   })
 }
 return {G,letter,seats,plan,body,key,parse,summarize,mock}
})()
if(typeof module!=='undefined')module.exports=FlightTest
