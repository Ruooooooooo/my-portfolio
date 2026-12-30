const Dungeon=(()=>{
function hash(x,y,s,period=0){
 if(period){x=(x%period+period)%period;y=(y%period+period)%period}
 let v=Math.imul(x,0x9e3779b1)^Math.imul(y,0x85ebca6b)^Math.imul(s+71,0x27d4eb2d)
 v=Math.imul(v^(v>>>16),0x45d9f3b);v=Math.imul(v^(v>>>15),0x119de1f3)
 return (v^(v>>>16))>>>0
}
const unit=(x,y,s)=>hash(x,y,s)/4294967296
const W=19,H=15,N=W*H,idx=(x,y)=>y*W+x,S=idx(0,7),G=idx(18,7),bits=[1,2,4,8],opp=[4,8,1,2],tiles=[0,3,5,6,7,9,10,11,12,13,14],weight=[2.2,0,0,1,0,1.4,1,.79,0,1,1.4,.79,1,.79,.79]
const near=Array.from({length:N},(_,i)=>[i<W?-1:i-W,i%W===W-1?-1:i+1,i+W>=N?-1:i+W,i%W===0?-1:i-1])
const ports=(a,b)=>near[a].indexOf(b),range=n=>Array.from({length:n},(_,i)=>i)
function tilesToGraph(mask,open=mask.map(v=>!!v)){
 let edges=[],adj=range(N).map(()=>[]),wrong=[]
 for(let i=0;i<N;i++)for(let d=0;d<4;d++){
   let j=near[i][d],v=!!(mask[i]&bits[d]),u=j<0?(i===S&&d===3||i===G&&d===1):!!(mask[j]&opp[d])
   if(v!==u){wrong.push([i,j]);continue}
   if(v&&j>i){edges.push([i,j]);adj[i].push(j);adj[j].push(i)}
 }
 let seen=new Set(),path=[],components=0,main
 function visit(start){
   let q=[start],pre={[start]:-1};seen.add(start)
   for(let k=0;k<q.length;k++){
     for(let j of adj[q[k]])if(!seen.has(j)){seen.add(j);pre[j]=q[k];q.push(j)}
   }
   if(start===S){
     main=q
     if(G in pre)for(let i=G;i!==-1;i=pre[i])path.unshift(i)
   }
   components++
 }
 visit(S)
 for(let i of range(N))if(open[i]&&!seen.has(i))visit(i)
 let floor=open.filter(Boolean).length
 return {open,mask,edges,wrong,main,path,components,floor,cycles:edges.length-floor+components}
}
function floorToGraph(input){
 let open=input.map(Boolean),mask=open.map((v,i)=>v?near[i].reduce((n,j,d)=>j>=0&&open[j]?n|bits[d]:n,0):0)
 mask[S]|=8;mask[G]|=2
 return tilesToGraph(mask,open)
}
function cave(seed,steps){
 let open=range(N).map(i=>unit(i,2,seed)>.43)
 function lock(q){
  for(let i=0;i<N;i++)if(near[i].includes(-1))q[i]=false
  q[S]=q[S+1]=q[G]=q[G-1]=true;return q
 }
 lock(open)
 for(let k=0;k<steps;k++){
  let a=open.slice()
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    let wall=0
    for(let j=y-1;j<=y+1;j++)for(let i=x-1;i<=x+1;i++)if((i!==x||j!==y)&&!open[idx(i,j)])wall++
    a[idx(x,y)]=wall===4?open[idx(x,y)]:wall<4
  }
  open=lock(a)
 }
 return {...floorToGraph(open),log:{steps}}
}
function carve(a,b,p,swap){
 let x=a%W,y=Math.floor(a/W),u=b%W,v=Math.floor(b/W)
 const xStep=()=>{while(x!==u){x+=Math.sign(u-x);p[idx(x,y)]=true}},yStep=()=>{while(y!==v){y+=Math.sign(v-y);p[idx(x,y)]=true}}
 p[a]=true
 if(swap){yStep();xStep()}else{xStep();yStep()}
}
function split(seed){
 let open=range(N).map(()=>false),rooms=[],cuts=[]
 function go(x,y,w,h,addr){
   let U=t=>unit(addr,t,seed),vertical=w>=8&&(h<8||w>h||w===h&&U(9)<.5)
   let key=vertical?w:h
   if(key<8){
     let l=x+1,t=y+1,r=x+w-2,b=y+h-2
     for(let v=t;v<=b;v++)for(let u=l;u<=r;u++)open[idx(u,v)]=true
     let p=idx(l+Math.floor(U(4)*(r-l+1)),t+Math.floor(U(3)*(b-t+1)))
     rooms.push(p);return p
   }
   let take=4+Math.floor(U(1)*(key-7)),a,b
   if(vertical){
     cuts.push([x+take,y,x+take,y+h])
     a=go(x,y,take,h,addr*2);b=go(x+take,y,w-take,h,addr*2+1)
   }else{
     cuts.push([x,y+take,x+w,y+take])
     a=go(x,y,w,take,addr*2);b=go(x,y+take,w,h-take,addr*2+1)
   }
   carve(a,b,open,U(5)<.5)
   return U(8)<.5?a:b
 }
 go(0,0,W,H,1)
 for(let [s,t]of [[S,S+1],[G,G-1]]){
  open[s]=true
  let cost=k=>Math.abs(k%W-t%W)+Math.abs(Math.floor(k/W)-7)
  carve(t,rooms.reduce((a,b)=>cost(a)<=cost(b)?a:b),open,t===G-1)
 }
 return {...floorToGraph(open),log:{rooms,cuts}}
}
function graph(seed,extra){
 let sites=[],edges=[],other=[],joins=[],p=range(N),mask=p.map(()=>0)
 for(let y=1;y<H;y+=2)for(let x=1;x<W;x+=2){
  let i=idx(x,y);sites.push(i)
  for(let j of [x<W-2?i+2:-1,y<H-2?i+2*W:-1])if(j>=0)edges.push([i,j,unit(i,j,seed)])
 }
 function root(i){while(p[i]!==i){p[i]=p[p[i]];i=p[i]}return i}
 function link(i,j){let d=ports(i,j);mask[i]|=bits[d];mask[j]|=opp[d]}
 function accept(i,j){let m=(i+j)/2;link(i,m);link(m,j);joins.push([i,j])}
 edges.sort((a,b)=>a[2]-b[2]||a[0]-b[0]||a[1]-b[1])
 for(let [i,j]of edges){
   let a=root(i),b=root(j)
   if(a===b){other.push([i,j]);continue}
   p[a]=b;accept(i,j)
 }
 for(let [i,j]of other.slice(0,extra))accept(i,j)
 link(S,S+1);link(G-1,G);mask[S]|=8;mask[G]|=2
 return {...tilesToGraph(mask),log:{sites,joins,extra}}
}
const bit=m=>1<<m, allow=tiles.reduce((v,m)=>v|bit(m),0)
const memo={}
function inspect(v){
 if(memo[v])return memo[v]
 let sum=0,wl=0,n=0,one=-1,list=[],op=[0,0,0,0]
 for(let m of tiles)if(v&bit(m)){
   let w=weight[m];sum+=w;wl+=w*Math.log(w);n++;one=m;list.push(m)
   for(let d=0;d<4;d++)op[d]|=(m&bits[d])?2:1
 }
 return memo[v]={n,list,sum,one,op,H:n?Math.log(sum)-wl/sum:0}
}
const yes=bits.map(b=>tiles.filter(t=>b&t).reduce((a,t)=>a|bit(t),0))
function wave(seed,policy='loose',limit=2500){
 let dom=new Uint16Array(N).fill(allow),log={choices:0,undo:0,forced:0,policy,limit,first:[]}
 function set(i,d,on){dom[i]&=on?yes[d]:allow^yes[d]}
 for(let i=0;i<N;i++)for(let d=0;d<4;d++)if(near[i][d]===-1)set(i,d,i===S&&d===3||i===G&&d===1)
 if(policy!=='loose')for(let x=0;x<W;x++){set(S+x,1,true);set(S+x,3,true)}
 if(policy==='clash')dom[S+9]&=bit(0)
 function push(D,q){
   for(let k=0;k<q.length;k++){
     let i=q[k],r=inspect(D[i]);if(!r.n)return false
     for(let d=0;d<4;d++){
       let j=near[i][d];if(j<0||r.op[d]===3)continue
       let t=yes[(d+2)%4],newVal=D[j]&(r.op[d]===2?t:allow^t)
       if(D[j]===newVal)continue
       if(!newVal)return false
       D[j]=newVal;q.push(j);log.forced++
     }
   }
   return true
 }
 function solve(D,depth){
   let best=-1,h=Infinity
   for(let i=0;i<N;i++){
     let a=inspect(D[i]);if(!a.n)return null
     if(a.n===1)continue
     let score=a.H+1e-7*unit(i,depth,seed+8)
     if(score<h){h=score;best=i}
   }
   if(best<0)return D
   let record=inspect(D[best]),list=record.list.slice()
   while(list.length&&log.choices<limit){
     let sum=list.reduce((n,t)=>n+weight[t],0),r=sum*unit(depth,best,seed+log.choices*71)
     let j=0
     while(j<list.length-1&&r>=weight[list[j]]){r-=weight[list[j]];j++}
     let t=list.splice(j,1)[0],B=D.slice();B[best]=bit(t);log.choices++
     if(log.first.length<8)log.first.push({i:best,H:record.H,options:record.list.slice(),pick:t,depth})
     if(push(B,[best])){let out=solve(B,depth+1);if(out)return out}
     log.undo++
   }
   return null
 }
 let ok=push(dom,range(N)),out=ok?solve(dom,0):null
 if(!out)return {failure:log.choices>=limit?'limit':'contradiction',log}
 return {...tilesToGraph(Array.from(out,d=>inspect(d).one)),log}
}
function run({mode='wave',seed=12,policy='loose',steps=3,extra=3,limit=2500}={}){
 if(!Number.isInteger(seed)||!['loose','spine','clash'].includes(policy)||!Number.isInteger(steps)||steps<0||steps>8||!Number.isInteger(extra)||extra<0||extra>48||!Number.isInteger(limit)||limit<=0)throw Error('parameters')
 let q=mode==='wave'?wave(seed,policy,limit):mode==='cave'?cave(seed,steps):mode==='cut'?split(seed):mode==='tree'?graph(seed,extra):null
 if(!q)throw Error('mode')
 return {W,H,S,G,params:{mode,seed,policy,steps,extra,limit},...q}
}
return {run,inspect,W,H,N,S,G,tiles,bits,opp,near,weight}
})()
if(typeof module==='object')module.exports=Dungeon
