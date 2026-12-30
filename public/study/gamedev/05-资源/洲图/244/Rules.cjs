const SedgeBend=(()=>{
 const w=65,h=49,n=w*h,unit=8,cl=(a,m=0,M=1)=>Math.max(m,Math.min(a,M)),x=i=>i%w,y=i=>Math.floor(i/w),id=(x,y)=>x+y*w
 const ok=(a,b)=>a>=0&&b>=0&&a<w&&b<h,inside=i=>Number.isInteger(i)&&i>=0&&i<n
 const pos=i=>[x(i)*unit,y(i)*unit],xy=i=>[x(i),y(i)],delta=(a,b)=>Math.hypot(x(a)-x(b),y(a)-y(b)),check=(b,m)=>{if(!b)throw Error(m)}
 const f=Math.sin,c=Math.cos,gauss=(x,y,u,v,p,q)=>Math.exp(-(((x-u)/p)**2+((y-v)/q)**2))
 const stream=y=>31.6+3.7*f(y*.202-1.3)+1.42*c(.318*y-.281)
 const width=y=>1.38+2.36*cl((20-y)/16)+.39*f(y*.36)
 const cells=Array.from({length:n},(_,i)=>i)
 function level(a,b){
    let d=Math.abs(a-stream(b))-width(b)
    let low=d<0?-1.6+1.07*cl(1+d/1.5):Math.min(3.15,.15+1.06*d)
    let marsh=gauss(a,b,28,9,11.4,6.7)+1.2*gauss(a,b,36,22,6.2,4.5)
    let s=.22*f(a*.73+b*.32)+.21*c(a*.3-b*.734)+.092*f(a*2.1+b*.58)
    let ground=low+(s+.021*b-1.62*marsh)*cl(d/1.8)
    let hills=37*gauss(a,b,11,38,6.4,7.6)+21*gauss(a,b,6,18,5.1,6.9)+43*gauss(a,b,47,31,6.5,6.9)+23*gauss(a,b,62,26,5,13)+19*gauss(a,b,57,46,12,5.8)
    let coast=(b-3.3-.68*f(a*.28))*1.14+.2*s
    return Math.round(100*Math.min(ground+hills*cl((d-1.3)/2.6),coast))/100
 }
 const grid=cells.map(i=>level(x(i),y(i)))
 const salt=i=>{let a=x(i),b=y(i);return grid[i]>0&&grid[i]<2.88&&b>4&&b<17&&a>=21&&a<=43}
 const zone=i=>grid[i]<0?'常水':salt(i)?'护滩':grid[i]<2.1?'湿岸':grid[i]>=23?'岩顶':grid[i]>8?'山林':'台地'
 const hubs={A:['渡纸埠',16,10],B:['西抄坊',19,26],C:['东学宫',50,16],D:['采竹坡',21,38],E:['茶坞',54,38],F:['灰仓',43,8],G:['观鹭棚',24,14]}
 const points=Object.fromEntries(Object.entries(hubs).map(([k,[label,a,b]])=>[k,{label,i:id(a,b)}]))
 const bridges=[
   ['南','芦脚排',11,6,1.62,2],
   ['中','库门桥',21,5,2.56,4],
   ['北','石弓桥',34,5,3.91,5],
   ['上','竹索桥',42,5,3.73,2]
 ].map(([sig,name,j,r,deck,cost],k)=>{
    const a=Math.round(stream(j))
    return {sig,name,j,r,deck,cost,k,bit:1<<k,a,left:id(a-r,j),right:id(a+r,j)}
 })
 const modes=[{name:'快步',v:3.2,slope:.63,up:.19,down:.06},{name:'挑担',v:2,slope:.31,up:.42,down:.11},{name:'推车',v:3.6,slope:.18,up:.53,down:.2}]
 const tide=[0,1.88]
 function grade(i){return Math.hypot((grid[id(cl(x(i)+1,0,w-1),y(i))]-grid[id(cl(x(i)-1,0,w-1),y(i))])/16,(grid[id(x(i),cl(y(i)+1,0,h-1))]-grid[id(x(i),cl(y(i)-1,0,h-1))])/16)}
 function open(q,b){return !!(q.mask&b.bit)&&b.deck>tide[q.high]&&(b.k!==3||q.kind!==2)}
 function site(i){
   let dist=Math.abs(x(i)-stream(y(i)))-width(y(i)),flood=grid[i]<=tide[1]
   let reasons=[]
   if(flood)reasons.push('高潮淹脚')
   if(salt(i))reasons.push('护滩')
   if(grade(i)>.19)reasons.push('基底坡大')
   if(bridges.some(b=>b.j===y(i)&&Math.abs(b.a-x(i))<=b.r))reasons.push('占过桥廊')
   return {i,level:grid[i],land:zone(i),grade:grade(i),riverGap:Math.max(0,dist)*unit,reasons,build:!reasons.length}
 }
 function field(opts={}){
   let q={mask:6,high:0,kind:0,avoid:0,...opts}
   check(Number.isInteger(q.mask)&&q.mask>=0&&q.mask<16&&[0,1].includes(q.high)&&modes[q.kind]&&Number.isInteger(q.kind)&&[0,1,2].includes(q.avoid),'交通方案无效')
   const surface=grid.slice(),deck=new Int8Array(n).fill(-1),span=new Int8Array(n).fill(-1)
   let cost=0
   for(let b of bridges)if(q.mask&b.bit){
     cost+=b.cost
     for(let i=b.left+1;i<b.right;i++){
       span[i]=b.k
       if(open(q,b)){deck[i]=b.k;surface[i]=b.deck}
     }
   }
   let walk=i=>inside(i)&&surface[i]>tide[q.high]&&(span[i]<0||deck[i]>=0)&&(q.avoid!==2||!salt(i))
   let m=modes[q.kind],steps=Array.from({length:n},()=>[])
   function gradeOk(i,j,len=unit){
      return walk(j)&&Math.abs(surface[i]-surface[j])<=m.slope*len+1e-6
   }
   for(let i=0;i<n;i++)if(walk(i)){
     let a=x(i),b=y(i)
     for(let dx of [1,0,-1])for(let dy of [0,1,-1]){
        if(!(dx||dy)||!ok(a+dx,b+dy))continue
        let to=id(a+dx,b+dy),len=dx&&dy?unit*Math.SQRT2:unit
        if(!gradeOk(i,to,len))continue
        if((deck[i]>=0||deck[to]>=0)&&dy)continue
        if(dx&&dy){
          let sideX=i+dx,sideY=i+dy*w
          if(deck[sideX]>=0||deck[sideY]>=0||!gradeOk(i,sideX)||!gradeOk(i,sideY)||!gradeOk(to,sideX)||!gradeOk(to,sideY))continue
        }
        let dh=surface[to]-surface[i],base=Math.hypot(len,dh)/m.v
        let fragile=(salt(i)?len*.5:0)+(salt(to)?len*.5:0)
        let time=base+(dh>0?dh*m.up:-dh*m.down)+(zone(to)==='湿岸'&&deck[to]<0?.64:0)
        const value=time+(q.avoid===1?fragile*2:0)
        steps[i].push({to,value,time,fragile,dh,len})
     }
   }
   return {q,deck,span,cost,surface,walk,m,steps}
 }
 function from(a,start){
   const dist=new Float64Array(n).fill(Infinity),prev=new Int32Array(n).fill(-1),list=[]
   if(!a.walk(start))return {dist,prev,start}
   const push=p=>{let i=list.length;list.push(p);while(i){let j=(i-1)>>1;if(list[j][0]<=p[0])break;list[i]=list[j];i=j}list[i]=p}
   function pop(){
      const root=list[0],last=list.pop()
      if(list.length){
        let i=0
        while(2*i+1<list.length){let b=2*i+1;if(b+1<list.length&&list[b+1][0]<list[b][0])b++
          if(list[b][0]>=last[0])break;list[i]=list[b];i=b}
        list[i]=last
      }
      return root
   }
   dist[start]=0;push([0,start])
   while(list.length){
      let [v,i]=pop()
      if(v>dist[i])continue
      for(let e of a.steps[i]){
         let d=v+e.value
         if(d<dist[e.to]-1e-9){dist[e.to]=d;prev[e.to]=i;push([d,e.to])}
      }
   }
   return {dist,prev,start}
 }
 function trace(tree,end){
   if(!Number.isFinite(tree.dist[end]))return []
   let out=[end]
   while(out.at(-1)!==tree.start){let k=tree.prev[out.at(-1)];if(k<0||out.length>n)throw Error('前驱表不完整');out.push(k)}
   return out.reverse()
 }
 function stats(a,path){
   if(!path.length)return null
   check(a.walk(path[0]),'起点不通')
   let time=0,len=0,up=0,down=0,fragile=0,value=0,uses=new Set(),schedule=[0]
   for(let k=1;k<path.length;k++){
     let i=path[k-1],j=path[k],e=a.steps[i].find(v=>v.to===j)
     check(e,'这一步不可通行 '+i+' 到 '+j)
     time+=e.time;len+=e.len;up+=Math.max(e.dh,0);down+=Math.max(-e.dh,0);fragile+=e.fragile;value+=e.value;schedule.push(time)
     if(a.deck[j]>=0)uses.add(a.deck[j])
   }
   return {time,len,up,down,fragile,value,uses:[...uses],schedule,path}
 }
 function route(a,u,v){
    let b=typeof u==='number'?from(a,u):u
    return stats(a,trace(b,v))
 }
 const ptr=k=>points[k].i
 const byName=(a,u,v)=>route(a,ptr(u),ptr(v))
 return {w,h,n,unit,x,y,xy,pos,id,inside,ok,grid,level,width,stream,hubs,points,site,ptr,cells,open,salt,zone,grade,bridges,tide,modes,field,trace,route,from,stats,byName,cl,delta,check}
})()
if(typeof module!=='undefined')module.exports=SedgeBend
const DockDay=(()=>{
 const T=SedgeBend,check=T.check,routes=new Map(),tables=new Map()
 const loc={...T.points,H:{i:T.id(40,21),label:'白浆塔'}}
 const at=k=>loc[k].i,name=k=>loc[k].label
 const c=['#594135','#a8312b','#235c77','#17735b'],people=['余伯','柳青','阿虹','陶九'],bases=['A','D','E','G']
 const groups=['纸行','茶户'],policies=['先到先走','先发纸船','先发茶船','停航养滩']
 const seal=n=>n>0?6:n<0?30:12
 const close=352,size=720,days=3,total=size*days
 const appointment=[[0,'A'],[30,'B'],[117,'D'],[370,'B'],[490,'A']]
 const patrol=[[0,'G'],[68,'A'],[160,'G'],[423,'B'],[520,'G']]
 const def=()=>({format:'bell-day/1',plan:[{call:186,rain:1,rule:2},{call:186,rain:0,rule:2},{call:186,rain:1,rule:0}]})
 function read(q){
   check(q&&q.format==='bell-day/1'&&Array.isArray(q.plan)&&q.plan.length===days,'需要三天的排班')
   for(let v of q.plan)check(v&&[0,1].includes(v.rain)&&Number.isInteger(v.call)&&v.call>=-1&&v.call<720&&[0,1,2,3].includes(v.rule),'检查敲钟、风雨和优先规则')
   return {format:'bell-day/1',plan:q.plan.map(({call,rain,rule})=>({call,rain,rule}))}
 }
 function table(closed){
    let k=+!!closed
    if(!tables.has(k))tables.set(k,T.field({mask:k?2:10,high:1,kind:0}))
    return tables.get(k)
 }
 function journey(from,dest,closed){
   let a=table(closed),key=from+':'+dest+':'+Number(closed)
   if(!routes.has(key)){
      let road=T.route(a,from,at(dest))
      check(road,'找不到到 '+dest+' 的路')
      routes.set(key,road)
   }
   return routes.get(key)
 }
 function initial(q=def()){
    return {q:read(q),now:-1,stock:[2,2],sold:[0,0],trust:[0,0],reeds:4,gulls:3,log:[],outcomes:[],actors:bases.map((k,id)=>({id,i:at(k),target:k,e:null,road:[],cargo:false,stage:'家中',wait:-1,ready:-1,redirect:false}))}
 }
 const date=t=>Math.floor(t/size)
 function fmt(t){
   let v=t%size
   return t<0?'—':String(6+Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0')
 }
 function write(z,k,msg){
   z.log.push({t:z.now,id:k,msg})
 }
 function request(z,g,target,tag){
   if(g.e){g.todo={target,tag};return}
   if(g.target===target&&g.stage===tag&&g.road.length)return
   let r=journey(g.i,target,z.storm)
   g.target=target;g.road=r.path.slice(1);g.stage=tag;g.redirect=false;g.todo=null
   if(r.path.length>1){
     let how=r.uses.includes(1)?' · 经库门桥':r.uses.includes(3)?' · 经竹索桥':''
     write(z,g.id,tag+' → '+name(target)+how)
   }
 }
 function arrive(z,g,t){
   if(g.e&&g.e.end===t){
     g.i=g.e.to;g.e=null
   }
 }
 function replan(z,g,t){
    if(g.e)return
    if(g.todo){let {target,tag}=g.todo;request(z,g,target,tag)}
    if(!g.redirect||table(0).deck[g.i]===3)return
    g.redirect=false
    if(!g.road.length)return
    let a=journey(g.i,g.target,z.storm)
    if(a.path.slice(1).join()!==g.road.join()){
      let why=a.uses.includes(1)?'绕库门桥':a.uses.includes(3)?'改竹索桥':'转岸路'
      if(a.uses.length||g.road.some(i=>table(0).deck[i]===3))write(z,g.id,'重排 · '+why)
      g.road=a.path.slice(1)
    }
 }
 function walk(z,g,t){
    if(g.e||!g.road.length)return
    let to=g.road.shift(),deck=table(false).deck
    check(!z.storm||deck[g.i]===3||deck[to]!==3,'封桥时进入竹索桥')
    let e=table(false).steps[g.i].find(v=>v.to===to)
    check(!!e,'不存在的路段')
    if(deck[g.i]!==3&&deck[to]===3)write(z,g.id,'上竹索桥')
    g.e={to,start:t,end:t+Math.ceil(e.time)}
 }
 function start(z,d){
    z.storm=false;z.high=false;z.called=false;z.open=-1;z.closed=false;z.census=false;z.who=-1
    for(let g of z.actors){
       check(g.i===at(bases[g.id])&&!g.e&&!g.cargo,'收工点不符 '+g.id)
       g.target=bases[g.id];g.stage='家中';g.ready=-1;g.wait=-1;g.road=[];g.redirect=false;g.todo=null
    }
    write(z,-1,'开市 · 库存 '+z.stock.join(' / ')+' · 芦丛 '+z.reeds+' · 鹭 '+z.gulls)
 }
 function weather(z,t,p){
    let gust=!!p.rain&&t>=120&&t<263
    if(gust!==z.storm){
      z.storm=gust
      write(z,-1,gust?'风起 · 竹索桥禁入':'风止 · 竹索桥复开')
      for(let g of z.actors)if(g.e||g.road.length){
        g.redirect=true
        if(gust&&(table(0).deck[g.i]===3||table(0).deck[g.e?.to]===3))write(z,g.id,'已经上桥 · 保留过桥方向')
      }
    }
    z.high=t>=240&&t<444
    if(t===240||t===444)write(z,-1,z.high?'涨潮 · 观察滩鸟':'退潮 · 统计芦丛')
 }
 function keeper(z,g,t,p){
    if(t===p.call){
      if(t>close-12)write(z,0,'收船前不足十二分钟 · 今日不再出勤')
      else if(p.rule===3)write(z,0,'养滩公告已挂 · 钟响仅作报时')
      else{
         z.called=true
         write(z,0,'收到塔铃 · 放下本班差事')
         request(z,g,'H','应钟')
      }
    }
    if(z.called&&!z.closed){
       if(!g.e&&g.i===at('H')&&z.open===-1){
         z.open=t+12
         write(z,0,'抵塔 · 解锁需十二分钟')
       }
       if(z.open===t){write(z,0,'验印台可用');g.stage='候船'}
       return
    }
    let k=appointment.filter(a=>t>=a[0]).at(-1)[1]
    if(!g.todo&&g.target!==k)request(z,g,k,'巡班')
    if(!g.e&&g.i===at(k))g.stage='当班'
 }
 function carrier(z,g,t){
    let j=g.id-1,base=bases[g.id],dest=j?'D':'E'
    if(t===[80,112][j]){
       if(!z.stock[j]){g.stage='无货';write(z,g.id,'村仓空了 · 留村');return}
       z.stock[j]--;g.cargo=true
       request(z,g,dest,'带货验签')
    }
    if(z.closed){
       if(!g.todo&&g.target!==base)request(z,g,base,'回村')
       if(!g.e&&g.i===at(base)){
          if(g.cargo){z.stock[j]++;g.cargo=false;write(z,g.id,'未售货物放回村仓')}
          g.stage='收工'
       }
       return
    }
    if(!g.cargo||g.e||g.todo||g.road.length)return
    if(g.i===at(dest)){
       if(g.wait===-1){let duration=seal(z.trust[j]);g.wait=t+duration;g.stage='验签';write(z,g.id,'到'+name(dest)+' · 验签 '+duration+' 分钟')}
       if(t===g.wait)request(z,g,'H','赶船')
    }else if(g.i===at('H')&&g.ready===-1){
       g.ready=t;g.stage='候船';write(z,g.id,'货到塔下')
    }
 }
 function ranger(z,g,t){
   let k=patrol.filter(a=>t>=a[0]).at(-1)[1]
   if(g.target!==k&&!g.todo)request(z,g,k,'巡滩')
   if(!g.e&&g.i===at(k))g.stage=k==='G'?'看鹭':'问水'
   if(t===240){
       z.census=!g.e&&g.i===at('G')
       write(z,g.id,z.census?'目测 '+z.gulls+' 只白鹭':'未到鹭棚 · 缺一次观测')
   }
 }


 function settle(z,t,p){
    let queue=z.actors.slice(1,3).filter(v=>v.cargo&&v.ready!==-1&&!v.e&&v.i===at('H'))
    queue.sort((a,b)=>Number(p.rule===b.id)-Number(p.rule===a.id)||a.ready-b.ready||a.id-b.id)
    let here=z.actors[0].i===at('H')&&!z.actors[0].e
    let why=p.rule===3?'养滩停航':!z.called?'未接钟':!here||z.open===-1||z.open>t?'验印未开':z.reeds<2?'芦丛不足':!queue.length?'无人赶上':''
    let j=why?-1:queue[0].id-1
    z.closed=true;z.who=j
    if(j>=0){
       z.reeds-=2;z.trust[j]++;z.sold[j]++;z.actors[j+1].cargo=false
       write(z,j+1,'装船 · '+groups[j]+'信用 +1，芦丛 −2')
    }else write(z,-1,'空船 · '+why)
    if(p.rule!==3)for(let g of queue)if(g.id-1!==j){
       z.trust[g.id-1]--;write(z,g.id,'已到却落选 · 信用 −1')
    }
    z.outcomes.push({day:date(z.now)+1,open:z.open,ready:z.actors.slice(1,3).map(g=>g.ready),queue:queue.map(g=>g.id),who:j,why})
 }
 function dusk(z,t){
    if(t===444){
      let left=z.reeds,d=z.who>=0?1:2
      z.reeds=Math.min(6,z.reeds+d)
      z.gulls=T.cl(z.gulls+(left<2?-1:left>=4?1:0),0,5)
      write(z,3,'芦丛 '+left+' → '+z.reeds+' · 傍晚白鹭 '+z.gulls)
    }
    if(t===size-1){
       let o=z.outcomes.at(-1);o.stock=z.stock.slice();o.sold=z.sold.slice();o.trust=z.trust.slice();o.reeds=z.reeds;o.gulls=z.gulls
       write(z,-1,'收市 · '+z.trust.map((n,j)=>groups[j]+(n>0?'挂彩':n<0?'收摊':'照常')).join('，'))
    }
 }
 function step(z){
   check(z.now+1<total,'三天走完了')
   let k=++z.now,d=date(k),t=k%size,p=z.q.plan[d]
   if(!t)start(z,d)
   for(let g of z.actors)arrive(z,g,t)
   weather(z,t,p)
   for(let g of z.actors)replan(z,g,t)
   keeper(z,z.actors[0],t,p)
   for(let g of z.actors.slice(1,3))carrier(z,g,t)
   ranger(z,z.actors[3],t)
   if(t===close)settle(z,t,p)
   dusk(z,t)
   for(let g of z.actors)walk(z,g,t)
   return z
 }
 function pos(g,t){
   let [x,y]=T.xy(g.i),q=g.e
   if(!q)return [x,y]
   let w=T.cl((t-q.start)/(q.end-q.start))
   return [x+(T.x(q.to)-x)*w,y+(T.y(q.to)-y)*w]
 }
 function frame(z){
   return {now:z.now,storm:z.storm,high:z.high,called:z.called,open:z.open,closed:z.closed,who:z.who,count:z.log.length,stock:z.stock.slice(),sold:z.sold.slice(),trust:z.trust.slice(),reeds:z.reeds,gulls:z.gulls,actors:z.actors.map(g=>({...g,road:undefined,xy:pos(g,z.now%size)}))}
 }
 function run(q=def(),frames=true){
   let z=initial(q),list=[]
   while(z.now+1<total){step(z);if(frames)list.push(frame(z))}
   return {q:z.q,log:z.log,outcomes:z.outcomes,list,z}
 }
 function checkWorld(z){
   for(let j=0;j<2;j++)check(z.stock[j]>=0&&z.stock[j]+z.sold[j]+Number(z.actors[1+j].cargo)===2,'物资未守恒')
   for(let g of z.actors)if(g.e)check(g.e.end>z.now%size&&g.e.start<=z.now%size&&T.delta(g.i,g.e.to)<=1.415,'跳跃')
   check(z.reeds>=0&&z.reeds<=6&&z.gulls>=0&&z.gulls<=5,'湿地越界')
 }
 return {seal,T,table,journey,at,loc,name,groups,policies,c,people,bases,size,close,days,total,appointment,patrol,def,read,initial,step,frame,run,fmt,date,pos,checkWorld}
})()
if(typeof module!=='undefined')module.exports={DockDay,SedgeBend}
