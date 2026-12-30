// World X and map Y are in metres. Map Y grows downwards.
const names=['逐栋','四叉树','空间哈希','KD 切分','BVH'];
const world=[-80,-50,80,50];
const mid=(r,j)=>(r[j]+r[j+2])/2,half=(r,j)=>(r[j+2]-r[j])/2;
function hull(rs){
 return [0,1].map(j=>Math.min(...rs.map(r=>r[j]))).concat([2,3].map(j=>Math.max(...rs.map(r=>r[j]))))
}
function objects(long=true){
 const rs=[];let seed=148;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 if(long)rs.push([-46,-1,46,1]);
 for(let j=-7;j<7;j++)for(let i=-12;i<12;i++){
   let x=6.4*i+3.2,y=6.7*j+3.35;
   if(Math.abs(y)<7||rand()<.18||Math.abs(x+14)<4)continue;
   let w=rand()*1.82+.7,h=rand()*1.6+.9;
   rs.push([x-w,y-h,x+w,y+h])
 }
 return rs
}
function footprint(x,y,angle,reach){
 let t=angle*Math.PI/180,u=Math.cos(t),v=Math.sin(t)
 let fp=[[1,-1],[reach,-1],[reach,1],[1,1]].map(([s,k])=>[x+u*s-v*k*s*.56,y+v*s+u*k*s*.56])
 let normals=[[1,0],[0,1],...fp.map(([px,py],i)=>[py-fp[(i+1)%4][1],fp[(i+1)%4][0]-px])]
 let axes=normals.map(([a,b])=>{
   let z=fp.map(([x,y])=>a*x+b*y)
   return [a,b,Math.min(...z),Math.max(...z)]
 })
 const hit=r=>axes.every(([a,b,lo,hi])=>{
   let c=a*mid(r,0)+b*mid(r,1),h=Math.abs(a)*half(r,0)+Math.abs(b)*half(r,1)
   return c+h>=lo-1e-8&&c-h<=hi+1e-8
 })
 return {fp,hit,bounds:hull(fp.map(p=>[...p,...p]))}
}
function build(rs,cell=12,leaf=6){
 const ids=rs.map((_,i)=>i),map=new Map,faces=new Map;
 function visit(r,cb){
  for(let i=Math.floor(r[0]/cell);i<=Math.floor(r[2]/cell);i++)
   for(let j=Math.floor(r[1]/cell);j<=Math.floor(r[3]/cell);j++)cb(i+','+j,[i*cell,j*cell,(i+1)*cell,(j+1)*cell])
 }
 for(let id of ids)visit(rs[id],(key,r)=>{
    if(!map.has(key))map.set(key,[]);map.get(key).push(id);faces.set(key,r)
 })
 function quad(r,items,depth){
   let data={r,items:[],kids:[]}
   if(items.length<=leaf||depth===6){data.items=items;return data}
   let x=mid(r,0),y=mid(r,1),bins=[[],[],[],[]];
   for(let k of items){
     let a=rs[k],i=a[2]<=x?0:a[0]>=x?1:-1,j=a[3]<=y?0:a[1]>=y?1:-1;
     if(i<0||j<0)data.items.push(k);else bins[i+2*j].push(k)
   }
   bins.forEach((q,i)=>{if(q.length)data.kids.push(quad([i&1?x:r[0],i&2?y:r[1],i&1?r[2]:x,i&2?r[3]:y],q,depth+1))})
   return data
 }
 function bvh(items){
   let r=hull(items.map(k=>rs[k]))
   if(items.length<=leaf)return {r,items,kids:[]}
   let j=half(r,1)>half(r,0)?1:0
   let order=items.slice().sort((a,b)=>mid(rs[a],j)-mid(rs[b],j)),s=order.length>>1
   return {r,items:[],kids:[bvh(order.slice(0,s)),bvh(order.slice(s))]}
 }
 // Children own centers. Split pruning must account for objects that extend over the split.
 function kd(r,items,depth){
   let pad=[0,1].map(j=>Math.max(...items.map(k=>half(rs[k],j))))
   let data={r:[r[0]-pad[0],r[1]-pad[1],r[2]+pad[0],r[3]+pad[1]],items:[],kids:[]}
   if(items.length<=leaf){data.items=items;return data}
   let j=depth%2,order=items.slice().sort((a,b)=>mid(rs[a],j)-mid(rs[b],j)),s=order.length>>1
   let plane=(mid(rs[order[s-1]],j)+mid(rs[order[s]],j))*.5
   let first=r.slice(),second=r.slice();first[j+2]=plane;second[j]=plane
   data.kids=[kd(first,order.slice(0,s),depth+1),kd(second,order.slice(s),depth+1)]
   return data
 }
 let roots=[null,quad(world,ids,0),null,kd(world,ids,0),bvh(ids)]
 function query(q,mode){
   const seen=[],cand=new Set();let refs=0;
   const add=items=>{for(let i of items){refs++;cand.add(i)}}
   function walk(node){
     let pass=q.hit(node.r);seen.push([node.r,pass])
     if(pass){add(node.items);for(let k of node.kids)walk(k)}
   }
   if(mode===0)add(ids)
   else if(mode===2)visit(q.bounds,(key,r)=>{
     let pass=q.hit(r)
     seen.push([r,pass]);if(pass)add(map.get(key)||[])
   })
   else walk(roots[mode])
   const list=[...cand].filter(i=>q.hit(rs[i])).sort((a,b)=>a-b)
   return {list,seen,cand,refs}
 }
 return query
}
function audit(){
 let tests=0
 for(let present of [false,true])for(let g of [4,12,28]){
   let rs=objects(present),query=build(rs,g)
   for(let i=0;i<151;i++){
      let q=footprint(i*73%165-82,i*17%100-50,i*37%360,12+i*19%74)
      let ref=query(q,0).list.join(',')
      for(let k=1;k<5;k++){
       if(query(q,k).list.join(',')!==ref)throw Error('Mismatch '+[present,g,i,k])
       tests++
      }
   }
 }
 return tests
}
if(typeof module!=='undefined'){
 module.exports={build,footprint,objects,audit}
 if(require.main===module){
   console.log('comparisons',audit())
   const r=objects(),f=build(r),v=footprint(-38,28,-51,51)
   console.log('objects',r.length)
   console.table(names.map((name,i)=>{let s=f(v,i);return {name,nodes:s.seen.length,references:s.refs,objects:s.cand.size,hit:s.list.length}}))
 }
}
