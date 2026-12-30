const TideLatch=(()=>{
 const doors={U:[0,-1],D:[0,1],R:[1,0],L:[-1,0]},corners=[[2,1],[4,1],[2,2],[4,2]]
 const actions=['U','R','D','L','T','E']
 const words={U:'北',D:'南',R:'东',L:'西',T:'等',E:'动手','-':'空'}
 const layouts=['留一条侧缝','只留上排左缝','封四角','北向装挡潮板','拆除四垛']
 const presets=[7,14,15,16,0]
 function start(mask=7,entry=0){
  if(!Number.isInteger(mask)||mask<0||mask>=32||![0,1,2].includes(entry))throw Error('布置参数错误')
  let [x,y]=[[3,5],[1,3],[5,3]][entry]
  return {mask,entry,x,y,t:0,aim:'-',hp:2,by:'',end:''}
 }
 function wall(s,x,y){return x<1||y<1||x>5||y>5||x===3&&y===3||x===3&&y===1&&(s.mask&16)!==0||corners.some(([xx,yy],i)=>x===xx&&y===yy&&((s.mask>>i)&1))}
 function lane(x,y){return x===3?(y<3?'U':'D'):y===3?(x<3?'L':'R'):'-'}
 function move(s,key){
  if(s.end||!actions.includes(key))throw Error('未知或结束')
  let n={...s,t:s.t+1},msg=words[key],evt=''
  const at=(x,y)=>n.x===x&&n.y===y
  if(key in doors){
   n.x+=doors[key][0];n.y+=doors[key][1]
   if(wall(s,n.x,n.y))return {s,ok:false,msg:'过不去，未耗拍。'}
  }else if(key==='E'){
   if(s.by&&at(5,3)){n.end='done';msg='已转开侧闸，湿地来水。';evt='turn'}
   else if(!s.by&&s.t%4===3&&s.aim!=='-'&&Math.abs(n.x-3)+Math.abs(n.y-3)===1){
    n.hp--;evt='hit';msg='敲掉一块甲'
    if(!n.hp){n.by='hit';msg+='，机芯停转。'}
   }else return {s,ok:false,msg:s.by?'到东边闸轮上再动手。':'第 4 拍贴边敲甲，前提是本轮射过。未耗拍。'}
  }
  if(!n.by)switch(s.t%4){
   case 0:n.aim=lane(n.x,n.y);msg+=n.aim!=='-'?'，锁定向'+words[n.aim]:'，本轮没有锁定';break
   case 1:
    if(n.aim==='-')msg+='，空转'
    else if(lane(n.x,n.y)===n.aim){n.end='lost';evt='wash';msg+='，被水束冲走。'}
    else if(n.aim==='U'&&!(s.mask&16)){n.by='bell';evt='bell';msg+='，水束打响铜钟，机芯停转！'}
    else {evt='spray';msg+='，避开水束'+(n.aim==='U'?'，挡板挡住铜钟':'')}
    break
   case 2:msg+=n.aim!=='-'?'，靠近后下一拍能敲甲':'，空转';break
   case 3:n.aim='-';break
  }
  if(n.by)n.aim='-'
  return {s:n,ok:true,msg,evt}
 }
 function id(s){return [s.x,s.y,s.by?0:s.t%4,s.aim,s.hp,s.by,s.end].join(',')}
 function solve(initial,by=''){
  let q=[{s:initial,path:''}],seen=new Set([id(initial)])
  for(let i=0;i<q.length;i++){
   let {s,path}=q[i]
   if(s.end==='done')return {path,s}
   if(s.end)continue
   for(let k of actions){
    let w=move(s,k),u=w.s
    if(!w.ok||by&&u.by&&u.by!==by||seen.has(id(u)))continue
    seen.add(id(u));q.push({s:u,path:path+k})
   }
  }
  return null
 }
 function run(s,str){
  let a=[s]
  for(let k of str){let w=move(s,k);if(!w.ok)throw Error('非有效路径');a.push(s=w.s)}
  return a
 }
 return {start,move,wall,id,run,words,actions,solve,corners,presets,layouts,lane}
})()
if(typeof module!=='undefined')module.exports=TideLatch
