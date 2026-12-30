// 渡月  /  16 × 8, N,E,S,W. One step pays for the destination.
// No dependencies. Load in a browser, or use require('./Course.js') in Node.
function Passage(){
 const W=16,H=8,N=W*H,XY=k=>[k%W,k>>4],id=(x,y)=>W*y+x
 const pond="0001110000011100/0111111111111110/1110011111000111/1100001100011111/1111001000001110/0111000011100110/0011111111111100/0000110011111000"
 const home=49,pier=62
 const valid=k=>Number.isInteger(k)&&k>=0&&k<N
 function read(x){
    if(x&&x.schema==='pond/1'){
       if(x.width!==16||x.height!==8||x.origin!=='top-left'||typeof x.board!=='string'||!/^[01]{16}(?:\/[01]{16}){7}$/.test(x.board))throw Error('请使用印塘保存的 16 × 8 地图。')
       const cost=[...x.board.replaceAll('/','')].map(Number)
       const start=cost[home]?home:cost.indexOf(1)
       let end=cost[pier]?pier:cost.lastIndexOf(1)
       if(start<0)throw Error('图里没有水，先留一格水再出航。')
       if(start===end)end=cost.indexOf(1)===start?cost.lastIndexOf(1):cost.indexOf(1)
       return {schema:'moon/1',cost,start,end}
    }
    if(!x||x.schema!=='moon/1')throw Error('需要渡月的航图或印塘的地图。')
    const {cost,start,end}=x
    if(!Array.isArray(cost)||cost.length!==N||!Array.from(cost).every(c=>[0,1,6].includes(c)))throw Error('地图需有 128 格，每格为 0、1 或 6。')
    if(!valid(start)||!valid(end)||!cost[start]||!cost[end])throw Error('船与渡口都要放在水面上。')
    return {schema:'moon/1',cost:cost.slice(),start,end}
 }
 function preset(what='lake'){
    let t=read({schema:'pond/1',width:16,height:8,origin:'top-left',board:pond})
    if(what!=='calm')t.cost[id(9,1)]=6
    if(what==='block'){t.cost[id(10,1)]=0;t.cost[id(6,6)]=0}
    if(what==='small'){
       t.cost.fill(0)
       for(let k of [53,54,55,56,57,69,70,71,72,73])t.cost[k]=1
       t.start=53;t.end=57;t.cost[55]=6
    }
    return t
 }
 const manhattan=(a,b)=>Math.abs(a%16-b%16)+Math.abs((a>>4)-(b>>4))
 function neighbors(k,cost){
    let x=k%16,y=k>>4,a=[]
    if(y>0&&cost[k-16])a.push(k-16)
    if(x<15&&cost[k+1])a.push(k+1)
    if(y<7&&cost[k+16])a.push(k+16)
    if(x>0&&cost[k-1])a.push(k-1)
    return a
 }
 // A deterministic tie order gives the reader a reproducible film.
 const cmp=(a,b)=>a.f-b.f||a.h-b.h||a.serial-b.serial
 class MinHeap{
    constructor(){this.data=[]}
    push(x){
       let a=this.data,i=a.length
       while(i>0){
          const p=(i-1)>>1
          if(cmp(a[p],x)<=0)break
          a[i]=a[p];i=p
       }
       a[i]=x
    }
    pop(){
       const a=this.data,first=a[0],last=a.pop()
       if(a.length){
          let i=0
          while(2*i+1<a.length){
             let j=2*i+1
             if(j+1<a.length&&cmp(a[j+1],a[j])<0)j++
             if(cmp(last,a[j])<=0)break
             a[i]=a[j];i=j
          }
          a[i]=last
       }
       return first
    }
 }
 // Trace snapshots are for studying tiny maps only. Disable them for normal queries.
 function solve(input,mode='time',record=false){
    if(!['steps','time','star','flow'].includes(mode))throw Error('未知算法')
    const {cost,start,end}=read(input)
    const back=mode==='flow',bfs=mode==='steps'
    const source=back?end:start,target=back?start:end
    const g=Array(N).fill(Infinity),parent=Array(N).fill(-1)
    const visits=[],frames=[],queue=[],heap=new MinHeap()
    let serial=0,head=0,stale=0,changes=[]
    function put(k,d,p){
       const h=mode==='star'?manhattan(k,target):0
       const item={k,g:d,h,f:d+h,serial:serial++}
       g[k]=d;parent[k]=p
       if(bfs)queue.push(item)
       else heap.push(item)
    }
    function save(item=null,skip=false){
       if(record)frames.push({item,skip,changes,g:g.slice(),parent:parent.slice(),visits:visits.slice(),
          work:bfs?queue.slice(head):heap.data.slice()})
    }
    put(source,0,-1)
    save()
    while(bfs?head<queue.length:heap.data.length){
       const item=bfs?queue[head++]:heap.pop()
       const u=item.k
       changes=[]
       if(item.g!==g[u]){stale++;save(item,true);continue}
       visits.push(u)
       if(u===target&&!back){save(item);break}
       for(const v of neighbors(u,cost)){
          // In reverse, v -> u in the original map pays for u, NOT v.
          const inc=bfs?1:back?cost[u]:cost[v],alt=g[u]+inc
          if(record)changes.push({v,inc,old:g[v],alt})
          if(alt<g[v])put(v,alt,u)
       }
       save(item)
    }
    const path=route(parent,source,target,back)
    const time=path.length?path.reduce((a,k,i)=>a+(i?cost[k]:0),0):null
    return {mode,path,time,steps:path.length?path.length-1:null,visits,stale,g,parent,frames}
 }
 function route(parent,source,target,back=false){
    if(source!==target&&parent[target]===-1)return []
    let k=target,p=[]
    while(k!==-1&&p.length<=N){
       p.push(k)
       if(k===source)return back?p:p.reverse()
       k=parent[k]
    }
    throw Error('回溯中断')
 }
 function sample(result,board,step){
    let ix=Math.max(0,Math.min(step,result.frames.length-1)),frame=result.frames[ix]
    const back=result.mode==='flow'
    const root=back?board.end:board.start
    const tip=ix===result.frames.length-1?(back?board.start:board.end):frame.item?frame.item.k:root
    return {ix,frame,tip,trail:route(frame.parent,root,tip,back)}
 }
 return {read,preset,XY,id,neighbors,manhattan,solve,route,sample,MinHeap,cmp}
}
if(typeof module!=='undefined')module.exports=Passage()
