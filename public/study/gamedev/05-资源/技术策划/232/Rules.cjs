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
