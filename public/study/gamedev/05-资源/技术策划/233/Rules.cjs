const MoonGate=(()=>{
 const classic={"schema":"lunar/1","id":"spring","rev":1,"width":9,"height":7,"need":3,"sources":[{"x":0,"y":5,"dir":0}],"eyes":[{"id":"east","x":8,"y":1}],"mirrors":[{"id":"a","x":3,"y":5,"face":1,"link":"a"},{"id":"b","x":3,"y":1,"face":1,"link":"b"}],"walls":[{"x":1,"y":2},{"x":1,"y":3},{"x":5,"y":3},{"x":6,"y":3},{"x":6,"y":5},{"x":6,"y":6}]}
 const copy=o=>JSON.parse(JSON.stringify(o))
 const dx=[1,0,-1,0],dy=[0,1,0,-1],arrows=['→','↓','←','↑']
 const check=(cond,msg)=>{if(!cond)throw Error(msg)}
 function checkRoom(p){
   const pos=new Set(),ids=new Set(),num=(v,m,n)=>Number.isInteger(v)&&v>=m&&v<=n
   const tag=(k)=>typeof k==='string'&&/^[a-z][a-z0-9_]{0,31}$/.test(k)
   check(p&&p.schema==='lunar/1'&&tag(p.id)&&num(p.rev,1,999999),'需要 lunar/1、英文房名与正整数版本')
   check(num(p.width,4,12)&&num(p.height,4,10)&&num(p.need,1,8),'房间尺寸或连拍数越界')
   for(let [key,n,k] of [['sources',1,4],['mirrors',1,10],['eyes',1,4],['walls',0,120]]){
     let arr=p[key]
     check(Array.isArray(arr)&&arr.length>=n&&arr.length<=k,key+' 数量应在 '+n+' 至 '+k)
     arr.forEach((a,i)=>{
       let id=key+'['+i+']'
       check(a&&num(a.x,0,p.width-1)&&num(a.y,0,p.height-1),id+' 坐标出界')
       let t=a.y*p.width+a.x
       check(!pos.has(t),id+' 占了另一件物体的格子 '+a.x+','+a.y);pos.add(t)
       if(['eyes','mirrors'].includes(key)){
         check(tag(a.id)&&!ids.has(a.id),id+' 的 id 无效或重复')
         ids.add(a.id)
       }
       if(key==='mirrors')check(/^[a-z]$/.test(a.id)&&tag(a.link)&&num(a.face,0,1),id+' 镜名须是单个小写字母，检查镜向与联动组')
       if(key==='sources')check(num(a.dir,0,3),id+' 光向需为 0–3')
     })
   }
   return p
 }
 const group=(p,i)=>p.mirrors.reduce((mask,q,j)=>q.link===p.mirrors[i].link?mask|1<<j:mask,0)
 function compile(p){
   const r=copy(checkRoom(p)),cell=(x,y)=>y*r.width+x
   let grid=Array.from({length:r.height*r.width},()=>null)
   for(let k of ['mirrors','walls','eyes'])r[k].forEach((t,i)=>grid[cell(t.x,t.y)]={k,i})
   return {r,grid,masks:r.mirrors.map((q,i)=>group(r,i)),init:r.mirrors.reduce((a,b,i)=>a|(b.face<<i),0)}
 }
 function trace(t,mask,detail=true){
  let {r,grid}=t,lit=0,lines=[],steps=0,loops=0
  for(let s of r.sources){
   let x=s.x,y=s.y,d=s.dir,seen=new Set(),line=[],reason='out',path=[]
   path.push([x,y])
   for(;;){
     x+=dx[d];y+=dy[d]
     if(x<0||x>=r.width||y<0||y>=r.height){
       if(detail)path.push([x-dx[d]*.5,y-dy[d]*.5])
       break
     }
     let at=y*r.width+x,key=4*at+d,c=grid[at]
     if(seen.has(key)){reason='loop';loops++;if(detail)path.push([x,y]);break}
     seen.add(key);steps++
     let old=d,hit=''
     if(c){
       if(detail)path.push([x,y])
       hit=c.k==='walls'?'墙':r[c.k][c.i].id
       if(c.k==='mirrors')d^=(mask>>c.i)&1?1:3
       else if(c.k==='walls')reason='wall'
       else{lit|=1<<c.i;reason='eye'}
     }
     if(detail)line.push({x,y,old,d,hit})
     if(reason!=='out')break
   }
   if(detail)lines.push({path,line,reason})
  }
  return {lit,all:lit===(1<<r.eyes.length)-1,steps,loops,lines}
 }
 function start(room=classic){
  let t=compile(room),mask=t.init
  return {t,mask,n:0,open:false,seq:'',count:0,beam:trace(t,mask),events:[]}
 }
 function step(z,c,detail=true){
   const r=z.t.r
   let i=r.mirrors.findIndex(a=>a.id===c)
   check(i>=0||c==='.', '找不到镜子 '+String(c).slice(0,30))
   check(z.seq.length<4096,'记录已满 4096 拍，请另开一局')
   let before=z.mask
   if(i>=0)z.mask^=z.t.masks[i]
   let b=z.beam=trace(z.t,z.mask,detail)
   z.n=b.all?Math.min(r.need,z.n+1):0
   let raised=!z.open&&z.n===r.need
   if(raised){z.open=true;z.count++}
   z.seq+=c
   let event={at:z.seq.length,c,before,mask:z.mask,lit:b.lit,n:z.n,open:z.open,raised,steps:b.steps,loops:b.loops}
   if(detail)z.events.push(event)
   return event
 }
 function run(room,seq='',detail=true){
   check(typeof seq==='string'&&seq.length<=4096,'动作记录格式无效')
   let z=start(room)
   for(let c of seq)step(z,c,detail)
   return z
 }
 function signature(p){return JSON.stringify([p.id,p.rev,p.width,p.height,p.need,p.sources.map(s=>[s.x,s.y,s.dir]),p.eyes.map(q=>[q.x,q.y,q.id]),p.mirrors.map(q=>[q.x,q.y,q.id,q.face,q.link]),p.walls.map(q=>[q.x,q.y])])}
 function save(z){return {format:'moon-take/1',layout:signature(z.t.r),seq:z.seq}}
 function load(p,s){
  check(s&&s.format==='moon-take/1'&&s.layout===signature(p),'布局或版本不同，不能套用原动作')
  return run(p,s.seq)
 }
 return {classic,copy,checkRoom,compile,trace,start,step,run,signature,save,load,arrows,dx,dy,check}
})()
if(typeof module!=='undefined')module.exports=MoonGate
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
const MoonWorkshop=(()=>{
 const G=MoonGate,rooms=[{"schema":"lunar/1","id":"spring","rev":1,"width":9,"height":7,"need":3,"sources":[{"x":0,"y":5,"dir":0}],"eyes":[{"id":"east","x":8,"y":1}],"mirrors":[{"id":"a","x":3,"y":5,"face":1,"link":"a"},{"id":"b","x":3,"y":1,"face":1,"link":"b"}],"walls":[{"x":1,"y":2},{"x":1,"y":3},{"x":5,"y":3},{"x":6,"y":3},{"x":6,"y":5},{"x":6,"y":6}]},{"schema":"lunar/1","id":"return","rev":1,"width":9,"height":7,"need":3,"sources":[{"x":0,"y":5,"dir":0}],"eyes":[{"id":"west","x":0,"y":1}],"mirrors":[{"id":"a","x":3,"y":5,"face":1,"link":"a"},{"id":"b","x":3,"y":1,"face":1,"link":"b"}],"walls":[{"x":1,"y":2},{"x":1,"y":3},{"x":5,"y":3},{"x":6,"y":3},{"x":6,"y":5},{"x":6,"y":6}]},{"schema":"lunar/1","id":"twin","rev":1,"width":9,"height":7,"need":4,"sources":[{"x":0,"y":2,"dir":0},{"x":8,"y":4,"dir":2}],"eyes":[{"id":"north","x":2,"y":0},{"id":"south","x":6,"y":6}],"mirrors":[{"id":"a","link":"a","face":1,"x":2,"y":2},{"id":"b","link":"b","face":1,"x":6,"y":4}],"walls":[{"x":4,"y":1},{"x":4,"y":2},{"x":4,"y":4},{"x":4,"y":5}]},{"schema":"lunar/1","id":"harp","rev":1,"width":10,"height":8,"need":3,"sources":[{"x":0,"y":6,"dir":0},{"x":9,"y":5,"dir":2}],"eyes":[{"id":"sun","x":9,"y":1},{"id":"moon","x":0,"y":3}],"mirrors":[{"id":"a","link":"low","face":1,"x":2,"y":6},{"id":"b","link":"top","face":1,"x":2,"y":1},{"id":"c","link":"low","face":0,"x":6,"y":5},{"id":"d","link":"turn","face":0,"x":6,"y":3}],"walls":[{"x":5,"y":2},{"x":4,"y":5},{"x":4,"y":6},{"x":4,"y":7},{"x":5,"y":6},{"x":1,"y":0},{"x":1,"y":1},{"x":0,"y":1},{"x":8,"y":3},{"x":8,"y":2}]}],bad={"schema":"lunar/1","id":"mute","rev":1,"width":10,"height":8,"need":3,"sources":[{"x":0,"y":6,"dir":0},{"x":9,"y":5,"dir":2}],"eyes":[{"id":"sun","x":9,"y":1},{"id":"moon","x":0,"y":3}],"mirrors":[{"id":"a","link":"low","face":1,"x":2,"y":6},{"id":"b","link":"top","face":1,"x":2,"y":1},{"id":"c","link":"low","face":1,"x":6,"y":5},{"id":"d","link":"turn","face":0,"x":6,"y":3}],"walls":[{"x":5,"y":2},{"x":4,"y":5},{"x":4,"y":6},{"x":4,"y":7},{"x":5,"y":6},{"x":1,"y":0},{"x":1,"y":1},{"x":0,"y":1},{"x":8,"y":3},{"x":8,"y":2}]}
 const shape={mirrors:'x y id face link',sources:'x y dir',eyes:'id x y',walls:'x y'}
 function valid(p){
   exactFields(p,'schema id rev width height need sources eyes mirrors walls','房间')
   for(let [key,s] of Object.entries(shape)){
     G.check(Array.isArray(p[key]),key+' 需要数组')
     p[key].forEach((item,i)=>exactFields(item,s,key+'['+i+']'))
   }
   return G.checkRoom(p)
 }
 function parse(s){return valid(plainTable(s))}
 function stringify(p){
   valid(p)
   let names=['schema','id','rev','width','height','need']
   let a=names.map(k=>'  "' + k + '": '+ JSON.stringify(p[k]))
   for(let k of Object.keys(shape))a.push('  "'+k+'": ['+(p[k].length?'\n    '+p[k].map(v=>JSON.stringify(v)).join(',\n    ')+'\n  ':'')+']')
   return '{\n'+a.join(',\n')+'\n}'
 }
 function solve(p){
  const t=G.compile(valid(p)),acts=[{id:'.',mask:0}],cache=new Map(),groups=new Set(),ways=new Map()
  const allFace=[],reachable=new Set(),lit=new Set()
  let any=0,parts=[],paths=0,steps=0,answer=null,turns=[],seenLoops=0
  for(let [i,q] of p.mirrors.entries()){
    if(groups.has(q.link))continue
    acts.push({id:q.id,mask:t.masks[i]});groups.add(q.link)
  }
  function trace(m){
    if(!cache.has(m))cache.set(m,G.trace(t,m,false))
    return cache.get(m)
  }
  const key=(m,n)=>n*1024+m,root=key(t.init,0)
  const Q=[{m:t.init,n:0,s:'',k:root}];ways.set(root,{d:0,num:1})
  for(let i=0;i<Q.length;i++){
    let {m,n,s,k}=Q[i]
    let b=trace(m)
    if(!reachable.has(m)){reachable.add(m);any|=b.lit;if(b.loops)seenLoops++;if(b.all)lit.add(m)}
    let from=ways.get(k)
    turns[s.length]=(turns[s.length]||0)+1
    for(let a of acts){
      steps++
      let next=m^a.mask,v=trace(next),u=v.all?n+1:0,str=s+a.id
      if(u===p.need){
        if(answer===null)answer=str
        if(str.length===answer.length)paths+=from.num
        continue
      }
      let to=key(next,u),prior=ways.get(to)
      if(!prior){
        ways.set(to,{d:str.length,num:from.num});Q.push({m:next,n:u,s:str,k:to})
      }else if(prior.d===str.length)prior.num+=from.num
    }
  }
  for(let m=0;m<(1<<p.mirrors.length);m++)if(trace(m).all)allFace.push(m)
  let missing=p.eyes.filter((_,i)=>!(any>>i&1)).map(q=>q.id)
  if(answer!==null){
    let z=G.run(p,answer)
    G.check(z.count===1&&z.events[z.events.length-1].raised,'最短解未通过实玩')
  }else if(allFace.length)parts.push('解开联动可用镜向 '+allFace.slice(0,6).join('、')+'。查同组两镜的相对朝向。')
  else if(missing.length)parts.push('无法点亮 '+missing.join('、')+'。先检查坐标、墙和方向。')
  else parts.push('分别能亮，但没有同亮镜向。先查分光目标与遮挡。')
  return {answer,paths,turns,groups:groups.size,states:Q.length,steps,seenLoops,missing,lit:[...lit],allFace,reachable:[...reachable],note:parts.join(' ')}
 }
 function accept(p){
   let s=solve(p)
   G.check(s.answer!==null,'禁止交付。'+s.note)
   return {json:stringify(p),result:s,witness:G.save(G.run(p,s.answer))}
 }
 function old(p,cmd){
   let z=G.run(p,cmd),n=0,open=0
   return z.events.map(v=>{n=v.mask===0?Math.min(n+1,3):0;return {c:v.c,m:v.mask,left:n,right:v.n,match:n===v.n}})
 }
 return {rooms,bad,valid,parse,stringify,solve,accept,old,shape}
})()
if(typeof module!=='undefined')module.exports={MoonGate,MoonWorkshop,plainTable,exactFields}
