const Carry=(()=>{
 const map=["~~~~~~~~~~~~~~~","~..........C..~","~.###..W..###.~","~...#.....#...~","~~~J~~~F~~~~G~~","~~~~~~~~~~~~=~~","~~~J~~~F~~~~.~~","~...#...#.....~","~.###.S...###.~","~.............~","~~~~~~~~~~~~~~~"],W=15,H=11
 const modes=['open','light','rush','trap'],acts=['U','R','D','L','E','T']
 const words={U:'北',R:'东',D:'南',L:'西',E:'使用',T:'等待'}
 const loc={S:'交灯台',W:'玻璃房',J:'断栈',F:'渡船',G:'落桥轮',C:'托架铺','=':'活动桥'}
 const pos={S:[6,8],W:[7,2],G:[12,4],C:[11,1],FN:[7,4],FS:[7,6],JN:[3,4],JS:[3,6]}
 const vec={U:[0,-1],R:[1,0],D:[0,1],L:[-1,0]}
 const say={
  start:'去北岸玻璃房取灯罩，再带回交灯台。',
  walk:'行走',block:'墙面挡路。',water:'脚下没有栈板。',closed:'活动桥未放下，轮在北岸东侧。',
  empty:'这里没有能使用的东西。',wait:'等待一拍。',
  jump:'空手越过断栈。',hands:'抱着灯罩不能跳，找船或桥。',
  ride:'用掉唯一船签，渡到对岸。',paid:'船签已用过。',
  bridge:'桥已落下，两岸通行。',lowered:'桥已经放下了。',heavy:'腾不出手摇轮。回玻璃房放回灯罩，或去托架铺。',
  rack:'领到托架。可在桥轮旁暂放灯罩，摇轮后自动抱回。',got:'已经领过托架。',
  take:'取到灯罩。现在不能跳。',put:'灯罩放回原位，双手空出。',
  need:'先去北岸玻璃房取灯罩。',finish:'灯罩送达，渡口可以换灯。',
  caught:'进入巡光，潜行中断。',late:'交班时间到。'
 }
 function start(mode='open'){
  if(!modes.includes(mode))throw Error('未知任务')
  return {mode,x:6,y:8,t:0,ticket:true,down:false,hold:false,rack:false,end:''}
 }
 function tile(x,y){return map[y]?.[x]||'~'}
 function light(t,mode='light'){
  const beams=[[[5,2],[5,3]],[[6,2],[6,3]],[[7,3],[7,4]],[[8,2],[8,3]],[[9,2],[9,3]],[[7,3],[7,4]]]
  return mode==='trap'?beams[t%6]:beams[t%6].filter(([x,y])=>y!==4)
 }
 function spotted(s){return ['light','trap'].includes(s.mode)&&light(s.t,s.mode).some(([x,y])=>x===s.x&&y===s.y)}
 function move(s,key){
  if(!acts.includes(key)||s.end)throw Error('无效操作或本局已结束')
  let n={...s},type='walk',here=tile(s.x,s.y)
  const no=k=>({s,kind:k,ok:false,outcome:''})
  if(vec[key]){
   let [dx,dy]=vec[key];n.x+=dx;n.y+=dy
   let c=tile(n.x,n.y)
   if(c==='~')return no('water')
   if(c==='#')return no('block')
   if(c==='='&&!n.down)return no('closed')
  }else if(key==='T')type='wait'
  else if(here==='J'){
   if(s.hold)return no('hands')
   n.y=10-s.y;type='jump'
  }else if(here==='F'){
   if(!s.ticket)return no('paid')
   n.y=10-s.y;n.ticket=false;type='ride'
  }else if(here==='G'){
   if(s.down)return no('lowered')
   if(s.hold&&!s.rack)return no('heavy')
   n.down=true;type='bridge'
  }else if(here==='W'){
   n.hold=!s.hold;type=n.hold?'take':'put'
  }else if(here==='C'){
   if(s.rack)return no('got')
   n.rack=true;type='rack'
  }else if(here==='S'){
   if(!s.hold)return no('need')
   type='finish';n.end=type;n.hold=false
  }else return no('empty')
  n.t++
  if(!n.end&&spotted(n))n.end='caught'
  if(!n.end&&n.mode==='rush'&&n.t>=CarryLimit)n.end='late'
  return {s:n,kind:type,ok:true,outcome:n.end}
 }
 function id(s){
  return [s.x,s.y,+s.ticket,+s.down,+s.hold,+s.rack,['light','trap'].includes(s.mode)?s.t%6:s.mode==='rush'?s.t:0,s.end].join(',')
 }
 function run(keys,mode='open'){
  let s=start(mode),path=[{...s,kind:'start',key:'',ok:true}]
  for(let key of keys){
   let step=move(s,key);s=step.s
   path.push({...s,kind:step.kind,key,ok:step.ok})
  }
  return path
 }
 function plan(initial=start(),opts={}){
  const {ban=[],target=s=>s.end==='finish',require=()=>true}=opts
  let queue=[{s:initial,path:''}],visited=new Set([id(initial)])
  for(let i=0;i<queue.length;i++){
   let {s,path}=queue[i]
   if(target(s))return {s,path,total:visited.size}
   if(s.end)continue
   for(let key of acts){
    let q=move(s,key)
    if(!q.ok||ban.includes(q.kind)||!require(q.s,q.kind,s))continue
    let k=id(q.s)
    if(visited.has(k))continue
    visited.add(k);queue.push({s:q.s,path:path+key})
   }
  }
  return null
 }
 const CarryLimit=34
 return {W,H,map,words,loc,pos,vec,say,acts,modes,tile,start,light,spotted,move,id,run,plan,limit:CarryLimit}
})()
if(typeof module!=='undefined')module.exports=Carry
const FerryRecord=(()=>{
 const MAX=2400
 function fresh(mode='open',sign='B'){
  if(!['A','B'].includes(sign))throw Error('路牌不匹配')
  return {mode,sign,s:Carry.start(mode),log:[],stack:[],rows:[]}
 }
 function push(r,key,ms){
  if(!Number.isInteger(ms)||ms<0||ms>864000000||(r.rows.length&&ms<r.rows.at(-1).ms)||r.log.length===0&&ms!==0)throw Error('相对时间失序')
  if(r.log.length>=MAX)throw Error('单局最多 '+MAX+' 次操作。导出后另开一局。')
  let {s}=r,kind='',ok=true,n=s
  if(key==='Z'){
   if(!r.stack.length)throw Error('没有可撤记录')
   n=r.stack.pop();kind='undo'
  }else if(key==='?'){
   if(s.end)throw Error('本局已经结束')
   kind='hint'
  }else{
   let q=Carry.move(s,key)
   n=q.s;kind=q.kind;ok=q.ok;r.stack.push(s)
  }
  r.rows.push({ms,key,kind,ok,from:s,to:n});r.s=n;r.log.push([ms,key])
  return r.rows.at(-1)
 }
 function pack(r){
  return {game:'quay-carry-1',mode:r.mode,sign:r.sign,log:r.log.map(v=>[...v])}
 }
 function read(d){
  if(!d||d.game!=='quay-carry-1'||!Array.isArray(d.log)||d.log.length>MAX||!Carry.modes.includes(d.mode)||!['A','B'].includes(d.sign))throw Error('文件不是有效的渡口操作记录')
  let r=fresh(d.mode,d.sign)
  d.log.forEach(row=>{
   if(!Array.isArray(row)||row.length!==2||typeof row[1]!=='string')throw Error('输入格式有误')
   push(r,row[1],row[0])
  })
  return r
 }
 return {MAX,fresh,push,pack,read}
})()
if(typeof module!=='undefined')module.exports={Carry,FerryRecord}
