const Delta=(()=>{
function hash(x,y,s,period=0){
 if(period){x=(x%period+period)%period;y=(y%period+period)%period}
 let v=Math.imul(x,0x9e3779b1)^Math.imul(y,0x85ebca6b)^Math.imul(s+71,0x27d4eb2d)
 v=Math.imul(v^(v>>>16),0x45d9f3b);v=Math.imul(v^(v>>>15),0x119de1f3)
 return (v^(v>>>16))>>>0
}
const unit=(x,y,s)=>hash(x,y,s)/4294967296
const X=[0,42,84,112,154,196],Z=[0,32,64,96,128],vw=[4,4,4,4,4,4],hw=[4,4,6,4,4]
function road({bridges=7}={}){
 if(!Number.isInteger(bridges)||bridges<0||bridges>7)throw Error('bridge bits')
 let nodes=[],edges=[]
 function edge(a,b,w,bridge){
   let A=nodes[a],B=nodes[b],open=!bridge||!!(bridges&(1<<(A.j-1)))
   edges.push({id:'R'+a+'-'+b,a,b,w,bridge,open,len:Math.hypot(A.x-B.x,A.z-B.z)})
 }
 for(let j=0;j<5;j++)for(let i=0;i<6;i++){
  let k=j*6+i
  nodes.push({id:k,i,j,x:X[i],z:Z[j]})
  if(j)edge(k-6,k,vw[i],false)
  if(i>0&&(i!==3||(j>0&&j<4)))edge(k-1,k,hw[j],i===3)
 }
 return {nodes,edges}
}
function route({nodes,edges},from=12,to=17){
 if(!nodes[from]||!nodes[to])throw Error('bad station')
 let d=nodes.map(()=>Infinity),pre=d.map(()=>null),todo=new Set(nodes.map(n=>n.id))
 d[from]=0
 while(todo.size){
   let v=null,c=Infinity
   for(let i of todo)if(d[i]<c){v=i;c=d[i]}
   if(v===null||v===to)break
   todo.delete(v)
   for(let e of edges){
    if(!e.open||(e.a!==v&&e.b!==v))continue
    let j=e.a===v?e.b:e.a,k=c+e.len
    if(k<d[j]){pre[j]=v;d[j]=k}
   }
 }
 if(!Number.isFinite(d[to]))return {cost:null,path:[]}
 let path=[]
 for(let i=to;i!==null;i=pre[i])path.unshift(i)
 return {cost:d[to],path}
}
function town({seed=18,bridges=7,desired=10}={}){
 if(!Number.isInteger(seed)||!Number.isInteger(desired)||desired<7||desired>17)throw Error('seed / frontage')
 const r=road({bridges}),lots=[],blocks=[]
 for(let j=0;j<4;j++)for(let i of [0,1,3,4]){
   let id='B'+i+'_'+j,zone=i===0||i===4?'lane':(i===1&&j===1||i===3&&j===2)?'square':i===1?'shop':'yard'
   let x=X[i]+vw[i]/2+1,z=Z[j]+hw[j]/2+1,x1=X[i+1]-vw[i+1]/2-1,z1=Z[j+1]-hw[j+1]/2-1,w=x1-x,h=z1-z
   blocks.push({id,i,j,x,z,w,h,zone})
   if(zone==='square')continue
   let n=Math.min(Math.floor(w/7),Math.max(1,Math.round(w/desired)))
   for(let side of [0,1]){
     let addr=(i+6*j)*2+side
     let weights=Array.from({length:n},(_,k)=>.6+.8*unit(addr,k,seed)),sum=weights.reduce((a,b)=>a+b)
     let used=0,prev=0
     for(let k=0;k<n;k++){
       used+=weights[k]
       let line=7*k+7+Math.round((w-7*n)*1000*used/sum)/1000
       let left=x+prev,depth=(h-2)*.5,bottom=side?z1-depth:z,front=z+(h*side)
       let doorX=(x+line+left)*.5
       lots.push({id:id+(side?'S':'N')+k,block:id,zone,side,x:left,z:bottom,w:line-prev,h:depth,front,n,k,
           door:[doorX,front],street:[doorX,Z[j+side]],road:'R'+((j+side)*6+i)+'-'+((j+side)*6+i+1),addr:addr*16+k})
       prev=line
     }
   }
 }
 return {schema:'quay-town/1',unit:'m',basis:'X east / Y up / Z south',params:{seed,bridges,desired},canal:[87,109],...r,route:route(r),blocks,lots}
}
return {town,route,road,hash,unit}
})()
if(typeof module==='object')module.exports=Delta
