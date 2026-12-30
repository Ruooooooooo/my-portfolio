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
  const state={oil:[2.21,1.62,4.92],...opts}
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


   const coal='#262d31',metal='#405561',brass='#ce8641',rust='#a45e33',ash='#8c8072',wall='#62746f',ink='#3a3b3b',darkwood='#62412b',flame='#ffbc66',paint='#df4226'
   group('House',0)
   box(0,-.22,3.5,10.6,.35,10.4,darkwood)
   for(let x=-12;x<=12;x++)for(let z=0;z<4;z++){
     box(x*.417,-.05,-.32+z*2.54,.412,.10,2.51,boards[Math.floor(rand()*6)])
     if(z!==0&&x%4===0)for(let u of [-.08,.08])post(x*.417+u,-1.52+z*2.54,0,.01,.016,metal,5)
   }
   box(0,2.85,8.66,10.5,6.1,.23,wall);box(0,2.85,-1.6,10.5,6.1,.23,'#525e5b')
   box(5.22,2.85,3.5,.27,6.1,10.2,wall)
   box(0,5.86,3.5,10.5,.24,10.3,darkwood)
   for(let x=-4;x<=4;x+=2)box(x,5.57,3.5,.29,.33,10.1,wood)
   for(let z of [-.46,2.55,5.69,8.25]){
    box(0,5.22,z,10.23,.32,.28,umber)
    for(let x of [-4.61,4.6]){
     box(x,2.55,z,.29,5.13,.34,wood)
     beam([x,3.6,z],[x*.68,5.11,z],.24,.25,umber)
     for(let y of [.21,4.6,.68])box(x,y,z,.33,.24,.4,coal)
    }
   }
   for(let x of [-4,-2,0,2,4])box(x,2.6,8.4,.24,5.26,.23,wood)
   for(let y of [.27,2.7,4.6])box(0,y,8.35,10,.24,.19,wood)
   group('Mullions',1)
   for(let [y,h] of [[.46,.92],[5.21,1.56]])box(-5.2,y,3.49,.23,h,10.4,wall)
   for(let [z,d] of [[-.81,1.66],[7.52,2.31]])box(-5.2,2.65,z,.23,3.5,d,wall)
   for(let i=0;i<13;i++){
    let z=.02+i*.531
    box(-5.13,2.66,z,.16,3.56,i%3===0?.165:.061,wood)
    if(i%3===1)for(let l of [1.45,3.91]){
     let v=[-5.12,l,z+.265]
     for(let side of [-1,1])for(let up of [-1,1])beam(add(v,[0,0,side*.25]),add(v,[0,up*.38,0]),.045,.05,wood)
    }
   }
   for(let y of [.92,1.97,3.41,4.44])box(-5.08,y,3.18,.34,.12,6.58,umber)
   group('Crank_Shroud',2)
   for(let x of [.15,1.95]){
    box(x,1.51,6.39,.24,3.04,.29,darkwood)
    box(x,.16,6.39,.45,.32,.66,coal)
    box(x,2.7,6.39,.27,.21,.31,brass)
   }
   box(1.05,2.97,6.39,2.47,.19,.46,darkwood)
   box(1.05,.41,6.39,1.82,.16,.37,darkwood)
   cyl([1.05,1.5,6.28],[1.05,1.5,6.58],1.06,coal,36,6)
   cyl([1.05,1.5,6.07],[1.05,1.5,6.275],.96,'#365662',36,6)
   for(let i=0;i<16;i++){
    let x=1.05+Math.cos(i*tau/16)*.94,y=1.5+Math.sin(i*tau/16)*.94
    cyl([x,y,6.017],[x,y,6.115],.034,brass,6,6)
   }
   cyl([1.05,1.5,5.54],[1.05,1.5,6.17],.122,ink,14,6)
   group('Crank',3)
   let rim=(t,k=.797)=>[1.05+Math.cos(t)*k,1.5+Math.sin(t)*k,5.68]
   for(let j=0;j<44;j++)cyl(rim(tau*j/44),rim(tau*(j+1)/44),.066,paint,10,5)
   for(let j=0;j<6;j++){
    let t=j*tau/6
    cyl(rim(t,.032),rim(t),.046,j===1?brass:paint,9,5,.059)
    cyl(rim(t,.728),rim(t,.82),.075,brass,10,5)
   }
   cyl([1.05,1.5,5.49],[1.05,1.5,5.78],.173,brass,12,5)
   cyl([1.05,1.5,5.445],[1.05,1.5,5.49],.091,coal,6,5)
   let v=rim(.2*tau)
   cyl(v,add(v,[0,0,-.36]),.05,brass,8,5)
   cyl(add(v,[0,0,-.12]),add(v,[0,0,-.33]),.074,umber,10,5)
   group('Hoist',3)
   for(let [x,z,k] of [[-2.42,6.91,1.15],[3.19,7.3,.76],[-1.91,7.46,.93]]){
    cyl([x-.38,1.78,z],[x+.38,1.78,z],k,wood,24)
    for(let u of [-.39,.39])ring(x+u,1.78,z,k,.12,metal,22)
    for(let j=0;j<12;j++){
     let y=1.78+k*Math.sin(j*tau/12),p=z+k*Math.cos(j*tau/12)
     beam([x-.52,y,p],[x+.52,y,p],.15,.13,boards[j%6])
    }
    for(let u of [-.16,.16])cyl([x+u,1.78,z+k*.91],[x+u,5.6,z+k*.91],.029,rope,7)
   }
   for(let y of [.45,3.69,4.1]){
     cyl([-4.7,y,7.92],[4.97,y,7.92],.12,rust,14)
     for(let x of [-3,-1,1.5,3])cyl([x-.056,y,7.92],[x+.056,y,7.92],.165,coal,12)
   }
   group('Supply',4)
   for(let [x,y,z,w,k] of [[-3.37,0,4.01,1.19,.14],[-3.27,1.19,4.08,.85,.06],[-3.39,0,5.49,.89,0],[-1.83,0,4.5,.98,.31],[3.82,0,2.63,1.31,.15],[3.86,1.31,2.69,1.08,.09],[3.84,0,1,1.04,0],[3.74,0,4.89,1.24,-.19]])
      crate(x,y,z,w,w,w,boards[y?3:0],k)
   for(let [x,z,y] of [[-1.37,2.47,0],[2.64,3.98,0],[-3.31,4.13,2.05]]){
    for(let i=0;i<7;i++)ring(x,y+.025+i*.042,z,.268+.043*Math.sin(i*.69),.048,rope,14,1)
    cyl([x,y+.062,z-.14],[x+.55,y+.017,z-.51],.028,rope,8)
   }
   for(let x of [3.17,-3.77]){
    box(x,.86,6.12,1.53,.10,.95,wood)
    for(let k of [-.6,.6])for(let t of [-.32,.32])box(x+k,.41,6.12+t,.11,.82,.11,umber)
    for(let j=0;j<5;j++)box(x+.12,.918+.018*j,6.14,.55,.015,.35,linen,0,rand()*.4)
   }
   group('House_Lights',5)
   for(let [x,y,z] of [[.12,3.65,3.9],[-2.82,3.52,6.31],[3,3.51,6.12]]){
    post(x,z,y,5.78,.025,coal)
    cyl([x,y+.016,z],[x,y+.356,z],.38,metal,14,0,.097)
    cyl([x,y-.08,z],[x,y+.03,z],.206,'#f4a150',16,4)
    post(x,z,y-.162,y-.08,.107,umber)
   }
   group('Oil_Light',5)
   let [xx,yy,zz]=state.oil
   post(xx,zz,0,yy-.144,.034,coal,12)
   post(xx,zz,0,.103,.207,coal,12)
   post(xx,zz,yy-.24,yy-.16,.153,brass,12)
   cyl([xx,yy-.16,zz],[xx,yy+.18,zz],.106,flame,16,2)
   for(let i of [-1,1])post(xx+i*.115,zz,yy-.18,yy+.22,.012,coal)
   cyl([xx,yy+.16,zz],[xx,yy+.25,zz],.161,brass,12,0,.061)
   post(xx,zz,yy+.25,yy+.28,.064,coal)
   ring(xx,yy+.333,zz,.083,.016,brass,12,2)

   return {items,bounds,state,count:items.reduce((a,v)=>a+v.faces.length,0)}
 }
 return {tint,make,add,sub,cross,dot,norm,mul,mix}
})()
const Hoist=(()=>{
 const views=[['入口',-.9,1.71,-.61,13,2],['过箱',-.36,1.52,1.99,14,2],['近看',.49,1.46,3.68,16,2],['窗边',-2.23,1.82,2.11,40,3],['看窗',1.27,1.56,1.3,-53,9]]
 const presets={work:{name:'赶工',hour:0,shop:.1,oil:0,bounce:.36,fog:.038,ev:-.4},even:{name:'交班',hour:70,shop:1.48,oil:0,bounce:.11,fog:.052,ev:.3},late:{name:'值夜',hour:100,shop:2.36,oil:0,bounce:.045,fog:.045,ev:.8},out:{name:'停电',hour:100,shop:0,oil:0,bounce:0,fog:.045,ev:.8},expose:{name:'硬提亮',hour:100,shop:0,oil:0,bounce:0,fog:.045,ev:3.8},rescue:{name:'点油灯',hour:100,shop:0,oil:2.65,bounce:0,fog:.045,ev:.8}}
 function params(p){
  let a=p.hour/100,blend=(c,v,t)=>Quay.mix(c,v,t)
  const sun=[[-.94,.465,.025],[-.89,.23,.41],[-.82,.69,.43]]
  const light=[[4.,2.65,1.53],[1.24,.425,.213],[.14,.285,.67]]
  const amb=[[.49,.628,.83],[.135,.227,.433],[.048,.09,.18]]
  const air=[[.15,.129,.094],[.102,.071,.078],[.012,.028,.063]]
  const top=[[.11,.32,.63],[.072,.13,.248],[.012,.033,.093]]
  const sky=[[1.5,1.24,.83],[.82,.25,.18],[.037,.157,.29]]
  function pick(s){return a<=.7?blend(s[0],s[1],a/.7):blend(s[1],s[2],(a-.7)/.3)}
  return {...p,ev:p.ev,fov:56,shadow:p.shadow??true,reflect:false,sun:pick(sun),light:pick(light),amb:pick(amb),air:pick(air),top:pick(top),sky:pick(sky),lamp:p.oil,density:p.fog}
 }
 function analyze(base,mask){
  let list=[[],[],[],[]],hi=[0,0,0,0],clip=[0,0,0,0],low=[0,0,0,0]
  for(let i=0;i<base.length;i+=4){
   let r=mask[i],g=mask[i+1],b=mask[i+2],k=r>=192?1:g>=192?2:b>=192?3:0
   let y=base[i]*.2126+base[i+1]*.7152+base[i+2]*.0722
   if(k)list[k].push(y)
   const add=k=>{if(y>=235)hi[k]++;if(y<26)low[k]++;if(Math.max(base[i],base[i+1],base[i+2])===255)clip[k]++}
   add(0);if(k)add(k)
  }
  let obj=list.map((row,i)=>{
   let n=i?row.length:base.length/4
   row.sort((a,b)=>a-b)
   return {n,median:i?(row[Math.floor(n*.5)]??null):null,p10:i?(row[Math.floor(n*.1)]??null):null,hi:hi[i],low:low[i],clip:clip[i]}
  })
  let [all,wheel,plate,fixture]=obj
  return {all,wheel,plate,fixture,gap:wheel.n&&plate.n?wheel.median-plate.median:null}
 }
 return {views,presets,params,analyze}
})()
if(typeof module!=='undefined')module.exports={Quay,Hoist}
const LanternLink=(()=>{
 const tick=60,impact=32,end=84,origin=[-.15,.85,4.92],goal=[1.05,1.5,5.394]
 const {add,sub,mul,mix,norm,cross}=Quay,pi=Math.PI,tau=pi*2,sat=x=>Math.min(1,Math.max(0,x)),smooth=x=>sat(x)**2*(3-2*sat(x))
 const head=[1.,.8,.315],hot=[1.,.31,.054],cold=[.068,.672,.98],white=[.92,1.,.72]
 function hash(x){let y=Math.sin(x*259.935+234.24)*34621.124;return y-Math.floor(y)}
 function arc(t){
  let p=mix(origin,goal,sat(t))
  return add(p,[.12*Math.sin(t*tau),Math.sin(pi*t)*1.04,-Math.sin(pi*t)*.74])
 }
 function shot(c){return Hoist.views[c].slice(1)}
 function judge(f,abort=-1){return {on:abort<0||abort>impact||abort>f,events:f===impact&&(abort<0||abort>impact)?1:0,powered:f>=impact&&(abort<0||abort>impact)}}
 function emit(opts,camera){
  const {f,tier,abort,air,shot,streak,scorch,burst,quiet,echo,trail}=opts
  const verdict=judge(f,abort)
  const data=[],objects={air:0,fire:0,ring:0,ribbon:0,core:0,sparks:0,echo:0}
  let angle=camera[3]*pi/180,pitch=camera[4]*pi/180
  let right=[Math.cos(angle),0,-Math.sin(angle)],fore=[Math.cos(pitch)*Math.sin(angle),Math.sin(pitch),Math.cos(pitch)*Math.cos(angle)],up=cross(fore,right)
  function raw(p,u,v,col,a,q){data.push(...p,u,v,...col,a,q)}
  function quad(l,lt,rt,r,col,a,b,q,group){
    if(Math.max(a,b)<.003)return
    raw(l,-1,-1,col,a,q);raw(lt,-1,1,col,a,q);raw(rt,1,1,col,b,q)
    raw(l,-1,-1,col,a,q);raw(rt,1,1,col,b,q);raw(r,1,-1,col,b,q)
    objects[group]++
  }
  function sprite(p,w,h,theta,col,a,group,q=0){
    let x=mul(add(mul(right,Math.cos(theta)),mul(up,Math.sin(theta))),w)
    let y=mul(add(mul(up,Math.cos(theta)),mul(right,-Math.sin(theta))),h)
    if(opts.trim&&group==='core'&&a>=.003){
      const k=Math.SQRT2-1
      let shape=q===2?[[-1,0],[0,-1],[1,0],[0,1]]:[[-1,-k],[-k,-1],[k,-1],[1,-k],[1,k],[k,1],[-k,1],[-1,k]]
      let point=i=>{let [u,v]=shape[i];raw(add(p,add(mul(x,u),mul(y,v))),u,v,col,a,q)}
      for(let i=1;i+1<shape.length;i++){point(0);point(i);point(i+1)}
      objects[group]++;return
    }
    quad(sub(sub(p,x),y),add(sub(p,x),y),add(add(p,x),y),sub(add(p,x),y),col,a,a,q,group)
  }
  function ribbon(a,b,w,u,A,B,col,k='ribbon'){
    let n=norm(cross(fore,sub(b,a)))
    quad(sub(a,mul(n,w)),add(a,mul(n,w)),add(b,mul(n,u)),sub(b,mul(n,u)),col,A,B,1,k)
  }
  if(air&&tier){
   for(let i=0;i<(tier===2?185:39);i++){
    let t=i+47,r=hash(t*3+.33),d=.004+hash(t*1.53)*.013
    let ang=hash(i+25)*tau+f*tau/85
    let x=-3.8+hash(t+.21)*7.5+.07*Math.cos(ang)
    let p=[x,.18+hash(t+.43)*4.32+.05*Math.sin(ang),.83+hash(t*1.657)*6.19+.06*Math.cos(ang)]
    sprite(p,d*1.35,d,ang,r<.33?[.43,.68,1.]:head,(.1+r*.4)*(.74+.22*Math.cos(ang)),'air')
   }
  }
  if(air){
   let phase=f*tau/85
   for(let i=0;i<(tier?18:3);i++){
    let t=(hash(77+i)+f*(i%3+2)/85)%1,p=add(origin,[.082*Math.sin(4*t+phase+i)*t,.09+.54*t,.19*Math.sin(1.8*t+i)*t])
    sprite(p,.018*(1-t),.043*(1-t),.32*Math.cos(i+phase),hot,.85*(1-t),'fire')
   }
   sprite(origin,.27,.36,0,hot,.29+.061*Math.sin(phase*4),'fire')
  }
  if(!verdict.on)return {data,objects,verdict}
  let age=f-impact,t=(f-8)/24,hit=age>=0?1-smooth(age/12):0
  if(scorch){
   let a=age<0?.21+.25*smooth(f/28):.74*(1-smooth(age/52))
   let r=age<0?.9:.855
   for(let j=0;j<40;j++){
    if(j%5===4)continue
    let P=u=>[1.05+r*Math.cos(u*tau/40),1.5+r*Math.sin(u*tau/40),5.504]
    ribbon(P(j),P(j+.98),.018,.018,a,a,cold,'ring')
   }
   if(age>0&&age<22){
    let p=sat(age/20),v=.92+.59*(1-(1-p)**2)
    let P=u=>[1.05+v*Math.cos(u*tau/48),1.5+v*Math.sin(u*tau/48),5.39-.25*p]
    for(let j=0;j<48;j++)ribbon(P(j),P(j+.98),.078*(1-p),.086*(1-p),.54*(1-p),.54*(1-p),cold,'ring')
   }
  }
  if(streak&&t<1+trail/24){
   let q=arc(sat(t)),light=f<8?smooth(f/8):1
   if(t<=1){
    sprite(q,.34,.34,0,hot,.72*light,'core')
    sprite(q,.116,.119,0,head,1.14*light,'core')
    sprite(q,.037,.046,0,white,1.36*light,'core')
   }
   let start=Math.max(0,t-trail/24),stop=Math.min(1,t)
   let n=tier===2?44:18
   if(stop>start){
    for(let j=0;j<(tier===2?3:1);j++){
     let curve=u=>{
      let p=arc(u)
      return j?add(p,[.097*Math.sin(u*11+2*j)*Math.sin(u*pi),.12*Math.cos(u*17+2*j)*Math.sin(u*pi),.034*Math.cos(j)]):p
     }
     let q=curve(start)
     for(let i=1;i<=n;i++){
      let u=start+(stop-start)*(i/n),p=curve(u),d=sat(1-(t-u)*24/trail),e=sat(1-(t-u+(stop-start)/n)*24/trail)
      let w=j?.025:.091
      ribbon(q,p,Math.max(.001,w*e),Math.max(.001,w*d),e,d,j?cold:hot)
      if(!j)ribbon(q,p,.031*e,.031*d,e*1.43,d*1.43,head)
      q=p
     }
    }
   }
  }
  if(age>=0&&burst){
   let b=quiet?.35:1
   if(age<12){
    sprite(goal,.86,.85,0,hot,.84*hit*b,'core')
    sprite(goal,.47,.49,0,head,.97*hit*b,'core')
    for(let j=0;j<3;j++)sprite(goal,(j?.71:1.32)*hit,.055*hit,.32+pi*j/3,white,hit*b,'core',2)
   }
   let N=[0,32,128][tier]
   for(let i=0;i<N;i++){
    let life=13+Math.floor(hash(i*2.69+41)*30),u=age/life
    if(u>=1)continue
    let a=i*2.39996,speed=1.93+hash(i+.13)*4.87,trigger=hash(i+5.31)
    let vel=[Math.cos(a)*speed,Math.sin(a)*speed*.81+1.06,(trigger-.52)*7.8]
    let path=t=>add(goal,add(mul(vel,t),[0,-4.905*t*t,0]))
    let p=path(age/tick)
    if(p[1]<.021)continue
    let q=path(Math.max(0,age-1.65)/tick)
    let w=(.011+hash(i+28)*.02)*(1-smooth(u))
    let col=i%5?hot:cold
    if(age)ribbon(q,p,.001,w,.12,1.39*(1-u),col,'sparks')
    sprite(p,w*1.37,w*1.37,0,i%3?head:col,.78*(1-u)*b,'sparks')
   }
  }
  if(echo&&age>=0&&age<50&&tier===2){
   for(let i=0;i<44;i++){
    let a=i*2.39996+age/36,r=.83+.011*age+.16*Math.cos(i),p=[1.05+r*Math.cos(a),1.5+r*Math.sin(a)+age*.018,5.42-.35*hash(i+46)]
    sprite(p,.028,.063,a+.5,cold,(1-smooth(age/50))*.61,'echo')
   }
  }
  return {data,objects,verdict}
 }
 const init={f:35,shot:1,tier:2,abort:-1,air:true,streak:true,burst:true,scorch:true,echo:true,quiet:false,trim:false,trail:14,depth:true,debug:0,scale:1280}
 function advance(old,now,abort){
   if(!Number.isInteger(old)||old< -1||!Number.isInteger(now)||now>84||old>now)throw Error('非法播放区间')
   return old<impact&&impact<=now&&judge(impact,abort).events?[{f:impact,kind:'link'}]:[]
 }
 return {advance,arc,hash,emit,init,shot,judge,goal,origin,impact,tick,end}
})()
if(typeof module!=='undefined')module.exports=LanternLink
