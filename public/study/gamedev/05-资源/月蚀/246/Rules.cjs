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
