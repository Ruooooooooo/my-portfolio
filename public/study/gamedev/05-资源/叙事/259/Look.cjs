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


const SearchRoll=(()=>{
 const W=3000,H=960,w=1584,reach=[0,708,1416]
 const items=[
   ['两人旧照',395,309,202,150,0],
   ['一截印刷品',781,330,137,188,0],
   ['三双手套',558,712,337,121,0],
   ['相纸',1495,660,255,198,1],
   ['计时钟',1916,274,132,132,1],
   ['相机',2301,676,231,158,2],
   ['衣架上的领巾',2740,391,124,314,2]
 ]
 const titles=['窗台','工作桌','衣柜']
 const observation=[
  ['帽子、眼镜和红领巾，两个人看着镜头。','领巾右下角有三针浅色斜线，背后有一排灯座。'],
  ['一名女工，背后那排灯座被截掉了一半。','领巾线脚、衣褶和灯座与窗边双人照的一段重合。'],
  ['三双手套，手腕处缝着不同颜色的布。','红边那副留有一块补丁。能数出三副，不能只据此数当班的人。'],
  ['两位工人面向镜头，手前有一颗圆亮的玻璃球。','圆面里有人举着相机，胸前露出三针白线。'],
  ['表针逼近整点。','秒针仍在走，不能仅凭一只钟断定当年拍摄的时刻。'],
  ['照相机搁在桌上，背带的皮磨花了。','机身右边掉了一小块漆，与旧相纸中相机的位置可比。'],
  ['衣钩上还有一条领巾。','领巾有三针浅色的斜补线。它可以由别人借用。']
 ]
 const check=(v,m)=>{if(!v)throw Error(m)}
 const choices=['戴帽子的工人','红领巾的工人','戴圆眼镜的工人','现有线索还不够']
 const fresh=(mask=0)=>({v:'still-room/1',mask,log:[],choice:-1,why:''})
 function visible(i,room){
   let [n,x,y,a,b]=items[i]
   return x+a>reach[room]&&x-a<reach[room]+w
 }
 function meeting(x,y,room){
   x+=reach[room]
   return items.findIndex(([n,u,v,a,b],i)=>visible(i,room)&&((x-u)/a)**2+((y-v)/b)**2<1)
 }
 const start=()=>({room:1,focus:-1,depth:0,dim:0,visited:items.map(()=>0)})
 function step(s,act){
   let q={...s,visited:s.visited.slice()}
   check(Number.isInteger(act),'动作编号无效')
   if(act>=0&&act<=2){
      check(s.focus===-1&&s.room!==act,'请先放回手里这件')
      q.room=act
   }else if(act>=10&&act<10+items.length){
      let i=act-10
      check(s.focus===-1&&visible(i,s.room),'该物件不在眼前')
      q.focus=i;q.depth=1;q.visited[i]=Math.max(q.visited[i],1)
   }else if(act===20){
      check(s.focus>=0,'还没拿起物件')
      q.depth=s.depth===1?2:1
      q.visited[s.focus]=2
   }else if(act===21){
      check(s.focus>=0,'没有要放回的东西')
      q.focus=-1;q.depth=0
   }else if(act===22)q.dim=1-s.dim
   else throw Error('没有这一步')
   return q
 }
 function read(f){
    exactFields(f,'v mask log choice why','现场笔记')
    check(f.v==='still-room/1'&&[0,1].includes(f.mask),'请打开试灯间记录')
    check(Array.isArray(f.log)&&f.log.length<=240,'一次记录至多 240 步')
    check(Number.isInteger(f.choice)&&f.choice>=-1&&f.choice<=3&&typeof f.why==='string'&&f.why.length<=220,'判断或说明不合适')
    let s=f.log.reduce(step,start())
    return {file:{v:f.v,mask:f.mask,log:f.log.slice(),choice:f.choice,why:f.why},s}
 }
 function append(f,k){
    check(f.choice===-1,'已交卷，另开一次')
    return read({...f,log:f.log.concat(k)})
 }
 function answer(f,choice,why=''){
    check(f.choice===-1&&choice>=0,'请先选一项')
    return read({...f,choice,why})
 }
 function describe(i,level,mask){
    if(level===2&&i===3&&mask)return '反光处一片白，无法认清相机背后的人。'
    return observation[i][level-1]
 }
 function result(f){
    let {s}=read(f),mirror=!f.mask&&s.visited[3]===2,stitch=s.visited[0]===2||s.visited[6]===2
    return {mirror,stitch,both:mirror&&stitch,total:s.visited.filter(Boolean).length,seen:s.visited.map((v,i)=>v?{i,v,name:items[i][0],text:describe(i,v,f.mask)}:null).filter(Boolean)}
 }
 const whose=f=>{
    let z=result(f)
    return z.both?'你翻到反光里举相机的人，也近看过领巾。线脚把两处连起来。仍没有材料证明她喜欢站在镜头后面。':z.mirror?'你近看过玻璃上的倒影。若要把她和旧照中的人联系起来，还要对照领巾或别的特征。':f.mask?'这一间的反光被盖住了。即使熟悉前情，也要单独写出眼前还能证明什么。':'你没有近看玻璃里的反光。相机和手套让人想到第三个人，却不足以确认是谁按的快门。'
 }
 return {W,H,w,reach,items,titles,choices,check,fresh,meeting,visible,start,step,read,append,answer,describe,result,whose}
})()
if(typeof module!=='undefined')module.exports=SearchRoll
