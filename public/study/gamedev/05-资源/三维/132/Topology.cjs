// Polygon soups with explicit indices. Only simple face loops without holes.
function sample132(k=0){
 const v=Array.from({length:8},(_,i)=>[(i&1)*3,((i>>1)&1)*1.1,(i>>2)*.85])
 const f=[[0,2,3,1],[4,5,7,6],[0,1,5,4],[1,3,7,5],[3,2,6,7],[2,0,4,6]]
 if(k===1){v.push(...v.slice(4).map(p=>p.slice()));f[1]=[8,9,11,10]}
 if(k===2)f[1].reverse()
 if(k===3){v.push([1.5,-.87,1.7]);f.push([4,5,8])}
 if(k===4){
   const base=v[7]
   v.push(...v.slice(1).map(p=>p.map((x,j)=>x*.64+base[j])))
   f.push(...f.map(face=>face.map(i=>i+7)))
 }
 if(k===5)f.splice(1,1)
 return {v,f}
}
function inspect132({v,f}){
 if(!Array.isArray(v)||!Array.isArray(f)||!v.every(p=>p.length===3&&p.every(Number.isFinite)))throw Error('Bad vertex data')
 let edges=new Map,hes=[],faces=[],inc=v.map(()=>[]),edgeKey=(a,b)=>a<b?a+':'+b:b+':'+a
 f.forEach((face,k)=>{
  if(!Array.isArray(face)||face.length<3||new Set(face).size!==face.length||face.some(i=>!Number.isInteger(i)||i<0||i>=v.length))throw Error('Face '+k+' has invalid indices')
  let first=hes.length;faces.push(first)
  face.forEach((a,j)=>{
   let b=face[(j+1)%face.length],id=hes.length,key=edgeKey(a,b)
   let h={id,a,b,face:k,next:first+(j+1)%face.length,prev:first+(j+face.length-1)%face.length,twin:-1,key}
   if(!edges.has(key))edges.set(key,[])
   edges.get(key).push(h);hes.push(h);inc[a].push(k)
  })
 })
 let border=[],winding=[],multi=[],touch=v.map(()=>[])
 for(let [key,list] of edges){
  let [e,u]=list
  if(list.length===1)border.push(key)
  else if(list.length>2)multi.push(key)
  else{
   if(e.a===u.a)winding.push(key)
   else{e.twin=u.id;u.twin=e.id}
   for(let x of [e.a,e.b])touch[x].push([e.face,u.face])
  }
 }
 // For each vertex, adjacent incident faces must form a single chain or cycle.
 // If a >2-face edge exists, the fan test on its ends is not meaningful.
 let bow=[],loose=[],skip=new Set(multi.flatMap(s=>s.split(':').map(Number)))
 for(let i=0;i<v.length;i++){
  if(!inc[i].length){loose.push(i);continue}
  if(skip.has(i))continue
  let todo=[inc[i][0]],seen=new Set
  while(todo.length){
    let a=todo.pop();if(seen.has(a))continue;seen.add(a)
    for(let [p,q] of touch[i])if(a===p||a===q)todo.push(a===p?q:p)
  }
  if(seen.size!==inc[i].length)bow.push(i)
 }
 let coord=new Map
 v.forEach((p,i)=>{let s=p.join(',');if(!coord.has(s))coord.set(s,[]);coord.get(s).push(i)})
 let overlap=[...coord.values()].filter(a=>a.length>1)
 return {edges,hes,faces,border,winding,multi,bow,loose,overlap,euler:v.length-edges.size+f.length}
}
if(typeof module!=='undefined'){
 module.exports={sample132,inspect132}
 if(require.main===module){
  const assert=require('node:assert/strict')
  for(let k=0;k<=5;k++){
   let q=sample132(k),d=inspect132(q)
   let row=[q.v.length,d.edges.size,q.f.length,d.euler,d.border.length,d.winding.length,d.multi.length,d.bow.length]
   console.log(k,row.join(' '),JSON.stringify(d.overlap))
   assert.deepEqual(row,[[8,12,6,2,0,0,0,0],[12,16,6,2,8,0,0,0],[8,12,6,2,0,4,0,0],[9,14,7,2,2,0,1,0],[15,24,12,3,0,0,0,1],[8,12,5,1,4,0,0,0]][k])
   for(let h of d.hes){
     assert.equal(d.hes[h.next].prev,h.id)
     if(h.twin!==-1)assert.equal(d.hes[h.twin].twin,h.id)
   }
  }
 }
}
