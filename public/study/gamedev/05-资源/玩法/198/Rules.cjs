function makeRoad(rows=['#############','#...........#','#.##..~..##.#','#.....~.....#','#S.P.K=.mm.D#','#..#..~..#..#','#.....~.....#','#...........#','#############']){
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
}
const RunMaker=(()=>{
 const sample=makeRoad(),{X,Y,at,xy,loc}=sample
 const cfg={seed:26,density:28,steps:26}
 const keys={U:'北',R:'东',D:'南',L:'西',E:'使用'}
 const places={S:'起点',P:'纸铺',K:'桥轮',D:'交件处',A:'验契点'}
 const kinds=['北道涨水','南道涨水','桥心损坏','泥地变重']
 function rng(seed,index,attempt,salt){
  let x=(seed^Math.imul(index+1,0x9e3779b9)^Math.imul(attempt+1,0x85ebca6b)^Math.imul(salt,0xc2b2ae35))>>>0
  return ()=>{
   x=(x+0x6D2B79F5)>>>0
   let v=Math.imul(x^(x>>>15),1|x)
   v^=v+Math.imul(v^(v>>>7),61|v)
   return ((v^(v>>>14))>>>0)/4294967296
  }
 }
 function rules(c){
  for(let [k,a,b] of [['seed',0,999999],['density',0,65],['steps',18,40]])if(!Number.isInteger(c[k])||c[k]<a||c[k]>b)throw Error('参数越界 '+k)
 }
 function spec(c,index,attempt){
  let f=rng(c.seed,index,attempt,2),task=index===2||f()<.42,event=Math.floor(f()*4),seal=at(10,f()<.5?1:7)
  return {task,event,seal}
 }
 function draft(c,index,attempt){
  let {task,event,seal}=spec(c,index,attempt),a=rng(c.seed,index,attempt,1)
  let rows=sample.rows.map((row,y)=>[...row].map((t,x)=>{
   let v=a()
   if(!x||!y||x===12||y===8||x===6||'PSDK'.includes(t))return t
   if(task&&at(x,y)===seal)return 'A'
   if(at(x,y)===seal||x===7&&y===4)return '.'
   return v<c.density/100?'#':v<c.density/100+.14?'m':'.'
  }).join(''))
  return {index,attempt,rows,task,event,seal}
 }
 function fallback(index){
  let rows=[...sample.rows]
  if(index===2)rows[4]=rows[4].slice(0,10)+'A'+rows[4].slice(11)
  return {index,attempt:-1,rows,task:index===2,event:0,seal:at(10,4)}
 }
 function open(d){
  let nav=makeRoad(d.rows)
  return {nav,d}
 }
 function opt(level,s,perk='plain'){
  let a=level.d.event,t=s.held
  return {...sample.base,bridge:s.bridge,mud:perk==='boots'?1:t&&a===3?6:3,
   top:!(t&&a===0),bottom:!(t&&a===1),bar:t&&a===2?loc.G:-1}
 }
 function initial(){return {p:loc.S,held:false,seal:false,bridge:false,spent:0,end:''}}
 function tag(s){return [s.p,+s.bridge,+s.held,+s.seal,s.end].join('/')}
 function move(level,s,key,perk='plain',budget=Infinity){
  if(s.end||!Object.hasOwn(keys,key))throw Error('操作非法')
  let n={...s},price=1,msg='',o=opt(level,s,perk),nav=level.nav
  const no=msg=>({ok:false,msg,s})
  if(key!=='E'){
   let p=s.p+({U:-13,D:13,L:-1,R:1})[key]
   if(!nav.walk(p,o))return no('不能通过。')
   price=nav.cost(p,o);n.p=p;msg='走至 '+xy(p)
  }else if(s.p===loc.P&&!s.held){n.held=true;msg='取到契纸，'+kinds[level.d.event]}
  else if(s.p===loc.K&&!s.bridge){n.bridge=true;msg=n.held&&level.d.event===2?'桥已坏，摇轮也无法过河。':'摇下吊桥。'}
  else if(s.p===loc.D&&s.held&&(!level.d.task||s.seal)){n.end='done';msg='契纸交付！'}
  else if(level.d.task&&s.p===level.d.seal&&s.held&&!s.seal){n.seal=true;msg='验契盖印。'}
  else return no('看任务和当前位置。')
  if(s.spent+price>budget)return no('余粮不够这一步。')
  n.spent+=price
  if(n.spent===budget&&!n.end){n.end='out';msg+='　粮尽，本趟结束。'}
  return {ok:true,s:n,msg,price}
 }
 function solve(level,origin=initial(),perk='plain'){
  let q=[{s:origin,keys:''}],seen=new Set()
  while(q.length){
   q.sort((a,b)=>a.s.spent-b.s.spent)
   let {s,keys:code}=q.shift()
   if(s.end==='done')return {cost:s.spent-origin.spent,code,expanded:seen.size}
   if(s.end||seen.has(tag(s)))continue
   seen.add(tag(s))
   for(let key in keys){
    let w=move(level,s,key,perk)
    if(w.ok&&!seen.has(tag(w.s)))q.push({s:w.s,keys:code+key})
   }
  }
  return null
 }
 function check(d,c){
  let best=solve(open(d)),limit=c.steps-2
  if(!best)return {pass:false,why:'无解'}
  if(best.cost>limit)return {pass:false,why:'超预算',best}
  return {pass:true,why:'通过',best}
 }
 function build(c,index,tries=12){
  rules(c)
  if(![0,1,2].includes(index)||!Number.isInteger(tries)||tries<0||tries>12)throw Error('生成设置错误')
  let log=[]
  for(let j=0;j<tries;j++){
   let a=draft(c,index,j),test=check(a,c);log.push({attempt:j,...test})
   if(test.pass)return {d:a,log,best:test.best}
  }
  let d=fallback(index),test=check(d,c)
  if(!test.pass)throw Error('备用图不满足约束')
  log.push({attempt:-1,...test})
  return {d,log,best:test.best}
 }
 function begin(c=cfg){
  rules(c)
  let config={seed:c.seed,density:c.density,steps:c.steps}
  return {config,level:0,data:build(config,0),perk:'plain',s:initial(),history:[],record:[],aided:false}
 }
 function command(r,key){
  if(r.record.length>=500)throw Error('记录已满，请另开一趟')
  if(key==='hint'){r.aided=true;r.record.push(key);return '查看了后续路线估计。'}
  if(key==='food'||key==='boots'){
   if(r.level>=2||r.s.end!=='done')throw Error('现在不能换段')
   let next=build(r.config,r.level+1)
   r.data=next;r.level++;r.perk=key;r.s=initial();r.record.push(key);r.history=[]
   return '换段，上一段的补给已结束。'
  }
  if(key==='undo'){
   if(!r.history.length)throw Error('本段没有可以退的动作')
   r.aided=true;r.s=r.history.pop();r.record.push(key);return '教学撤回。'
  }
  let w=move(open(r.data.d),r.s,key,r.perk,budget(r))
  if(w.ok){r.history.push(r.s);r.s=w.s}
  r.record.push(key)
  return w.msg
 }
 function budget(r){return r.config.steps+(r.perk==='food'?3:0)}
 function pack(r){return {game:'quest-seed-1',config:{...r.config},record:[...r.record]}}
 function load(d){
  if(d?.game!=='quest-seed-1'||!Array.isArray(d.record)||d.record.length>500||!d.record.every(x=>typeof x==='string'))throw Error('无法读回这一趟。')
  rules(d.config);let r=begin(d.config)
  for(let k of d.record)command(r,k)
  return r
 }
 return {cfg,kinds,keys,places,rng,rules,spec,draft,fallback,open,opt,initial,move,tag,solve,check,build,begin,budget,command,pack,load}
})()
if(typeof module!=='undefined')module.exports=RunMaker
