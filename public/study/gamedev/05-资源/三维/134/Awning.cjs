// Positions in metres. +Z up, viewer at negative Y.
const mix134=(a,b,t)=>a.map((x,j)=>x*(1-t)+b[j]*t)
function casteljau(points,t){
 if(points.length<1)throw Error('empty curve')
 let q=points.slice()
 while(q.length>1)q=q.slice(1).map((x,i)=>mix134(q[i],x,t))
 return q[0]
}
const norm134=(a,b)=>Math.hypot(...a.map((x,j)=>x-b[j]))
function catmull(P,t,alpha=.5){
 if(P.length!==4)throw Error('need four different consecutive controls')
 let knots=[0]
 for(let j=1;j<4;j++){
    let d=norm134(P[j],P[j-1]);if(d<1e-8)throw Error('merge repeated adjacent points')
    knots.push(knots[j-1]+d**alpha)
 }
 let u=knots[1]*(1-t)+knots[2]*t
 const interp=(a,b,i,j)=>mix134(a,b,(u-knots[i])/(knots[j]-knots[i]))
 let a=interp(P[0],P[1],0,1),b=interp(P[1],P[2],1,2),c=interp(P[2],P[3],2,3)
 return interp(interp(a,b,0,2),interp(b,c,1,3),1,2)
}
function basis(n,p,t,K){
 if(K.length!==n+p+1||p<0||p>=n||K.some((x,j)=>j>0&&x<K[j-1])||t<K[p]||t>K[n])throw Error('invalid clamped spline')
 if(t===K[n])return Array.from({length:n},(_,i)=>+(i===n-1))
 let f=K.slice(0,-1).map((v,j)=>+(v<=t&&t<K[j+1]))
 for(let k=1;k<=p;k++){
   f=f.slice(0,-1).map((_,i)=>{
     let a=K[i+k]-K[i],b=K[i+k+1]-K[i+1]
     return (a===0?0:(t-K[i])/a*f[i])+(b===0?0:(K[i+k+1]-t)/b*f[i+1])
   })
 }
 return f
}
function project134(P,C){
 if(P.length!==C.length)throw Error('weights')
 let sum=C.reduce((x,y)=>x+y,0)
 if(Math.abs(sum)<1e-9)throw Error('zero homogeneous weight')
 return P[0].map((_,k)=>C.reduce((x,c,i)=>x+c*P[i][k],0)/sum)
}
function railCircle(t){
 const n=basis(3,2,t,[0,0,0,1,1,1]);n[1]*=Math.SQRT1_2
 return project134([[1,0],[1,1],[0,1]],n)
}
function awning({sag=.14,weight=1,reach=.8}={}){
 if(!(weight>0&&reach>0&&sag>=0))throw Error('use positive parameters')
 let P=[],weights=[],xs=[-1.04,-.73,0,.73,1.04],f=[0,.58,1,.58,0]
 for(let v=0;v<4;v++)for(let u=0;u<5;u++){
   P.push([xs[u],-.88-reach*v/3,[2.292,2.254,2.145,2.105][v]-sag*f[u]*[0,.74,1,1][v]])
   weights.push(u===2&&v>=2?weight:1)
 }
 function value(u,v){
  let A=basis(5,2,u,[0,0,0,1/3,2/3,1,1,1]),B=basis(4,3,v,[0,0,0,0,1,1,1,1])
  return project134(P,weights.map((w,i)=>w*A[i%5]*B[Math.floor(i/5)]))
 }
 return {P,weights,value}
}
function grid134(o={},nu=32,nv=10){
 if(!Number.isInteger(nu)||!Number.isInteger(nv)||nu<2||nv<2||nu>256||nv>256)throw Error('grid limits')
 let a=awning(o),v=[],uv=[],f=[],minArea=Infinity
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   let p=i/nu,q=j/nv
   v.push(a.value(p,q));uv.push([p,1-q])
   if(i&&j){
     let d=v.length-1,c=d-1,b=d-nu-1,x=b-1
     f.push([x,c,d],[x,d,b])
   }
 }
 let minZ=Infinity
 for(let [i,j,k] of f){
    let [a,b,c]=[i,j,k].map(z=>v[z])
    let twice=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    minArea=Math.min(minArea,twice*.5);minZ=Math.min(minZ,a[2],b[2],c[2])
 }
 if(minArea<=1e-9)throw Error('triangle projected orientation or area')
 return {v,uv,f,minArea,minZ,nu,nv,P:a.P}
}
function obj134(m){
 let line=p=>p.map(x=>x.toFixed(7)).join(' ')
 return ['# metre; Z up; single-sided; normals reconstructed on import','o SM_Ticket_Awning_A',
   ...m.v.map(p=>'v '+line(p)),...m.uv.map(q=>'vt '+line(q)),'s 1',
   ...m.f.map(f=>'f '+f.map(i=>(i+1)+'/'+(i+1)).join(' '))].join('\n')+'\n'
}
function verify134(){
 const near=(a,b)=>{if(norm134(a,b)>1e-7)throw Error(a+' versus '+b)}
 let q=[[-2,.25],[0,1],[.2,2],[6,0]]
 near(catmull(q,0),q[1]);near(catmull(q,1),q[2])
 for(let i=0;i<=100;i++){
  let t=i/100
  near([Math.hypot(...railCircle(t))],[1])
  near(casteljau(q,t),project134(q,basis(4,3,t,[0,0,0,0,1,1,1,1])))
 }
 let n=0
 for(let sag of [0,.14,.26])for(let weight of [.2,1,5])for(let reach of [.45,.8,1.2]){
    let d=grid134({sag,weight,reach})
    near(d.v[0],[-1.04,-.88,2.292]);near(d.v.at(-1),[1.04,-.88-reach,2.105]);n++
 }
 return n
}
if(typeof module!=='undefined'){
 module.exports={awning,grid134,obj134,verify134,basis,railCircle,casteljau,catmull}
 if(require.main===module){
   console.log(verify134(),'nets checked')
   for(let weight of [.25,1,4]){
     let a=awning({weight}),m=grid134({weight})
     console.log(weight,a.value(.5,1),m.minArea,m.v.length,m.f.length,m.minZ)
   }
   if(process.argv[2])require('node:fs').writeFileSync(process.argv[2],obj134(grid134()),{flag:'wx'})
 }
}
