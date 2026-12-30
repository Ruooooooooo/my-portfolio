const Courier=(()=>{
 const rows=['#############','#...........#','#.##..~..##.#','#.....~.....#','#S.P.K=.mm.D#','#..#..~..#..#','#.....~.....#','#...........#','#############']
 const w=13,h=9,at=(x,y)=>y*w+x,X=p=>p%w,Y=p=>Math.floor(p/w),tile=p=>rows[Y(p)]?.[X(p)]||'#',xy=p=>'('+X(p)+','+Y(p)+')',len=(a,b)=>Math.abs(X(a)-X(b))+Math.abs(Y(a)-Y(b))
 const loc={S:at(1,4),P:at(3,4),K:at(5,4),G:at(6,4),D:at(11,4),H:at(4,2)}
 const base={mud:5,bridge:false,top:true,bottom:true,bar:-1,alarm:-1,radius:4,urgency:3,stick:1}
 function walk(p,o){return Number.isInteger(p)&&p>=0&&p<w*h&&!['~','#'].includes(tile(p))&&(p!==loc.G||o.bridge)&&(p!==at(6,1)||o.top)&&(p!==at(6,7)||o.bottom)&&p!==o.bar}
 function cost(p,o){return tile(p)==='m'?o.mud:1}
 function near(p,o){return [p-w,p+1,p+w,p-1].filter(q=>walk(q,o)&&len(q,p)===1)}
 function find(start,to,o,weight=1){
  if(!walk(start,o)||!walk(to,o))return null
  let dist={[start]:0},prev={},open=[{p:start,g:0,h:len(start,to)}],expanded=[]
  while(open.length){
   open.sort((a,b)=>(a.g+weight*a.h)-(b.g+weight*b.h)||a.h-b.h||a.p-b.p)
   let {p,g,h}=open.shift()
   if(dist[p]!==g)continue
   expanded.push({p,g,h,f:g+weight*h})
   if(p===to){
    let path=[to]
    while(path[0]!==start)path.unshift(prev[path[0]])
    return {path,expanded,cost:g,steps:path.length-1}
   }
   for(let q of near(p,o)){
    let d=g+cost(q,o)
    if(!(q in dist)||d<dist[q]){
     dist[q]=d;prev[q]=p
     open.push({p:q,g:d,h:len(q,to)})
    }
   }
  }
  return null
 }
 function visible(p,q,o){
  if(q<0||len(p,q)>o.radius)return false
  let x=X(p),y=Y(p),dx=X(q)-x,dy=Y(q)-y
  for(let j=0;j<w*h;j++){
   if(j===p||j===q||tile(j)!=='#'&&j!==o.bar)continue
   let lo=0,hi=1
   for(let [a,b,c] of [[x,dx,X(j)],[y,dy,Y(j)]]){
    if(!b){if(Math.abs(a-c)>.5){hi=-1;break}}
    else{let u=(c-.5-a)/b,v=(c+.5-a)/b;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v))}
   }
   if(lo<=hi)return false
  }
  return true
 }
 const story={take:'在纸铺取契',open:'摇轮放桥',deliver:'交给对岸',wait:'停下观察',idle:'等路恢复',over:'任务结束'}
 function begin(o=base){return {p:loc.S,held:false,bridge:o.bridge,done:false,t:0,spent:0,trace:[],prev:'',look:false}}
 function plan(s,o){
  if(s.done)return {list:[],total:0}
  let queue=[{p:s.p,held:s.held,bridge:s.bridge,done:false,list:[],total:0}],closed=new Set()
  while(queue.length){
   queue.sort((a,b)=>a.total-b.total)
   let u=queue.shift()
   if(u.done)return {list:u.list,total:u.total}
   let id=[u.p,u.held,u.bridge].join()
   if(closed.has(id))continue
   closed.add(id)
   let opt={...o,bridge:u.bridge}
   let tasks=[!u.held&&['take',loc.P],!u.bridge&&['open',loc.K],u.held&&['deliver',loc.D]].filter(Boolean)
   for(let [op,p] of tasks){
    let route=find(u.p,p,opt);if(!route)continue
    queue.push({p,held:u.held||op==='take',bridge:u.bridge||op==='open',done:op==='deliver',list:u.list.concat([{op,...route}]),total:u.total+route.cost+1})
   }
  }
  return null
 }
 function decide(s,o){
  if(s.done)return {op:'over',seen:false}
  let seen=visible(s.p,o.alarm,o),danger=seen?o.radius+1-len(s.p,o.alarm):0
  let scores={wait:danger*2+(s.prev==='wait'?o.stick:0),go:o.urgency+(s.prev==='go'?o.stick:0)}
  let route=plan(s,o)
  if(seen&&scores.wait>scores.go)return {op:'wait',seen,danger,scores,route}
  if(!route)return {op:'idle',seen,danger,scores}
  let next=route.list[0],step=next.path.length>1
  return {op:next.op,seen,danger,scores,route,step,to:step?next.path[1]:s.p}
 }
 function update(s,o){
  if(s.done)return s
  let d=decide(s,o),n={...s,t:s.t+1},msg=story[d.op],price=1,from=s.p
  if(d.step){
   n.p=d.to;price=cost(n.p,o)
   msg=msg+'　行至 '+xy(n.p)
  }else if(d.op==='take')n.held=true
  else if(d.op==='open')n.bridge=true
  else if(d.op==='deliver'){n.held=false;n.done=true}
  n.look=d.seen;n.prev=d.op==='wait'?'wait':d.op==='idle'?'':'go';n.spent+=price
  n.trace=s.trace.concat({t:n.t,from,to:n.p,price,op:d.op,mode:d.step?'走路':d.op==='wait'?'观察':d.op==='idle'?'阻塞':'执行',seen:d.seen,msg})
  return n
 }
 function flock(pos,goals,o,t=0){
  let proposals=pos.map((p,i)=>p===goals[i]?p:find(p,goals[i],o)?.path[1]??p)
  let moved=pos.slice(),used=new Set(pos)
  for(let j=0;j<pos.length;j++){
   let i=(t+j)%pos.length,to=proposals[i]
   if(used.has(to))continue
   used.add(to);moved[i]=to
  }
  return {moved,proposals}
 }
 return {rows,w,h,X,Y,at,tile,xy,loc,base,story,walk,cost,near,len,find,visible,begin,plan,decide,update,flock}
})()
if(typeof module!=='undefined')module.exports=Courier
const CrossTalk=(()=>{
 const Q=Courier
 function ok(a,b,u,v){return u!==v&&!(a===v&&b===u)}
 function solve(pos,goals,o){
  if([...pos,...goals].some(p=>!Q.walk(p,o))||pos[0]===pos[1]||goals[0]===goals[1])return null
  const id=(a,b)=>a*128+b
  let queue=[pos],prev=new Map([[id(...pos),null]])
  for(let i=0;i<queue.length;i++){
   let [a,b]=queue[i]
   if(a===goals[0]&&b===goals[1]){
    let path=[[a,b]],p=queue[i]
    while((p=prev.get(id(...p))))path.unshift(p)
    return {path,visited:prev.size}
   }
   for(let u of [a,...Q.near(a,o)])for(let v of [b,...Q.near(b,o)]){
    if(!ok(a,b,u,v)||prev.has(id(u,v)))continue
    prev.set(id(u,v),[a,b]);queue.push([u,v])
   }
  }
  return null
 }
 const lane={...Q.base,bridge:true,mud:1,top:false,bottom:false}
 const starts=[Q.at(4,4),Q.at(8,4)],goals=[...starts].reverse()
 function test(mode){
  if(mode==='both')return solve(starts,goals,lane).path
  let out=[starts]
  for(let i=0;i<10;i++){
   let q=Q.flock(out.at(-1),goals,lane,i)
   out.push(mode==='same'?q.proposals:q.moved)
  }
  return out
 }
 return {solve,ok,lane,starts,goals,test}
})()
if(typeof module!=='undefined')module.exports={Courier,CrossTalk}
const PatrolBT=(()=>{
 const {visible,plan,story,len}=Courier
 function tick(s,o){
  let bb={state:s,opt:o,log:[],mode:'待命',seen:false,op:'idle'}
  function trace(k,status){bb.log.push(k+'　'+status);return status}
  const predicate=(k,fn)=>()=>trace(k,fn()?'成功':'失败')
  const action=(k,fn)=>()=>trace(k,fn())
  const sequence=(k,...nodes)=>()=>{for(let f of nodes){let r=f();if(r!=='成功')return trace(k,r)}return trace(k,'成功')}
  const selector=(k,...nodes)=>()=>{for(let f of nodes){let r=f();if(r!=='失败')return trace(k,r)}return trace(k,'失败')}
  const done=predicate('送达',()=>{if(s.done)bb.op='over';return s.done})
  const alarm=predicate('能见警灯',()=>bb.seen=visible(s.p,o.alarm,o))
  const prefer=predicate('等待分更高',()=>{
   let d=len(s.p,o.alarm)
   return 2*(o.radius+1-d)+(s.prev==='wait'?o.stick:0)>o.urgency+(s.prev==='go'?o.stick:0)
  })
  const waiting=action('停下观察',()=>{bb.op='wait';bb.mode='观察';return '运行中'})
  const found=predicate('存在计划',()=>bb.plan=plan(s,o))
  const walk=action('抵达首个交互点',()=>{
   let t=bb.plan.list[0];bb.op=t.op
   if(t.path.length>1){bb.to=t.path[1];bb.mode='走路';return '运行中'}
   return '成功'
  })
  const interact=action('提交交互指令',()=>{bb.mode='执行';return '成功'})
  const blocked=action('原地等路',()=>{bb.mode='阻塞';return '运行中'})
  selector('根',done,sequence('安全',alarm,prefer,waiting),sequence('工作',found,walk,interact),blocked)()
  return bb
 }
 return {tick}
})()
if(typeof module!=='undefined')module.exports={Courier,CrossTalk,PatrolBT}
