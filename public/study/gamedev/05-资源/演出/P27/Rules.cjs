const Kite=(()=>{
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k)
 const dot=(a,b)=>a.reduce((t,v,i)=>t+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const norm=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,t)=>add(mul(a,1-t),mul(b,t))
 const up=[0,1,0],tau=Math.PI*2
 const boards=['#916039','#996842','#805233','#946743','#825737','#a07046']
 const wood='#703f29',umber='#452a20',indigo='#284051',tile='#374653',brick='#956041',cream='#e6d5a9',linen='#ead4a7',lacquer='#be4526',stone='#978876',rope='#c89a5e',moss='#6b7949'
 const tint=['#607a82','#b68648','#cc6443','#279080','#434952','#953b26','#8da69d','#bbd582']
 const X=[1,0,0],Z=[0,0,1],sin=Math.sin,cos=Math.cos
 function make(opts={}){
  const state={}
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

  function oval(p,size,col,flag=0,N=16,J=8){
   const point=(a,b)=>add(p,[size[0]*cos(a)*cos(b),size[1]*sin(b),size[2]*sin(a)*cos(b)])
   for(let i=0;i<N;i++)for(let j=0;j<J;j++){
    let u=tau*i/N,v=tau*(i+1)/N,y=tau*(j/J-.5)*.5,z=tau*((j+1)/J-.5)*.5
    quad(point(u,y),point(u,z),point(v,z),point(v,y),col,flag,sub(point((u+v)/2,(y+z)/2),p))
   }
  }
  const gold='#d29543',pale='#ffdf91',coal='#191f2a',blood='#a9331c',smoke='#34425a',blue='#247984',rice='#ffe4bb',dark='#172836',red='#dc5531',ivory='#ffefcc',flame='#ffad4d'
  function rod(a,b,r,c,n=10,t=r,flag=0){cyl(a,b,r,c,n,flag,t)}
  function bolt(p,side,r=.06){
   let a=add(p,[0,0,side*.032]),b=add(a,[0,0,side*.026])
   rod(p,a,r,coal,12);rod(a,b,r*.76,gold,10,r*.66);rod(b,add(b,[0,0,.008*side]),r*.32,coal,8)
  }
  // 拟生木偶。各段有自己的枢轴，颈杆以单位长度建模，在运行时放到铰点之间。
  function bird(id,jacket,cap,trim){
   group(id+'Foot')
   for(let f of [-1,1]){
    let x=f*.116,z=f*.106
    oval([x-.01,.038,z],[.125,.049,.067],coal,0,10,4)
    for(let j=-1;j<=1;j++)rod([x,.031,z],[x+.172,.028,z+.065*j],.028,gold,7,.012)
    let a=[x,.065,z],b=[x-.062,.266,z],c=[.07*f,.533,z]
    rod(a,b,.031,coal);rod(b,c,.042,jacket);rod(add(b,[0,-.035,0]),add(b,[0,.035,0]),.052,gold)
    bolt(b,f,.044)
   }
   group(id+'Chest')
   // 前方沿局部 +X，脚与躯干在髋轴处相连。
   oval([-.04,.045,0],[.39,.361,.245],jacket,0,18,10)
   oval([.097,.035,0],[.305,.286,.22],ivory)
   for(let i=-1;i<=1;i++){
    let p=[-.18,.08,i*.055]
    rod(p,[-.646+.12*Math.abs(i),.155+Math.abs(i)*.07,i*.126],.123,trim,8,.024)
   }
   for(let i=0;i<4;i++)rod([.107,.26+i*.02,0],[.142,.35+i*.017,0],.183-i*.008,i%2?jacket:trim,14,.17-i*.01)
   for(let f of [-1,1]){
    bolt([0,0,.238*f],f,.083)
    rod([-.028,.27,f*.115],[-.47,.12,f*.23],.054,cap,6,.023)
    rod([-.47,.12,f*.23],[-.601,.170,f*.20],.023,cap,6,.006)
   }
   for(let j=0;j<2;j++){
    group(id+'Neck'+j)
    rod([0,0,0],[1,0,0],.059,coal)
    for(let i=0;i<3;i++)rod([.1+.27*i,0,0],[.32+.27*i,0,0],.071,j===1?rice:trim,12,.08)
    for(let x of [.065,.91])rod([x,0,0],[x+.04,0,0],.083,gold)
   }
   group(id+'Pivot')
   oval([0,0,0],[.115,.119,.108],cap,0,12,7)
   for(let f of [-1,1])bolt([0,0,.081*f],f,.086)
   for(let f of [-1,1]){
    group(id+'Wing'+f)
    oval([-.1,-.06,0],[.25,.19,.083],trim,0,12,6)
    for(let k=0;k<5;k++){
     let a=[-.045,-k*.039,f*.018],b=[-.56-.028*k,.109-k*.098,f*.047]
     rod(a,b,.104-k*.008,k%2?jacket:trim,8,.019)
     rod(mix(a,b,.77),mix(a,b,.83),.045,k===2?pale:gold,8,.043)
    }
    rod([.021,.056,f*.067],[-.31,-.08,f*.114],.025,gold,7,.012)
    bolt([0,0,.076*f],f,.096)
    group(id+'Plumes'+f)
    for(let d=-3;d<=3;d++){
     let p=[-.06,.047*d,-.066*f],q=[-.72+.038*d*d,.11*d,-.092*f]
     rod(p,q,.091,d%2?jacket:trim,8,.011)
     rod(mix(p,q,.78),mix(p,q,.836),.042,d===0?pale:gold,8,.033)
    }
    bolt([0,0,.01*f],f,.056)
   }
   group(id+'Head')
   oval([-.021,.026,0],[.239,.227,.189],ivory,0,20,11)
   oval([-.034,.154,0],[.204,.127,.184],cap,0,16,7)
   rod([-.082,.21,0],[-.37,.30,0],.068,trim,8,.013)
   rod([-.058,.228,-.012],[-.305,.357,-.011],.05,cap,8,.009)
   rod([-.14,.235,.012],[-.4,.318,.012],.013,gold,7,.009)
   for(let f of [-1,1]){
    // 雕漆面具与眼睑
    oval([.034,.042,.156*f],[.163,.121,.059],trim,0,16,8)
    oval([.077,.052,.19*f],[.099,.101,.04],coal,0,16,8)
    ring(.075,.049,.219*f,.078,.012,gold,20,2)
    for(let j=0;j<3;j++)rod([-.164+j*.036,-.017,.153*f],[-.20+.038*j,-.09,.155*f],.011,cap,6,.005)
   }
   rod([.078,-.053,0],[.61,.001,0],.096,gold,8,.009)
   rod([.095,-.006,0],[.613,.012,0],.073,coal,8,.004)
   rod([.118,.008,0],[.596,.016,0],.065,trim,8,.005)
   rod([.116,.058,0],[.61,.015,0],.012,pale,6,.004)
   group(id+'Eyes')
   for(let f of [-1,1]){
    oval([0,0,.23*f],[.069,.072,.012],pale,3,16,7)
    oval([.025,0,.243*f],[.039,.058,.013],coal,0,14,6)
    oval([.041,.028,.255*f],[.014,.018,.009],ivory,3,9,5)
   }
  }
  bird('Keeper',red,blood,'#722631')
  bird('Pilot','#247d85',blue,'#123f58')
  // 横提梁与悬灯分开。左右喙分别扣在横梁的两端。
  group('Grip')
  rod([-.17,0,0],[.17,0,0],.018,gold,10)
  for(let f of [-1,1])ring(.132*f,0,0,.041,.013,pale,12,0)
  group('Lamp')
  ring(0,-.082,0,.079,.012,gold,16,2)
  rod([0,-.18,0],[0,-.12,0],.041,coal)
  rod([0,-.255,0],[0,-.16,0],.214,blood,12,.043)
  rod([0,-.257,0],[0,-.238,0],.222,gold,12,.183)
  oval([0,-.426,0],[.174,.222,.174],flame,1,12,9)
  for(let i=0;i<12;i++){
   let a=tau*i/12,e=[cos(a),0,sin(a)],point=(r,y)=>add(mul(e,r),[0,y,0])
   for(let j=0;j<4;j++){
    let p=k=>point(.182-.012*(k-2)**2,-.426+.091*(k-2))
    rod(p(j),p(j+1),.007,j===3?gold:blood,5)
   }
  }
  for(let v of [-.63,-.606,-.255])rod([0,v,0],[0,v+.024,0],.152,v===-.606?gold:coal,12)
  rod([0,-.7,0],[0,-.627,0],.108,blood,12,.07)
  rod([0,-.72,0],[0,-.69,0],.118,gold,12)
  group('Skiff')
  // 局部 y=0 为甲板，水线约在 -0.27
  for(let j=-5;j<=6;j++){
   let x=j*.182+.07,z=.66-.165*(Math.abs(j)/6)**3
   box(x,-.025,0,.177,.05,2*z,boards[(j+6)%5])
  }
  for(let f of [-1,1])for(let j=-6;j<7;j++){
   function p(j,h){let q=(j-.5)/6.5,u=Math.abs(q)**3;return [j*.204+.08,h+.14*u,f*(.736-.337*u+h*.53)]}
   for(let i=0;i<3;i++){
    let y=-.45+i*.18
    quad(p(j,y),p(j+1,y),p(j+1,y+.18),p(j,y+.18),i===2?blue:i===1?dark:wood,0,[0,0,f])
   }
   beam(p(j,.09),p(j+1,.09),.073,.075,wood)
   beam(p(j,.04),p(j+1,.04),.016,.014,pale)
   if(j%3===0)beam(p(j,-.18),p(j,.1),.05,.06,gold)
  }
  for(let j of [-6,7])box(j*.204+.08,-.067,0,.06,.619,.87,wood)
  for(let j of [-.865,.89])box(j,.047,0,.16,.08,1.36,'#b2703b')
  box(.87,.18,-.175,.43,.36,.54,umber);box(.87,.38,-.175,.49,.079,.58,wood)
  for(let i of [-1,1])box(.87+.128*i,.21,-.175,.035,.44,.59,gold)
  rod([-.76,.103,.35],[.91,.17,.48],.033,'#edae66')
  // 十字榫的旧栈桥
  group('Dock')
  for(let j=0;j<29;j++){
   let x=-.327-j*.218
   box(x,-.052,0,.21,.109,2.46+.07*rand(),boards[j%6])
   for(let z of [-.94,.97])rod([x,.002,z],[x,.009,z],.018,coal,6)
   for(let k=0;k<3;k++)box(x+.118*rand()-.06,.004,rand()*1.46-.73,.006,.005,.13+.21*rand(),'#713e2c')
  }
  for(let f of [-1,1])for(let i=0;i<5;i++){
   let x=-.51-i*1.33,z=f*1.07,y=i===0?.145:.514
   rod([x,-2,z],[x,y,z],.109,umber)
   for(let j=0;j<3;j++)rod([x,y-.084+j*.024,z],[x,y-.065+j*.024,z],.119,j===1?gold:rope,10)
   if(i>=2)for(let j=0;j<6;j++){let t=k=>[x+1.33*k/6,y-.135-.222*sin(Math.PI*k/6),z];rod(t(j),t(j+1),.026,rope,6)}
  }
  for(let z of [-.98,.98])box(-3.39,-.185,z,6.31,.18,.21,umber)
  rod([-.62,0,.06],[-.62,.36,.06],.15,blood,12,.182)
  for(let j of [.036,.31,.35])rod([-.62,j,.06],[-.62,j+.03,.06],.184,gold,12)
  rod([-.62,.38,.06],[-.62,.4,.06],.219,dark,12)


  group('Shore')
  function pagoda(x,y,z,s,h){
   let c=[brick,wood,blood,'#61504d'][Math.floor(rand()*4)]
   box(x,y+.18*s,z,1.85*s,.43*s,1.69*s,umber)
   for(let j=0;j<h;j++){
    let u=1.45*(1-j*.13)*s,v=y+(.93+1.17*j)*s
    box(x,v,z,u,s,u,c);box(x,v-.47*s,z,u*1.14,.13*s,u*1.14,smoke)
    for(let side of [-1,1])for(let i=-1;i<2;i++){
     box(x+i*u*.27,v+.08*s,z+side*(u*.5+.003),.16*u,.36*s,.028,rand()>.27?pale:dark,3)
     box(x+side*(u*.5+.002),v+.08*s,z+i*u*.27,.021,.33*s,.14*u,rand()>.25?gold:dark,3)
    }
    let a=u*.74,b=v+.5*s
    let c0=(i,j,f=1)=>[x+i*a*f,b+Math.abs(i*j)*s*.14+(1-f)*s*.59,z+j*a*f]
    for(let k of [-1,1])for(let l of [-1,1]){
     for(let t of [0,1]){
      let A=c0(k,l),B=c0(t?k:0,t?0:l)
      quad(A,B,c0(t?k:0,t?0:l,.24),c0(k,l,.24),tile,0,up)
      beam(A,B,.071*s,.055*s,umber)
     }
     rod(c0(k,l),[x+k*a*1.15,b+s*.34,z+l*a*1.15],.041*s,tile,6,.015*s)
    }
   }
   rod([x,y+h*1.17*s,z],[x,y+(h*1.17+.96)*s,z],.079*s,gold,6,.006)
  }
  for(let f of [-1,1]){
   for(let j=-9;j<=9;j++){
    let x=j*2.8+1.77*rand(),z=f*(13.5+2.2*rand()),s=.56+.67*rand()
    if(f<0&&x>-.75&&x<9)continue
    box(x,-.64,z,4,.97,4,smoke)
    pagoda(x,-.22,z,s,j%7===4?3:1+Math.floor(rand()*2))
    for(let k=0;k<3;k++){
     let u=x+1.18*s,v=z+rand()*.7;let y=.12+k*.45
     rod([u,y,v],[u,y+1.45*s,v],(.81-.13*k)*s,'#295053',6,.01)
    }
   }
   for(let i=0;i<15;i++){
    let x=-35+i*5+2*rand(),z=(25+7*rand())*f
    let h=2.25+rand()*3.56
    rod([x,-1.5,z],[x+3*rand(),h,z+.5],4+rand()*5,'#355469',7,.3+rand()*2)
   }
   for(let j=0;j<3;j++){
    let x=3.92+j*1.53,z=f*(6.2+j*1.57)
    rod([x,-.45,z],[x,.95+j*.27,z],.042,wood)
    for(let i=0;i<3;i++)rod([x,.81+j*.27+.037*i,z],[x,.845+j*.27+.037*i,z],.052,gold)
   }
  }
  pagoda(-6.88,-.24,-3.08,.975,3)
  for(let j=0;j<3;j++){
   let x=-3.68-j*.79,z=-.7+j*.15
   box(x,.237,z,.59,.474,.71,wood);box(x,.48,z,.62,.052,.722,boards[1])
   for(let f of [-1,1])box(x+.18*f,.236,z,.048,.56,.742,gold)
  }
  for(let j=0;j<12;j++){
   let x=-6+j*1.28,y=3.23+.98*((j-6)/6)**2,z=-7.42
   if(j!==11)rod([x,y,z],[x+1.28,3.23+.98*((j-5)/6)**2,z],.016,umber,5)
   if(j===0||j===11)rod([x,-.4,z],[x,y+.27,z],.08,wood,8)
   else if(j%3===0){
    rod([x,y,z],[x,y-.217,z],.017,coal,6)
    oval([x,y-.31,z],[.112,.165,.102],flame,3,8,4)
    box(x,y-.455,z,.087,.045,.087,blood)
   }else{
    let f=i=>[x+i*.36,y-.02,z]
    tri(f(-1),f(1),[x,y-.51,z+.163],j%2?blue:red,0,Z)
   }
  }
  group('Water')
  for(let i=-8;i<9;i++)for(let j=-7;j<8;j++){
   let p=(u,v)=>[4*(i+u),-.37,4*(j+v)]
   quad(p(0,0),p(0,1),p(1,1),p(1,0),blue,2,up)
  }
  return {items}
 }


 const capv=t=>Math.min(1,Math.max(t,0))
 const ease=(t,a,b)=>{let u=capv((t-a)/(b-a));return u*u*(3-2*u)}
 const remap=(v,list)=>{let q=list[0];for(let a of list.slice(1)){if(v<a[0])return q[1]+(a[1]-q[1])*ease(v,q[0],a[0]);q=a}return q[1]}
 const mat=(p=[0,0,0],u=X,v=up,w=Z)=>[...u,0,...v,0,...w,0,...p,1]
 const vec=(m,p)=>[0,1,2].map(i=>m[i]*p[0]+m[i+4]*p[1]+m[i+8]*p[2])
 const pt=(m,p)=>add(m.slice(12,15),vec(m,p))
 const combine=(m,t)=>mat(pt(m,t.slice(12,15)),vec(m,t.slice(0,3)),vec(m,t.slice(4,7)),vec(m,t.slice(8,11)))
 const base=(p,side=1,s=1,roll=0,yaw=0,tilt=0)=>{
  let v=[side*cos(yaw),0,sin(yaw)],w=cross(v,up)
  let a=add(mul(v,cos(roll)),mul(up,sin(roll))),b=cross(w,a)
  let c=add(mul(b,cos(tilt)),mul(w,sin(tilt)))
  return mat(p,mul(a,s),mul(c,s),mul(cross(a,c),s))
 }
 const span=(p,q,side,s)=>{
  let d=sub(q,p),w=norm(cross(d,Math.abs(norm(d)[0])<.04&&Math.abs(norm(d)[1])<.04?up:[-norm(d)[1],norm(d)[0],0]))
  if(Math.hypot(...w)<.5)w=Z
  return mat(p,d,mul(norm(cross(w,d)),s),mul(w,s))
 }
 function pose(t,o={}){
  const saved=o.saved!==false,R=o.face??1,rock=o.rock??1,moved=o.depart!==false
  let beats={}
  const storm=ease(t,27.7,29.9)*(1-ease(t,35.3,42)),cover=ease(t,34.6,36.4)*(1-ease(t,39.7,42.5))
  const glow=(o.power??1)*Math.max(.03,remap(t,[[0,1],[28.2,1],[29.33,.19],[30,.44],[31.2,.12],[35.3,.08],[37.2,saved?1.18:.03],[39,saved?.94:.03]])*(1+.049*sin(17.73*t)+storm*.26*sin(t*8.5)))
  let glide=moved&&saved?3.47*ease(t,54,62):0
  let heave=rock*(.028*sin(2.36*t)+.018*sin(3.8*t+.92)+storm*.062*sin(4.22*t))
  let heel=rock*(.011*sin(2.78*t+.2)+storm*.048*sin(t*4.22+.54))
  let boat=beats.Skiff=base([1.555+glide+(1-ease(t,0,6.5))*1.25,-.114+heave,0],1,1,heel)
  let pilot=pt(boat,[0,0,0]),keeper=[-1.67,0,0],rest=[-.62,1.12,.06],table=[.133,1.474,.06]
  let hold=add([-.405,1.468,.065],[.04*sin(1.62*t),.04*sin(1.76*t)+storm*.04*sin(8*t),0])
  let grip=mix(rest,hold,ease(t,21.56,24.4))
  if(saved){
   grip=mix(grip,table,ease(t,41,45.7))
   grip=mix(grip,pt(boat,[-.764,1.25,.04]),ease(t,51,53.66))
  }else grip=mix(grip,rest,ease(t,41,46))
  let sway=sin(6.27*t)*.152*(ease(t,21.56,22.65)*(1-ease(t,23,26)))+storm*(.196+.087*sin(t*5.72))*(1-cover*.8)
  if(saved)sway+=sin(t*5.72)*.098*ease(t,51,51.4)*(1-ease(t,52,55))-.13*ease(t,54,55)*(1-ease(t,55,58))+.02*ease(t,54,55)*sin(4*t)
  beats.Grip=mat(grip);beats.Lamp=base(grip,1,1,sway)
  let tips={},eyes={},pivots={},reach={}
  const blink=(ts)=>ts.reduce((lo,f)=>Math.min(lo,Math.min(1,Math.abs(t-f)/.138)),1)
  function puppet(id,origin,side,s){
   let red=side>0,f=red?1:-1,foot=red?mat(origin):combine(boat,base([0,0,0],-1,s))
   beats[id+'Foot']=foot
   let lean=red?remap(t,[[0,.02],[6,-.08],[10,.084],[14,.0],[21,-.21],[23,-.04],[27,.04],[30,.20],[34,-.12],[36,-.29],[40,-.15],[45,-.31],[50,-.24],[54,.075],[59,-.087]]):remap(t,[[0,.07],[6,-.09],[10,.0],[19,-.14],[25,.02],[31,.22],[34,-.22],[41,-.14],[47,-.26],[50,-.27],[53,-.07],[55,.07],[60,-.07]])
   if(!saved)lean*=1-.68*ease(t,41,43)
   let chest=beats[id+'Chest']=combine(foot,base([0,.543,0],1,1,lean+.016*sin(t*2.29)))
   let hinge=pt(chest,[.114,.335,0]),aim=add(grip,[-side*.132,0,0])
   let nod=red?remap(t,[[0,0],[5,.12],[8,-.17],[10,.034],[14,0],[16,-.24],[19,-.11],[22,0],[29,.03],[34,-.1],[39,0],[53,.02],[55,-.16],[56,.11],[58,.02]]):remap(t,[[0,0],[4,.18],[6,-.19],[7,.07],[9,-.20],[12,-.09],[17,.08],[24,-.08],[28,-.13],[30,.16],[33,-.27],[37,-.25],[40,.09],[44,-.04],[51,0],[56,.14],[58,-.084],[60,.11]])
   let mood=R*nod
   let idle=pt(foot,[.81+.035*sin(t*.87),1.65+mood+.04*sin(1.9*t),side*.031])
   let carry=red?ease(t,18.1,21.08)*(1-ease(t,saved?50:46.4,saved?51:49)):saved?ease(t,44.5,47.32):0
   if(!red&&!saved)idle=add(idle,[.126*ease(t,42,47),-.19*ease(t,43,47),0])
   let tip=tips[id]=mix(idle,aim,carry)
   let roll=red?(-.042+.76*mood+.085*sin(t*.85)):(-.075+.83*mood+.067*sin(t*1.33))
   let pitch=roll+(red?-.437:-.403)*carry-.12*storm*R
   let head=base([0,0,0],side,s,pitch,(red?.12:.17)*sin(1.25*t)*(1-carry),.054*R*sin(t*2))
   let center=sub(tip,vec(head,[.61,.002,0]))
   head.splice(12,3,...center);beats[id+'Head']=head
   let lid=blink(red?[1,5.92,11,14.8,15.2,19.25,27.1,30,34.2,37,42.6,46,53,55,58]:[2,4.2,6.5,8.2,10.9,16.9,24.1,29.1,30.8,33.7,37.2,41.5,47,51.5,54,56.7])
   let y=.052-R*storm*.021,dx=.069+R*.016*cos(t*1.26)
   beats[id+'Eyes']=combine(head,mat([dx,y,0],X,[0,Math.max(.035,1-R*(1-lid)-.62*cover*R),0],Z))
   eyes[id]=pt(head,[dx,y,.202*side])
   let anchor=pt(head,[-.114,-.084,0]),D=sub(anchor,hinge),size=Math.hypot(...D)
   let bend=norm(cross(side===1?Z:[0,0,-1],D)),sideLen=(red?.674:.79)*s
   if(bend[0]*side>0)bend=mul(bend,-1)
   let mid=add(mix(hinge,anchor,.5),mul(bend,Math.sqrt(Math.max(.00001,sideLen**2-size*size*.25))))
   pivots[id]=mid;reach[id]=size/(sideLen*2)
   beats[id+'Pivot']=base(mid,side,s)
   beats[id+'Neck0']=span(hinge,mid,side,s)
   beats[id+'Neck1']=span(mid,anchor,side,s)
   for(let k of [-1,1]){
    let raise=(red?cover*(k>0?1:.86):.17*storm)*(o.wing??1)
    let wave=red?ease(t,53,54)*(1-ease(t,57.4,59.3))*(.55+.15*sin(t*5))*R:.12*ease(t,46,49)
    beats[id+'Wing'+k]=combine(chest,base([.019,.178,.206*k],1,1,-.14-raise*2.81-wave*1.8+.05*sin(1.54*t),-k*(.13+.239*raise+wave*.42),.082*k))
    let frame=beats[id+'Wing'+k]
    let outer=combine(frame,base([-.552,-.045,.046*k],1,1,2.66-raise*2.5-wave*1.2,.05*k))
    beats[id+'Plumes'+k]=outer
   }
  }
  puppet('Keeper',keeper,1,1);puppet('Pilot',pilot,-1,.85)
  return {t,saved,grip,light:pt(beats.Lamp,[0,-.426,0]),glow,storm,cover,beats,eyes,tips,reach,pivots,boat:pilot,keeper}
 }


 const shots=[
 ['海埠全景',0,6,'船靠了岸，岸上只有一盏灯。'],
 ['船头近景',6,10,'蓝鹭先看暗水，再朝岸上低头。'],
 ['守渡近景',10,14,'红鹭看向它，视线停住。'],
 ['灯座特写',14,18,'旧灯座还留着一把火。'],
 ['叼起提梁',18,23,'红鹭低头扣住横梁。'],
 ['双人中景',23,28,'灯离座，蓝鹭却不敢靠近。'],
 ['风来',28,33,'一阵风把灯芯压暗。'],
 ['护翼',33,37,'守灯人用翼挡住风。'],
 ['望灯',37,41,'看灯光与蓝鹭的回应。'],
 ['靠近',41,46,'两只喙终于同时伸向灯。'],
 ['交接特写',46,51,'蓝鹭扣牢后，红鹭才放手。'],
 ['收灯',51,55,'灯移进船，旧灯座空了。'],
 ['目送全景',55,60,'船走向画右。留下的人挥翼。'],
 ['越轴看蓝鹭',6,10,'从另一岸看同一只蓝鹭。'],
 ['轴上过渡',0,60,'沿两只鸟的连线看过去。'],
 ['绕轴长镜头',0,60,'持续拍到蓝鹭换边。'],
 ['背面全景',0,60,'从对岸重建空间。'],
 ['客观双人',0,60,'两只鸟与灯座都不切掉。']
 ]
 const order=shots.slice(0,13).map(([name,t,end,caption],i)=>({cam:i,in:t*24,out:end*24,caption}))
 const indexAt=(f,list=order)=>Math.max(0,list.findIndex((q,i)=>q.in<=f&&(q.out>f||i===list.length-1)))
 function camera(id,s,k=.5,o={}){
  const {grip:H,boat:p,eyes:e}=s,b=p[0],y=p[1],blue=add(p,[-.138,1.273,0]),red=[-1.434,1.547,0],lamp=add(H,[0,-.285,0])
  let eye,aim,fov
  const set=(a,b,n)=>{eye=a;aim=b;fov=n}
  switch(id){
   case 0:set([2.16-2.16*k,2.19-.55*k,6.92-.99*k],[.68-.66*k,.98,0],39-2*k);break
   case 1:case 13:set([b-1.07+.27*k,1.44, (id===13?-1:1)*(1.93-.21*k)],add(blue,[-.083,.034+.045*k,0]),38);break
   case 2:set([-.29-.38*k,1.74,2.15-.136*k],add(red,[.01,-.013,0]),36);break
   case 3:set([-1.119+.43*k,.71+.17*k,1.22],[-.62,.745,.065],44);break
   case 4:set([-.244+.14*k,1.474+.125*k,2.36],mix([-.999,1.249,.035],add(lamp,[-.306,.125,0]),.78*k),45-3*k);break
   case 5:set([-.39+.67*k,1.32+.11*k,4.197],[0,1.097,0],37);break
   case 6:set([.144,.8+.35*k,2.23-.153*k],add(lamp,[-.058,.184,0]),44);break
   case 7:set([-.019-.571*k,1.311+.128*k,2.997-.094*k],[-.986,1.374,.12],44);break
   case 8:set([-.387+.75*k,1.289,3.62],[.23,1.306,0],39);break
   case 9:set([1.474-.765*k,1.71,4.595-.754*k],[-.023,1.246,0],38);break
   case 10:set([-.339+.38*k,1.693-.23*k,2.28],add(H,[.006,.016,0]),43);break
   case 11:set([b-1.16+.28*k,1.296,3.05],add(p,[-.39,1.155,0]),45);break
   case 12:set([.65+1.22*k,1.75+.74*k,6.294+1.26*k],[(b-1.67)*.48,.986,0],38);break
   case 14:set([5.56,2.22,0],[0,1.18,0],40);break
   case 15:set([5*sin(Math.PI*k),1.943+1.41*sin(Math.PI*k),5*cos(Math.PI*k)],[0,1.14,0],38);break
   case 16:set([0,1.729,-5.79],[0,.94,0],36);break
   default:set([0,1.704,5.25],[0,1.04,0],37)
  }
  let u=o.dx??0,v=o.dy??0,w=o.zoom??1
  eye=add(eye,[u,v,0]);aim=add(aim,[o.pan||0,o.rise||0,0])
  fov=Math.max(14,Math.min(110,fov*w))
  const forward=norm(sub(aim,eye)),right=norm(cross(forward,up)),high=norm(cross(right,forward)),q=1/Math.tan(fov*Math.PI/360)
  return {id,eye,aim,fov,forward,right,high,q}
 }
 function project(C,p,aspect=16/9){
  let d=sub(p,C.eye),z=dot(d,C.forward)
  return [.5+.5*C.q*dot(d,C.right)/(aspect*z),.5-.5*C.q*dot(d,C.high)/z,z]
 }
 function take(f,list=order,o={}){
  let i=indexAt(f,list),clip=list[i],s=pose(f/24,o),C=camera(o.cam??clip.cam,s,capv((f-clip.in)/(clip.out-clip.in-1)),{...o,...clip.adjust})
  return {s,C,clip,i}
 }
 return {make,pose,capv,base,mat,combine,vec,pt,norm,dot,sub,add,cross,mul,mix,project,shots,order,indexAt,take,camera,remap,ease}
})()
if(typeof module!=='undefined')module.exports=Kite
// Nonmusical procedural foley. Fixed seed. Samples are in stereo at 48 kHz.
const DockFoley=(()=>{
 const rate=48000,per=2000
 const notes=[
 ['wood',32,.81,-.4,'旧桩受力'],
 ['spray',80,1.34,.4,'船首水花'],
 ['wood',135,.62,.42,'船帮触水'],
 ['gear',165,.36,.35,'颈轴轻响'],
 ['gear',272,.34,-.45,'抬头'],
 ['wood',390,.32,-.22,'木座晃动'],
 ['gear',466,.5,-.51,'低头'],
 ['lock',511,.68,-.15,'左端扣住'],
 ['wood',526,.45,-.27,'灯脚离座'],
 ['air',679,1.47,.1,'风起'],
 ['wood',724,.45,-.47,'灯架被吹'],
 ['spray',739,1.18,.5,'浪过船底'],
 ['air',826,.62,-.49,'翼片展开'],
 ['gear',856,.64,-.51,'翼轴抵住'],
 ['flame',881,1.31,-.26,'火苗回起'],
 ['gear',1039,.38,.3,'伸颈'],
 ['lock',1152,1,.11,'右端扣住'],
 ['gear',1205,.5,-.19,'左端松开'],
 ['wood',1274,.57,.42,'收灯'],
 ['spray',1308,1.21,.64,'离岸'],
 ['gear',1347,.29,-.52,'挥翼'],
 ['spray',1386,.74,.81,'远去']
 ]
 const bound=x=>Math.min(1,Math.max(0,x)),ease=(t,a,b)=>{let x=bound((t-a)/(b-a));return x*x*(3-2*x)}
 function random(seed){
  return ()=>{seed=Math.imul(seed,1664525)+1013904223|0;return seed/2147483648}
 }
 function sea(n0,n,L,R,weather){
  // 短窗口从更早几秒预热滤波器。初值差只在极短的起始段出现。
  let lo=0,mid=0,high=0,br=0,b=0,ss=0,rr=0,slow=0
  let noise=random(12021)
  let k=0,start=Math.max(0,n0-rate)
  for(;k<start;k++){noise();noise()}
  for(let i=start;i<n0+n;i++){
    let a=noise(),c=noise()
    lo+=.023*(a-lo);mid+=.12*(a-mid);br+=.007*(a-br)
    b+=.024*(c-b);high+=.21*(c-high);ss+=.07*(c-ss);slow+=.002*(c-slow)
    let t=i/rate,storm=ease(t,27.17,30.5)*(1-ease(t,36.2,41.66))
    let tide=.49+.29*Math.sin(1.25*t+.177*Math.sin(t*3.53))+.13*Math.sin(2.26*t+.42)
    let base=weather*(.027+.021*tide),wind=weather*(.179+.065*Math.sin(t*4.3)+.023*Math.sin(t*11.2))*storm
    let surge=(mid-lo)*.38*(.36+tide)+lo+br*.75,other=(high-b)*.17+ss*.61+b
    if(i>=n0){
      L[i-n0]+=(surge*.92+other*.22)*base+(lo*1.55+br*1.6+mid*.16+slow)*wind
      R[i-n0]+=(surge*.49+other*.73)*base+(lo*1.16+b*.54+br*1.36+ss*.15+slow*1.2)*wind
    }
  }
 }
 function hit(arr,start,n0,force,pan,type,key){
   let [L,R]=arr,l=L.length,g=Math.sqrt(.5-.5*pan)*force,h=Math.sqrt(.5+.5*pan)*force
   let sigma=random(193*key+97801),t0=0,t1=0,t2=0,dry=0,rub=0,wave=0
   let dur=type==='spray'?1.88:type==='air'?1.45:type==='gear'?.43:type==='wood'?.52:.68
   if(start>=n0+l||start+rate*dur<n0)return
   for(let i=0;i<rate*dur;i++){
    let t=i/rate,a=sigma()
    t0+=.051*(a-t0);t1+=.36*(a-t1);t2+=.012*(a-t2);dry+=.65*(a-dry);rub+=.16*(a-rub)
    let y=0,tap=t-.039
    if(type==='lock'){
     let transient=(dry-t1)*.73+t1*.64
     y=(transient+.183*Math.sin(16382*t+.2)*Math.exp(-40*t))*Math.exp(-t*273)
     y+=.29*Math.sin(4044*t+.08)*Math.exp(-t*52)+.16*Math.sin(9621*t+.23)*Math.exp(-t*41)
     if(tap>=0)y+=.57*(t1+.41*Math.sin(3032*tap))*Math.exp(-tap*131)
    }else if(type==='wood'){
     y=(.39*Math.sin(986*t)+.18*Math.sin(2761*t)+.43*t1)*Math.exp(-t*34)
     y+=(t0+rub*.17)*Math.exp(-t*11)*.58
    }else if(type==='gear'){
     let r=(t1-t0)*(.26+.16*Math.sin(234*t+42*Math.sin(t*4)))
     y=(r+.276*dry)*Math.exp(-t*20)+.27*(rub-t0)*Math.sin(541*t)*Math.exp(-t*10)
     if(t>.093)y+=.24*t1*Math.exp(-(t-.093)*112)
    }else if(type==='air'){
     y=(1.56*t2+.71*t0+.12*rub)*Math.pow(Math.sin(t/dur*Math.PI),2)
    }else if(type==='flame'){
     y=(rub*.34+.52*t0+dry*.086)*ease(t,0,.082)*Math.exp(-t*6)
    }else{
     let gate=(.74+.16*Math.sin(26*t+Math.sin(t*18))+.12*Math.sin(14*t))
     y=(t2+t0*.69+.19*t1)*gate*ease(t,0,.169)*Math.exp(-t*1.97)
     if(i%733===0)wave=Math.max(0,sigma()-.58)*.87
     y+=wave*t1*Math.exp(-t*1.7);wave*=.987
    }
    let j=i+start-n0;if(j>=0&&j<l){L[j]+=g*y;R[j]+=h*y}
   }
 }
 function mix(from=0,to=1440,opt={}){
  if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<=from||to>1440)throw Error('声音区间不正确')
  let n0=from*per,n=(to-from)*per,a=[new Float32Array(n),new Float32Array(n)]
  let o={weather:1,body:1,lock:1,delay:0,saved:true,...opt}
  if(o.weather)sea(n0,n,a[0],a[1],o.weather)
  for(let [type,f,size,p] of notes){
   if(!o.saved&&f>=881)continue
   let v=type==='lock'?o.lock:['air','spray'].includes(type)?o.weather:o.body
   if(v)hit(a,Math.round((f+(type==='lock'?o.delay:0))*per),n0,v*size,p,type,f)
  }
  if(!o.saved&&o.body)hit(a,46*rate,n0,.54*o.body,-.26,'wood',779)
  let peak=0,sq=0
  for(let j=0;j<n;j++){
   let fade=Math.min(1,(j+n0)/4608,(rate*60-n0-j)/8600)
   for(let v of a){
    v[j]=.89*Math.tanh(v[j]*1.25)*fade
    peak=Math.max(peak,Math.abs(v[j]));sq+=v[j]*v[j]
   }
  }
  return {rate,from,to,L:a[0],R:a[1],peak,rms:Math.sqrt(sq/(n*2))}
 }
 function pcm(m){
  let n=m.L.length,v=new DataView(new ArrayBuffer(44+n*4)),p=0
  const w=s=>{for(let c of s)v.setUint8(p++,c.charCodeAt(0))}
  const x=q=>{v.setUint32(p,q,true);p+=4},s=q=>{v.setUint16(p,q,true);p+=2}
  w('RIFF');x(n*4+36);w('WAVEfmt ');x(16);s(1);s(2);x(rate);x(rate*4);s(4);s(16);w('data');x(n*4)
  for(let i=0;i<n;i++){s(Math.round(32767*m.L[i]));s(Math.round(32767*m.R[i]))}
  return v.buffer
 }
 return {rate,per,notes,mix,pcm}
})()
if(typeof module!=='undefined')module.exports=DockFoley

// 《渡灯》终局由已提交的选择推导，不单存奖励或相机。
const WindCue=(()=>{
 const start=744,lock=792,end=840,last=1440,delay=24
 function fresh(mode='hold',at=0){
   if(!['hold','clock','auto'].includes(mode)||![0,672,743].includes(at))throw Error('练习入口错误')
   return {schema:'quay/1',mode,f:at,cut:false,cause:'',mark:-1,pan:0,bell:false}
 }
 const saved=z=>z.cause!=='leave'&&z.cause!=='late'
 const open=z=>!z.cause&&z.f>=start&&z.f<end
 const held=z=>open(z)&&(z.cut||z.mode==='hold'&&z.f===lock)
 const zone=z=>z.f<last?'film':z.f<last+delay?'follow':'play'
 function record(z,cause){
   if(z.cause)return
   z.cause=cause;z.mark=z.f
 }
 function advance(z,n){
   if(!Number.isSafeInteger(n)||n<0)throw Error('步长必须是非负整数')
   if(held(z))return z
   let target=Math.min(z.f+n,2880)
   if(!z.cause){
    if(z.mode==='hold'&&target>=lock){z.f=lock;return z}
    if(z.mode==='auto'&&target>=lock){z.f=lock;record(z,'auto')}
    if(target>=end&&!z.cause){z.f=end;record(z,'late')}
   }
   z.f=target;return z
 }
 function skip(z){
   if(zone(z)!=='film'||z.cut)return z
   z.cut=true
   if(!z.cause){
    z.f=Math.max(lock,z.f)
    if(z.mode==='auto')record(z,'auto')
    else return z
   }
   z.f=last;return z
 }
 function choice(z,take){
   if(!open(z)||z.mode==='auto'||typeof take!=='boolean')return false
   record(z,take?'cover':'leave')
   if(z.cut)z.f=last
   return true
 }
 function outcome(z){
   let film=zone(z)==='film',ok=saved(z)
   return {owner:film?'镜头':zone(z)==='follow'?'交还':'玩家',hud:!film,tag:film?'交接中':ok?'航灯归舟':'灯退回岸',tokens:+(!film&&ok),route:film?null:ok?'追船':'整修',done:z.bell}
 }
 const goal=z=>saved(z)?10:-7
 function pan(z,d){
   if(zone(z)!=='play'||![-1,1].includes(d)||z.bell)return false
   z.pan=Math.min(16,Math.max(-16,z.pan+d));return true
 }
 function ring(z){
   if(zone(z)!=='play'||Math.abs(goal(z)-z.pan)>1||z.bell)return false
   z.bell=true;return true
 }
 function read(obj){
   let z=typeof obj==='string'?JSON.parse(obj):obj
   let ids=Object.keys(fresh()).sort().join()
   if(!z||Object.keys(z).sort().join()!==ids||z.schema!=='quay/1'||!Number.isInteger(z.f)||z.f<0||z.f>2880||typeof z.bell!=='boolean'||typeof z.cut!=='boolean'||!Number.isInteger(z.mark)||!Number.isInteger(z.pan)||z.pan< -16||z.pan>16)throw Error('记录字段错误')
   let x=fresh(z.mode)
   if(z.mark>=0){
    if(z.mark>z.f)throw Error('确认在未来')
    advance(x,z.mark)
    if(!x.cause&&['cover','leave'].includes(z.cause))choice(x,z.cause==='cover')
   }
   if(z.cut){
     if(!x.cause){advance(x,z.f);if(x.f>=last)throw Error('跳过位置不符')}
     if(x.cause&&z.f<last)throw Error('跳过后仍在放映')
     skip(x)
   }
   if(x.f>z.f)throw Error('时间倒退')
   advance(x,z.f-x.f)
   for(let i=0;i<Math.abs(z.pan);i++)pan(x,Math.sign(z.pan))
   if(z.bell)ring(x)
   for(let k of Object.keys(x))if(x[k]!==z[k])throw Error('状态无法重放　'+k)
   return x
 }
 return {fresh,advance,skip,choice,outcome,saved,open,held,zone,read,goal,ring,pan,lock,end,start,last,delay}
})()
if(typeof module!=='undefined')module.exports=WindCue

function filmOptions(z){
 let film=WindCue.zone(z)==='film',ok=WindCue.saved(z),t=z.f/24,frame=Math.min(1439,z.f)
 let o={saved:ok,title:true}
 if(!ok&&z.f>=984&&z.f<1320)o.cam=z.f<1104?5:z.f<1224?4:17
 if(film)return {frame,o}
 let s=Kite.pose(t,o)
 let cam=Kite.camera(12,s,1),anchor=s.grip
 let u=Kite.ease(z.f,1440,1464)
 o.pan=(anchor[0]-cam.aim[0])*z.pan/WindCue.goal(z)
 o.rise=(anchor[1]-cam.aim[1])*u;o.zoom=1-.19*u
 return {frame:z.f,o}
}
const Sheets=(()=>{
 const K=Kite
 const pins=[66,176,281,375,511,618,744,866,937,1077,1152,1274,1404]
 const cues=[
   {f:511,targets:['grip','redTip'],label:'红喙触梁'},
   {f:744,targets:['fire'],label:'火暗'},
   {f:866,targets:['fire','red'],label:'护灯'},
   {f:1152,targets:['grip','redTip','blueTip','fire'],label:'共同持梁'},
   {f:1274,targets:['fire','blue'],label:'收灯'},
   {f:1404,targets:['red','blue','fire'],label:'分开'}]
 const copy=q=>JSON.parse(JSON.stringify(q))
 function create(){
  return {format:'board-222-v1',fps:24,length:1440,shots:K.order.map((q,i)=>({...q,id:'D'+String(i+1).padStart(2,'0'),key:pins[i],adjust:{zoom:1,pan:0,rise:0},ink:[]}))}
 }
 const num=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b
 function validate(o){
   if(!o||o.format!=='board-222-v1'||o.fps!==24||o.length!==1440||!Array.isArray(o.shots)||o.shots.length<1||o.shots.length>36)throw Error('需要 24 fps、60 秒的分镜工程，1 到 36 镜')
   let at=0,used=new Set()
   for(let q of o.shots){
    if(!q||typeof q.id!=='string'||!/^D[0-9]{2}$/.test(q.id)||used.has(q.id))throw Error('镜号无效或重复')
    if(!Number.isInteger(q.cam)||!K.shots[q.cam])throw Error('机位不存在')
    if(q.in!==at||!Number.isInteger(q.out)||q.out-q.in<6||q.out>1440)throw Error(q.id+' 时间须连续，每镜至少 6 帧')
    if(typeof q.caption!=='string'||q.caption.length>150)throw Error('描述不超过 150 字符')
    let a=q.adjust
    if(!a||Object.keys(a).some(k=>!['pan','rise','zoom'].includes(k))||!num(a.zoom,.6,1.5)||!num(a.pan,-1.5,1.5)||!num(a.rise,-1,1))throw Error(q.id+' 检查取景参数')
    if(!Number.isInteger(q.key)||!num(q.key,0,1439))throw Error('关键帧超出总片')
    if(!Array.isArray(q.ink)||q.ink.length>128||q.ink.some(r=>!Array.isArray(r)||r.length<2||r.length>2049||!['gold','red','ink','sky'].includes(r[0])||r.slice(1).some(p=>!Array.isArray(p)||p.length!==2||!num(p[0],0,1)||!num(p[1],0,1))))throw Error('画笔数据不完整，或单镜超过 128 笔')
    at=q.out;used.add(q.id)
   }
   if(at!==1440)throw Error('结尾必须到 1440（不含）')
   return o
 }
 function idx(o,f){return K.indexAt(f,o.shots)}
 function drift(q){return q.key<q.in||q.key>=q.out}
 function shift(o,i,t){
  if(i<0||i>=o.shots.length-1)throw Error('总片长锁定')
  let q=copy(o);q.shots[i].out=q.shots[i+1].in=t
  return validate(q)
 }
 function split(o,f){
  let i=idx(o,f),q=copy(o),a=q.shots[i],b=copy(a),unique=new Set(o.shots.map(t=>t.id)),j=1
  while(unique.has('D'+String(j).padStart(2,'0')))j++
  a.out=f;b.in=f;b.id='D'+String(j).padStart(2,'0')
  if(a.key<f){b.ink=[];b.key=f}else{a.ink=[];a.key=f-1}
  q.shots.splice(i+1,0,b)
  return validate(q)
 }
 function join(o,i){
  if(!o.shots[i+1])throw Error('最后一镜没有下一镜')
  let q=copy(o);q.shots[i].out=q.shots[i+1].out;q.shots.splice(i+1,1)
  return validate(q)
 }
 function test(o){
  validate(o)
  let bad=o.shots.filter(drift).map(a=>a.id+' 草图在别镜 F'+a.key)
  for(let {f,targets,label} of cues){
   let {s,C,clip}=K.take(f,o.shots)
   let points={grip:s.grip,fire:s.light,red:s.eyes.Keeper,blue:s.eyes.Pilot,redTip:s.tips.Keeper,blueTip:s.tips.Pilot}
   for(let k of targets){
    let [u,v,d]=K.project(C,points[k])
    if(u<.04||u>.96||v<.04||v>.96||d<=.05)bad.push(clip.id+' F'+f+' '+label+'　'+k+' 出安全框')
   }
  }
  return bad
 }
 function csv(o){
  let cell=x=>'"'+String(x).replace(/^[\s]*[=+\-@]/,m=>"'"+m).replaceAll('"','""').replaceAll(/\r?\n/g,' ')+'"'
  return '\ufeffid,in,out,length,pin,cam,label,zoom,pan,rise,caption\r\n'+o.shots.map(q=>[q.id,q.in,q.out,q.out-q.in,q.key,q.cam,cell(K.shots[q.cam][0]),q.adjust.zoom,q.adjust.pan,q.adjust.rise,cell(q.caption)].join(',')).join('\r\n')
 }
 return {copy,create,validate,idx,drift,shift,split,join,test,cues,csv}
})()
if(typeof module!=='undefined')module.exports={Kite,Sheets}

// 可发布的试演。收尾交权沿用同一摄影机，失灯时 D10 至 D12 调用专用轨。
const EditBench=(()=>{
 const fixedEnd=1320
 function approve(data){
  Sheets.validate(data)
  let bad=Sheets.test(data)
  if(bad.length)throw Error(bad[0])
  let v=data.shots.at(-1)
  if(v.in!==1320||v.cam!==12||v.adjust.zoom!==1||v.adjust.pan||v.adjust.rise)throw Error('F1320 起留给目送全景，使用原始取景')
  if(!data.shots.some(q=>q.in===984))throw Error('F984 需保留一次切镜以分出归岸轨')
  return data
 }
 function choose(o,z){
  return z.f>=fixedEnd||!WindCue.saved(z)&&z.f>=984?Kite.order:o.shots
 }
 return {approve,choose}
})()
if(typeof module!=='undefined')module.exports={EditBench,Sheets,WindCue,Kite}
