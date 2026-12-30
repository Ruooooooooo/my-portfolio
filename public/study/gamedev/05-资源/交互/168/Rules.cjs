const DispatchDeck=(()=>{
const people=['松','杏','舟','川','火','禾','雪','山','林','风','星','灯']
function dice(seed){
 let x=seed>>>0
 return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}
}
function shuffle(arr,next){
 let ids=arr.slice()
 for(let i=ids.length-1;i>0;i--){let j=Math.floor(next()*(i+1));[ids[j],ids[i]]=[ids[i],ids[j]]}
 return ids
}
function orders(seed=11,amount=4,reverse=false){
 if(!Number.isInteger(seed)||seed<1||seed>9999||![2,4,6].includes(amount))throw RangeError('setting')
 let next=dice(seed)
 return [0,1,1,0,1,0,0,1].map((v,j)=>{
   let names=shuffle(people,next).slice(0,amount)
   let gates=shuffle([1,2,3,4],next);if(amount>4)gates.push(...shuffle([1,2,3,4],next).slice(0,2))
   let study=names.map((person,i)=>({person,gate:gates[i]}))
   let query=shuffle(names,next)
   let a=7+Math.floor(next()*8),b=1+Math.floor(next()*5),c=2+Math.floor(next()*5)
   return {round:j+1,study,query,math:{a,b,c},keep:!!v!==!!reverse}
 })
}
function score(trial,answers){
 let m=new Map(trial.study.map(a=>[a.person,a.gate]))
 if(!Array.isArray(answers)||answers.length!==m.size||answers.some((a,i)=>a.person!==trial.query[i]||!Number.isInteger(a.gate)||a.gate<0||a.gate>4))throw Error('bad answers')
 return answers.map(a=>({...a,expected:m.get(a.person),correct:a.gate===m.get(a.person),skip:a.gate===0}))
}
function summary(rows){
 return [false,true].map(keep=>{
  let all=rows.filter(r=>r.keep===keep&&!r.interrupted),tasks=all.flatMap(r=>r.answers)
  return {keep,rounds:all.length,trials:tasks.length,hits:tasks.filter(a=>a.correct).length,skipped:tasks.filter(a=>a.skip).length,clean:all.filter(x=>x.answers.every(a=>a.correct)).length,
  meanChoice:tasks.length?tasks.reduce((s,a)=>s+a.duration,0)/tasks.length:null}
 })
}
return {orders,score,summary}
})()
if(typeof module==='object')module.exports=DispatchDeck
