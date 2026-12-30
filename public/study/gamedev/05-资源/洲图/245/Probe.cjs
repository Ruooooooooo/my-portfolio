'use strict'
const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict')
const {Quay:Q,FarInk:I,SedgeBend:T,ReedStops:U}=require('./Terrain.cjs')
let s=Q.make({tide:1}),a=I.a
const grid=Array.from({length:T.n},()=>[])
for(let {name,faces} of s.items){
 if(name==='Distant_peaks'||name==='Estuary_Water')continue
 for(let f of faces){
    let [x,y,z,b,u,q,c,v,r]=f
    let x1=Math.min(x,b,c)-.01,x2=Math.max(x,b,c)+.01,z1=Math.min(z,q,r)-.01,z2=Math.max(z,q,r)+.01,y1=Math.min(y,u,v)-.01,y2=Math.max(y,u,v)+.01
    let data={x,y,z,x1,z1,x2,z2,y1,y2,e:b-x,f:u-y,g:q-z,i:c-x,j:v-y,k:r-z,name}
    for(let l=Math.floor(x1/8-.05);l<=Math.floor(x2/8+.05);l++)for(let m=Math.floor(z1/8-.05);m<=Math.floor(z2/8+.05);m++)if(T.ok(l,m))grid[T.id(l,m)].push(data)
 }
}
function cast(p,q,w){
 let x=p[0],y=p[1],z=p[2],b=q[0]-x,c=q[1]-y,d=q[2]-z,L=Math.hypot(b,d)
 x+=d/L*w;z-=b/L*w
 let m=Math.min(x,x+b),n=Math.max(x,x+b),o=Math.min(y,y+c),t=Math.max(y,y+c),l=Math.min(z,z+d),h=Math.max(z,z+d)
 for(let f of grid[T.id(Math.round(Math.min(p[0],q[0])/8),Math.round(Math.min(p[2],q[2])/8))]){
    if(f.x1>n||f.x2<m||f.y1>t||f.y2<o||f.z1>h||f.z2<l)continue
    let u=c*f.k-d*f.j,v=d*f.i-b*f.k,r=b*f.j-c*f.i,det=u*f.e+v*f.f+r*f.g
    if(Math.abs(det)<1e-8)continue
    let e=x-f.x,g=y-f.y,i=z-f.z,s=(e*u+g*v+i*r)/det
    if(s<0||s>1)continue
    let N=g*f.g-i*f.f,M=i*f.e-e*f.g,P=e*f.f-g*f.e
    let j=(b*N+c*M+d*P)/det
    if(j<0||j+s>1)continue
    let time=(f.i*N+f.j*M+f.k*P)/det
    if(time>=0&&time<=1)return f.name
 }
}
let count=0,bad=[],why={},by={}
function test(i,j){
 for(let u of [0,.15,-.46])for(let w of [0,-.26,.26]){
   let v=cast(I.eyes(i,u),I.eyes(j,u),w)
   if(v)return v
 }
}
for(let i of T.cells)for(let {to:j} of a.steps[i])if(j>i){
   count++
   let name=test(i,j)
   if(name){bad.push(i*T.n+j);why[i*T.n+j]=name;by[name]=(by[name]||0)+1}
}
let rejects=new Set(bad),code=(i,j)=>Math.min(i,j)*T.n+Math.max(i,j)
let steps=a.steps.map((row,i)=>row.filter(({to})=>!rejects.has(code(i,to))).map(e=>({...e,time:Math.ceil(e.time),value:Math.ceil(e.time)})))
let field={...a,steps},p=T.from(field,I.temple)
console.log(count,bad.length,p.dist.filter(isFinite).length)
for(let [k,v] of Object.entries(T.points))console.log(k,T.xy(v.i),p.dist[v.i])
for(let [k,i] of U.where().entries())console.log(k+1,T.xy(i),p.dist[i])
let points={M:I.temple,H:T.id(40,21),C:T.ptr('C'),B:T.ptr('B'),A:T.ptr('A'),E:T.ptr('E'),D:T.ptr('D'),G:T.ptr('G'),P:T.id(51,25),R:T.id(49,23)}
let blocked={}
for(let v of ['MH','MC','CH','BH','AB','AG','DE','EH','DH','RH','EC','HC','DB','GB']){
 let [u,w]=Array.from(v,x=>points[x]),r=T.route(field,u,w)
 let path=T.route(a,u,w).path,imp=[]
 for(let j=1;j<path.length;j++){let k=code(path[j-1],path[j]);if(rejects.has(k))imp.push([T.xy(path[j-1]),T.xy(path[j]),why[k]])}
 blocked[v]=imp
 console.log(v,r?.time,JSON.stringify(imp),v[0]==='M'||v==='CH'?r?.path.map(T.xy).join(' → '):'')
}
fs.writeFileSync(path.join(__dirname,'Edges.json'),JSON.stringify({format:'reed-cast/1',count,blocked:bad,keep:p.dist.filter(isFinite).length}))
fs.writeFileSync(path.join(__dirname,'Rejects.json'),JSON.stringify({reasons:by,blocked,why},null,1))
