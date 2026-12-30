const {Quay:Q,FarInk:I,SedgeBend:T}=require('./Rules.cjs')
const {add,mul,sub,dot,cross,norm}=Q
function cast(o,d,a,b,c){
 let e1=sub(b,a),e2=sub(c,a),h=cross(d,e2),den=dot(e1,h)
 if(Math.abs(den)<1e-9)return
 let s=sub(o,a),u=dot(s,h)/den
 if(u<0||u>1)return
 let q=cross(s,e1),v=dot(d,q)/den
 if(v<0||u+v>1)return
 let t=dot(e2,q)/den
 return t>=0&&t<=1
}
function local(scene){
 const grid=Array.from({length:T.n},()=>[])
 for(let {name,faces} of scene.items){
  if(name==='Distant_peaks'||name==='Estuary_Water')continue
  for(let f of faces){
    let a=f.slice(0,3),b=f.slice(3,6),c=f.slice(6,9)
    let min=v=>Math.floor(Math.min(a[v],b[v],c[v])/8-.06),max=v=>Math.floor(Math.max(a[v],b[v],c[v])/8+.06)
    let triangle=[a,b,c,name]
    for(let x=min(0);x<=max(0);x++)for(let z=min(2);z<=max(2);z++)if(T.ok(x,z))grid[T.id(x,z)].push(triangle)
  }
 }
 return grid
}
function hits(grid,k,h,i,j){
 let p=I.eyes(i,h),q=I.eyes(j,h),v=sub(q,p),offset=mul(norm(cross(v,[0,1,0])),k)
 let s=add(p,offset)
 let d=new Set()
 for(let x=Math.min(T.x(i),T.x(j))-1;x<=Math.max(T.x(i),T.x(j));x++)
 for(let z=Math.min(T.y(i),T.y(j))-1;z<=Math.max(T.y(i),T.y(j));z++)if(T.ok(x,z)){
  for(let [a,b,c,name] of grid[T.id(x,z)])if(!d.has(name)&&cast(s,v,a,b,c))d.add(name)
 }
 return [...d]
}
function test(){
 let s=Q.make({tide:1}),grid=local(s)
 let bad=new Set()
 for(let {name,r} of I.survey.concat({name:'快速',r:T.byName(I.a,'A','C')},{name:'经棚',r:I.via([T.ptr('A'),T.ptr('G'),T.ptr('C')])}))for(let j=1;j<r.path.length;j++){
    let i=r.path[j-1],k=r.path[j]
    for(let x of [-.26,0,.26])for(let h of [-.46,0,.15]){
      let d=hits(grid,x,h,i,k)
      if(d.length)bad.add(T.xy(i)+' - '+T.xy(k)+' '+d.join(' '))
    }
 }
 return {s,bad}
}
if(require.main===module){let {s,bad}=test();console.log(s.count,bad);if(bad.size)process.exitCode=1}
module.exports={test,hits,local}
