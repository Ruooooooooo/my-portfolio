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
const ReedStops=(()=>{
 const T=SedgeBend,check=T.check,colors=['#b04126','#d98225','#285667','#416d53']
 const roles=['手作','歇脚','见闻','登临']
 const kinds=['铜钱','行粮','纸样']
 const paths=['ACF','ABCF','ABDECF']
 const catalog=[
   ['渔箔棚',16,14,1,5,1,2,0,4,'一蓬晒干的草帘','避开湿风，把袋底的糯米饼烘热。'],
   ['白榆坎',20,20,2,6,0,0,1,9,'树枝上晾着一截白绳','染坊的结绳记下了上回涨水的高度。'],
   ['刻印摊',22,25,0,8,5,0,0,5,'一排细木牌反着写字','认一枚反字，换得把印版送回西岸的脚钱。'],
   ['旧纤碑',28,21,2,6,1,0,1,6,'绳痕磨亮的青石','两行名字，一个守桥，另一个守着已经不在的渡口。'],
   ['白浆塔',40,21,3,10,0,0,2,15,'河桥尽头的白塔','向西看完整条旧纤路，抄下两种护绳花纹。'],
   ['斜帘铺',46,16,0,8,7,0,0,6,'成排斜挂的竹帘','替掌柜收下一架纸帘，领一笔工钱。'],
   ['灰船灶',45,11,1,4,1,2,0,5,'白烟贴着船棚爬','交给炉边的人一角碎饼，得到刚蒸好的两份。'],
   ['新笋垛',21,33,0,8,5,1,0,6,'山脚堆着青竹','把最下面三根竹梢从湿草里抽出来。'],
   ['迎风台',26,42,3,10,0,0,2,14,'北坡上一根长长的旗杆','铺开纸，按下两张风向不同的墨印。'],
   ['石鼓',42,43,2,7,0,1,1,7,'站在石鼓上的铜鹭','鹭的喙偏向一条废路，那里有给后来人留的行粮。'],
   ['灯茶寮',52,39,1,6,1,3,0,7,'风里一串杯盖','主人留了一壶热茶，足够走下长坡。'],
   ['空架寺',54,28,3,9,2,0,1,13,'山壁上露出没有钟的架子','把手伸进塔眼，里面只有一张按过指印的纸。']
 ].map(([label,x,y,role,dwell,coin,food,paper,height,shape,line],i)=>({id:i,label,x,y,role,dwell,reward:[coin,food,paper],height,shape,line}))
 const where=()=>catalog.map(p=>T.id(p.x,p.y))
 const layouts=[
    where(),[[17,14],[18,15],[19,17],[19,19],[18,21],[19,24],[21,25],[22,26],[23,24],[24,25],[25,25],[25,23]].map(p=>T.id(...p)),where()
 ]
 layouts[2][5]=T.id(51,22)
 layouts.push(where());layouts[3][3]=T.id(32,20)
 const tags=['两岸分散','挤在作坊','移斜帘铺','桥下碑']
 const copy=v=>JSON.parse(JSON.stringify(v))
 function make(k=0){return {format:'sedge-stops/1',positions:layouts[k].slice(),prizes:catalog.map(p=>p.reward.slice())}}
 function verify(v){
   check(v&&v.format==='sedge-stops/1'&&Array.isArray(v.positions)&&v.positions.length===catalog.length&&new Set(v.positions).size===catalog.length,'检查点数、重叠或版本')
   check(Array.isArray(v.prizes)&&v.prizes.length===catalog.length&&v.prizes.every(t=>Array.isArray(t)&&t.length===3&&t.every(n=>Number.isInteger(n)&&n>=0&&n<=12)),'奖励需三项，每项 0 至 12')
   let base=Object.values(T.points).map(o=>o.i)
   for(let i of v.positions){
     check(T.inside(i)&&!base.includes(i),'不能和已有地名重叠或移到图外')
     check(!T.bridges.some(b=>b.j===T.y(i)&&T.x(i)>=T.x(b.left)&&T.x(i)<=T.x(b.right)),'不能摆在桥廊')
     check(T.grid[i]>0&&!T.salt(i),'点位要离开常水与护滩')
   }
   return v
 }
 function install(v,high=0,mask=10){
   verify(v)
   const a=T.field({mask,kind:0,high,avoid:0})
   const back={walk:a.walk,steps:Array.from({length:T.n},()=>[])}
   for(let i=0;i<T.n;i++)for(let e of a.steps[i])back.steps[e.to].push({to:i,value:e.value})
   const points=catalog.map((p,k)=>{
     let i=v.positions[k],inbound=T.from(back,i),outbound=T.from(a,i)
     return {...p,i,inbound,outbound,reward:v.prizes[k]}
   })
   return {a,points,v}
 }
 function trip(a,way){
   let path=[T.ptr(way[0])]
   for(let k=1;k<way.length;k++){
      let r=T.route(a,path.at(-1),T.ptr(way[k]))
      check(r,'路段不通 '+way[k-1]+way[k])
      path.push(...r.path.slice(1))
   }
   return T.stats(a,path)
 }
 function offer(p,i){return p.inbound.dist[i]+p.outbound.dist[i]+p.dwell}
 function walk(p,i){
   let to=T.trace(p.inbound,i).reverse(),back=T.trace(p.outbound,i)
   return {to,back}
 }
 function measure(w,way='ABCF',window=24){
   let {a,points}=w,base=trip(a,way)
   let list=points.map(p=>{
     let costs=base.path.map(i=>offer(p,i)),cheap=Math.min(...costs),j=costs.indexOf(cheap),mins=base.path.map(i=>T.delta(i,p.i)*T.unit)
     let spans=[]
     for(let [k,c] of costs.entries())if(c<=window){
       if(!k||costs[k-1]>window)spans.push([k,k])
       else spans.at(-1)[1]=k
     }
     return {costs,cheap,j,mins,nearest:Math.min(...mins),spans,p}
   })
   let available=base.path.map((_,k)=>list.filter(r=>r.costs[k]<=window).map(v=>v.p.id))
   let moments=[0,...available.map((v,i)=>v.length?i:-1).filter(i=>i>=0),base.path.length-1]
   let gap={a:0,b:0,dt:0}
   for(let i=1;i<moments.length;i++){
     let start=moments[i-1],end=moments[i],dt=base.schedule[end]-base.schedule[start]
     if(dt>gap.dt)gap={a:start,b:end,dt}
   }
   let active=list.filter(v=>v.cheap<=window)
   let loot=kinds.map((_,j)=>active.reduce((s,v)=>s+v.p.reward[j],0))
   return {a,base,list,available,gap,active,loot,way,window}
 }
 function best(r,budget,k){
   check(Number.isFinite(budget)&&budget>=0&&kinds[k],'上限或奖励类型不符')
   let top={value:0,seconds:0,choices:[]}
   for(let mask=1;mask<1<<r.active.length;mask++){
     let choices=[],value=0,seconds=0
     for(let [j,v] of r.active.entries())if(mask&1<<j){
       seconds+=v.cheap;choices.push(v);value+=v.p.reward[k]
     }
     if(seconds<=budget&&(value>top.value||value===top.value&&seconds<top.seconds))top={value,seconds,choices}
   }
   top.choices.sort((a,b)=>a.j-b.j)
   return top
 }
 function play(r,record=[],limit=60){
   let k=0,bag=[0,0,0],time=0,taken=new Set(),log=[]
   for(let key of record){
     if(key===-1){
       check(k<r.base.path.length-1,'已到终点');k++;continue
     }
     check(Number.isInteger(key)&&r.available[k].includes(key),'这里绕过去太远')
     check(!taken.has(key),'本趟已收过')
     let p=r.list[key],cost=p.costs[k];check(cost+time<=limit+1e-7,'额外时间不够')
     taken.add(key);time+=cost;bag=bag.map((b,j)=>b+p.p.reward[j])
     log.push({k,key,elapsed:r.base.schedule[k]+time,cost})
   }
   return {k,bag,time,elapsed:r.base.schedule[k]+time,taken,log,record,limit}
 }
 function realise(r,plan,budget){
   let k=0,a=[]
   for(let m of plan.choices){while(k<m.j){a.push(-1);k++}a.push(m.p.id)}
   while(k++<r.base.path.length-1)a.push(-1)
   return play(r,a,budget)
 }
 return {catalog,colors,roles,kinds,paths,where,make,copy,tags,layouts,verify,install,measure,best,offer,walk,trip,play,realise}
})()
if(typeof module!=='undefined')module.exports={SedgeBend,ReedStops}
const StopBook=(()=>{
 const U=ReedStops,T=SedgeBend
 function save(layout,way,high,win,cap,seq){
   return {format:'stop-trip/1',layout,way,high,win,cap,seq:seq.slice()}
 }
 function validate(v){
   T.check(v&&v.format==='stop-trip/1'&&U.paths.includes(v.way)&&[0,1].includes(v.high)&&Number.isInteger(v.win)&&v.win>=8&&v.win<=60&&Number.isInteger(v.cap)&&v.cap%5===0&&v.cap>=10&&v.cap<=120&&Array.isArray(v.seq)&&v.seq.length<500,'试走记录尺寸或版本不符')
   let world=U.install(v.layout,v.high),r=U.measure(world,v.way,v.win)
   let z=U.play(r,v.seq,v.cap)
   return {world,r,z}
 }
 return {validate,save}
})()
if(typeof module!=='undefined')module.exports={SedgeBend,ReedStops,StopBook}
