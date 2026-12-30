const Press=(()=>{
 const bit=p=>1<<p,mask=a=>a.reduce((v,p)=>v|bit(p),0),cells=m=>Array.from({length:25},(_,i)=>i).filter(i=>m&bit(i)),coord=p=>String.fromCharCode(65+p%5)+(1+Math.floor(p/5))
 const axes=['V1','V2','V3','V4','H1','H2','H3','H4']
 const presets=[{"start":[6],"goal":[7,11,12],"avoid":[0,15],"limit":3},{"start":[16,13],"goal":[12,7,11],"avoid":[17,23,24],"limit":4},{"start":[9,1],"goal":[17,7,6],"avoid":[19,22,8],"limit":4},{"start":[3,17],"goal":[2,18,24],"avoid":[13,4,5],"limit":4}]
 function reflect(p,f){
  if(!axes.includes(f))throw Error('无此折痕')
  let v=f[0]==='V',k=+f[1],j=v?p%5:Math.floor(p/5),i=k*2-1-j
  return i<0||i>4?-1:p+(i-j)*(v?1:5)
 }
 const maps=Object.fromEntries(axes.map(f=>[f,Array.from({length:25},(_,i)=>reflect(i,f))]))
 function transfer(ink,f,src=-1){
  if(!axes.includes(f))throw Error('折痕须为 V1 至 H4')
  let a=ink,newInk=0,targets=maps[f]
  if(src!==-1){
   if(!Number.isInteger(src)||src<0||src>=25||!(ink&bit(src)))throw Error('须选现有印')
   a=bit(src)
  }
  while(a){let b=a&-a,i=31-Math.clz32(b),j=targets[i];if(j>=0)newInk|=bit(j);a^=b}
  return newInk&~ink
 }
 function create({start,goal,avoid,limit},one=false){
  if(![start,goal,avoid].every(a=>Array.isArray(a)&&a.every(x=>Number.isInteger(x)&&x>=0&&x<25)&&a.length===new Set(a).size)||!start.length||!goal.length||mask(start)&(mask(goal)|mask(avoid))||mask(goal)&mask(avoid)||!Number.isInteger(limit)||limit<1||limit>6||typeof one!=='boolean')throw Error('印版参数错误')
  return {ink:mask(start),goal:mask(goal),avoid:mask(avoid),left:limit,one,end:''}
 }
 function act(s,f,src=-1){
  if(s.end||s.one!==(src>=0))throw Error('已结束或模式与选印不符')
  let added=transfer(s.ink,f,src)
  if(!added)return {s,ok:false,added}
  let n={...s,ink:s.ink|added,left:s.left-1}
  n.end=(n.ink&s.avoid)?'smear':(n.ink&s.goal)===s.goal?'done':!n.left?'out':''
  return {s:n,ok:true,added}
 }
 function choices(s){
  if(s.end)return []
  let a=[]
  for(let src of s.one?cells(s.ink):[-1])for(let f of axes){
   let q=act(s,f,src)
   if(q.ok)a.push({...q,f,src})
  }
  return a
 }
 const label=m=>m.f+(m.src>=0?'('+coord(m.src)+')':'')
 function solve(s,max=60000){
  let seen=new Set([s.ink]),a=[{s,moves:[]}]
  for(let i=0;i<a.length;i++){
   let u=a[i]
   if(u.s.end==='done')return {path:u.moves,visited:seen.size,status:'done'}
   for(let w of choices(u.s)){
    if(w.s.end&&w.s.end!=='done'||seen.has(w.s.ink))continue
    if(seen.size>=max)return {path:null,visited:seen.size,status:'unknown'}
    seen.add(w.s.ink);a.push({s:w.s,moves:u.moves.concat([{f:w.f,src:w.src}])})
   }
  }
  return {path:null,visited:seen.size,status:'none'}
 }
 return {bit,mask,cells,coord,axes,reflect,transfer,create,act,choices,solve,label,presets}
})()
if(typeof module!=='undefined')module.exports=Press
