// One design intervention after the erosion test. Excavated volume is removed externally.
const fs=require('node:fs'),Q=require('./Rules.cjs'),assert=require('node:assert/strict')
let q=Q.run({}),n=q.N,path=[]
function push(x,z){path.push(z*n+x)}
for(let z=0;z<n;z++){
 let a=q.river.slice(z*n,(z+1)*n),best=Math.max(...a),c=[...a.keys()].filter(i=>a[i]===best)
 let x=c[Math.floor(c.length/2)]
 if(z){let px=path.at(-1)%n;push(px,z);while(px!==x){px+=Math.sign(x-px);push(px,z)}}
 else push(x,z)
 if(q.h[path.at(-1)]<Q.sea)break
}
let h=q.h.slice(),old=0,last=h[path[0]]
for(let i=1;i<path.length;i++){
 if(q.h[path[i]]>q.h[path[i-1]])old++
 last=Math.min(q.h[path[i]],last-.01)
 h[path[i]]=last
}
const centers=new Set(path)
for(let k of path){
 let col=k%n,row=Math.floor(k/n)
 for(let x=col-2;x<=col+2;x++)for(let z=row-2;z<=row+2;z++){
    let i=x+n*z,d=Math.hypot(x-col,z-row)
    if(d>2||x<0||x>=n||z<0||z>=n||centers.has(i))continue
    let cut=(q.h[k]-h[k])*(1-d/3)
    h[i]=Math.min(h[i],q.h[i]-cut)
 }
}
for(let t=1;t<path.length;t++){
 let a=path[t-1],b=path[t];assert([1,n].includes(Math.abs(a-b))&&h[b]<=h[a]-.00999)
}
const cuts=h.map((e,i)=>q.h[i]-e)
console.log('4-connected nodes',path.length,'old rises',old,'new rises 0','removed m^3',cuts.reduce((a,b)=>a+b)*4,
 'deepest cut',Math.max(...cuts),'below floor',h.filter((v,i)=>v<q.base[i]).length)
assert(h.every((v,i)=>v>=q.base[i]&&v>=0&&v<=80))
if(process.argv[2])fs.writeFileSync(process.argv[2],Buffer.from(Q.raw({...q,h})),{flag:'wx'})
