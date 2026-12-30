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
function makeDock(dayEnd){
 if(!Number.isInteger(dayEnd)||dayEnd<280||dayEnd>430)throw Error('收船须在 10:40 和 13:10 之间')
 const Cuts={"format":"reed-cast/1","count":9588,"blocked":[1070562,1073748,1073746,1080118,1096050,1099234,1102422,1105606,1162956,1169328,1172514,1172512,1175698,1223490,1226674,1229862,1229860,1236234,1242606,1245792,1258536,1261722,1261720,1271278,1290396,1293582,1293580,1299954,1309510,1366860,1366858,1370046,1376418,1379602,1392348,1395532,1398720,1405090,1411462,1433764,1440138,1443322,1452882,1468810,1484740,1491112,1494298,1503856,1513416,1516600,1519788,1526160,1573948,1577134,1602622,1605808,1624924,1640856,1647228,1650414,1650412,1659972,1663156,1698204,1701388,1704576,1707760,1714134,1733250,1733248,1781038,1787412,1790598,1790596,1793782,1796970,1800156,1800154,1803340,1809714,1812898,1844760,1847944,1854318,1857502,1860688,1873434,1876618,1879806,1892548,1905294,1918038,1921224,1921222,1927594,1933968,1937154,1937152,1984944,2016804,2019990,2023176,2023174,2026360,2029546,2058222,2067778,2074150,2077338,2093268,2102824,2115570,2118756,2118754,2121940,2125128,2128312,2134684,2144244,2144242,2150616,2150614,2204778,2211150,2214334,2236638,2243008,2246194,2258938,2262126,2262124,2265310,2271684,2274868,2284428,2284426,2287614,2287612,2290800,2290798,2293986,2293984,2297172,2297170,2300358,2300356,2303542,2306730,2309914,2322658,2325846,2329032,2329030,2332216,2335404,2338588,2351334,2354520,2354518,2357706,2357704,2360890,2405494,2437354,2469216,2472402,2472400,2475588,2475586,2485146,2488332,2491518,2491516,2494702,2497890,2501076,2501074,2510634,2513820,2513818,2517006,2517004,2520192,2520190,2526564,2542492,2552052,2555238,2558424,2564794,2571166,2609400,2612584,2618956,2622144,2657190,2669934,2673118,2679492,2685864,2689048,2692236,2701794,2704978,2717724,2720910,2720908,2724094,2730468,2730466,2740024,2771884,2781442,2784630,2787814,2829234,2832418,2877024,2880208,2883396,2886582,2886580,2889768,2889766,2892954,2892952,2896138,2899326,2902512,2902510,2905696,2908884,2908882,2912068,2915256,2915254,2918442,2918440,2921628,2921626,2924814,2927998,2931186,2934370,2937556,2940742,2943930,2943928,2947116,2950300,2963046,2966230,2969416,2972604,2975788,2982160,2985348,2988532,2994904,3026764,3036324,3055440,3058624,3061812,3064996,3080928,3084114,3084112,3087298,3093672,3096856,3103228,3106416,3109602,3109600,3112786,3115972,3119160,3122344,3128718,3131904,3131902,3135088,3141462,3144646,3151020,3154204,3163764,3170136,3192436,3195624,3201996,3233856,3240226,3268902,3272086,3281646,3288018,3291204,3294390,3294388,3297576,3297574,3300762,3300760,3303948,3303946,3316692,3319878,3319876,3323064,3326250,3326248,3329436,3332622,3332620,3335808,3335806,3338994,3338992,3345366,3348550,3351736,3358110,3361294,3386782,3393156,3402714,3409086,3412270,3460062,3463246,3466434,3469620,3469618,3472806,3472804,3475992,3475990,3479176,3491922,3495108,3495106,3498294,3498292,3501480,3501478,3504666,3504664,3511038,3514222,3523782,3526968,3526966,3530154,3530152,3533338,3542898,3546084,3546082,3549268,3552456,3555642,3555640,3558828,3558826,3565200,3568386,3568384,3571570,3574756,3577942,3603432,3654406,3660780,3673524,3676710,3676708,3679896,3679894,3683080,3689454,3699012,3702196,3705384,3708570,3708568,3711754,3714942,3718128,3718126,3721312,3724498,3734058,3737242,3743616,3746802,3746800,3749986,3756360,3756358,3759546,3759544,3762730,3769102,3788218,3794590,3816892,3823264,3826450,3851940,3861498,3864682,3877426,3886986,3890170,3893358,3896542,3902916,3906102,3909288,3909286,3912474,3912472,3915660,3915658,3918844,3925218,3928404,3928402,3937962,3937960,3941148,3941146,3944334,3944332,3947520,3950706,3950704,3953892,3953890,3960264,3963448,3969822,3973008,3973006,3992124,3995308,4008054,4011238,4014426,4059030,4071774,4074958,4078146,4081332,4084518,4084516,4087702,4110004,4113192,4116378,4116376,4119564,4119562,4122750,4122748,4125936,4125934,4141866,4145052,4145050,4148238,4148236,4151422,4154610,4157796,4157794,4160982,4160980,4164166,4167354,4167352,4170540,4170538,4173724,4176912,4180098,4180096,4186470,4189654,4218330,4221514,4227886,4266120,4266119,4269305,4272490,4282048,4288420,4291608,4294792,4304350,4307538,4310722,4320282,4323468,4323466,4326654,4326652,4329840,4329838,4333026,4333024,4336210,4339398,4342584,4342582,4345768,4352140,4355328,4358512,4361700,4364886,4364884,4368072,4368070,4371258,4371256,4374444,4374442,4377628,4380816,4384000,4387188,4390372,4399930,4406304,4409488,4431790,4438164,4476395,4482768,4485952,4492326,4495510,4498696,4501884,4501882,4505070,4505068,4508256,4508254,4511442,4511440,4514626,4521000,4524186,4527372,4527370,4530556,4533744,4536928,4540116,4540114,4543302,4543300,4546488,4546486,4549672,4562418,4565604,4565602,4568790,4568788,4575162,4575160,4578346,4581534,4594276,4597462,4603836,4607020,4619766,4626136,4693044,4696228,4702602,4705788,4705786,4708972,4715346,4718530,4721718,4724902,4728090,4731276,4734460,4737648,4740834,4740832,4750392,4753578,4753576,4756764,4759948,4763136,4766320,4772694,4775878,4785436,4791810,4794994,4807740,4820484,4830042,4830040,4842786,4842784,4881018,4884202,4887390,4893762,4893760,4896948,4900134,4900132,4906506,4909690,4912878,4915999,4916062,4922436,4925620,4938366,4941550,4944738,4947924,4947922,4951110,4951108,4954296,4954294,4957480,4960668,4963854,4963852,4967038,4970226,4982968,4986156,4989342,4989340,4992528,4992526,4995714,4995712,4998900,4998898,5002084,5008458,5011644,5014828,5027574,5030760,5030758,5033946,5040318,5043502,5081736,5084920,5104038,5107224,5110410,5110408,5113596,5113594,5116782,5116780,5119968,5119966,5123152,5132712,5135896,5142270,5155014,5158198,5161386,5164570,5167758,5170944,5170942,5174128,5177316,5180502,5180500,5183686,5186874,5190058,5193246,5196432,5199618,5199616,5202804,5202802,5205990,5205988,5215546,5221918,5241036,5244220,5304756,5307942,5307940,5311126,5314314,5317498,5323872,5327058,5327056,5330244,5330242,5333428,5336614,5339737,5342988,5346172,5352546,5355730,5358918,5362104,5362102,5365290,5365288,5368476,5368474,5371662,5371660,5374846,5387592,5390776,5393964,5393962,5400336,5403522,5403520,5406708,5409894,5409892,5413078,5416266,5416264,5425824,5425822,5429008,5432196,5438568,5441754,5441752,5444940,5444938,5448126,5448124,5451310,5505472,5508660,5511846,5511844,5515030,5518218,5521402,5524590,5527774,5530962,5534146,5537334,5540518,5543706,5546892,5546890,5550076,5553264,5556448,5559636,5562822,5562820,5569192,5572380,5575566,5578750,5581938,5585122,5601052,5607426,5610610,5616984,5620168,5623356,5626542,5626540,5629728,5629726,5632912,5639286,5639284,5648844,5652028,5709378,5709376,5712564,5712562,5715750,5718936,5718934,5722120,5728492,5731680,5734866,5734864,5738052,5738050,5741238,5741236,5744424,5744422,5747610,5747608,5750796,5750794,5753982,5753980,5757166,5760352,5763540,5766724,5776284,5779470,5779468,5782656,5782654,5785840,5808144,5811330,5814516,5814514,5817702,5817700,5820888,5820886,5824074,5824072,5827260,5827258,5830444,5836818,5840002,5843188,5855934,5855932,5859120,5862304,5871864,5875048,5894166,5903724,5906910,5910094,5913282,5913280,5916468,5919654,5922838,5926026,5929210,5935584,5938768,5941956,5945140,5948328,5951514,5951512,5954698,5957886,5961070,5970565,5977002,5996118,5999304,5999302,6002488,6012048,6015232,6018418,6021606,6024790,6031164,6031162,6034348,6037534,6040720,6043908,6047092,6066208,6069396,6072580,6120372,6126742,6129930,6139488,6142672,6155418,6158602,6161790,6164974,6168162,6171346,6184092,6187278,6187276,6190464,6190462,6193648,6200022,6203206,6222322,6225510,6228696,6228694,6231880,6238254,6238252,6241438,6244624,6247812,6250996,6254184,6257370,6257368,6260556,6260554,6263742,6263740,6266926,6273300,6273298,6330648,6330646,6333834,6333832,6337018,6352950,6356134,6362508,6365694,6365692,6368880,6368878,6372066,6372064,6375250,6381624,6384810,6391180,6394368,6397554,6397552,6400738,6403926,6407110,6410298,6413484,6413482,6416668,6423042,6429414,6432598,6435786,6438970,6442158,6445344,6448530,6451716,6454902,6454900,6458088,6458086,6461274,6461272,6464458,6467644,6470832,6474016,6477204,6480388,6486762,6489946,6518622,6521808,6521806,6524992,6537736,6540924,6544110,6544108,6547296,6547294,6550480,6556854,6560040,6560038,6563224,6572784,6575970,6575968,6579154,6582342,6585526,6588714,6591898,6595086,6598272,6598270,6601456,6604644,6607830,6607828,6611014,6614202,6617388,6617386,6620574,6620572,6623758,6626946,6636504,6636502,6639690,6639688,6642876,6642874,6646062,6646060,6655620,6658806,6658804,6661992,6661990,6665176,6674736,6677922,6677920,6681106,6684294,6684292,6687478,6690666,6703408,6738456,6741642,6741640,6751200,6763944,6767130,6767128,6770314,6779874,6783060,6783058,6786246,6786244,6789430,6798990,6802176,6805362,6805360,6808546,6814920,6818104,6824478,6824476,6827664,6827662,6830848,6837222,6837220,6840408,6843594,6846780,6846778,6849964,6853150,6875454,6878638,6885012,6888196,6897691,6939172,6948732,6951918,6951916,6955104,6955102,6958288,6964662,6967846,6974220,6977404,6980592,6983778,6983776,6986962,6990150,6993336,6993334,6996520,6999708,7002894,7002892,7006078,7012452,7015638,7015636,7018824,7018822,7031568,7034754,7037938,7041126,7044312,7050684,7053868,7057056,7060242,7063426,7066614,7069798,7082544,7085730,7085728,7088916,7088914,7092102,7092100,7095286,7098474,7098472,7101660,7101658,7104844,7120774,7162194,7165380,7165378,7168564,7171750,7174938,7178124,7187682,7187680,7190866,7194054,7197240,7197238,7200424,7203612,7203610,7206798,7206796,7209982,7213170,7216356,7216354,7219540,7225914,7229098,7232286,7232284,7235472,7235470,7238658,7238656,7241844,7241842,7248216,7254588,7254586,7257774,7257772,7260960,7260958,7264144,7270518,7273704,7273702,7276888,7280076,7283262,7283260,7286448,7286446,7289634,7289632,7292820,7292818,7296006,7296004,7299192,7299190,7302376,7305564,7308750,7308748,7311936,7311934,7315122,7315120,7318308,7318306,7366098,7369284,7372468,7375656,7378842,7378840,7382028,7382026,7385212,7388400,7394772,7397956,7401144,7404330,7404328,7407516,7407514,7410702,7410700,7417074,7420258,7433004,7436190,7436188,7439376,7439374,7442562,7442560,7445748,7445746,7448934,7448932,7452118,7455306,7461678,7464864,7464862,7468050,7468048,7471236,7471234,7474420,7477608,7480794,7480792,7483978,7487166,7490352,7490350,7493538,7493536,7496724,7496722,7499908,7509468,7512654,7515840,7515838,7519024,7541326,7576374,7576372,7579560,7579558,7582746,7585932,7585930,7589118,7589116,7592302,7598676,7601860,7605048,7608234,7608232,7611418,7614606,7617790,7627350,7630536,7630534,7633720,7636908,7640094,7640092,7643280,7643278,7646464,7649652,7652836,7656024,7656022,7659208,7662396,7665582,7671952,7687884,7691070,7691068,7694254,7697442,7700626,7703814,7707000,7706998,7710184,7716558,7716556,7719744,7719742,7722930,7722928,7726114,7745230,7748418,7751602,7754788,7789834,7799394,7802580,7802578,7805766,7805764,7808952,7808950,7812138,7812136,7818510,7821694,7824882,7828066,7843998,7847184,7847182,7850370,7850368,7853554,7856742,7859926,7875858,7885416,7888602,7888600,7891788,7891786,7894974,7894972,7898160,7898158,7901346,7901344,7904530,7907718,7910902,7914090,7917274,7926834,7930020,7930018,7933206,7933204,7936390,7939578,7942762,7955508,7987368,7990552,7993738,7996926,8000112,8000110,8003296,8006484,8009668,8016040,8019228,8022414,8022412,8025598,8035158,8038342,8041530,8044716,8044714,8047900,8051088,8054274,8054272,8057460,8057458,8060646,8060644,8063830,8067018,8070202,8079762,8082946,8095690,8098878,8102062,8108436,8111620,8117994,8121180,8121178,8124366,8124364,8127550,8130738,8130736,8133922,8156224,8159410,8162598,8165782,8200830,8204014,8210388,8213574,8213572,8216760,8219946,8219944,8223132,8223130,8226316,8235876,8239060,8254992,8258178,8258176,8261364,8261362,8264550,8264548,8267736,8267734,8270920,8274108,8277292,8286852,8290038,8290036,8293222,8302782,8305966,8312340,8315526,8315524,8318710,8321898,8325082,8328270,8331456,8331454,8334642,8334640,8337828,8337826,8341014,8341012,8344200,8347386,8347384,8350570,8356942,8360130,8363316,8363314,8376058,8414292,8417478,8417476,8420664,8420662,8423848,8427036,8430222,8433406,8436594,8439780,8455710,8458896,8458894,8462080,8478012,8478010,8481196,8487568,8490756,8493942,8497128,8497126,8500314,8500312,8503498,8516244,8519428,8522616,8525802,8525800,8528988,8528986,8532174,8532172,8535360,8535358,8538544,8541732,8544918,8544916,8548102,8551290,8551288,8554474,8557660,8560848,8579964,8583150,8583148,8624568,8627754,8627752,8630940,8630938,8634126,8634124,8637312,8637310,8640496,8653242,8656428,8659612,8665986,8669172,8669170,8672358,8672356,8675544,8675542,8678730,8678728,8681916,8681914,8685100,8691472,8701030,8704218,8704216,8707404,8707402,8710590,8710588,8713776,8713774,8716962,8720148,8720146,8723332,8729706,8732890,8758380,8761566,8761564,8764750,8767938,8780617,8790240,8793424,8844400,8853960,8853958,8857144,8860332,8863516,8866704,8869890,8869888,8873074,8879448,8879446,8882634,8882632,8885820,8885818,8889006,8892192,8892190,8895376,8908122,8911308,8914494,8917680,8917678,8920866,8920864,8927238,8930424,8933610,8933608,8936796,8936794,8939982,8939980,8943166,8946354,8949540,8949538,8952726,8952724,8959098,8962282,8965470,8968654,8978214,8994144,8997328,9032376,9035560,9038748,9041932,9045120,9048306,9051490,9054678,9057864,9057862,9061048,9064236,9067420,9070608,9073794,9073792,9076978,9080166,9083350,9092910,9099282,9099280,9102468,9102466,9105654,9105652,9108838,9124770,9127956,9127954,9131142,9131140,9134326,9140700,9143884,9147072,9150256,9159816,9163002,9163000,9169374,9172558,9175746,9185302,9204418,9207604,9252210,9264954,9268140,9268138,9271326,9271324,9274510,9277698,9280882,9287256,9287254,9290442,9290440,9293628,9293626,9296814,9296812,9299998,9312744,9315928,9322302,9325486,9328674,9331860,9331858,9335044,9341418,9344604,9344602,9347788,9350976,9354160,9357346,9360534,9363718,9366906,9366904,9370092,9370090,9373278,9376464,9376462,9382836,9386022,9386020,9389208,9389206,9392392,9395580,9401950,9446556,9449740,9462486,9465672,9468856,9472044,9475228,9478416,9478414,9481600,9494344,9497532,9500718,9500716,9503904,9503902,9507088,9510276,9513462,9513460,9516648,9516646,9519834,9523018,9542136,9545322,9545320,9548508,9548506,9551692,9554880,9558064,9564438,9567624,9567622,9570810,9570808,9573996,9573994,9577182,9577180,9583554,9583552,9589926,9596296,9599484,9621786,9647274,9653646,9656830,9660018,9675948,9679134,9679132,9682320,9682318,9685504,9688692,9691876,9695064,9701436,9704620,9710994,9714180,9714178,9717364,9726924,9730108,9733296,9742854,9749226,9749224,9752412,9752410,9755596,9761970,9761968,9765156,9765154,9768342,9771526,9781086,9781084,9784272,9784270,9790642,9793828,9809760,9809758,9812944,9857550,9860734,9870294,9873480,9873478,9876666,9876664,9879852,9879850,9883038,9886222,9889410,9892596,9892594,9895782,9895780,9898968,9898966,9905340,9908524,9918084,9921270,9921268,9924456,9924454,9927640,9930828,9934012],"keep":2551}
const skipped245=new Set(Cuts.blocked),clear245=(i,j)=>!skipped245.has(Math.min(i,j)*SedgeBend.n+Math.max(i,j))
function allowed245(a){return {...a,steps:a.steps.map((r,i)=>r.filter(e=>clear245(i,e.to)))}}
const DockDay=(()=>{
 const T=SedgeBend,check=T.check,routes=new Map(),tables=new Map()
 const loc={...T.points,H:{i:T.id(40,21),label:'白浆塔'}}
 const at=k=>loc[k].i,name=k=>loc[k].label
 const c=['#594135','#a8312b','#235c77','#17735b'],people=['余伯','柳青','阿虹','陶九'],bases=['A','D','E','G']
 const groups=['纸行','茶户'],policies=['先到先走','先发纸船','先发茶船','停航养滩']
 const seal=n=>n>0?6:n<0?30:12
 const close=dayEnd,size=720,days=3,total=size*days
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
    if(!tables.has(k))tables.set(k,allowed245(T.field({mask:k?2:10,high:1,kind:0})))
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

 const ClockRiver=(()=>{
 const T=SedgeBend,U=ReedStops,I=FarInk,J=DockDay,check=T.check
 const go=Object.fromEntries(Object.keys(J.loc).map(k=>[k,J.at(k)]))
 const M=I.temple,S=T.id(51,25),R=T.id(49,23),H=go.H,C=go.C
 Object.assign(go,{M,S,R})
 const points=U.where(),land=new Map(Object.values(J.loc).map(v=>[v.i,v.label]))
 points.forEach((i,j)=>land.set(i,U.catalog[j].label))
 land.set(S,'石上白印');land.set(R,'挂绳松')
 const title=i=>land.get(i)||'东 '+T.x(i)+'　北 '+T.y(i)
 const fixed={format:'work-river/1-'+dayEnd,rain:0,start:168,origin:M,permit:C,finish:C,fee:5,pledge:2,need:0}
 const ids=['敲钟','查验','等到收船','取船单','送回船单','等五分钟','登架','下架','盖茶签','等到下个事件']
 function valid(q){
   check(q?.format===fixed.format,'区域版本不符')
   let r={...fixed}
   for(let k of ['rain','start','origin','permit','finish','fee','pledge','need']){
      check(Number.isInteger(q[k]),'参数不全 '+k);r[k]=q[k]
   }
   check([0,1].includes(r.rain)&&r.start>=100&&r.start<=215&&r.fee>=1&&r.fee<=35,'起时、天气或验签不合')
   let usable=[...Object.values(go),...points].filter(v=>v!==H)
   check([r.origin,r.permit,r.finish].every(x=>usable.includes(x)),'地点需要设在可办事的路标')
   check([0,1,2].includes(r.pledge)&&[0,1,2].includes(r.need),'委托条件错误')
   return r
 }
 const roadCache=new Map()
 function surface(closed,already){
    let k=closed?(already?2:1):0
    if(!roadCache.has(k)){
       let x=J.table(false)
       let a={...x,steps:x.steps.map((line,i)=>line.filter(e=>!closed||x.deck[e.to]!==3||already&&x.deck[i]===3).map(e=>({...e,time:Math.ceil(e.time),value:Math.ceil(e.time)+e.time/1e4})))}
       roadCache.set(k,a)
    }
    return roadCache.get(k)
 }
 function field(z){
    return surface(z.v.storm,J.table(0).deck[z.i]===3)
 }
 function script(z){
    let q=J.def()
    q.plan[0]={rain:z.q.rain,call:z.call,rule:z.rule}
    let sim=J.initial(q),vs=[]
    for(let i=0;i<720;i++){J.step(sim);vs.push(J.frame(sim))}
    z.events=sim.log;z.bill=sim.outcomes[0];z.vs=vs;z.v=vs[z.t]
 }
 function fresh(q=fixed){
    q=valid(q)
    let z={q,i:q.origin,t:q.start,call:-1,rule:0,seal:false,taken:[],seen:[q.origin],stamps:[false,false],paper:false,done:false,high:false,history:[],notes:[],v:null}
    script(z)
    z.notes.push([z.t,'到达'+title(z.i)+'。先看旧钟委托。'])
    return z
 }
 const path=(z,i)=>T.inside(i)?T.route(field(z),z.i,i):null
 const progress=z=>z.stamps.filter(Boolean).length
 const met=z=>progress(z)>=z.q.need
 const prompt=z=>{
    if(z.done)return z.bill.who<0?'已交空船单':(J.groups[z.bill.who]+'已发 · 船单送达')
    if(z.t>=719)return '天已黑 · 可以撤一步或另开一局'
    if(z.paper)return '把船单送回'+title(z.q.finish)
    if(z.t>=J.close)return '去白浆塔取'+(z.bill.who<0?'空船单':'船单')
    if(z.call>=0)return '钟已响 · '+J.fmt(J.close)+' 在塔边取单'
    if(!met(z))return '沿山脊查白印 '+progress(z)+' / '+z.q.need
    if(!z.seal)return '去'+title(z.q.permit)+'领'+(z.q.pledge===1?'纸':'茶')+'签，再上塔敲钟'
    return '到白浆塔敲钟，让余伯赶在收船前开台'
 }
 function actions(z){
   let l=[],at=z.i
   if(z.t>=719||z.done)return l
   if(z.high)return z.taken.includes(at)||z.t>713?[7]:[7,1]
   if(z.call<0&&z.t<J.close&&at===H&&met(z))l.push(0)
   if(z.call<0&&!z.seal&&z.t<J.close&&at===z.q.permit&&z.q.pledge)l.push(8)
   if(z.t<J.close&&at===H)l.push(2)
   if(z.t>=J.close&&!z.paper&&at===H)l.push(3)
   if(z.paper&&at===z.q.finish)l.push(4)
   if((at===M||at===points[8])&&z.t+12<=719)l.push(6)
   if(land.has(at)&&!z.taken.includes(at))l.push(1)
   l.push(5,9)
   return l.filter(k=>z.t+price(z,k)<=719)
 }
 const label=(z,k)=>k===8?('领'+(z.q.pledge===2?'茶':'纸')+'签 ＋'+z.q.fee):k===1?'查看'+title(z.i)+' ＋2':k===2?'等到 '+J.fmt(J.close)+'':ids[k]
 function price(z,k){return k===9?(z.events.find(q=>q.t>z.t)?.t??719)-z.t:k===8?z.q.fee:k===1?2:k===5?5:k===2?J.close-z.t:k===6?8:k===7?4:k===3||k===4?1:0}
 function dispatch(z,action){
    check(!z.done&&z.t<719,'本趟已结束')
    check(Number.isInteger(action),'操作必须为整数')
    let t=z.t,i=z.i,dt,msg
    if(action>=0){
       check(!z.high,'先下架')
       let e=field(z).steps[i].find(v=>v.to===action)
       check(!!e,'此处不能直接通过')
       dt=e.time;check(t+dt<=719,'赶在天黑前走不完这一步')
       z.i=action
       if(!z.seen.includes(z.i))z.seen.push(z.i)
       if(land.has(z.i))msg='到了'+title(z.i)
       if([S,R].includes(z.i)&&!z.stamps[+(z.i===R)])msg='脚边有白印，停下可查看。'
    }else{
       let k=-action-1
       check(actions(z).includes(k),'此刻不能'+(ids[k]||'办事'))
       dt=price(z,k);check(t+dt<=719,'剩余时间不够')
       switch(k){
       case 0:
          z.call=t;z.rule=z.seal?z.q.pledge:0;script(z)
          msg=t>J.close-12?'收船前来不及解锁。':z.bill.open<0||z.bill.open>J.close?'余伯已应钟，但今天赶不上开台。':'钟响。'+(z.seal?J.groups[z.rule-1]+'优先。':'先到先发。')+'等余伯过桥。'
          break
       case 1:{
          z.taken.push(i)
          let p=U.catalog[points.indexOf(i)]
          if(i===S){z.stamps[0]=true;msg='白色浆滴沿坡向西南。磨痕里扎着一根朱绳。'}
          else if(i===R){z.stamps[1]=true;msg='松枝系了半根绳。从枝缝里望见塔的白檐。'}
          else if(i===M)msg='空架下的绳磨白了。题记说旧钟下山去看纸船。'
          else if(i===H)msg='钟下压着渡条。听到响声的人要从西岸赶来。'
          else if(i===C)msg='学宫里贴着名单。对岸托人来领一张茶货优先签。'
          else if(p)msg=p.shape+'。'+p.line
          else msg=title(i)+'的布告栏写着收船时刻 '+J.fmt(J.close)+'。'
          break
       }
       case 2:msg='等到收船。'+(z.bill.who<0?z.bill.why:J.groups[z.bill.who]+'的货已走。');break
       case 3:z.paper=true;msg=z.bill.who<0?'收回空船单，仍要交代缘由。':'抄下船单 · '+J.groups[z.bill.who];break
       case 4:z.done=true;msg='交单。'+(z.bill.who<0?'今天没能运出货。':J.groups[z.bill.who]+'交付。');break
       case 5:msg='歇了五分钟。';break
       case 6:z.high=true;msg='登上八米台。环顾后记得下架。';break
       case 7:z.high=false;msg='回到地面。';break
       case 9:msg='原地等到 '+J.fmt(t+dt)+'。'+(z.events.find(q=>q.t===t+dt)?.msg||'收市。');break
       case 8:z.seal=true;msg=J.groups[z.q.pledge-1]+'优先签已盖。它只在两家都在场时改变顺序。';break
       }
    }
    z.t+=dt;z.v=z.vs[z.t]
    if(msg)z.notes.push([z.t,msg])
    z.history.push(action)
    return {from:i,to:z.i,t0:t,t1:z.t,msg}
 }

 

 function plan(z,to){
    if(!T.inside(to)||z.done||z.high||z.t===719)return null
    const way=[z.i],times=[z.t]
    let j=z.i,t=z.t,reroute=0
    for(let limit=0;limit<4&&to!==j;limit++){
       let stage=z.vs[t].storm
       let road=T.route(surface(stage,J.table(0).deck[j]===3),j,to)
       if(!road)return null
       for(let k of road.path.slice(1)){
          let u=surface(z.vs[t].storm,J.table(0).deck[j]===3),e=u.steps[j].find(s=>s.to===k)
          if(!e)break
          t+=e.time
          if(t>719)return null
          way.push(k);times.push(t);j=k
          if(stage!==z.vs[t].storm&&j!==to){reroute++;break}
       }
    }
    if(j!==to)return null
    return {path:way,delta:t-z.t,until:t,times,reroute,metres:way.slice(1).reduce((sum,i,k)=>sum+8*T.delta(i,way[k]),0)}
 }
 function trip(z,i){
   let r=plan(z,i)
   check(r,'路不通 '+title(i))
   for(let step of r.path.slice(1))dispatch(z,step)
   return r
 }
 function play(z,ops){
   for(let v of ops){
      if(typeof v==='string')trip(z,go[v])
      else dispatch(z,v)
   }
   return z
 }
 function replay(q,list){
   check(Array.isArray(list)&&list.length<800,'操作表过长')
   let z=fresh(q)
   for(let act of list)dispatch(z,act)
   return z
 }
 function save(z){return {format:'clock-river/1',settings:z.q,history:z.history.slice()}}
 function load(v){
   check(v?.format==='clock-river/1','船单版本错误')
   return replay(v.settings,v.history)
 }
 function summary(z){
    return {i:z.i,t:z.t,done:z.done,rang:z.call,seal:z.seal,clues:progress(z),who:z.v.closed?z.v.who:-2,trust:z.v.trust,stock:z.v.stock,sold:z.v.sold,hoisted:z.high,seen:z.seen.length,notes:z.notes}
 }
 const deals=[
  ['先到先走',{},['H',-1,-3,-4,'C',-5]],
  ['借学宫茶签',{},['C',-9,'H',-1,-3,-4,'C',-5]],
  ['看完再出发',{},[-2,'C',-9,'H',-1,-3,-4,'C',-5]],
  ['风雨带茶签',{rain:1},['C',-9,'H',-1,-3,-4,'C',-5]],
  ['沿途查两印',{need:2},['S',-2,'R',-2,'H',-1,-3,-4,'C',-5]]
 ]
 function record(k=0){
    let [name,extra,list]=deals[k],z=fresh({...fixed,...extra});play(z,list)
    return {name,settings:z.q,list:z.history,summary:summary(z)}
 }
 return {T,I,U,J,M,R,S,H,C,fixed,points,go,title,land,ids,valid,field,fresh,script,path,plan,progress,met,prompt,actions,label,price,dispatch,trip,play,replay,save,load,summary,deals,record}
})()

 return ClockRiver
}
const TicketPress=(()=>{
 const T=SedgeBend
 const base=makeDock(352)
 const preset={format:'isle-desk/1',start:166,origin:base.M,permit:base.C,finish:base.C,pledge:2,need:0,fee:5,rain:0,limit:352}
 const examples=[
  ['容得下两分钟',{}],
  ['签在旧纤碑',{start:122,permit:base.points[3],finish:base.go.B,limit:375}],
  ['无人兑现的茶签',{rain:1}],
  ['巡山看白印',{need:2,limit:400,fee:3,start:140,permit:base.R}],
  ['逆水取纸',{pledge:1,start:130,origin:base.go.F,finish:base.go.G,permit:base.points[5],need:1,limit:345}],
  ['山路先开后封',{rain:1,origin:base.go.D,permit:base.points[9],start:102,limit:413,need:1}]
 ]
 const validate=v=>{
   exactFields(v,'format start origin permit finish pledge need fee rain limit','委托')
   if(v.format!==preset.format)throw Error('委托版本不符')
   let H=makeDock(v.limit)
   if(![1,2].includes(v.pledge))throw Error('要指定纸户或茶户')
   let q=H.valid({...v,format:H.fixed.format})
   return {H,q}
 }
 function permute(r){
   if(!r.length)return [[]]
   return r.flatMap((a,j)=>permute(r.filter((b,i)=>i!==j)).map(g=>[a,...g]))
 }
 function patterns(q,H){
   let v=q.need===2?[[H.S,H.R]]:q.need===1?[[H.S],[H.R]]:[[]]
   return v.flatMap(group=>[false,true].flatMap(signed=>permute(signed?[...group,-q.permit]:group).map(seq=>({seq,signed}))))
 }
 function test(H,q,p,detour=false){
   let z=H.fresh(q),name=x=>x<0?'签·'+H.title(-x):'印·'+H.title(x),log=[],phase='进山'
   function visit(i,type){
      let edge=H.plan(z,i)
      if(!edge)throw Error('走不到'+H.title(i))
      let row=[z.t,edge.until,H.title(i),edge.reroute]
      for(let step of edge.path.slice(1))H.dispatch(z,step)
      log.push(row)
      if(type)H.dispatch(z,type)
   }
   let title=(p.seq.length?p.seq.map(name).join(' → ')+' → ':'')+'塔'
   let base={title,signed:p.signed,seq:p.seq,log,met:false,who:-2,rang:-1,open:-1}
   try{
     if(detour){
        if(q.need&&(q.origin===H.S||q.origin===H.R))throw Error('出生点是必查线索，不能另算题记')
        H.dispatch(z,-2)
     }
     for(let d of p.seq)visit(Math.abs(d),d<0?-9:-2)
     phase='敲钟';visit(H.H)
     base.arrival=z.t
     H.dispatch(z,-1)
     base.rang=z.call
     H.dispatch(z,-3)
     Object.assign(base,{who:z.bill.who,reason:z.bill.why,open:z.bill.open,ready:z.bill.ready,trust:z.bill.trust})
     phase='交单';H.dispatch(z,-4);visit(z.q.finish,-5)
     let met=z.seal===true&&z.bill.who===q.pledge-1
     return {...base,met,end:z.t,save:H.save(z),summary:H.summary(z)}
   }catch(e){return {...base,error:phase+'　'+e.message}}
 }
 function inspect(v){
   let {H,q}=validate(v),patterns0=patterns(q,H)
   let rows=patterns0.map(p=>test(H,q,p))
   let viable=rows.filter(o=>o.met).sort((a,b)=>a.rang-b.rang)
   let pick=viable[0]||rows.find(r=>r.signed&&!r.error)||rows.find(r=>r.signed)||rows[0]
   let pressure=test(H,q,pick,true)
   return {H,q,rows,pick,pressure,viable}
 }
 function compare(v,rows,replay){
   let {H,q}=validate(v)
   exactFields(replay,'format history settings','回放')
   exactFields(replay.settings,'format start origin permit finish fee rain pledge need','回放设置')
   for(let k of Object.keys(q))if(q[k]!==replay.settings[k])throw Error('回放与当前委托不合 · '+k)
   let z=H.load(replay),s=H.summary(z)
   let exact=rows.find(r=>r.save?.history.join()===replay.history.join())
   return {s,met:s.done&&s.seal&&s.who===q.pledge-1,match:exact?.title||'',history:replay.history}
 }
 return {preset,base,examples,validate,test,inspect,compare}
})()
if(typeof module!=='undefined')module.exports=TicketPress
