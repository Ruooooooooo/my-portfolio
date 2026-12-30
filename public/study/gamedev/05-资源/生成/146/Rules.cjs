// N2. Original 2D educational implementation. x,y in lattice units. Period is an integer cell count.
const N2=(()=>{
const mix=(a,b,t)=>a+(b-a)*t,clamp=t=>Math.min(1,Math.max(0,t)),fade=t=>t*t*t*(t*(t*6-15)+10)
function smooth(a,b,t){let u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
function hash(x,y,s,period=0){
 if(period){x=(x%period+period)%period;y=(y%period+period)%period}
 let v=Math.imul(x,0x9e3779b1)^Math.imul(y,0x85ebca6b)^Math.imul(s+71,0x27d4eb2d)
 v=Math.imul(v^(v>>>16),0x45d9f3b);v=Math.imul(v^(v>>>15),0x119de1f3)
 return (v^(v>>>16))>>>0
}
const uniform=(i,j,s,p=0)=>hash(i,j,s,p)/4294967296,dirs=Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)])
function grad(i,j,dx,dy,s,p){
 let d=dirs[hash(i,j,s,p)&15];return d[0]*dx+d[1]*dy
}
function perlin(x,y,s=1,p=0){
 let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=fade(a),v=fade(b)
 return 1.45*mix(mix(grad(i,j,a,b,s,p),grad(i+1,j,a-1,b,s,p),u),
                 mix(grad(i,j+1,a,b-1,s,p),grad(i+1,j+1,a-1,b-1,s,p),u),v)
}
function simplex(x,y,s=1){
 let F=(Math.sqrt(3)-1)/2,G=(3-Math.sqrt(3))/6,k=(x+y)*F,i=Math.floor(x+k),j=Math.floor(y+k)
 let u=x-i+(i+j)*G,v=y-j+(i+j)*G
 function part(dx,dy){
   let a=u-dx+(dx+dy)*G,b=v-dy+(dx+dy)*G,t=.5-a*a-b*b
   if(t<=0)return 0
   return t**4*grad(i+dx,j+dy,a,b,s,0)
 }
 return 92*(part(0,0)+(u>v?part(1,0):part(0,1))+part(1,1))
}
function cell(x,y,s=1,p=0,R=2){
 let X=Math.floor(x),Y=Math.floor(y),a=Infinity,b=Infinity,id=0
 for(let j=Y-R;j<=Y+R;j++)for(let i=X-R;i<=X+R;i++){
   let u=i+.15+.7*uniform(i,j,s,p)-x,v=j+.15+.7*uniform(i,j,s+101,p)-y
   let d=u*u+v*v
   if(d<a){b=a;a=d;id=uniform(i,j,s+317,p)}
   else if(d<b)b=d
 }
 return [Math.sqrt(a),Math.sqrt(b),id]
}
function fbm(x,y,s=1,count=5,g=.48,p=0,foot=0){
 let f=1,amp=1,sum=0,norm=0
 for(let k=0;k<count;k++){
    let w=1-smooth(.23,.5,foot*f)
    if(w>0)sum+=amp*w*perlin(x*f,y*f,s+29*k,p*f)
    norm+=amp;amp*=g;f*=2
 }
 return sum/norm
}
function coast(x,y,o={}){
 let {seed=9,oct=5,gain=.52,warp=.48,foot=0,tide=.57}=o
 let dx=fbm(x*3,y*3,seed+73,3,.55,3,foot*3),dy=fbm(x*3,y*3,seed+49,3,.55,3,foot*3)
 let X=x+warp*dx/5,Y=y+warp*dy/5
 let [a,b,id]=cell(X*8,Y*8,seed,8)
 let rock=fbm(X*8,Y*8,seed,oct,gain,8,foot*8),crack=b-a
 let lip=smooth(.02,.16,crack),cleft=1-smooth(.01,.045,crack)
 let rough=.18+.3*id+.20*lip+.13*rock-.12*cleft
 let shore=fbm(x*3,1.7+1.6*y,seed+15,4,.5,3,foot*3)
 let land=tide-y+.33*shore+.048*rock+.11*(rough-.47)
 return {dx,dy,a,b,id,rock,crack,lip,cleft,rough,land}
}
function color(x,y,o={},mode=5){
 let s=o.seed??9,g=v=>{let a=Math.round(255*clamp(v));return [a,a,a]}
 if(mode===0)return g(.5+.6*perlin(x*8,y*8,s,8))
 if(mode===1)return g(.5+.55*simplex(x*6,y*6,s))
 if(mode===2){let [a,b]=cell(x*8,y*8,s,8);return g(1-1.8*(b-a))}
 if(mode===3)return g(.5+.8*fbm(x*8,y*8,s,o.oct??5,o.gain??.52,8,(o.foot??0)*8))
 let {rock,id,crack,lip,rough,land}=coast(x,y,o)
 if(mode===4)return g(rough)
 let rgb=(p,q,t)=>p.map((c,i)=>mix(c,q[i],clamp(t)))
 let beach=rgb([59,57,54],[227,179,114],rough*1.45-.18)
 let dry=smooth(.02,.13,land)
 let stone=rgb([44,76,75],beach,.21+.79*dry)
 stone=rgb(stone,[245,219,153],.27*smooth(.09,.16,crack)*(1-smooth(.16,.21,crack))*dry)
 stone=rgb(stone,[51,77,52],.72*smooth(.1,.26,land)*smooth(.39,.69,id+.4*rock))
 let water=rgb([25,62,86],[88,191,175],smooth(-.48,.06,land))
 let wave=Math.sin(land*75+rock*3+perlin(x*18,y*7,s,18)*2)
 let foam=(1-smooth(.008,.024,Math.abs(land)))+.38*smooth(.68,.99,wave)*smooth(-.29,-.06,land)*(1-smooth(-.01,0,land))
 let pix=rgb(water,stone,smooth(-.012,.012,land))
 return rgb(pix,[251,246,211],foam).map(c=>Math.round(c))
}
return {mix,clamp,smooth,fade,hash,uniform,perlin,simplex,cell,fbm,coast,color}
})()

const Relief=(()=>{
const N=129,L=N*N,step=2,sea=9,range=80,blank=()=>new Float64Array(L),sum=a=>a.reduce((u,v)=>u+v,0),sat=N2.clamp
function create(seed=19){
 const h=blank(),river=blank(),base=blank(),mask=blank(),neighbors=[]
 for(let z=0,i=0;z<N;z++)for(let x=0;x<N;x++,i++){
  let u=x/(N-1),v=z/(N-1),land=N2.smooth(0,.38,1-v)
  let mid=.48+.066*Math.sin(8*v)+.03*Math.sin(19*v)+.05*N2.perlin(v*4.3,.85,seed)
  let d=Math.abs(u-mid),edge=N2.smooth(.013,.16,d)
  let channel=1-N2.smooth(.004,.04+.019*v,d)
  let big=N2.fbm(u*3.4,v*3.4,seed,4,.53)
  let ridged=(1-Math.abs(N2.perlin(4*u+big,v*4,seed+12)))**2
  let hill=(.16+.84*edge)*land*(1.1-.68*v)*(14+big*18+23*ridged)
  let rough=N2.fbm(u*16,v*16,seed+31,4,.48)
  h[i]=Math.max(.4,2+26*(1-v)+hill+rough*2.2*land*edge-4.5*channel*(1-v*.55))
  river[i]=channel;mask[i]=land
  base[i]=Math.max(0,h[i]-3-2*land)
  neighbors.push([...(x?[i-1]:[]),...(x+1<N?[i+1]:[]),...(z?[i-N]:[]),...(z+1<N?[i+N]:[])])
 }
 return {N,h,river,base,mask,neighbors,seed,initial:h.slice(),water:blank(),load:blank(),flow:blank(),
  dw:blank(),ds:blank(),dt:blank(),pass:0,rain:0,evap:0,source:sum(h),eroded:0,deposited:0,slipped:0}
}
function tick(q,opt={}){
 let {rain=.016,wet=true,dry=true,angle=32}=opt
 if(!Number.isFinite(rain)||rain<0||rain>.05||!Number.isFinite(angle)||angle<12||angle>60)throw Error('parameter out of range')
 const {h,river,base,mask,water,load,flow,neighbors,dw,ds,dt}=q
 dw.fill(0);ds.fill(0);dt.fill(0)
 const limit=step*Math.tan(angle*Math.PI/180)
 if(wet)for(let i=0;i<L;i++){
   let give=rain*mask[i]*(.8+river[i]*.8);water[i]+=give;q.rain+=give
 }
 for(let i=0;i<L;i++){
   let head=h[i]+water[i],down=0,maxSlope=0,talus=0
   for(let j of neighbors[i]){
     down+=Math.max(0,head-h[j]-water[j])
     maxSlope=Math.max(maxSlope,(h[i]-h[j])/step)
     talus+=Math.max(0,h[i]-h[j]-limit)
   }
   let outgoing=down>1e-12?Math.min(.75*water[i],.24*down):0
   flow[i]+=outgoing
   const cap=Math.min(.35,2.3*outgoing*Math.min(maxSlope,1.5))
   let lost=0
   if(load[i]>cap){
     let m=.32*(load[i]-cap);ds[i]-=m;dt[i]+=m;q.deposited+=m
   }else if(wet){
     let m=Math.min(Math.max(0,h[i]-base[i]),.19*(cap-load[i]))
     ds[i]+=m;dt[i]-=m;q.eroded+=m;lost=m
   }
   let slip=dry?Math.min(Math.max(0,h[i]-base[i]-lost),.10*talus):0
   q.slipped+=slip
   // Only suspended material that was present at the start of transport is moved.
   // First reserve this cell's own deposit; incoming mass is not eligible until the next step.
   let own=load[i]-Math.max(0,.32*(load[i]-cap))
   for(let j of neighbors[i]){
     if(outgoing>0){
       let amount=outgoing*Math.max(0,head-h[j]-water[j])/down
       let sediment=own*amount/water[i]
       dw[i]-=amount;dw[j]+=amount;ds[i]-=sediment;ds[j]+=sediment
     }
     if(slip>0&&talus>0){
       let delta=slip*Math.max(0,h[i]-h[j]-limit)/talus
       dt[i]-=delta;dt[j]+=delta
     }
   }
 }
 for(let i=0;i<L;i++){
   let a=water[i]+dw[i],v=.075*a
   q.evap+=v;water[i]=a-v;load[i]+=ds[i];h[i]+=dt[i]
   if(!(water[i]>=-1e-10&&load[i]>=-1e-10&&h[i]>=base[i]-1e-9))throw Error('negative or floor '+i)
 }
 q.pass++
 return q
}
function run(o={}){
 let q=create(o.seed??19)
 for(let i=0;i<(o.steps??32);i++)tick(q,o)
 return q
}
function budget(q){
 const solid=sum(q.h),susp=sum(q.load),retained=sum(q.water)
 let max=0,min=Infinity,high=-Infinity,cut=0,fill=0
 for(let i=0;i<L;i++){
  let d=q.h[i]-q.initial[i]
  cut=Math.min(cut,d);fill=Math.max(fill,d);max=Math.max(max,q.flow[i])
  high=Math.max(high,q.h[i]);min=Math.min(min,q.h[i])
 }
 return {rain:q.rain*4,evap:q.evap*4,retained:retained*4,waterError:4*(retained+q.evap-q.rain),
 suspended:susp*4,solidChange:(solid-q.source)*4,solidError:4*(solid+susp-q.source),
 eroded:q.eroded*4,deposited:q.deposited*4,slipped:q.slipped*4,cut,fill,min,high,peakFlow:max}
}
function read(q,x,z){
 let i=z*N+x,h=q.h[i],v=(q.h[x===0?i:i-1]-q.h[x===N-1?i:i+1])/(step*(x===0||x===N-1?1:2)),
 w=(q.h[z===0?i:i-N]-q.h[z===N-1?i:i+N])/(step*(z===0||z===N-1?1:2))
 let slope=Math.atan(Math.hypot(v,w))*180/Math.PI,lit=(v*-.54+w*-.39+.75)/Math.hypot(v,w,1)
 let wet=N2.smooth(.05,1.55,q.flow[i]),grass=N2.smooth(9,16,h)*(1-N2.smooth(22,39,slope))*(1-N2.smooth(40,58,h))
 return {h,slope,lit,wet,grass,river:q.river[i],change:h-q.initial[i],flow:q.flow[i]}
}
function color(q,x,z,mode=0){
 const a=read(q,x,z),{h,slope,lit,wet,grass,river,change,flow}=a
 const mix=(l,r,t)=>l.map((v,i)=>v+(r[i]-v)*sat(t))
 if(mode===1)return mix([22,33,45],[252,237,190],h/range)
 if(mode===2)return mix([32,48,62],[236,140,66],slope/60)
 if(mode===3)return mix([21,49,54],[244,203,91],Math.log1p(flow)*.72)
 if(mode===4)return mix([242,238,214],change<0?[24,105,152]:[196,65,37],1-Math.exp(-Math.abs(change)*1.7))
 if(mode===5)return mix([32,43,46],[178,207,98],grass)
 let stone=mix([186,143,96],[165,142,123],N2.smooth(13,32,h))
 stone=mix(stone,[242,204,135],1-N2.smooth(11,16,h))
 stone=mix(stone,[95,134,77],grass)
 stone=mix(stone,[232,222,189],N2.smooth(48,67,h))
 stone=mix(stone,[64,97,87],wet*.42)
 stone=mix(stone,[52,149,152],river**3*.88)
 stone=stone.map(v=>v*(.55+.56*Math.max(0,lit)))
 return mix(mix([42,98,131],[106,201,177],h/sea),stone,N2.smooth(sea-.35,sea+.3,h))
}
function raw(q){
 let buf=new ArrayBuffer(2*L),dv=new DataView(buf)
 for(let i=0;i<L;i++)dv.setUint16(i*2,Math.round(sat(q.h[i]/range)*65535),true)
 return buf
}
function obj(q){
 let lines=['# metres Y up Z row; grid 129 x 129, spacing 2','o Bank']
 for(let z=0;z<N;z++)for(let x=0;x<N;x++)lines.push('v '+x*step+' '+q.h[z*N+x].toFixed(6)+' '+z*step)
 for(let z=0;z<N-1;z++)for(let x=0;x<N-1;x++){
   const i=1+z*N+x
   lines.push('f '+i+' '+(i+N)+' '+(i+1),'f '+(i+1)+' '+(i+N)+' '+(i+N+1))
 }
 return lines.join('\n')
}
return {N,L,step,sea,range,create,tick,run,budget,read,color,raw,obj}
})()

const Grove=(()=>{
const add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,v)=>a.map(x=>x*v),norm=a=>mul(a,1/Math.max(1e-8,Math.hypot(...a)))
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
function basis(d){
 let ref=Math.abs(d[1])<.93?[0,1,0]:[0,0,1],a=norm(cross(ref,d))
 return [a,cross(d,a)]
}
function plant({depth=3,seed=6,angle=38,wind=.12,ratio=.72}={}){
 if(!Number.isInteger(depth)||depth<0||depth>5||angle<8||angle>65||ratio<=.3||ratio>=.98)throw Error('unsafe grammar size or parameters')
 let word='A'
 for(let i=0;i<depth;i++)word=word.replaceAll('A','F[+A][-A]/A')
 const post=[],leaf=[],stack=[]
 let p=[0,0,0],d=[0,1,0],length=1.48,radius=.145,yaw=.7,lv=0,parent=-1
 const turn=(theta,phi)=>{
   let [a,b]=basis(d)
   let side=add(mul(a,Math.cos(phi)),mul(b,Math.sin(phi)))
   let next=add(mul(d,Math.cos(theta)),mul(side,Math.sin(theta)))
   next[0]+=wind*.45;next[1]=Math.max(.08,next[1]+.08)
   d=norm(next)
 }
 for(let symbol of word){
  if(symbol==='['){stack.push({p,d,length,radius,yaw,lv,parent});continue}
  if(symbol===']'){({p,d,length,radius,yaw,lv,parent}=stack.pop());continue}
  if(symbol==='+'||symbol==='-'){
    let u=N2.uniform(parent,lv,seed)
    yaw+=2.4+u*.4+(symbol==='-'?2.82:0)
    turn((angle+8*(u-.5))*Math.PI/180,yaw);continue
  }
  if(symbol==='/'){yaw+=2.39996;turn(.105,yaw);continue}
  if(symbol!=='F'&&symbol!=='A')throw Error('token')
  let index=post.length,u=N2.uniform(index,17,seed)
  let end=add(p,mul(d,length*(.92+.16*u)))
  post.push({p,end,d,lv,parent,r:radius,tip:radius*.7})
  if(symbol==='A')leaf.push({p:end,scale:(.36+.25*length)*(.81+.37*u),index})
  length*=ratio;radius*=.56;lv++;parent=index;p=end
 }
 if(stack.length)throw Error('unbalanced')
 return {word,post,leaf}
}
function geometry(tree){
 const verts=[],faces=[],groups=[]
 function vertex(v){verts.push(v);return verts.length-1}
 function tri(a,b,c,k){faces.push([a,b,c]);groups.push(k)}
 function ring(p,u,v,r,n){return Array.from({length:n},(_,i)=>{let a=2*Math.PI*i/n;return vertex(add(p,add(mul(u,r*Math.cos(a)),mul(v,r*Math.sin(a)))))})}
 for(let s of tree.post){
   let [u,v]=basis(s.d),n=5,a=ring(s.p,u,v,s.r,n),b=ring(s.end,u,v,s.tip,n)
   for(let i=0;i<n;i++){
     let j=(i+1)%n;tri(a[i],a[j],b[i],0);tri(a[j],b[j],b[i],0)
     if(i>0&&i<n-1){tri(a[0],a[j],a[i],0);tri(b[0],b[i],b[j],0)}
   }
 }
 for(let l of tree.leaf){
    let c=l.p,r=l.scale,n=7
    let a=ring(add(c,[0,-.22*r,0]),[.8,0,0],[0,0,-.81],r,n)
    let b=ring(add(c,[0,.14*r,0]),[1,0,0],[0,0,-.92],r,n)
    let u=vertex(add(c,[.08*r,.80*r,0])),v=vertex(add(c,[0,-.55*r,0]))
    for(let i=0;i<n;i++){let j=(i+1)%n
      tri(a[i],a[j],b[i],1);tri(a[j],b[j],b[i],1)
      tri(v,a[j],a[i],1);tri(u,b[i],b[j],2)
    }
 }
 return {verts,faces,groups}
}
function obj(tree){
 let q=geometry(tree),out=['# Y-up, metres. Disconnected educational mesh.']
 for(let v of q.verts)out.push('v '+v.map(t=>t.toFixed(6)).join(' '))
 for(let k of [0,1,2]){
   out.push('g '+['Bark','Crown','Tip'][k])
   q.faces.forEach((f,i)=>{if(q.groups[i]===k)out.push('f '+f.map(i=>i+1).join(' '))})
 }
 return out.join('\n')
}
function grove(q,{seed=6,density=.78,gap=1,slopeLimit=29,wetness=.8}={}){
 let all=[],trees=[],failed={steep:0,channel:0,shore:0,preference:0,space:0}
 // A jittered set of addresses. Sample exact height vertices to avoid interpolation differences.
 for(let j=0;j<31;j++)for(let i=0;i<31;i++){
   let U=t=>N2.uniform(i,j,seed+37*t)
   let x=2+4*i+Math.floor(4*U(1)),z=2+4*j+Math.floor(4*U(2)),a=Relief.read(q,x,z)
   if(a.h<11.5){failed.shore++;continue}
   if(a.river>.18){failed.channel++;continue}
   if(a.slope>slopeLimit){failed.steep++;continue}
   let moisture=N2.smooth(.12,1.2,a.flow)*wetness
   let patch=.32+.68*N2.smooth(-.36,.22,N2.fbm(x/30,z/30,seed+284,3))
   let kind=moisture>.5?'willow':'pine'
   if(U(3)>density*patch*(.4+.6*a.grass)){failed.preference++;continue}
   let size=.75+.65*U(4),r=(kind==='willow'?4.5:3.35)*size
   all.push({id:i+31*j,x:x*2,z:z*2,y:a.h,kind,size,r,priority:U(8),moisture})
 }
 all.sort((a,b)=>b.priority-a.priority||a.id-b.id)
 for(let p of all){
   if(trees.some(t=>Math.hypot(t.x-p.x,t.z-p.z)<gap*(t.r+p.r))){failed.space++;continue}
   trees.push(p)
 }
 return {all,trees,failed}
}
return {plant,geometry,grove,obj}
})()
if(typeof module==='object')module.exports={Grove,Relief}
