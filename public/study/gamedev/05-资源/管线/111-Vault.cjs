// 111. Orthographic, world metres, x right y down, positive z away from the camera.
// CPU model: illustrative list and material read counts. These are NOT device timings.
function Vault111(spec={}){
 const {count=84,radius=2.85,tile=16,layers=8,limit=0,kind=3,guard=true,seed=33}=spec
 const W=288,H=162,N=W*H,M=16,far=24,{min,max,abs,hypot,exp,cos,sin,sqrt,floor,ceil,pow,round}=Math
 const clip=(x,lo=0,hi=1)=>max(lo,min(x,hi))
 let key=seed,rand=()=>((key=Math.imul(key,1664525)+1013904223>>>0)/4294967296)
 const lamps=Array.from({length:count},(_,j)=>{
    let wave=j%3,range=radius*(.68+.52*rand()),hue=[[1,.337,.097],[.074,.437,1],[.084,1,.747],[.995,.14,.039]][j%4]
    return {x:18*rand(),y:10*rand(),z:[4,11,20][wave]-.33+2*rand(),r:range,hue}
 })
 const cols=ceil(W/tile),rows=ceil(H/tile),slices=kind===3?layers:1
 const groups=Array.from({length:cols*rows*slices},()=>[]),all=lamps.map((_,i)=>i)
 const layer=z=>clip(floor(z*slices/far),0,slices-1)
 const group=(x,y,z)=>floor(x/tile)+cols*(floor(y/tile)+rows*layer(z))
 let entries=0,over=0,longest=0
 if(kind>=2)lamps.forEach(({x,y,z,r},j)=>{
     let a=clip(floor(M*(x-r)/tile),0,cols-1),b=clip(floor(M*(x+r)/tile),0,cols-1)
     let c=clip(floor(M*(y-r)/tile),0,rows-1),d=clip(floor(M*(y+r)/tile),0,rows-1)
     for(let k=layer(z-r);k<=layer(z+r);k++)for(let v=c;v<=d;v++)for(let u=a;u<=b;u++){
        let g=groups[u+cols*(v+rows*k)]
        g.push(j);entries++
     }
 })
 for(let g of groups){longest=max(longest,g.length);if(limit&&g.length>limit)over++}
 const objects=[]
 for(let j=0;j<3;j++)for(let i=0;i<6;i++)objects.push([1.5+3*i,1.78+j*3.18,[8.07,15.24,8.02,15.35][(i+j)%4],1.28])
 const field=new Float32Array(N*8),examined=new Uint16Array(N),active=new Uint16Array(N),overflow=new Uint8Array(N),heat=new Uint16Array(N)
 let tests=0,used=0,passes=0,truncated=0,omitted=0
 function write(k,z,nx,ny,nz,R,G,B,q){
   let p=k*8
   field[p]=z;field[p+1]=nx;field[p+2]=ny;field[p+3]=nz
   field[p+4]=R;field[p+5]=G;field[p+6]=B;field[p+7]=q
 }
 function material(k,u,v){
   let X=(u+.5)/M,Y=(v+.5)/M
   let tileU=(u%48),tileV=(v+1)%51,edge=tileU<2||tileV<3
   let base=edge?.021:(.133+.147*abs(cos(Y*2.1+.23*sin(X))))
   write(k,21.4,0,0,-1,base*.55,base*.79,base,32)
   let id=min(5,floor(X/3))+min(2,max(0,floor((Y-.19)/3.18)))*6
   let [a,b,z,r]=objects[id],s=X-a,t=Y-b,d=hypot(s,t)
   if(d<r+.116){
      let l=d/r
      let brass=id%3===1
      if(l>1){write(k,z+.17,0,0,-1,.302,.212,.058,45);return}
      let depth=sqrt(max(0,1-l*l))
      let m=.7+.25*sin(X*18+Y*5)**2
      let f=brass?[.598,.286,.092]:id%2?[.417,.07,.026]:[.048,.267,.309]
      if(abs(l-.76)<.036||abs(l-.43)<.016){f=[.719,.491,.134];m=1}
      if(abs(t)<.047&&s>-.79&&s<.79||abs(s)<.04&&abs(t)<.83)f=[.018,.04,.053]
      write(k,z-depth*r,s/r,t/r,-depth,f[0]*m,f[1]*m,f[2]*m,brass?69:23)
   }
 }
 let out=new Float32Array(3*N)
 function shade(i,u,v){
   let p=i*8,X=(u+.5)/M,Y=(v+.5)/M,Z=field[p],g=kind<2?all:groups[group(u,v,Z)]
   let n=g.length
   if(kind>=2&&limit&&n>limit){
      overflow[i]=1
      if(guard){g=all;n=count}
      else{omitted+=n-limit;n=limit;truncated++}
   }
   heat[i]=n;examined[i]=n;tests+=n
   let nx=field[p+1],ny=field[p+2],nz=field[p+3]
   let r=.166*field[p+4],gr=.186*field[p+5],b=.217*field[p+6]
   for(let q=0;q<n;q++){
       let L=lamps[g[q]],lx=L.x-X,ly=L.y-Y,lz=L.z-Z,d2=lx*lx+ly*ly+lz*lz
       if(d2>=L.r*L.r)continue
       let nd=nx*lx+ny*ly+nz*lz
       if(nd<=0)continue
       active[i]++;used++
       let inv=1/sqrt(max(d2,1e-8)),lambert=nd*inv,f=(1-d2/(L.r*L.r))**2*6/(.6+d2)
       let hv=max(.00001,2-2*lz*inv),bright=.77*pow(clip((lambert-nz)/sqrt(hv)),field[p+7])
       r+=L.hue[0]*f*(field[p+4]*lambert+bright)
       gr+=L.hue[1]*f*(field[p+5]*lambert+bright)
       b+=L.hue[2]*f*(field[p+6]*lambert+bright)
   }
   out[3*i]=r;out[3*i+1]=gr;out[3*i+2]=b
 }
 function walk(f){for(let v=0,i=0;v<H;v++)for(let u=0;u<W;u++,i++)f(i,u,v)}
 // kind 1 gathers all attributes before shading; other modes shade as surfaces are produced.
 // The diagnostic copy is kept for inspection in every mode.
 if(kind===1){walk(material);walk(shade)}
 else walk((i,u,v)=>{material(i,u,v);shade(i,u,v)})
 const error=(ref)=>{
   let err=0,num=0
   for(let i=0;i<N;i++){
      let e=0
      for(let j=3*i;j<3*i+3;j++)e=max(e,abs(out[j]-ref.out[j]))
      err=max(e,err);if(e>1e-6)num++
   }
   return {max:err,num}
 }
 const inspect=(x,y)=>{
    let i=y*W+x,Z=field[i*8],items=kind>=2?groups[group(x,y,Z)]:all
    return {x,y,z:Z,layer:layer(Z),full:items.length,checked:examined[i],lit:active[i],truncated:overflow[i],items}
 }
 function picture(view=0,ref=null){
   let data=new Uint8ClampedArray(N*4)
   for(let i=0;i<N;i++)for(let c=0;c<3;c++){
      let j=i*3+c,v=out[j];v=v/(1+v)
      if(view===1)v=field[8*i+4+c]
      if(view===2)v=.5+.5*field[8*i+1+c]
      if(view===3)v=field[8*i]/far
      if(view===4||view===5){
         let t=view===4?clip(heat[i]/24):clip(active[i]/5)
         v=[t*t,.052+.5*t,.097+.57*(1-t)][c]
      }
      if(view===6)v=overflow[i]?[.88,.174,.028][c]:.013
      if(view===7&&ref)v=abs(out[j]-ref.out[j])
      data[i*4+c]=255*(v<=.0031308?12.92*v:1.055*clip(v)**(1/2.4)-.055)
      data[i*4+3]=255
   }
   return data
 }
 return {W,H,out,lamps,field,groups,picture,error,inspect,stats:{N,tests,used,entries,over,longest,groupCount:kind>=2?groups.length:0,omitted,truncated}}
}
if(typeof module!=='undefined')module.exports=Vault111
