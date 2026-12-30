const DipNet=(()=>{
 const tides=[[2,1,3,1,2,3,1,2],[1,3,1,1,2,2,3,1],[2,1,2,1,2,1,1,1]]
 const books=['大网 · 全潮可见','小网 · 全潮可见','小网 · 只见当前']
 function start(v=1,t=0,cap=5,target=9,custom=null){
  let wave=custom||tides[t]
  if(![0,1,2].includes(v)||!wave||!Array.isArray(wave)||wave.length!==8||!wave.every(i=>[1,2,3].includes(i))||!Number.isInteger(cap)||cap<3||cap>8||!Number.isInteger(target)||target<1||target>24)throw Error('潮表、容量或目标无效')
  return {v,t,wave:[...wave],cap:v?cap:24,target,n:0,boat:0,net:0,lost:0,miss:0,last:'起网前',code:''}
 }
 function move(s,k){
  if(s.n>=8||!['D','B'].includes(k))throw Error('这一步不能执行')
  let q={...s,n:s.n+1,code:s.code+k},a=s.wave[s.n]
  if(k==='B'){
   q.boat+=s.net;q.net=0;q.miss+=a;q.last='收上 '+s.net+' 封，错过 '+a+' 封'
  }else if(q.net+a>q.cap){
   q.lost+=s.net+a;q.net=0;q.last='网翻了，失去 '+(s.net+a)+' 封'
  }else{q.net+=a;q.last='兜到 '+a+' 封'}
  return q
 }
 function run(s,code){for(let k of code)s=move(s,k);return s}
 function survey(s){
  let hist=Array(25).fill(0),best=-1,ways=[],success=0,first={D:-1,B:-1}
  function dfs(q){
   if(q.n<8){dfs(move(q,'D'));dfs(move(q,'B'));return}
   hist[q.boat]++
   let k=q.code[s.n]
   if(k)first[k]=Math.max(first[k],q.boat)
   if(q.boat>=q.target)success++
   if(q.boat>best){best=q.boat;ways=[]}
   if(q.boat===best)ways.push(q.code.slice(s.n))
  }
  dfs(s)
  return {hist,ways,best,success,first,count:2**(8-s.n)}
 }
 function greedy(s){
  while(s.n<8)s=move(s,s.n===7||s.net+s.wave[s.n]>s.cap?'B':'D')
  return s
 }
 return {tides,books,start,move,run,survey,greedy}
})()
if(typeof module!=='undefined')module.exports=DipNet
