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
const Quay=(()=>{
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k)
 const dot=(a,b)=>a.reduce((t,v,i)=>t+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const norm=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,t)=>add(mul(a,1-t),mul(b,t))
 const up=[0,1,0],tau=Math.PI*2
 const boards=['#916039','#996842','#805233','#946743','#825737','#a07046']
 const wood='#703f29',umber='#452a20',indigo='#284051',tile='#374653',brick='#956041',cream='#e6d5a9',linen='#ead4a7',lacquer='#be4526',stone='#978876',rope='#c89a5e',moss='#6b7949'
 const tint=['#607a82','#b68648','#cc6443','#279080','#434952','#953b26','#8da69d','#bbd582']
 const defaults={stage:3,fix:true,block:false,docked:false,open:true,simple:true}
 function make(opts={}){
  const state={stage:2,simple:false,marks:1,tide:0,...opts}
  let seed=973
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  let items=[],bounds=[],item
  function group(name,layer){item={name,layer,faces:[]};items.push(item)}
  function tri(a,b,c,color,flag=0,dir){
   let n=cross(sub(b,a),sub(c,a))
   if(Math.hypot(...n)<1e-7)return
   if(dir&&dot(n,dir)<0){let tmp=b;b=c;c=tmp}
   item.faces.push([...a,...b,...c,color,flag])
  }
  function quad(a,b,c,d,color,flag=0,dir){tri(a,b,c,color,flag,dir);tri(a,c,d,color,flag,dir)}
  function prism(p,U,V,W,col,flag=0){
   let v=[]
   for(let i=0;i<8;i++)v.push(add(p,add(mul(U,i&1?1:-1),add(mul(V,i&2?1:-1),mul(W,i&4?1:-1)))))
   for(let [a,b,c,d] of [[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4],[0,2,3,1],[4,5,7,6]]){
    quad(v[a],v[b],v[c],v[d],col,flag,sub(v[a],p))
   }
  }
  function box(x,y,z,w,h,d,col,flag=0,ang=0){
   let c=Math.cos(ang),s=Math.sin(ang)
   prism([x,y,z],[c*w*.5,0,s*w*.5],[0,h*.5,0],[-s*d*.5,0,c*d*.5],col,flag)
  }
  function beam(a,b,w,h,col,flag=0){
   let axis=norm(sub(b,a)),v=norm(cross(Math.abs(axis[1])<.95?up:[1,0,0],axis)),y=cross(axis,v)
   prism(mix(a,b,.5),mul(v,w/2),mul(y,h/2),mul(sub(b,a),.5),col,flag)
  }
  function cyl(a,b,r,col,N=8,flag=0,rt=r){
   let k=norm(sub(b,a)),i=norm(cross(Math.abs(k[1])<.9?up:[1,0,0],k)),j=cross(k,i)
   function point(t){return add(mul(i,Math.cos(t)),mul(j,Math.sin(t)))}
   for(let l=0;l<N;l++){
    let u=point(l*tau/N),v=point((l+1)*tau/N),A=add(a,mul(u,r)),B=add(a,mul(v,r)),C=add(b,mul(v,rt)),D=add(b,mul(u,rt))
    quad(A,B,C,D,col,flag,u);tri(A,B,a,col,flag,mul(k,-1));tri(C,D,b,col,flag,k)
   }
  }
  function post(x,z,lo,hi,r,col=wood,n=8){cyl([x,lo,z],[x,hi,z],r,col,n)}
  function ring(x,y,z,r,w,col,n=16,axis=0){
   let fn=t=>{let a=Math.cos(t)*r,b=Math.sin(t)*r;return axis===0?[x,y+a,z+b]:axis===1?[x+a,y,z+b]:[x+a,y+b,z]}
   for(let i=0;i<n;i++)beam(fn(i*tau/n),fn((i+1)*tau/n),w,w,col)
  }
  function roof(x,y,z,hw,hd,rise,peak,axis=0,col=tile,ends=true){
   const P=(a,b,c)=>axis?[x+c,y+b,z+a]:[x+a,y+b,z+c]
   if(state.simple&&item.name==='Opposite_Village'){
    for(let k of [-1,1]){
     let a=P(-hw,.07,k*hd),b=P(hw,.07,k*hd),c=P(peak,rise,0),d=P(-peak,rise,0)
     quad(a,b,c,d,col,0,up)
     tri(P(k*hw,.07,-hd),P(k*hw,.07,hd),P(k*peak,rise,0),tile,0,up)
    }
    return
   }
   const cold=state.stage===0?'#879695':col
   for(let sign of [-1,1]){
    let at=(u,t)=>P(u*(peak+(hw-peak)*t),rise*((1-t)**1.45)+Math.pow(Math.abs(u),4)*t*t*.36,t*hd*sign)
    for(let i=0;i<8;i++)for(let j=0;j<3;j++){
     let a=i*.25-1,b=a+.25,l=j/3,h=l+1/3
     quad(at(a,l),at(b,l),at(b,h),at(a,h),cold,0,up)
     if(j===2)beam(at(a,h),at(b,h),.115,.14,umber)
     if(state.stage>=2){
      for(let q of [a,(a+b)/2])beam(at(q,l),at(q,h),.043,.05,indigo)
     }
    }
    for(let k of [-1,1])for(let j=0;j<3;j++)beam(at(k,j/3),at(k,(j+1)/3),.11,.11,indigo)
   }
   if(ends)for(let side of [-1,1]){
    let pt=(t,u)=>P(side*(peak+(hw-peak)*t),rise*((1-t)**1.45)+Math.pow(Math.abs(u),4)*t*t*.36,t*hd*u)
    for(let m=0;m<3;m++)for(let k=-3;k<3;k++){
     let A=pt(m/3,k/3),B=pt((m+1)/3,k/3),C=pt((m+1)/3,(k+1)/3),D=pt(m/3,(k+1)/3)
     quad(A,B,C,D,cold,0,up)
     if(m===2)beam(B,C,.11,.13,umber)
     if(k&&state.stage>=2)beam(A,B,.042,.046,indigo)
    }
   }
   beam(P(-peak-.12,rise+.03,0),P(peak+.12,rise+.03,0),.18,.17,indigo)
   if(state.stage>0)for(let k of [-1,1])beam(P(k*peak,rise+.04,0),P(k*(peak+.29),rise+.21,0),.105,.14,indigo)
  }
  function rail(a,b){
   let n=Math.ceil(Math.hypot(...sub(b,a))/1.55)
   for(let i=0;i<=n;i++){
    let p=mix(a,b,i/n);post(p[0],p[2],p[1]-.1,p[1]+.94,.067,wood)
    if(state.stage>=2)post(p[0],p[2],p[1]+.85,p[1]+.91,.077,rope)
   }
   for(let h of [.42,.78])beam(add(a,[0,h,0]),add(b,[0,h,0]),.08,.075,wood)
  }
  function lantern(x,y,z,w=.42){
   post(x,z,y+.22*w/.42,y+.57*w/.42,.017,umber,6)
   for(let k of [-1,1])post(x,z,y+k*w*.61-.05,y+k*w*.61+.05,w*.43,umber,10)
   cyl([x,y-w*.55,z],[x,y+w*.55,z],w*.52,'#ff9339',10,4)
   post(x,z,y-w*1.15,y-w*.61,.025,lacquer)
  }
  function crate(x,y,z,w,h,d,col,rot=0){
   box(x,y+h/2,z,w,h,d,col,0,rot)
   for(let m of [-1,1]){
    box(x,y+h*(.5+.4*m),z,w+.035,.08,d+.035,umber,0,rot)
    let c=Math.cos(rot),s=Math.sin(rot)
    for(let a of [-1,1])box(x+m*w*.3*c-a*d*.505*s,y+h/2,z+a*d*.505*c+m*w*.3*s,.045,h,.03,rope,0,rot)
   }
  }
  function bollard(x,z,r=.12){
   post(x,z,-1.6,.53,r,umber,10)
   for(let j of [.18,.23,.28])post(x,z,j,j+.043,r+.013,rope,10)
   post(x,z,.50,.56,r+.012,wood,10)
  }
  function block(x1,z1,x2,z2,label){bounds.push({x1,z1,x2,z2,label})}



  const T=SedgeBend,H=T.grid.slice(),U=ReedStops,{id,xy,x:X,y:Z,cl}=T
  let t=state.tide||0,water=T.tide[t],low=state.low||false,a=T.field({mask:10,high:t})
  H[id(40,42)]=2.81
  let fields=new Map()
  function bin(x,z,key=0){return Math.floor((x+.01)/64)+Math.floor((z+.01)/64)*9+100*key}
  function lot(x,z,n,k){
    let code=bin(x,z,k)
    if(fields.has(code))item=fields.get(code)
    else {group(n+'_'+code,k);fields.set(code,item);item.tile=code%100}
  }
  const pos=(i,add=0)=>[X(i)*8,H[i]+add,Z(i)*8]
  function level(x,z){
   let u=cl(x/8,0,63.99999),v=cl(z/8,0,47.99999),i=id(Math.floor(u),Math.floor(v)),p=u%1,q=v%1
   return p>=q?H[i]*(1-p)+H[i+1]*(p-q)+H[i+66]*q:H[i]*(1-q)+H[i+65]*(q-p)+H[i+66]*p
  }
  const pick=a=>a[Math.floor(rand()*a.length)]
  const meadow=['#97a65e','#919b57','#a1aa61','#a3aa63','#9daa62'],sand=['#c8b673','#c4ae6c','#c9b775'],green=['#506f45','#617d4b','#7e934b','#6e854d']
  const rock=['#717968','#808575','#738375','#69796f']
  const soil=(w,i)=>w<-.1?'#608478':w<2.65?pick(sand):w>29||T.grade(i)>.64?pick(rock):w>6?pick(green):pick(meadow)
  let mark=new Set(),roads=[]
  for(let [p,q] of ['AB','AC','BC','BD','DE','EC','CF','AG','GC']){
    let run=T.byName(a,p,q);for(let i of run.path)mark.add(i)
    roads.push(run.path)
  }
  for(let z=0;z<48;z++)for(let x=0;x<64;x++){
    let i=id(x,z),u=pos(i),v=pos(i+1),s=pos(i+66),r=pos(i+65)
    lot(x*8,z*8,'Plain',0)
    tri(u,v,s,soil((u[1]+v[1]+s[1])/3,i),0,up)
    tri(u,r,s,soil((u[1]+r[1]+s[1])/3,i),0,up)
  }
  group('Estuary_Water',0)
  quad([-640,water,-610],[1200,water,-610],[1200,water,1000],[-640,water,1000],'#287379',3,up)
  group('Distant_peaks',0)
  for(let i=0;i<64;i++){
    let phi=i*tau/64,r=545+rand()*323,k=rand(),x=256+Math.sin(phi)*r,z=192+Math.cos(phi)*r,b=28+k*180
    if(z<-50&&x>0&&x<480)b*=.14
    cyl([x,-50,z],[x+10,b,z],85+58*rand(),pick(['#528b83','#779989','#42767c','#6d9b91']),8,0,14+22*rand())
    cyl([x+10,b-.2,z],[x+12,b+11,z],17,'#adc392',8,0,6)
  }
  roads.push(FarInk.high.path); let avoidGrid=new Set()
  let paved=new Set()
  for(let r of roads)for(let j=1;j<r.length;j++){
   let i=r[j-1],k=r[j],code=Math.max(i,k)*T.n+Math.min(i,k)
   if(paved.has(code)||a.deck[i]>=0||a.deck[k]>=0)continue
   paved.add(code);if(X(i)!==X(k)&&Z(i)!==Z(k))avoidGrid.add(id(Math.min(X(i),X(k)),Math.min(Z(i),Z(k))))
   let A=pos(i),B=pos(k),axis=norm(cross(sub(A,B),up)),n=Math.round(Math.hypot(...sub(A,B))/1.3)
   lot(A[0],A[2],'Paths',1)
   function side(t,s){
     let p=add(mix(A,B,t),mul(axis,s));p[1]=level(p[0],p[2])+.052
     return p
   }
   for(let h=0;h<n;h++){
     let m=h/n,M=(h+1)/n
     quad(side(m,-1.16),side(M,-1.16),side(M,1.16),side(m,1.16),pick(['#d2b975','#d6bf7a','#d8c37d']),0,up)
     if(!low&&rand()<.6){
       let p=side(m,rand()*1.22-.61);box(p[0],p[1],p[2],rand()*.56+.19,.084,rand()*.3+.08,stone,0,rand()*3)
     }
   }
  }
  for(let b of T.bridges)if(a.q.mask&b.bit){
    group('Span_'+b.k,1)
    let z=b.j*8,w=b.k===3?1.12:2.42,c=b.k===3?umber:lacquer
    let pt=(i,side,h)=>[X(i)*8,a.surface[i]+h,z+side*w]
    for(let i=b.left;i<b.right;i++){
      for(let j=0;j<8;j++){
        let at=(s,m)=>mix(pt(i,s,0),pt(i+1,s,0),m/8)
        quad(at(-1,j),at(1,j),at(1,j+.99),at(-1,j+.99),pick(boards),0,up)
      }
      for(let side of [-1,1]){
        for(let h of [-.17,.66,1.03])beam(pt(i,side,h),pt(i+1,side,h),.13,h<0?.35:.09,c)
        for(let j=0;j<4;j++){
          if(i===b.left&&!j)continue;let p=mix(pt(i,side,0),pt(i+1,side,0),j/4)
          box(p[0],p[1]+.51,p[2],.156,1.29,.15,c)
        }
        let p=pt(i,side,0);if(i!==b.left)box(p[0],p[1]-2.3,p[2],.52,7.28,.48,wood)
        if((i-b.left)%3===1){box(p[0],p[1]+1.71,p[2],.26,1.76,.25,c);lantern(p[0],p[1]+2.04,p[2]+side*.51,.72)}
      }
    }
  }

  function radial(x,y,z,r,h,d,c,n=6){
    let start=rand()*tau,pts=[]
    for(let j=0;j<n;j++){let a=start+j*tau/n,k=.81+rand()*.33;pts.push([x+r*Math.sin(a)*k,y+(rand()-.5)*h*.36,z+d*Math.cos(a)*k])}
    for(let j=0;j<n;j++){
      let a=pts[j],b=pts[(j+1)%n]
      tri(a,b,[x+r*.18,y+h,z-d*.04],c,0,up);tri(a,b,[x,y-h*.62,z],c,0,[0,-1,0])
    }
  }
  const warm=['#c05224','#c88129','#ed9e2b','#df7024','#dda431'],pines=['#194735','#2c6249','#245847','#3a6943','#366543','#235354']
  function tree(x,y,z,h,f=0){
    let K=h*.64,q=rand(),c=pick(f===1?warm:pines),r=h*(f===2?.18:.27)
    cyl([x,y-1.35,z],[x+.3,K+y+.8,z],h*.046,umber,4,0,.118)
    if(f===2){
      for(let j=0;j<3;j++)cyl([x+.22,y+h*(.21+.2*j),z],[x+.31,y+h*(.66+.17*j),z],r*(1-.183*j),c,5,0,r*.16)
    }else{
      radial(x+.25,y+K,z,r,h*.35,r*.94,c)
      if(!low)for(let k of [-1,1]){
        radial(x+.25+r*k*.69,y+K-h*(q*.15+.04),z+k*r*.31,r*.7,h*.23,r*.68,c,5)
      }
    }
  }
  let taps=U.where().concat(Object.keys(T.hubs).map(T.ptr))
  for(let i of T.cells){
    let [x,y,z]=pos(i),f=T.salt(i)
    if(y<-.64||x>504||z>376)continue
    let px=x+3.1+rand()*1.8,pz=z+3.1+rand()*1.8,k=level(px,pz),b=rand(),o=rand(),r=rand(),l=rand()
    lot(px,pz,'Brush',3)
    if(f||y<2.43){
      if(avoidGrid.has(i)||k<-.3||o<.21)continue
      for(let j=0;j<5;j++){
        let a=px+(j-2)*.36,c=pz+1.12*Math.sin(j*2+b),h=1.18+.41*Math.cos(j*7+l)
        tri([a-.19,k-.7,c],[a+.165,k-.7,c],[a+.35,k+h,c+.38],j%2?'#d0b741':'#938c41')
        tri([a,k-.5,c-.24],[a,k-.5,c+.17],[a+.28,k+h,c+.28],'#c9b746')
        if(j===1||j===3)tri([a+.12,k+h-.25,c+.33],[a+.55,k+h-.18,c+.24],[a+.56,k+h+.48,c+.45],cream)
      }
      continue
    }
    if(avoidGrid.has(i)||taps.some(w=>T.delta(w,i)<1.92))continue
    if(T.grade(i)>.62||k>24){
      if(o<.58)radial(px,k-.13,pz,2.08+l,k>24?3+l*6:1+2*l,1.61+r,pick(rock),5)
    }else if(b<(k>6?.57:.145)&&(x<=390||x>=442||z<154||z>245||o<.65)){
      if(!mark.has(i)||o<.32)tree(px,k,pz,4.5+6*l,k>8?2:r<.34?1:0)
    }else if(l>.61){
      radial(px,k,pz,1.3,.66+o,1.68,pick(green),5)
    }
    if(low||b<.21)continue
    for(let j=0;j<3;j++){
      let u=x+2+j*.71,v=z+1.5+((o*8+j*.3)%4),q=level(u,v)
      tri([u-.24,q-.15,v],[u+.24,q-.15,v],[u+.3,q+.43+o*.27,v+.27],'#b3b54a')
      tri([u,q-.14,v-.2],[u,q-.13,v+.21],[u-.24,q+.25+r*.36,v+.24],'#dbbc55')
    }
  }
  function hut(x,y,z,u,v,h,c=cream,canopy=tile){
    box(x,y+h*.5-1.42,z,2*u,h+2.84,2*v,c)
    box(x,y+h*.23-.64,z,2*u+.14,.67,2*v+.16,stone)
    for(let s of [-1,1]){
      for(let k of [-1,1])box(x+u*s,y+h/2-.24,z+k*v,.22,h+1,.22,wood)
      box(x+u*s,y+h*.62,z,.19,h*.36,v*1.28,umber)
      box(x,y+h*.45,z+s*v,u*.85,h*.84,.17,wood)
      box(x,y+h*.79,z+s*v,u*.78,h*.16,.2,linen,4)
      let A=[x-u-.63,y+h,z+s*(v+.59)],B=[x+u+.63,y+h,z+s*(v+.59)],C=[x+u+.28,y+h+1.48,z],D=[x-u-.28,y+h+1.48,z]
      quad(A,B,C,D,canopy,0,up)
      tri([x+s*(u+.59),y+h,z-v-.58],[x+s*(u+.59),y+h,z+v+.58],[x+s*(u+.28),y+h+1.47,z],wood,0,[s,0,0])
      beam(A,B,.11,.27,indigo)
      if(!low)for(let t of [-1,1])beam([x+t*(u+.68),y+h+.13,z+s*(v+.68)],[x+t*(u+.3),y+h+1.54,z],.21,.21,indigo)
    }
    beam([x-u-.75,y+h+1.56,z],[x+u+.75,y+h+1.56,z],.31,.28,indigo)
  }
  function flag(x,y,z,w=1,h=5,c=lacquer){
    box(x,y+h/2,z,.13,h,.13,umber)
    beam([x-w*.12,y+h-.12,z],[x+w+.2,y+h-.12,z],.09,.09,rope)
    for(let j=0;j<6;j++){
      let P=(a,k)=>[x+w*a+Math.sin(k*.9)*w*.1,y+h-.2-w*.33*k,z+w*.14*Math.sin(k+a)]
      quad(P(0,j),P(1,j),P(1,j+1),P(0,j+1),j===1?cream:c)
    }
  }
  for(let [key,{i}] of Object.entries(T.points)){
    let [x,y,z]=pos(i)
    group('Port_'+key,2)
    item.tile=bin(x,z)
    let panel=key==='G',n=panel?1:'ABC'.includes(key)?8:4
    for(let j=0;j<n;j++){
      let [p,q]=[[-4,4],[4,4],[12,4],[-12,4],[4,12],[-4,12],[-4,-12],[12,-4]][j],h=level(x+p,z+q)
      if(h<=1.88||(['A','D','F'].includes(key)&&j===1)||(key==='B'&&j===4)||(key==='E'&&!j))continue
      hut(x+p,h,z+q,2.49,2.18,(j?3.25:4.7)+(key==='C'?1.4:0),key==='D'||key==='G'?brick:cream,key==='C'?indigo:key==='B'?'#544f42':tile)
      if(!low)lantern(x+p-1.33,h+2.1,z+q-2.52)
    }
    flag(x-1.5,y,z+.94,.88,5,key==='C'?indigo:lacquer)
    if(key==='F'||key==='B'){
      for(let j=-2;j<=2;j++)crate(x+1.7,y,z+.82*j,.88,.71,.75,boards[j+2],j*.04)
    }
    if(key==='A'||key==='C')for(let s of [-1,1])tree(x+s*5,y-.61,z-4,8,1)
  }

  for(let p of U.catalog){
    let i=id(p.x,p.y),[x,y,z]=pos(i)
    group('Stop_'+(p.id+1),5)
    item.poi=p.id+1;item.tile=bin(x,z)
    if(p.id===4){
      z+=3.4
      let levels=state.storeys||3,h=3.8
      cyl([x,y-1.8,z],[x,y+.23,z],2.76,stone,8)
      for(let j=0;j<levels;j++){
        let d=y+.23+j*h,r=2.06-j*.177
        cyl([x,d,z],[x,d+h,z],r,'#fff3d3',8,0,r-.08)
        for(let k=0;k<8;k++){
          let t=(k+.5)*tau/8
          box(x+Math.cos(t)*r*.92,d+1.49,z+Math.sin(t)*r*.92,.19,1.65,.63,'#883620',0,t)
          box(x+Math.cos(t)*r*.954,d+1.71,z+Math.sin(t)*r*.954,.14,1,.33,umber,0,t)
        }
        cyl([x,d+2.54,z],[x,d+2.82,z],r+.32,lacquer,8)
        cyl([x,d+2.84,z],[x,d+3.23,z],r+1.11,indigo,8,0,r+.26)
        cyl([x,d+3.22,z],[x,d+3.84,z],r+.26,tile,8,0,r-.18)
        for(let k=0;k<8;k++){
          let t=k*tau/8
          beam([x+Math.cos(t)*(r+.4),d+3.18,z+Math.sin(t)*(r+.4)],[x+Math.cos(t)*(r+1.4),d+3.29,z+Math.sin(t)*(r+1.4)],.17,.16,indigo)
        }
      }
      let d=y+.23+h*levels
      cyl([x,d,z],[x,d+1.28,z],2,'#3d4950',8,0,.36)
      cyl([x,d+1.22,z],[x,d+3.37,z],.31,rope,6,0,.065)
      for(let k=0;k<3;k++)cyl([x,d+1.46+k*.4,z],[x,d+1.71+k*.4,z],.55-.075*k,'#f5c056',8,2)
    }else if(p.id===11||p.id===8){
      let stage=p.id===11
      for(let s of [-1,1])for(let k of [-1,1]){
        box(x+2.65*s,y+3.83,z+1.52*k,.41,13.37,.38,stage?lacquer:wood)
        beam([x+2.65*s,y+2,z+1.52*k],[x+2.65*s,y+8.59,z-1.52*k],.16,.18,umber)
      }
      for(let k of [-1,1])box(x,y+10.29,z+1.52*k,6.6,.4,.24,umber)
      for(let k=0;k<20;k++){
        box(x+2.55,y+.4*k,z, .14,.122,1.54,wood)
      }
      box(x,y+7.82,z,6.71,.36,5.36,wood)
      if(stage){
        roof(x,y+10.44,z,3.83,2.93,2.39,2.94,0,tile)
        for(let k of [-1,1])flag(x+k*2.38,y+8,z+1.86,.8,2.4,indigo)
      }else flag(x+2.11,y+8,z,1.95,6)
    }else if(p.id===1){
      tree(x+3,y,z+2.2,9,1)
      for(let k=-2;k<=1;k++)beam([x+3.2,y+4.7,z+2.2],[x+3.36+k*.8,y+2.9,z+1.65],.14,.09,cream)
    }else if(p.id===3){
      box(x+2.7,y+.24,z+2.4,2.79,.63,2.43,stone)
      box(x+2.7,y+3.2,z+2.4,1.96,5.53,1.19,'#444a45')
      box(x+2.7,y+5.81,z+2.4,2.39,.31,1.36,stone)
      for(let k=0;k<7;k++)box(x+2.7,y+1.23+.56*k,z+1.75,.23,.37,.13,rope)
    }else if(p.id===7){
      for(let k=-6;k<=6;k++){
        let h=5.32+.47*Math.cos(4*k),x0=x-3.12+k*.12,z0=z-1.93+.32*k
        cyl([x0,y-1,z0],[x0+1,y+h,z0+1],.22,k%2?'#c9ab5c':'#73823d',6)
      }
    }else if(p.id===9){
      x+=2.75;z+=2.84
      post(x,z,y-.82,y+2.53,1.76,stone,12)
      for(let s of [-1,1])beam([x+s*.24,y+2.46,z],[x+s*.25,y+4.06,z],.12,.13,'#635035')
      radial(x,y+4.24,z,1,.65,.72,'#398678')
      beam([x+.63,y+4.56,z],[x+.64,y+5.81,z],.3,.34,'#398678')
      beam([x+.33,y+5.75,z],[x+2.1,y+5.64,z],.33,.32,'#977647')
    }else{
      let d=p.id===10?4.83:3.23
      hut(x+3.82,y,z+3.86,2.35,1.82,d,p.id===2?'#b44828':linen)
      if(p.id===6){box(x+2.11,y+4.6,z+3.82,.64,1.9,.61,brick);lantern(x+2.24,y+1.7,z+1.66)}
      for(let j=-2;j<=2;j++){
        let u=x+3.81+.79*j
        if(p.id===10)lantern(u,y+3.54+.32*Math.sin(j),z+1.63,.47)
        else if(p.id===5||!p.id)beam([u,y+3.2,z+1.94],[u,y+.13,z+.38],.67,.1,p.id===5?rope:moss)
        else box(u,y+1.76,z+1.62,.55,2.39,.14,j%2?wood:indigo)
      }
    }
    if([0,2,6,10].includes(p.id))for(let f of item.faces)for(let j of [0,3,6]){
      let u=f[j]-x,v=f[j+2]-z
      if(p.id===0){f[j]=x-v;f[j+2]=z+u}
      if(p.id===2||p.id===10){f[j]=x+v;f[j+2]=z-u}
      if(p.id===6){f[j]=x-u;f[j+2]=z-v}
    }
  }

   return {items,bounds,state,count:items.reduce((a,v)=>a+v.faces.length,0)}
 }
 return {tint,make,add,sub,cross,dot,norm,mul,mix}
})()

const QuayAtmos=[{"name":"午后斜阳","sun":[-0.78,0.77,-0.48],"light":[1.26,0.93,0.62],"amb":[0.49,0.6,0.73],"top":[0.064,0.24,0.53],"sky":[1.35,1.14,0.72],"air":[0.72,0.75,0.67],"density":0.00178,"ev":0,"lamp":0.84,"shop":0.12},{"name":"蓝暮候归","sun":[-0.78,0.31,0.66],"light":[0.66,0.304,0.148],"amb":[0.164,0.322,0.51],"top":[0.015,0.068,0.179],"sky":[0.83,0.59,0.28],"air":[0.212,0.325,0.345],"density":0.0023,"ev":-0.08,"lamp":2.75,"shop":0.11},{"name":"夜里值守","sun":[0.32,0.83,0.61],"light":[0.085,0.176,0.312],"amb":[0.077,0.133,0.214],"top":[0.005,0.013,0.057],"sky":[0.071,0.17,0.265],"air":[0.028,0.074,0.119],"density":0.003,"ev":-0.18,"lamp":3.6,"shop":0.16},{"name":"雨后白雾","sun":[0.69,0.68,-0.3],"light":[0.29,0.32,0.41],"amb":[0.46,0.58,0.61],"top":[0.16,0.28,0.31],"sky":[0.758,0.854,0.83],"air":[0.46,0.58,0.64],"density":0.016,"ev":-0.2,"lamp":1.9,"shop":0.09}]
const glsl={"vertex":"#version 300 es\nprecision highp float;\nlayout(location=0) in vec3 aP;\nlayout(location=1) in vec3 aN;\nlayout(location=2) in vec3 aAlbedo;\nlayout(location=3) in float aType;\nlayout(location=4) in vec3 aClass;\nuniform vec3 uEye,uRight,uUp,uF;\nuniform vec2 uScale;\nuniform int uPass;\nuniform mat3 uSunView;\nout vec3 wPos,wN,albedo,shadePos,cls;\nflat out int tag;\nvoid main(){\n wPos=aP;wN=aN;albedo=aAlbedo;cls=aClass;tag=int(aType+.5);\n vec3 shadow=uSunView*(aP-vec3(256.,11.,192.))/vec3(350.,350.,680.);\n shadePos=.5+.5*shadow;\n if(uPass==0){gl_Position=vec4(shadow,1.);return;}\n vec3 ray=aP-uEye;\n float z=dot(uF,ray);\n float near=.14,far=1250.;\n gl_Position=vec4(dot(uRight,ray)*uScale.x,dot(uUp,ray)*uScale.y,((far+near)*z-2.*far*near)/(far-near),z);\n}","pixel":"#version 300 es\nprecision highp float;\nprecision highp int;\nin vec3 wPos,wN,albedo,shadePos,cls;\nflat in int tag;\nout vec4 outC;\nuniform highp sampler2DShadow uDepth;\nuniform sampler2D uMirror;\nuniform vec3 uEye,uRight,uUp,uF;\nuniform vec2 uScale,uSize;\nuniform int uPass,uDebug;\nuniform vec3 uSun,uLight,uHorizon,uTop,uAir,uAmbient;\nuniform float uDensity,uEV,uLamp,uShop,uWater;\nuniform int uReflect,uShadows;\nvec3 display(vec3 c){\n c=max(c*exp2(uEV),vec3(0));\n return pow((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),vec3(1./2.2));\n}\nfloat cloud(vec2 p){return fract(sin(dot(p,vec2(17.74,386.92)))*15758.867);}\nfloat haze(vec2 p){\n vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);\n return mix(mix(cloud(i),cloud(i+vec2(1,0)),f.x),mix(cloud(i+vec2(0,1)),cloud(i+vec2(1)),f.x),f.y);\n}\nvec3 sky(vec3 dir){\n float t=pow(clamp(dir.y*1.14,0.,1.),.55);\n float sun=max(0.,dot(dir,uSun));\n vec3 c=mix(uHorizon,uTop,t);\n vec2 p=dir.xz*vec2(1.15,5.4)/(max(.0,dir.y)+.052);\n float curl=haze(p)+haze(2.55*p)*.52+haze(p*5.6)*.22;\n float q=smoothstep(.79,.89,curl)*.48+.19*smoothstep(1.15,1.18,curl);\n c=mix(c,mix(uHorizon,uLight,.33),q*smoothstep(.04,.28,dir.y));\n c+=uLight*(.26*pow(sun,10.)+.46*pow(sun,80.)+.7*smoothstep(.997,.999,sun));\n return c;\n}\nfloat shadowPCF(vec3 coords,float n){\n if(uShadows==0||any(lessThan(coords,vec3(0.)))||any(greaterThan(coords,vec3(1.))))return 1.;\n float z=coords.z-.000125-.00057*(1.-n);\n float p=0.;\n for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)p+=texture(uDepth,vec3(coords.xy+vec2(x,y)*.00049,z));\n return p/9.;\n}\nfloat sq(float x){return x*x;}\nfloat randomVal(vec2 p){return fract(sin(dot(p,vec2(248.2,178.7)))*42187.57);}\nfloat noise2(vec2 u){\n vec2 a=floor(u),f=fract(u);f=f*f*(3.-2.*f);\n return mix(mix(randomVal(a),randomVal(a+vec2(1,0)),f.x),mix(randomVal(a+vec2(0,1)),randomVal(a+vec2(1)),f.x),f.y);\n}\nvec3 glow(vec3 at,float w,vec3 n,vec3 base){\n vec3 r=at-wPos;\n float d=dot(r,r);\n return vec3(1.,.4,.113)*w*max(0.,dot(normalize(r+.0001),n))*base*(1.-smoothstep(1.,23.,d))/(.38+d);\n}\nvoid main(){\n if(uPass==1&&wPos.y<uWater+.01)discard;\n vec3 view=normalize(uEye-wPos),n=normalize(wN);\n if(tag==3)n=vec3(0.,1.,0.);\n if(dot(n,view)<-.001)n=-n;\n vec3 base=albedo;\n if(uDebug==1){outC=vec4(pow(base,vec3(1./2.2)),1);return;}\n if(uDebug==2){outC=vec4(vec3(cls.g,cls.b,cls.g*.63)*(.88+.12*n.y),1.);return;}\n if(uDebug==4){outC=tag==1?vec4(1,1,1,1):vec4(0,0,0,1);return;}\n if(uDebug==6){outC=vec4(cls.r,0.,0.,1.);return;}\n float ndl=max(0.,dot(n,uSun)),vis=shadowPCF(shadePos,ndl);\n if(uDebug==3){outC=vec4(vec3(.12+.88*vis*ndl),1.);return;}\n float dist=length(uEye-wPos);\n float grain=noise2((wPos.xz+vec2(wPos.y*.13,wPos.y*.69))*vec2(1.3,5.));\n float mottle=noise2(wPos.xz*.68+vec2(wPos.y*.24,wPos.y*.51));\n base*=.92+.13*grain+.086*mottle;\n float ao=.76+.24*smoothstep(-.1,1.,wPos.y);\n\n if(tag==0&&base.g>base.r*1.04&&n.y>.37)base*=.81+.35*noise2(wPos.xz*.23);\n vec3 amb=uAmbient*mix(vec3(.44,.29,.22),vec3(1.06,1.16,1.24),.5+.5*n.y);\n float diffuse=mix(ndl,smoothstep(.01,.24,ndl)*(.5+.5*ndl),.32);\n vec3 lit=base*(amb*ao+uLight*diffuse*vis);\n float spec=pow(max(0.,dot(n,normalize(view+uSun))),26.);\n lit+=.017*spec*uLight*vis;\n if(tag==1)lit+=vec3(1.,.415,.066)*uLamp*2.72;\n if(tag==2)lit+=vec3(1.,.323,.071)*uLamp*.91;\n if(tag==4)lit+=vec3(1.,.253,.024)*uShop*2.12;\n float fog=1.-exp(-uDensity*dist);\n vec3 finalColor=display(mix(lit,uAir,fog));\n if(tag==3){\n  vec2 st=wPos.xz;float r0=noise2(st*vec2(1.8,9.)),r1=noise2(st*vec2(3.,18.));\n  vec3 worldRay=reflect(-view,normalize(vec3((r0-.5)*.1,1.,(r1-.5)*.11)));\n  vec2 uv=gl_FragCoord.xy/uSize;uv.y=1.-uv.y;uv+=vec2(r1-.5,r0-.5)*vec2(.014,.044);\n  vec3 reflectColor=display(sky(worldRay));\n  if(uReflect==1)reflectColor=texture(uMirror,uv).rgb;\n  float rim=.126+.74*pow(1.-max(0.,view.y),3.);\n  vec3 pool=display(mix(base*(uAmbient+uLight*.29*vis),uAir,fog));\n  finalColor=mix(pool,reflectColor,rim)+.07*smoothstep(.73,.9,r0)*r1;\n }\n if(uDebug==5)finalColor=vec3(dot(finalColor,vec3(.2126,.7152,.0722)));\n outC=vec4(finalColor,1.);\n}","sky":"#version 300 es\nprecision highp float;\nout vec4 outC;\nuniform vec3 uEye,uRight,uUp,uF;\nuniform vec2 uScale,uSize;\nuniform int uPass,uDebug;\nuniform vec3 uSun,uLight,uHorizon,uTop,uAir,uAmbient;\nuniform float uDensity,uEV,uLamp,uShop;\nuniform int uReflect,uShadows;\nvec3 display(vec3 c){\n c=max(c*exp2(uEV),vec3(0));\n return pow((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),vec3(1./2.2));\n}\nfloat cloud(vec2 p){return fract(sin(dot(p,vec2(17.74,386.92)))*15758.867);}\nfloat haze(vec2 p){\n vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);\n return mix(mix(cloud(i),cloud(i+vec2(1,0)),f.x),mix(cloud(i+vec2(0,1)),cloud(i+vec2(1)),f.x),f.y);\n}\nvec3 sky(vec3 dir){\n float t=pow(clamp(dir.y*1.14,0.,1.),.55);\n float sun=max(0.,dot(dir,uSun));\n vec3 c=mix(uHorizon,uTop,t);\n vec2 p=dir.xz*vec2(1.15,5.4)/(max(.0,dir.y)+.052);\n float curl=haze(p)+haze(2.55*p)*.52+haze(p*5.6)*.22;\n float q=smoothstep(.79,.89,curl)*.48+.19*smoothstep(1.15,1.18,curl);\n c=mix(c,mix(uHorizon,uLight,.33),q*smoothstep(.04,.28,dir.y));\n c+=uLight*(.26*pow(sun,10.)+.46*pow(sun,80.)+.7*smoothstep(.997,.999,sun));\n return c;\n}\nvoid main(){\n vec2 uv=(gl_FragCoord.xy/uSize*2.-1.)/uScale;\n vec3 dir=normalize(uRight*uv.x+uUp*uv.y+uF);\n vec3 c=display(sky(dir));\n if((uDebug==4||uDebug==6))c=vec3(0.);\n else if(uDebug>0&&uDebug<4)c=vec3(.84,.88,.87);\n else if(uDebug==5)c=vec3(dot(c,vec3(.2126,.7152,.0722)));\n outC=vec4(c,1.);\n}"}
const FarInk=(()=>{
 const T=SedgeBend,U=ReedStops,rad=Math.PI/180,a=T.field({mask:10,high:1}),cl=T.cl
 const course=U.trip(a,'ABDECF'),bridge=U.trip(a,'ABCF')
 const {x,z}= {x:T.x,z:T.y}
 const eyes=(i,h=0)=>[8*x(i),a.surface[i]+1.6+h,8*z(i)]
 const pitch=(v,k)=>Math.atan2(k[1]-v[1],Math.hypot(v[0]-k[0],v[2]-k[2]))/rad
 const yaw=(v,k)=>Math.atan2(k[0]-v[0],k[2]-v[2])/rad
 const norm=t=>((t%360)+540)%360-180
 const tower=s=>[320,3.67+15+(s-3)*3.8,171.4]
 const cut=T.grid.slice();cut[T.id(40,42)]=2.81
 function terrain(X,Z,H=cut){
   let u=cl(X/8,0,63.99999),v=cl(Z/8,0,47.99999),i=T.id(Math.floor(u),Math.floor(v)),p=u%1,q=v%1
   return p>=q?H[i]*(1-p)+H[i+1]*(p-q)+H[i+66]*q:H[i]*(1-q)+H[i+65]*(q-p)+H[i+66]*p
 }
 function section(v,target){
   let len=Math.hypot(v[0]-target[0],v[2]-target[2]),points=[],min=Infinity,at=0
   let n=Math.ceil(len*4)
   for(let k=0;k<=n;k++){
     let w=k/n,r=v.map((s,i)=>s+(target[i]-s)*w),ground=terrain(r[0],r[2])
     points.push({x:len*w,line:r[1],ground})
     if(ground>=r[1]-min){min=r[1]-ground;at=k}
   }
   return {len,points,min,at}
 }
 function view(path,k,opt={}){
    let i=path[k],v=eyes(i,opt.h||0),t=tower(opt.s||3)
    let pa=eyes(path[Math.max(0,k-1)]),pb=eyes(path[Math.min(path.length-1,k+1)])
    let head=yaw(pa,pb),look=yaw(v,t),y=opt.stare?look:head
    return {i,v,t,head,look,turn:norm(look-head),pose:v.concat(norm(y+(opt.pan||0)),opt.pitch??(opt.stare?pitch(v,t)-3:-3)),row:section(v,t)}
 }
 function via(points){
   let result=[points[0]]
   for(let i of points.slice(1))result.push(...T.route(a,result.at(-1),i).path.slice(1))
   return T.stats(a,result)
 }
 const temple=T.id(54,28)
 const high=via([temple,T.id(51,25),T.id(48,21),T.ptr('C')])
 const direct=via([temple,T.ptr('C')])
 const survey=[
    {name:'空架寺下山',r:direct,offset:71},
    {name:'山脊小径',r:high,offset:0},
    {name:'经西抄坊过桥',r:bridge,offset:0},
    {name:'全程走北坡',r:course,offset:0}
 ]
 return {T,U,a,course,bridge,temple,high,direct,survey,view,section,yaw,pitch,norm,terrain,eyes,tower,via,rad}
})()
if(typeof module!=='undefined')module.exports={FarInk,SedgeBend,ReedStops,Quay,QuayAtmos,glsl}
