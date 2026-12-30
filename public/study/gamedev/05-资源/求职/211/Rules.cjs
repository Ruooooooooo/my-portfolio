const GatePlan=(()=>{
 const lamps=[[3.3,3.85,6.5,7.9],[4.15,4.7,6.5,7.9]]
 const first={x:0,y:1.6,z:0,mid:0,width:2.4,head:3.2}
 const edit={...first,mid:.4,head:3.6}
 const map={axes:'X east, Y up, Z north, metres',gate:[5.8,6.2],entry:[-1.8,-3,1.8,5.8],court:[-6,6.2,6,15],path:[2,15,6,21],platform:[0,21,8,29],tower:[2.5,24,5.5,27],stores:[[-10,7,-6,14],[6,7,10,14]],lamps,plane:24}
 function scan(q){
  let {x,y,z,mid,width,head}=q
  if(![x,y,z,mid,width,head].every(Number.isFinite)||z>=5.8||width<=0||head<=0)throw Error('相机须在门南，门洞为正。')
  let left=mid-width/2,right=mid+width/2
  let planes=map.gate.map(Z=>{
   let t=(Z-z)/(map.plane-z)
   return {Z,t,center:[x+(4-x)*t,y+(7.2-y)*t],range:[x+(3.3-x)*t,x+(4.7-x)*t,y+(6.5-y)*t,y+(7.9-y)*t],
    bound:[x+(left-x)/t,x+(right-x)/t,y+(0-y)/t,y+(head-y)/t]}
  })
  let shown=lamps.map(([l,r,b,u])=>{
   let low=(i,V)=>Math.max(V,...planes.map(v=>v.bound[i]))
   let high=(i,V)=>Math.min(V,...planes.map(v=>v.bound[i]))
   let rect=[low(0,l),high(1,r),low(2,b),high(3,u)]
   let amount=Math.max(0,rect[1]-rect[0])*Math.max(0,rect[3]-rect[2])/((r-l)*(u-b))
   return {rect,amount,center:planes.every(v=>(l+r)/2>=v.bound[0]&&(l+r)/2<=v.bound[1]&&(b+u)/2>=v.bound[2]&&(b+u)/2<=v.bound[3])}
  })
  let margin=Math.min(...planes.flatMap(({range:v})=>[v[0]-left,right-v[1],head-v[3],v[2]]))
  return {left,right,planes,shown,margin}
 }
 function span(q,xs=[-.45,0,.45],ys=[1.4,1.6,1.9],zs=[0,2,4]){
  let checks=[]
  for(let z of zs)for(let y of ys)for(let x of xs){
   const r=scan({...q,x,y,z})
   checks.push({x,y,z,margin:r.margin,amount:r.shown.map(i=>i.amount)})
  }
  return {tests:checks.length,full:checks.filter(t=>t.margin>=-1e-8).length,worst:checks.reduce((p,t)=>t.margin<p.margin?t:p),checks}
 }
 return {first,edit,map,lamps,scan,span}
})()
if(typeof module!=='undefined')module.exports=GatePlan
const Marsh=(()=>{
 const X=-39,Z=-5,W=51,H=41,N=W*H
 const seq=[-180,-170,-140,-105,-75,-50,-40,-50,-75,-105,-140,-170]
 function cell(x,z){return (z-Z)*W+x-X}
 function where(i){return [X+i%W,Z+Math.floor(i/W)]}
 function terrain(open){
  let h=[],kind=[]
  for(let i=0;i<N;i++){
   let [x,z]=where(i),bed=24-8.5*z+16*Math.sin(.6*x+.14*z)+12*Math.cos(.57*z),what='silt'
   if(x<-32&&z<19){bed+=Math.max(0,(-32-x)*21+(12-z)*5);what='rock'}
   if(x>=-11){bed=z<=15?0:-200-7*(z-16);what=z<=15?'quay':'channel'}
   if(x===-12&&z<=15){bed=24;what='wall'}
   if(x>=-31&&x<=-19&&z>=7&&z<=15){
    if(x===-31||x===-19||z===7||z===15){bed=20;what='bank'}
    else{bed=-130+1.5*(x+25)**2+2*(z-11)**2;what='hollow'}
   }
   if(x===-25&&z>=15&&z<=23&&(open||z>15)){bed=-80-(z-15)*12;what='cut'}
   if(x===-25&&z>23)bed=Math.min(-176,bed)
   h.push(Math.round(bed));kind.push(what)
  }
  return {h,kind,open}
 }
 function flood(t,level){
  let {h}=t,isWet=new Uint8Array(N),q=[]
  const enter=i=>{if(!isWet[i]&&h[i]<=level){isWet[i]=1;q.push(i)}}
  for(let i=N-W;i<N;i++)enter(i)
  for(let a=0;a<q.length;a++){
   let i=q[a]
   if(i>=W)enter(i-W)
   if(i<N-W)enter(i+W)
   if(i%W!==0)enter(i-1)
   if(i%W<W-1)enter(i+1)
  }
  return isWet
 }
 function make(open=false,level=-75){
  const t=terrain(open),wet=Array.from(flood(t,level)),visits=new Array(N).fill(0)
  for(let j of seq)flood(t,j).forEach((m,i)=>visits[i]+=m)
  let cells=t.h.map((h,i)=>{
   let [x,z]=where(i),kind=t.kind[i],hits=visits[i]
   let band=kind==='quay'||kind==='wall'?'built':kind==='rock'&&h>0?'rock':hits>=10?'bed':hits>=6?'mud':hits>0?'edge':h<=level?'closed':'dry'
   let site=hits>=2&&hits<=5&&kind==='silt'
   let lane=x>-15||Math.abs(x+25)<2||z>20
   return {x,z,h,kind,wet:!!wet[i],below:h<=level,hits,band,site,place:site&&!lane}
  })
  return {open,level,tide:seq,cells}
 }
 function summary(m){
  let c=m.cells,n=filter=>c.filter(filter).length
  return {wet:n(s=>s.wet),wrong:n(s=>s.below&&!s.wet),inside:n(s=>s.kind==='hollow'&&s.wet),site:n(s=>s.site),place:n(s=>s.place)}
 }
 return {X,Z,W,H,N,seq,cell,where,terrain,flood,make,summary}
})()
if(typeof module!=='undefined')module.exports=Marsh
const Quay=(()=>{
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k)
 const dot=(a,b)=>a.reduce((t,v,i)=>t+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const norm=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,t)=>add(mul(a,1-t),mul(b,t))
 const up=[0,1,0],tau=Math.PI*2
 const boards=['#916039','#996842','#805233','#946743','#825737','#a07046']
 const wood='#703f29',umber='#452a20',indigo='#284051',tile='#374653',brick='#956041',cream='#e6d5a9',linen='#ead4a7',lacquer='#be4526',stone='#978876',rope='#c89a5e',moss='#6b7949'
 const tint=['#607a82','#b68648','#cc6443','#279080','#434952','#953b26','#8da69d','#bbd582']
 const defaults={stage:3,fix:true,block:false,docked:false,open:true,simple:true}
 function make(opts={}){
  const state={...defaults,...opts},gate=state.fix?GatePlan.edit:GatePlan.first
  let seed=973
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  let items=[],bounds=[],item
  function group(name,layer){item={name,layer,faces:[]};items.push(item)}
  function tri(a,b,c,color,flag=0,dir){
   let n=cross(sub(b,a),sub(c,a))
   if(Math.hypot(...n)<1e-7)return
   if(dir&&dot(n,dir)<0){let tmp=b;b=c;c=tmp}
   item.faces.push([...a,...b,...c,color,flag])
  }
  function quad(a,b,c,d,color,flag=0,dir){tri(a,b,c,color,flag,dir);tri(a,c,d,color,flag,dir)}
  function prism(p,U,V,W,col,flag=0){
   let v=[]
   for(let i=0;i<8;i++)v.push(add(p,add(mul(U,i&1?1:-1),add(mul(V,i&2?1:-1),mul(W,i&4?1:-1)))))
   for(let [a,b,c,d] of [[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4],[0,2,3,1],[4,5,7,6]]){
    quad(v[a],v[b],v[c],v[d],col,flag,sub(v[a],p))
   }
  }
  function box(x,y,z,w,h,d,col,flag=0,ang=0){
   let c=Math.cos(ang),s=Math.sin(ang)
   prism([x,y,z],[c*w*.5,0,s*w*.5],[0,h*.5,0],[-s*d*.5,0,c*d*.5],col,flag)
  }
  function beam(a,b,w,h,col,flag=0){
   let axis=norm(sub(b,a)),v=norm(cross(Math.abs(axis[1])<.95?up:[1,0,0],axis)),y=cross(axis,v)
   prism(mix(a,b,.5),mul(v,w/2),mul(y,h/2),mul(sub(b,a),.5),col,flag)
  }
  function cyl(a,b,r,col,N=8,flag=0,rt=r){
   let k=norm(sub(b,a)),i=norm(cross(Math.abs(k[1])<.9?up:[1,0,0],k)),j=cross(k,i)
   function point(t){return add(mul(i,Math.cos(t)),mul(j,Math.sin(t)))}
   for(let l=0;l<N;l++){
    let u=point(l*tau/N),v=point((l+1)*tau/N),A=add(a,mul(u,r)),B=add(a,mul(v,r)),C=add(b,mul(v,rt)),D=add(b,mul(u,rt))
    quad(A,B,C,D,col,flag,u);tri(A,B,a,col,flag,mul(k,-1));tri(C,D,b,col,flag,k)
   }
  }
  function post(x,z,lo,hi,r,col=wood,n=8){cyl([x,lo,z],[x,hi,z],r,col,n)}
  function ring(x,y,z,r,w,col,n=16,axis=0){
   let fn=t=>{let a=Math.cos(t)*r,b=Math.sin(t)*r;return axis===0?[x,y+a,z+b]:axis===1?[x+a,y,z+b]:[x+a,y+b,z]}
   for(let i=0;i<n;i++)beam(fn(i*tau/n),fn((i+1)*tau/n),w,w,col)
  }
  function roof(x,y,z,hw,hd,rise,peak,axis=0,col=tile,ends=true){
   const P=(a,b,c)=>axis?[x+c,y+b,z+a]:[x+a,y+b,z+c]
   if(state.simple&&item.name==='Opposite_Village'){
    for(let k of [-1,1]){
     let a=P(-hw,.07,k*hd),b=P(hw,.07,k*hd),c=P(peak,rise,0),d=P(-peak,rise,0)
     quad(a,b,c,d,col,0,up)
     tri(P(k*hw,.07,-hd),P(k*hw,.07,hd),P(k*peak,rise,0),tile,0,up)
    }
    return
   }
   const cold=state.stage===0?'#879695':col
   for(let sign of [-1,1]){
    let at=(u,t)=>P(u*(peak+(hw-peak)*t),rise*((1-t)**1.45)+Math.pow(Math.abs(u),4)*t*t*.36,t*hd*sign)
    for(let i=0;i<8;i++)for(let j=0;j<3;j++){
     let a=i*.25-1,b=a+.25,l=j/3,h=l+1/3
     quad(at(a,l),at(b,l),at(b,h),at(a,h),cold,0,up)
     if(j===2)beam(at(a,h),at(b,h),.115,.14,umber)
     if(state.stage>=2){
      for(let q of [a,(a+b)/2])beam(at(q,l),at(q,h),.043,.05,indigo)
     }
    }
    for(let k of [-1,1])for(let j=0;j<3;j++)beam(at(k,j/3),at(k,(j+1)/3),.11,.11,indigo)
   }
   if(ends)for(let side of [-1,1]){
    let pt=(t,u)=>P(side*(peak+(hw-peak)*t),rise*((1-t)**1.45)+Math.pow(Math.abs(u),4)*t*t*.36,t*hd*u)
    for(let m=0;m<3;m++)for(let k=-3;k<3;k++){
     let A=pt(m/3,k/3),B=pt((m+1)/3,k/3),C=pt((m+1)/3,(k+1)/3),D=pt(m/3,(k+1)/3)
     quad(A,B,C,D,cold,0,up)
     if(m===2)beam(B,C,.11,.13,umber)
     if(k&&state.stage>=2)beam(A,B,.042,.046,indigo)
    }
   }
   beam(P(-peak-.12,rise+.03,0),P(peak+.12,rise+.03,0),.18,.17,indigo)
   if(state.stage>0)for(let k of [-1,1])beam(P(k*peak,rise+.04,0),P(k*(peak+.29),rise+.21,0),.105,.14,indigo)
  }
  function rail(a,b){
   let n=Math.ceil(Math.hypot(...sub(b,a))/1.55)
   for(let i=0;i<=n;i++){
    let p=mix(a,b,i/n);post(p[0],p[2],p[1]-.1,p[1]+.94,.067,wood)
    if(state.stage>=2)post(p[0],p[2],p[1]+.85,p[1]+.91,.077,rope)
   }
   for(let h of [.42,.78])beam(add(a,[0,h,0]),add(b,[0,h,0]),.08,.075,wood)
  }
  function lantern(x,y,z,w=.42){
   post(x,z,y+.22*w/.42,y+.57*w/.42,.017,umber,6)
   for(let k of [-1,1])post(x,z,y+k*w*.61-.05,y+k*w*.61+.05,w*.43,umber,10)
   cyl([x,y-w*.55,z],[x,y+w*.55,z],w*.52,'#ff9339',10,4)
   post(x,z,y-w*1.15,y-w*.61,.025,lacquer)
  }
  function crate(x,y,z,w,h,d,col,rot=0){
   box(x,y+h/2,z,w,h,d,col,0,rot)
   for(let m of [-1,1]){
    box(x,y+h*(.5+.4*m),z,w+.035,.08,d+.035,umber,0,rot)
    let c=Math.cos(rot),s=Math.sin(rot)
    for(let a of [-1,1])box(x+m*w*.3*c-a*d*.505*s,y+h/2,z+a*d*.505*c+m*w*.3*s,.045,h,.03,rope,0,rot)
   }
  }
  function bollard(x,z,r=.12){
   post(x,z,-1.6,.53,r,umber,10)
   for(let j of [.18,.23,.28])post(x,z,j,j+.043,r+.013,rope,10)
   post(x,z,.50,.56,r+.012,wood,10)
  }
  function block(x1,z1,x2,z2,label){bounds.push({x1,z1,x2,z2,label})}

  const left=gate.mid-gate.width/2,right=gate.mid+gate.width/2
  group('Quay_Base',0)
  box(0,-1.1,5,22,2.18,20,stone)
  if(state.stage){
   for(let k=0;k<14;k++){
    let v=-10.75
    for(let j=0;j<12;j++){
     let w=1.79
     box(v+w/2,-.053,14.18-k*1.36,w-.017,.106,1.346,['#a9977f','#b1a087','#ab9b86','#a59881'][Math.floor(rand()*4)])
     v+=w
    }
   }
   for(let i=0;i<22;i++)box(i-10.5,-.15,14.86,.99,.305,.30,'#908472')
   if(state.stage>=2)for(let i=0;i<45;i++)for(let y of [-.48,-.83])box(i*.5-11+(y===-.48?.25:0),y,15,.487,.337,.27,y===-.48?'#786f61':'#50574b')
  }
  group('Alley',1)
  for(let k of [-1,1]){
   box(k*2,1.88,1,.4,3.76,10,cream)
   box(k*1.95,.347,1,.41,.7,10,stone)
   if(state.stage){
    roof(k*2,3.79,1,5.2,.56,.37,4.9,1)
    for(let z of [-3,0,3,5.6])box(k*1.83,1.95,z,.18,3.9,.18,wood)
    box(k*1.85,3.59,1,.2,.18,10,wood)
   }
  }
  if(state.stage>=2){
   for(let k of [-1,1])for(let i=0;i<2;i++){
    let z=1.2+2.76*i
    for(let h of [1.42,2.66])box(k*1.76,h,z,.13,.09,1.31,wood)
    box(k*1.788,2.04,z,.044,1.22,1.26,'#493a2c')
    for(let j=-4;j<=4;j++)box(k*1.728,2.04,z+j*.141,.074,1.19,.038,boards[0])
    for(let j of [-1,1])box(k*1.727,2.04,z+j*.599,.096,1.34,.071,wood)
    box(k*1.709,2.04,z,.05,.049,1.26,wood)
   }
  }
  group('Gate',1)
  for(let [a,b] of [[-11,left],[right,11]]){
   box((a+b)/2,2.14,6,b-a,4.28,.4,cream)
   box((a+b)/2,.285,6,b-a,.57,.46,stone)
   block(a,5.8,b,6.2,'Gate')
  }
  box(gate.mid,(4.28+gate.head)/2,6,gate.width,4.28-gate.head,.4,wood)
  if(state.stage){
   for(let x of [left-.108,right+.108]){
    box(x,2.09,6,.21,4.18,.505,wood)
    for(let y of [.12,.36,3.25])box(x,y,6,.21,.065,.545,'#463929')
   }
   for(let k of [-1,1])roof(k*6,4.34,6,5.16,.77,.44,4.86,0,tile,false)
   for(let side of [-1,1]){
    for(let j=0;j<3;j++){
     let X=gate.mid+side*(1.76+j*2.66)
     box(X,2.12,6,.103,4.24,.445,wood)
    }
   }
   roof(gate.mid,4.42,6,2.22,1.08,.86,1.63,0,indigo)
   box(gate.mid,4.341,6,3.27,.179,1.06,wood)
   for(let z of [5.741,6.259])box(gate.mid,4.068,z,3.3,.26,.1,lacquer)
  }
  group('Store_Paper',1)
  for(let k of [-1,1]){
   if(k===1)group('Store_Oil',1)
   let x=8*k,tint=k===-1?'#e2c995':'#b08965'
   box(x,1.79,10.5,4,3.58,7,tint)
   block(x-2,7,x+2,14,'Store')
   if(!state.stage)continue
   roof(x,3.6,10.5,4.04,2.84,1.74,3.1,1)
   box(x,3.64,10.5,4,.65,6.7,wood)
   for(let z of [7,9,12,14]){
    post(5.54*k,z,.06,3.63,.112,wood)
    post(5.54*k,z,.02,.28,.18,stone)
    box(5.94*k,3.37,z,1.19,.13,.13,wood)
    block(5.54*k-.13,z-.13,5.54*k+.13,z+.13,'Column')
   }
   for(let y of [.22,3.08,3.48])box(5.95*k,y,10.5,.23,.16,7.03,wood)
   box(5.955*k,1.55,10.5,.14,2.89,2.84,umber)
   for(let j=0;j<7;j++)box(5.85*k,1.49,9.3+j*.4,.074,2.72,.382,boards[(j+(k===1?0:2))%6])
   if(state.stage>=2){
    for(let y of [.53,2.49])box(5.8*k,y,10.5,.082,.092,2.86,umber)
    for(let z of [8,13]){
     box(5.94*k,1.91,z,.13,1.34,1.37,k===1?'#45342e':'#c38448')
     for(let m=0;m<7;m++)box(5.86*k,1.94,z-.61+m*.201,.072,1.36,.035,wood)
     for(let h of [1.28,1.92,2.58])box(5.865*k,h,z,.08,.045,1.37,wood)
    }
    box(5.38*k,3.44,10.5,.087,.15,7,umber)
    for(let m=0;m<4;m++){
     let z=9.49+m*.68
     box(5.34*k,2.91,z,.046,.86-(m%2)*.14,.657,k===1?indigo:'#bf4e2f')
     box(5.308*k,2.65,z,.032,.021,.616,linen)
     for(let j of [-1,1]){
      beam([5.3*k,2.79,z],[5.3*k,2.94,z+j*.151],.015,.039,linen)
      beam([5.3*k,3.09,z],[5.3*k,2.94,z+j*.151],.015,.039,linen)
     }
    }
    for(let z of [7.35,13.65])beam([5.56*k,2.73,z],[6.12*k,3.47,z],.115,.105,wood)
    if(k===-1){lantern(-5.26,2.55,8,.43);lantern(-5.27,2.5,12.81,.38)}
   }
  }
  for(let [label,X,Z,w,d] of [['Deck_01',4,16,4,2],['Deck_02',4,18,4,2],['Deck_03',4,20,4,2],['Tower_Apron',4,25,8,8]]){
   group(label,2)
   if(!state.stage){box(X,-.176,Z,w,.35,d,wood);continue}
   for(let x of [-1,1]){
    let A=X+x*(w/2-.32)
    box(A,-.23,Z,.27,.25,d,umber)
    for(let j=0;j<d;j+=2)post(A,Z-d*.5+j+.24,-2.7,-.21,.196,umber)
   }
   for(let j=0;j<d*4;j++)box(X,-.059,Z-d*.5+j*.25+.125,w,.118,.242,boards[(j*7+Math.round(Z)*3)%6])
   if(state.stage>=2){
    for(let k of [-1,1])for(let j=0;j<d;j++)box(X+k*(w/2-.32),.002,Z-d*.5+j+.22,.078,.012,.078,umber)
    if(label!=='Tower_Apron'){
     for(let k of [-1,1])beam([X+k*1.68,-1.5,Z-.76],[X+k*1.68,-.29,Z+.63],.16,.136,wood)
    }
   }
  }
  if(state.stage){
   group('Pier_Edges',2)
   for(let a of [2.1,5.9])rail([a,0,15.03],[a,0,20.95])
   for(let a of [.1,7.9])rail([a,0,21.1],[a,0,28.9])
   rail([.13,0,28.92],[7.87,0,28.92]);rail([.13,0,21.1],[1.83,0,21.1]);rail([6.17,0,21.1],[7.87,0,21.1])
   for(let x of [-8,-5,-1,1.45,6.45,8.8])bollard(x,14.77)
  }
  group('Beacon_Body',3)
  box(4,3.025,25.5,3,6.05,3,cream)
  box(4,7.082,25.51,2.77,2.29,2.88,indigo)
  block(2.5,24,5.5,27,'Tower')
  if(state.stage){
   for(let i=0;i<8;i++)box(4,1.175+i*.5,23.965,2.99,.042,.105,i%3?stone:wood)
   for(let x of [2.5,5.5])for(let z of [24,27])box(x,3,z,.18,6,.18,wood)
   for(let k of [-1,1]){
    box(4+k*.114,1.18,23.639,.053,.267,.058,'#d3a14b')
    ring(4+k*.141,1.09,23.597,.078,.025,'#d3a14b',8,2)
   }
   box(4,.29,25.5,3.29,.58,3.29,stone)
   box(4,1.18,23.83,1.29,2.36,.12,umber)
   for(let i=0;i<6;i++)box(3.52+i*.192,1.08,23.75,.18,2.16,.083,boards[i])
   for(let y of [.32,1.88])box(4,y,23.69,1.06,.075,.063,umber)
   box(4,2.49,23.77,1.63,.18,.55,wood)
   box(4,5.6,25.5,3.83,.25,3.83,umber)
   for(let x of [2.38,3.38,4.62,5.62])beam([x,5.56,23.69],[x,4.92,24.36],.12,.142,wood)
   if(state.stage>=2){
    for(let k of [-1,1])rail([4+1.86*k,5.64,23.66],[4+1.86*k,5.64,27.36])
    for(let x of [3.175,4,4.825])box(x,7.196,24.006,.091,1.62,.117,wood)
    for(let x of [2.63,5.37])for(let z of [24.09,26.92])post(x,z,5.77,8.29,.095,lacquer)
    for(let y of [6.422,7.974])box(4,y,24,1.87,.132,.07,lacquer)
    for(let x of [2.595,5.405])for(let z of [25,26])box(x,7.18,z,.09,1.32,.56,'#ca6c2a',2)
   }
   box(4,8.226,25.5,3.37,.23,3.37,umber)
   for(let k of [-1,1]){
    box(4+1.639*k,8.074,25.5,.17,.16,3.41,lacquer)
    beam([4+k*1.39,8.3,23.87],[4+k*1.817,8.444,23.55],.12,.12,wood)
   }
   roof(4,8.35,25.5,2.27,2.27,1.39,.315)
   post(4,25.5,9.67,10.61,.075,umber)
   for(let h of [9.91,10.18,10.37])post(4,25.5,h,h+.09,.14,rope,10)
  }
  for(let [j,[l,r,lo,hi]] of GatePlan.lamps.entries()){
   group('TwinLamp_'+j,3);quad([l,lo,24],[l,hi,24],[r,hi,24],[r,lo,24],'#ffb456',1,[0,0,-1])
  }
  if(state.stage>=2){
   group('Storage',4)
   for(let i=0;i<4;i++){
    let x=4.62+(i%2)*.76,z=12.86+(i>>1)*.88
    cyl([x,0,z],[x,.86,z],.346,wood,12,0,.329)
    for(let y of [.14,.59,.73])post(x,z,y,y+.054,.355,umber,12)
    post(x,z,.86,.91,.315,boards[3],12)
   }
   block(4.25,12.5,5.77,14.16,'Casks')
   crate(-4.63,0,13.23,1.33,.83,1.18,boards[0])
   crate(-4.69,.85,13.24,.98,.58,.83,boards[2],.15)
   block(-5.34,12.53,-3.84,13.86,'Paper')
   for(let j=0;j<4;j++)crate(-4.84+j*.76,0,7.3,.73,.56,.81,boards[j],(j-1)*.087)
   block(-5.3,6.82,-2.04,7.84,'Boxes')
   group('Cargo_Cart',4)
   let px=state.block?3.32:-3.84,pz=state.block?13.38:10.12
   block(px-.91,pz-1.5,px+.91,pz+1.5,'Cart')
   for(let k of [-1,1]){
    beam([px+k*.5,.615,pz+1.28],[px+k*.5,.71,pz-1.46],.095,.113,wood)
    ring(px+k*.837,.49,pz+.35,.456,.064,umber)
    for(let a=0;a<8;a++)beam([px+k*.837,.49,pz+.35],[px+k*.837,.49+.456*Math.sin(a*tau/8),pz+.35+.456*Math.cos(a*tau/8)],.036,.045,wood)
    box(px+k*.648,.89,pz+.38,.081,.24,1.88,wood)
    for(let z of [pz-.5,pz+1.25])box(px+k*.627,.94,z,.052,.72,.075,wood)
   }
   box(px,.72,pz+.35,1.45,.136,1.94,wood)
   beam([px-.9,.49,pz+.35],[px+.9,.49,pz+.35],.132,.132,wood)
   for(let k of [-1,1])beam([px+k*.5,.62,pz-.73],[px+k*.5,.01,pz-.93],.08,.08,wood)
   if(!state.docked){
    crate(px,.8,pz+.58,1.14,.82,1.08,'#d9bf8a',.04)
    crate(px+.195,1.63,pz+.51,.69,.42,.64,'#c5945d')
   }
   if(state.stage>=3){
    group('Last_Load',5)
    if(!state.docked){
     for(let i=0;i<6;i++)ring(-1.67,.042+.035*i,14.19,.39-i*.032,.05,rope,16,1)
     beam([-1.3,.075,14.25],[-1,.21,14.68],.048,.048,rope)
     for(let k of [-1,1]){
      let pt=[4+1.114*k,.069,23.16],top=[4+1.114*k,1.51,23.9]
      beam(pt,top,.55,.084,boards[k+2])
      for(let t of [.16,.84]){let p=mix(pt,top,t);box(p[0],p[1],p[2]-.047,.576,.104,.068,umber)}
     }
     for(let i=0;i<20;i++)box(-3+rand()*1.85,.008,14-rand()*.99,.044,.009,rand()*.63,boards[5],0,.43)
    }
    else{
     for(let x of [-2.98,-1.65])crate(x,0,14,1,.7,.89,'#ac8850',.1)
     block(-3.69,13.35,-.98,14.54,'Unload')
     beam([-1,.27,14.77],[.09,-.17,16.5],.056,.056,rope)
     beam([-5,.27,14.77],[-5.32,-.17,16.5],.056,.056,rope)
    }
   }
  }
  if(state.stage>=2){
   group('Ferry',5)
   const bx=state.docked?-2.5:-13.15,bz=state.docked?16.96:31.5
   for(let k of [-1,1]){
    for(let x=-4;x<4;x++){
     let Q=(x,t)=>[bx+x,-.97+t*(.83+(.012*x*x)),bz+k*(.46+.56*t)*(1-.036*x*x)]
     quad(Q(x,0),Q(x+1,0),Q(x+1,1),Q(x,1),wood,0,[0,0,k])
     beam(Q(x,1),Q(x+1,1),.092,.12,lacquer)
    }
    box(bx+3.97*k,-.47,bz,.087,.924,1,wood)
   }
   box(bx,-.29,bz,7.86,.18,1.46,wood)
   for(let x of [-1.76,.92]){
    for(let k of [-1,1])post(bx+x,bz+k*.75,-.25,1.22,.054,umber)
   }
   for(let k of [-1,1])beam([bx-.42,1.19,bz+k*.98],[bx-.42,1.62,bz],3.44,.081,boards[0])
   post(bx+1.61,bz,-.21,4.34,.055,wood)
   quad([bx+1.52,1.73,bz],[bx+1.52,4.02,bz],[bx-.46,2.92,bz],[bx-.9,1.92,bz],linen,0,[0,0,-1])
   if(state.docked)lantern(bx+2.7,.74,bz,.43)
  }
  group('Tidal_Land',6)
  let land=Marsh.make(state.open,-75)
  for(let s of land.cells){
   if(s.x>=-11)continue
   let x=s.x-.5,z=s.z-.5,y=s.h/100
   let col=s.kind==='rock'?'#786d5b':s.kind==='bank'?'#a48c5e':s.hits>6?'#8a7858':s.kind==='silt'?'#687746':'#ac9968'
   quad([x,y,z],[x+1,y,z],[x+1,y,z+1],[x,y,z+1],col,0,up)
   if(s.x===-12&&s.z<=15)quad([-11.5,y,z],[-11,y,z],[-11,y,z+1],[-11.5,y,z+1],stone,0,up)
   for(let [dx,dz] of [[1,0],[0,1]]){
    if(s.z+dz>35)continue
    let h=land.cells[Marsh.cell(s.x+dx,s.z+dz)].h/100
    if(Math.abs(h-y)<.001)continue
    quad([x+dx,y,z+dz],[x+1,y,z+1],[x+1,h,z+1],[x+dx,h,z+dz],stone,0,mul([dx,0,dz],y>h?1:-1))
   }
  }
  if(state.stage>=2){
   group('Marsh_Growth',7)
   for(let s of land.cells)if(s.place)for(let i=0;i<10;i++){
    let x=s.x+(rand()-.5)*.95,z=s.z+(rand()-.5)*.95,y=s.h/100,r=rand()*.3+.18
    tri([x-.04,y,z],[x+.05,y,z],[x+.05+rand()*.14,y+r,z+.09],rand()>.4?moss:'#baac63',0,[0,.5,-1])
   }
   for(let side of [-1,1])for(let i=0;i<85;i++){
    let x=side*(6.54+rand()*4.3),z=14+rand()*.65,y=rand()*.83
    tri([x-.035,0,z],[x+.035,0,z],[x-.2,y+.17,z+.2],rand()>.48?moss:'#c69843',0,[0,.35,-1])
   }
  }
  group('Estuary_Water',6)
  const water=(a,b,c,d)=>quad([a,-.75,b],[a,-.75,d],[c,-.75,d],[c,-.75,b],'#347c83',3,up)
  water(-165,-92,-39.5,155);water(-11.5,-92,165,155);water(-39.5,-92,-11.5,-5.5);water(-39.5,35.5,-11.5,155)
  for(let s of land.cells)if(s.x<-11&&s.wet)water(s.x-.5,s.z-.5,s.x+.5,s.z+.5)
  group('Far_Banks',6)
  for(let j=0;j<3;j++)for(let i=0;i<84;i++){
   let point=(u,k)=>{
    let t=u*tau/84,r=49+21*j+4*Math.sin(6*t-j),h=(j+1)*5.86
    return [Math.cos(t)*(r+k*11),k?Math.pow(.6+.32*Math.cos(9*t+j)+.28*Math.sin(19*t+j),2)*h+3.2*j:0-1.92,12+Math.sin(t)*(r+k*11)]
   }
   let a=point(i,0),b=point(i+1,0),c=point(i+1,1),d=point(i,1)
   quad(a,b,c,d,['#43636b','#567779','#698a88'][j],0,up)
  }
  if(state.stage>0){
   group('Opposite_Village',6)
   box(0,-.83,-11,66,1.65,12,'#6b7350')
   for(let i=0;i<12;i++){
    let x=i*3.33-21,z=-10-Math.sin(i)*1.7;box(x,1.66,z,3.4,3.42,4,'#baa277');roof(x,3.41,z,1.93,2.25,1.12,1.18,i%2)
   }
   box(0,-1.08,47,91,2.66,11,'#646654')
   for(let i=0;i<16;i++){
    let x=i*4.73-35,z=46+1.8*Math.sin(i*3),y=1.61+rand()*1.92
    box(x,y*.5-.35,z,4.25,y+1,4.35,i%2?'#a5a08c':'#8a9588')
    roof(x,y+.12,z,2.38,2.52,1.18,1.55,i%2)
    for(let k of [-.9,.61])box(x+k,y*.54,z-2.181,.78,.694,.069,indigo)
    if(i%3===1)for(let k of [-1,1])post(x+k*1.92,z-2.18,.16,y+.15,.084,wood)
   }
   for(let i=0;i<5;i++){
    let x=-5-i*1.8,y=7.4+Math.sin(i*1.26)+i*.49,z=37+i*1.81
    for(let k of [-1,1]){
     let a=[x,y,z],b=[x+k*.35,y+.15,z-.03],c=[x+k*.61,y+.065,z-.07]
     tri(a,b,[x,y-.085,z+.093],indigo,0,[0,0,-1]);tri(b,c,[x+k*.28,y+.059,z+.08],indigo,0,[0,0,-1])
    }
   }
   for(let [x,z] of [[-10.31,15.62],[9.95,15.39],[-15.1,9.8],[-7.45,3.1],[6.4,2.68],[-8.67,14.61]]){
    let h=x===-8.67?3.35:5.59+rand()*1.53
    if(z>15&&x>=-11)z=14.55
    let sprout=(o,p,r)=>cyl(o,p,r,umber,6,0,r*.54)
    sprout([x,-.1,z],[x+.3,h*.51,z],.16)
    for(let i=0;i<7;i++){
     let t=tau*i/7,l=1+rand()*1.42,y=h*(.69+rand()*.38)
     let X=x+l*Math.cos(t),Z=z+l*Math.sin(t)
     sprout([x+.3,h*.51,z],[X,y,Z],.091)
     let r=1+rand()*.65
     cyl([X,y-.56,Z],[X-.25,y+.4,Z],r,['#5a7752','#617d50','#9a7432','#a78036','#96552c'][Math.floor(rand()*5)],7,0,r*.76)
    }
   }
  }

  if(state.rack){
   let {x,z,h,depth,rich,palette,turn}=state.rack
   const pos=(u,v,w)=>turn?[x-w,v,z+u]:[x+u,v,z+w]
   const cube=(u,v,w,U,V,W,c)=>box(...pos(u,v,w),turn?W:U,V,turn?U:W,c)
   const rod=(a,b,r,c)=>cyl(pos(...a),pos(...b),r,c,8)
   let edge=turn?[.45,1.6]:[1.6,.45]
   block(x-edge[0],z-edge[1],x+edge[0],z+edge[1],'Dye_Rack')
   group('Dye_Rack',4)
   for(let i of [-1,1]){
    let t=1.48*i
    cube(t,.077,0,.2,.154,.88,umber)
    rod([t,.12,0],[t,h+.185,0],.056,wood)
    for(let j of [-1,1]){
     rod([t,.15,j*.33],[t,.79,0],.036,umber)
     cube(t,h+j*.069,0,.15,.061,.14,rope)
    }
   }
   rod([-1.6,h,0],[1.6,h,0],.06,'#c2884d')
   let cloth=['#11586a','#c54b2d','#8f3030'],hi=['#dee1bc','#f8c77d','#e4be8c']
   if(palette===1){cloth=['#2e4657','#3e6078','#30415b'];hi=['#d9ecd3','#d8e9d1','#bfdec4']}
   if(palette===2){cloth=['#d64f31','#b1262e','#ad2e23'];hi=['#ffe29b','#fff1c9','#efb860']}
   function buildPanel(k){
    const n=rich?20:4,m=rich?Math.max(18,Math.round(depth*12)):6
    let t=k-1,hang=depth*(k===2?.84:k===0?.95:1)
    let point=(i,j)=>{
     let u=i/n,v=j/m,w=Math.sin(Math.PI*6*u+.87*k+v*1.1)
     return pos(t*.954+.906*(u-.5)+v*v*.069*Math.sin(v*1.8+k),h+.03-hang*v-.025*Math.cos(u*6.29)*v,-.074+(.01+.038*v)*w+.25*v*v)
    }
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      let u=(i+.5)/n-.5,v=((j+.5)/m-.46)*hang/.906
      let dm=Math.abs(u)+Math.abs(v),near=j>=m-4&&j<=m-3
      let stamp=rich&&((dm<.325&&dm>.235)||dm<.104||j===2||near||i===0||i===n-1||j===m-1&&i%2===0)
      let c=stamp?hi[k]:cloth[k]
      quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),c)
    }
    if(rich)for(let i=1;i<n;i+=3){let p=point(i,m);cyl(p,add(p,[.017,-.065,-.01]),.011,hi[k],5)}
   }
   group('Dye_Panels',5)
   for(let k=0;k<3;k++)buildPanel(k)
   group('Dye_Bath',5)
   let p=pos(-.57,0,-.06),q=pos(-.57,.344,-.06)
   cyl(p,q,.256,wood,12,0,.31)
   for(let v of [.073,.276])rod([-.57,v,-.06],[-.57,v+.027,-.06],.28+.17*v,umber)
   rod([-.57,.345,-.06],[-.57,.36,-.06],.282,cloth[0])
   for(let k of [-1,1])rod([-.57+k*.235,.378,-.24],[-.57+k*.235,.378,.086],.023,boards[2])
   rod([-.78,.403,.08],[-.29,.403,-.181],.031,'#dab478')
   for(let j=0;j<11;j++){
    let u=-.414+j*.115,v=-.334+.035*Math.sin(2*j)
    rod([u,.003,v],[u,.007,v],.025+.023*(1+Math.cos(2.73*j)),cloth[0])
   }
  }
  const count=items.reduce((s,p)=>s+p.faces.length,0)
  return {state,items,bounds,count}
 }
 function valid(scene,x,z,r=.22){
  let fields=[[-1.8,-2.48,1.8,7.3],[-10.8,6.2,10.8,15],[2.1,14.2,5.9,21.78],[.18,21,7.82,28.82]]
  if(!fields.some(([a,b,c,d])=>x>=a+r&&x<=c-r&&z>=b+r&&z<=d-r))return false
  return !scene.bounds.some(b=>x>b.x1-r&&z>b.z1-r&&x<b.x2+r&&z<b.z2+r)
 }
 const shots=[
 ['巷口',0,1.6,0,5,7],['门前',.4,1.6,4,8,8],['院心',.24,1.74,8.53,3,6],['纸库',-.14,1.54,8.67,-64,1],['桥头',3.78,1.62,12.16,1,13],['看泊位',3.04,1.55,17.37,-98,-5],['塔脚',4.1,1.55,21.51,0,3],['回头',3.24,1.6,20.43,-168,1],['总览',-11.6,18,-9,28,-32],['西滩',-15.68,19.5,23,-143,-46]
 ]
 function path(t){
  const p=[shots[0],shots[1],shots[2],['',2.43,1.6,11,7,11],['',3.83,1.6,14.71,2,15],['',3.98,1.6,18.67,0,9],shots[6]]
  let i=Math.max(0,Math.min(p.length-2,Math.floor(t*(p.length-1))))
  return mix(p[i].slice(1),p[i+1].slice(1),Math.min(1,Math.max(0,t*(p.length-1)-i)))
 }
 return {make,valid,shots,path,tint,defaults,add,sub,mul,dot,cross,norm,mix}
})()
if(typeof module!=='undefined')module.exports=Quay
const Laundry=(()=>{
 const preset={bare:null,gate:{x:1,z:10.8,h:3.4},trap:{x:3.1,z:11.6,h:3.4},fit:{x:-1.1,z:11.8,h:3.4},side:{x:-1.2,z:11.5,h:3.4,turn:true}}
 function rack(v={}){
  if(v===null)return null
  let t={...preset.fit,palette:0,depth:2.3,turn:false,rich:true,...v}
  if(!Number.isFinite(t.x+t.z+t.h+t.depth)||!Number.isInteger(t.palette)||t.palette<0||t.palette>2||t.x< -4||t.x>4||t.z<8.7||t.z>13||t.h<2.6||t.h>4.5||t.depth<1.35||t.depth>2.3)throw Error('越界')
  return t
 }
 const views=[['院心',.24,1.74,8.53,3,6],['巷口',0,1.6,0,5,7],['移向桥',2.25,1.6,10,0,7],['购纸人',.29,1.39,9.1,-28,4],['反看门',3.12,1.65,14.6,-134,1],['总览',0,16.3,3.7,0,-62]]
 const road=[[.4,0],[.4,7.1],[3.13,11.45],[3.13,15.9],[4,20.4],[4,22]]
 function segment(u,v,rect,r=.45){
  let t0=0,t1=1
  for(let i=0;i<2;i++){
   let d=v[i]-u[i],k=i?'z':'x',a=rect[k+'1']-r,b=rect[k+'2']+r
   if(!d){if(u[i]<a||u[i]>b)return null;continue}
   let p=(a-u[i])/d,q=(b-u[i])/d
   t0=Math.max(t0,Math.min(p,q));t1=Math.min(t1,Math.max(p,q))
  }
  return t0>t1?null:{enter:t0,leave:t1,p:u.map((a,i)=>a+(v[i]-a)*t0)}
 }
 function study(s,r=.45){
   let rect=s.bounds.find(v=>v.label==='Dye_Rack')
   let overlap=rect?s.bounds.filter(v=>v!==rect&&v.x1<=rect.x2&&v.x2>=rect.x1&&v.z1<=rect.z2&&v.z2>=rect.z1).map(v=>v.label):[]
   let meets=[]
   for(let k=0;k+1<road.length;k++)
    for(let b of s.bounds){
     let g=segment(road[k],road[k+1],b,r)
     if(g)meets.push({...g,label:b.label,step:k+1})
    }
   let footprint=s.items.filter(i=>i.name.startsWith('Dye_')).map(i=>[i.name,i.faces.length])
   return {rack:s.state.rack,overlap,meets,footprint,tri:footprint.reduce((n,i)=>n+i[1],0)}
 }
 function make(o){return Quay.make({simple:true,rack:rack(o)})}
 function walk(s,v,dir,side){
  let a=v[3]*Math.PI/180,x=v[0]+.08*(Math.sin(a)*dir+Math.cos(a)*side),z=v[2]+.08*(Math.cos(a)*dir-Math.sin(a)*side)
  if(!Quay.valid(s,x,z,.24))return false
  v[0]=x;v[2]=z;return true
 }
 function path(t){
  let i=Math.min(4,Math.floor(t*5)),u=Quay.mix(road[i],road[i+1],t*5-i)
  return [u[0],1.6,u[1],Math.atan2(4-u[0],24-u[1])*180/Math.PI,5+12*t]
 }
 return {preset,rack,make,views,road,segment,walk,path,study}
})()
if(typeof module!=='undefined')module.exports=Laundry
