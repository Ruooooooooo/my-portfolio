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
const SedgeRoads=(()=>{
 const T=SedgeBend
 const orders=[
  {from:'A',to:'F',kind:2,limit:100,name:'埠头运灰'},
  {from:'B',to:'C',kind:1,limit:150,name:'抄坊送书'},
  {from:'D',to:'E',kind:0,limit:100,name:'坡上传讯'}
 ]
 function inspect(mask,avoid=1,swap=0,budget=6){
   const work=orders.map((p,i)=>i===2&&swap?{...p,kind:1,limit:180}:p)
   let rows=[],cost=0
   for(let [i,order] of work.entries())for(let high of [0,1]){
     const a=T.field({mask,avoid,high,kind:order.kind}),r=T.byName(a,order.from,order.to)
     cost=a.cost
     rows.push({i,high,order,r,ok:!!r&&r.time<=order.limit&&r.fragile<=1e-7})
   }
   return {mask,cost,budget,work,rows,fine:rows.every(v=>v.ok)&&cost<=budget,nt:rows.filter(v=>v.ok).length}
 }
 function compare(avoid,swap,budget){
   return Array.from({length:16},(_,i)=>inspect(i,avoid,swap,budget))
 }
 function save(v){
   T.check(Array.isArray(v.bases)&&v.bases.length===2&&v.bases.every(i=>T.inside(i))&&v.bases[0]!==v.bases[1],'请选择两个不同的岸上坐标')
   T.check([0,1].includes(v.swap)&&Number.isInteger(v.budget)&&v.budget>=2&&v.budget<=13,'运单或预算无效')
   const r=inspect(v.mask,v.avoid,v.swap,v.budget)
   const {mask,avoid,swap,budget,bases}=v
   return {format:'sedge-plan/1',mask,avoid,swap,budget,bases:[...bases]}
 }
 function read(v){
   T.check(v&&v.format==='sedge-plan/1'&&Number.isInteger(v.mask)&&[0,1,2].includes(v.avoid),'请用洲图工程')
   return save(v)
 }
 function testBases(v){
   let b=v.bases.map(T.site),pair=T.route(T.field({mask:v.mask,high:1,kind:1,avoid:v.avoid}),b[0].i,b[1].i)
   let across=(T.x(b[0].i)-T.stream(T.y(b[0].i)))*(T.x(b[1].i)-T.stream(T.y(b[1].i)))<0
   return {b,across,pair,ok:across&&!!pair&&b.every(v=>v.build)}
 }
 return {orders,inspect,compare,save,read,testBases}
})()
if(typeof module!=='undefined')module.exports={SedgeBend,SedgeRoads}
