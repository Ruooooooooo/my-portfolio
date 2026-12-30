const Controller=(()=>{
 const ids=['seat','timetable','bags','squad','route','setup']
 const names=['我的留座','今日船班','我的船签','队伍集合','常用路线','输入设置']
 const details=['T07 已留座，等队长通知。','灯楼埠往西泠岸。末班 20:00。','可用 1 枚，已为今晚的航次留座。','小队 2 / 4 已准备。','上次从灯楼埠出发。','返回后可在实验栏修改按键与输入方式。']
 const dirs=['left','right','up','down']
 function next(i,dir,cols,items){
  if(!Number.isInteger(i)||!Number.isInteger(cols)||cols<1||!dirs.includes(dir))throw Error('非法方向或索引')
  let step={left:-1,right:1,up:-cols,down:cols}[dir]
  for(let k=i+step;k>=0&&k<items.length;k+=step){
   if(Math.abs(step)===1&&(dir==='left'||dir==='right')&&Math.floor(k/cols)!==Math.floor(i/cols))break
   if(items[k])return k
  }
  return i
 }
 function graph(cols,items){
  let start=items.indexOf(true),visited=new Set(),queue=start<0?[]:[start]
  while(queue.length){
   let i=queue.shift()
   if(visited.has(i))continue
   visited.add(i)
   for(let d of dirs)queue.push(next(i,d,cols,items))
  }
  return items.map((x,i)=>x&&!visited.has(i)?i:-1).filter(i=>i>=0)
 }
 function neutral(){return {armed:false,dir:'',nextAt:0,accept:false,cancel:false}}
 function tick(prev,pad,ms,swap=false){
  let down=n=>!!pad.buttons[n]?.pressed,x=pad.axes[0]||0,y=pad.axes[1]||0,
    ok=down(swap?1:0),cancel=down(swap?0:1)
  let dir=down(14)?'left':down(15)?'right':down(12)?'up':down(13)?'down':''
  let m=Math.max(Math.abs(x),Math.abs(y))
  if(!prev.armed){
   return {state:{...neutral(),armed:!dir&&!ok&&!cancel&&m<=.3},actions:[]}
  }
  if(!dir){
   if(m>=.6)dir=Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down')
   else if(m>.3&&prev.dir&&({left:-x,right:x,up:-y,down:y})[prev.dir]>.3)dir=prev.dir
  }
  let fire=dir&&(dir!==prev.dir||ms>=prev.nextAt),actions=[]
  if(cancel&&!prev.cancel)actions.push('back')
  else if(ok&&!prev.accept&&!cancel)actions.push('accept')
  else if(fire&&!ok&&!cancel)actions.push(dir)
  return {state:{armed:true,dir,accept:ok,cancel,nextAt:fire?ms+(dir===prev.dir?135:370):prev.nextAt},actions}
 }
 return {next,graph,neutral,tick,ids,names,details,dirs}
})()
if(typeof module==='object')module.exports=Controller
