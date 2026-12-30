// JSON.parse 先核语法；核对原文中每个对象的键，拒收重复与转义别名。
// 此接口只给本册定长整数配置。遇有小数、指数或超出安全范围的数拒收。
function plainTable(s,cap=35000,depth=24) {
 if(typeof s!=='string'||s.length>cap)throw Error('需 '+cap+' 字符以内的 JSON')
 s=s.replace(/^\uFEFF/,'')
 const tree=JSON.parse(s)
 let stack=[]
 let tokens=/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+\-]?\d+)?|[{}[\]]/g,m
 while((m=tokens.exec(s))){
  let t=m[0],offset=m.index
  if(t==='{'||t==='['){
   stack.push(t==='{'?new Set():null)
   if(stack.length>depth)throw Error('层级超过 '+depth)
  }else if(t==='}'||t===']')stack.pop()
  else if(t.startsWith('"')){
    if(!/^\s*:/.test(s.slice(tokens.lastIndex)))continue
    const key=JSON.parse(t),scope=stack[stack.length-1]
    if(scope.has(key))throw Error('重复字段 '+key.slice(0,42)+'，偏移 '+offset)
    scope.add(key)
  }else if(!/^-?\d+$/.test(t)||!Number.isSafeInteger(Number(t)))throw Error('请用安全的十进制整数，偏移 '+offset)
 }
 return tree
}
function exactFields(v,fields,at){
 if(!v||Array.isArray(v)||typeof v!=='object')throw Error(at+' 需要对象')
 const names=fields.split(' ')
 for(let k of names)if(!Object.prototype.hasOwnProperty.call(v,k))throw Error(at+' 缺少字段 '+k)
 for(let k of Object.keys(v))if(!names.includes(k))throw Error(at+' 未知字段 '+k.slice(0,40))
}

const ReturnLight=(()=>{
 const name='照归',dx=[1,0,-1,0],dz=[0,1,0,-1],wind=['东','南','西','北'],ok=(v,m)=>{if(!v)throw Error(m)},bit=(s,i)=>s>>i&1,flip=(c,s,k)=>s^c.gears[k]
 function cast(c,s){
   let x=-1,z=c.from,d=0,pts=[[x,z]],hits=[],mask=0,seal=false,exit,passed=new Set()
   for(let i=0;i<256;i++){
     x+=dx[d];z+=dz[d]
     if(x<0||z<0||x>=c.w||z>=c.h){
        pts.push([x,z]);exit=wind[d]
        return {pts,hits,mask,exit,reach:x===c.w&&z===c.to,seal}
     }
     let u=(z*c.w+x)*4+d
     ok(!passed.has(u),'回到原格且入射方向相同');passed.add(u)
     let j=c.nodes.findIndex(p=>p[0]===x&&p[1]===z)
     if(j<0)continue
     d=(bit(s,j)?1:3)^d
     hits.push(j);pts.push([x,z]);mask|=1<<j
     if(c.seals.includes(j))seal=true
   }
   throw Error('光路异常')
 }
 function table(c,start=c.state){
    const q=[{s:start,path:[]}],seen=new Set([start])
    let best=null,plus=null,count=0,bonus=0
    for(let {s,path} of q){
       let r=cast(c,s)
       if(r.reach){
         count++
         if(!best)best={s,path,r}
         if(r.seal){bonus++;if(!plus)plus={s,path,r}}
       }
       for(let [k,m] of c.gears.entries()){
          let n=s^m
          if(!seen.has(n)){seen.add(n);q.push({s:n,path:path.concat(k)})}
       }
    }
    return {count,bonus,best,plus,total:q.length}
 }
 const group=(c,j)=>c.gears.findIndex(g=>bit(g,j))
 const state=(c,path)=>path.reduce((s,k)=>{ok(Number.isInteger(k)&&k>=0&&k<c.gears.length,'镜号无效');return flip(c,s,k)},c.state)
 const world=(c,x,z)=>[(x-(c.w-1)*.5)*c.step,0,(z-(c.h-1)*.5)*c.step]
 const point=(c,j)=>world(c,...c.nodes[j])
 const pivot=(c,k)=>c.nodes.flatMap((p,i)=>bit(c.gears[k],i)?[i]:[])
 const blank=()=>({v:'heron-crossing/1',pages:[[]]})
 function read(v){
    exactFields(v,'v pages','航记')
    ok(v.v==='heron-crossing/1'&&Array.isArray(v.pages)&&v.pages.length>0&&v.pages.length<=bays.length,'航记版本或页数错误')
    for(let [i,path] of v.pages.entries()){
       ok(Array.isArray(path)&&path.length<=512,'每段最多存 512 次拨镜')
       let c=bays[i],s=state(c,path)
       ok(i===v.pages.length-1||cast(c,s).reach,'前一段尚未点亮')
    }
    return {v:v.v,pages:v.pages.map(path=>path.slice())}
 }
 function summary(v){
    let p=read(v).pages
    const rows=p.map((path,i)=>{let c=bays[i],s=state(c,path),r=cast(c,s);return {c,s,r,steps:path.length,bonus:r.reach&&r.seal}})
    return {...rows.at(-1),rows,score:rows.filter(a=>a.bonus).length,total:rows.reduce((s,a)=>s+a.steps,0),index:p.length-1}
 }
 function act(v,k){
   let q=read(v),b=summary(q),p=q.pages.at(-1)
   if(k==='undo')p.pop()
   else if(k==='reset')p.length=0
   else if(k==='next'){
     ok(b.r.reach&&q.pages.length<bays.length,'前方不通')
     q.pages.push([])
   }else p.push(k)
   return read(q)
 }
 const bays=[{"name":"苇口","w":3,"h":3,"step":2.4,"from":1,"to":0,"nodes":[[1,1],[1,0]],"state":1,"gears":[1,2],"seals":[1]},{"name":"双汊","w":3,"h":3,"step":2.4,"from":1,"to":1,"nodes":[[0,1],[0,0],[2,0],[2,1],[0,2],[2,2]],"state":34,"gears":[1,6,8,16,32],"seals":[5]},{"name":"回澜","w":5,"h":3,"step":2.4,"from":1,"to":0,"nodes":[[0,1],[0,0],[2,0],[2,1],[0,2],[2,2],[3,1],[3,2],[4,2],[4,0]],"state":808,"gears":[1,2,4,8,16,160,64,768],"seals":[4]}]
 return {name,cast,bit,flip,table,wind,ok,group,state,world,point,pivot,blank,read,summary,act,bays}
})()
if(typeof module!=='undefined')module.exports=ReturnLight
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
const BaySet=(()=>{
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k)
 const dot=(a,b)=>a.reduce((t,v,i)=>t+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const norm=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,t)=>add(mul(a,1-t),mul(b,t))
 const up=[0,1,0],tau=Math.PI*2
 const boards=['#916039','#996842','#805233','#946743','#825737','#a07046']
 const wood='#703f29',umber='#452a20',indigo='#284051',tile='#374653',brick='#956041',cream='#e6d5a9',linen='#ead4a7',lacquer='#be4526',stone='#978876',rope='#c89a5e',moss='#6b7949'
 const tint=['#607a82','#b68648','#cc6443','#279080','#434952','#953b26','#8da69d','#bbd582']
 const X=[1,0,0],Z=[0,0,1],sin=Math.sin,cos=Math.cos
 function make(c,scene=0){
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

  const L=ReturnLight,glaze='#376a71',brass='#eab565',reed='#8f984d',black='#102e39',leaf='#39604a'
  const orb=(x,y,z,w,h,col,f=0,n=10,j=5)=>oval([x,y,z],[w,h,w],col,f,n,j)
  const disc=(x,z,y,r,s,col,flag=0,n=16)=>cyl([x,y-s*.5,z],[x,y+s*.5,z],r,col,n,flag,r)
  const pin=(x,z,y,r,col,flag=0)=>orb(x,y,z,r,r,col,flag,8,4)
  const spray=(x,z,y,r,s,col,flag=0,parts=12)=>{
    for(let j=0;j<parts;j++){
      let v=tau*j/parts
      let rad=(t,h,a)=>[x+t*cos(a),y+h,z+t*sin(a)]
      let a=rad(.54*r,.02,v),b=rad(.77*r,.07,v+.26),e=rad(.77*r,.07,v-.26),d=rad(r,s,v)
      tri(a,b,d,col,flag,up);tri(a,d,e,col,flag,up)
    }
  }
  function seat(x,z,scale=1){
     let s=scale
     for(let [lo,hi,r,t,col] of [[-.24,.22,.71,.64,black],[.22,.25,.66,.66,brass],[.25,.36,.51,.58,wood],[.36,.4,.65,.65,blue],[.4,.43,.66,.66,gold],[.43,.47,.61,.57,dark]])cyl([x,lo*s,z],[x,hi*s,z],r*s,col,12,0,t*s)
     for(let i=0;i<12;i++){
       let a=tau*i/12
       box(x+.606*s*cos(a),.168*s,z+.606*s*sin(a),.14*s,.083*s,.137*s,i%3===0?brass:red,0,a)
     }
  }
  group('Buoys')
  let target=L.world(c,c.w,c.to),source=L.world(c,-1,c.from)
  for(let [i,p] of c.nodes.entries()){
    let [x,y,z]=L.world(c,...p)
    seat(x,z)
    if(c.seals.includes(i)){
       spray(x,z,.16,1,.28,red,0,14)
       for(let j=0;j<9;j++){
         let o=tau*j/9;pin(x+.768*cos(o),z+.768*sin(o),.359,.046,ivory,3)
       }
    }
  }
  for(let [id,k] of c.gears.entries()){
     let pair=L.pivot(c,id)
     if(pair.length<2)continue
     let p=L.point(c,pair[0]),q=L.point(c,pair[1]),n=norm(sub(q,p)),dir=cross(n,up)
     for(let f of [-1,1]){
       let m=add(mul(dir,.084*f),[0,.16,0])
       rod(add(p,m),add(q,m),.032,gold,6)
     }
     let distance=Math.hypot(...sub(q,p)),count=distance<3?9:16
     for(let i=0;i<count;i++){
       let h=mix(p,q,.15+.7*(i+.5)/count)
       prism(add(h,[0,.19,0]),mul(n,.046),mul(up,.043),mul(dir,.154),i%2?red:brass)
     }
  }
  for(let i=0;i<c.nodes.length;i++){
    group('Mirror'+i)
    let f=10+i
    disc(0,0,.478,.397,.028,glaze)
    for(let t of [-1,1]){
      rod([t*.625,.414,0],[t*.625,1.413,0],.051,red,8,.029)
      for(let y of [.599,1.29,1.456])disc(t*.625,0,y,.074,.065,gold,0,8)
      pin(.625*t,0,1.512,.063,pale,3)
    }
    box(0,.988,0,1.188,.826,.108,glaze,f)
    for(let t of [-1,1]){
      box(0,.988+t*.424,0,1.357,.067,.165,t>0?brass:gold,0)
      box(0,.988+t*.37,0,1.205,.021,.123,ivory,f)
      box(t*.553,.988,0,.029,.709,.118,gold)
      for(let j=-2;j<=2;j++){
         let x=-.027+j*.179
         beam([x-.09,.702,t*.06],[x+.089,1.288,t*.06],.011,.016,'#afd9cd',f)
      }
      let u=[-.61,1.465,0],v=[.61,1.465,0]
      if(t===1)beam(u,v,.114,.04,ivory,f)
    }
    if(c.seals.includes(i)){
       for(let t of [-1,1]){
         let d=[0,1.578,t*.035]
         for(let j=0;j<5;j++){
           let p=add(d,[-.197+j*.088,j*.039,t*.01])
           beam(p,add(p,[.03,.109,.012*t]),.109,.065,red,3)
         }
         beam(add(d,[-.297,-.045,0]),add(d,[.232,.202,0]),.042,.042,ivory,3)
       }
    }
  }
  group('Pier')
  {
     let [x,,z]=target
     seat(x,z,1.27)
     for(let j=0;j<6;j++){
       let a=tau*j/6+.52,p=[x+.596*cos(a),.51,z+.596*sin(a)],q=add(p,[0,1.287,0])
       rod(p,q,.072,red,8,.06);rod(add(q,[0,-.144,0]),q,.086,gold)
       beam(add(q,[-.155,0,0]),add(q,[.155,0,0]),.075,.117,wood)
     }
     disc(x,z,.606,.48,.118,gold)
     orb(x,1.121,z,.49,.543,'#cd5f31',5,12,8)
     disc(x,z,1.722,.85,.184,red,0,8)
     disc(x,z,1.794,.92,.045,gold,0,8)
     for(let j=0;j<8;j++){
       const p=(l,r,h)=>[x+cos(l*tau/8)*r,h,z+sin(l*tau/8)*r]
       let a=p(j,1.065,1.984),b=p(j+.5,.947,1.802),d=p(j+1,1.065,1.984),k=p(j,.243,2.184),u=p(j+1,.243,2.184)
       tri(a,b,k,blue,0,up);tri(k,b,u,blue,0,up);tri(u,b,d,blue,0,up)
       beam(a,b,.061,.052,brass);beam(b,d,.061,.052,brass);beam(a,k,.056,.077,black)
       let v=p(j,1.11,2.083)
       rod(a,v,.059,gold,6,.034);pin(v[0],v[2],v[1],.065,red,3)
     }
     disc(x,z,2.185,.25,.105,gold,0,8)
     rod([x,2.23,z],[x,2.822,z],.076,brass,8,.014)
     orb(x,2.432,z,.172,.173,red,5)
  }
  group('Bank')
  function lantern(x,y,z,s,col=red){
     rod([x,y+.25*s,z],[x,y+.45*s,z],.018*s,wood,5)
     orb(x,y,z,.25*s,.32*s,col,3,9,4)
     for(let j of [-1,1])disc(x,z,y+j*.277*s,.162*s,.069*s,black,0,8)
     rod([x,y-.522*s,z],[x,y-.282*s,z],.041*s,red,6,.018*s)
  }
  function roof(x,y,z,r,s,k=1){
    let tileDark='#153544',ceramic='#325965'
    for(let f of [-1,1])for(let t of [-1,1]){
      for(let axis of [0,1]){
        let edge=(i,j)=>{
          let a=i/4,b=j/3
          let width=(1-a*.55)*r,depth=(1-.94*a)*s
          return [x+f*width*(axis?1:b),y+k*(.43*a+.67*a*a+.31*b*b*(1-a)**3),z+depth*t*(axis?b:1)]
        }
        for(let i=0;i<4;i++)for(let j=0;j<3;j++){
          let a=edge(i,j),b=edge(i,j+1),q=edge(i+1,j),u=edge(i+1,j+1)
          quad(a,b,u,q,i%2?tileDark:ceramic,0,up)
          if(i===0){beam(a,b,.071*k,.122*k,wood);beam(add(a,[0,.045*k,0]),add(b,[0,.045*k,0]),.064*k,.055*k,brass)}
          if(!axis&&j===2)beam(b,u,.125*k,.125*k,glaze)
        }
      }
      let hr=[x+f*r,y+.32*k,z+t*s]
      rod(hr,add(hr,[f*.22*k,.29*k,t*.181*k]),.098*k,ceramic,6,.021*k)
    }
    box(x,y+1.078*k,z,.981*r,.169*k,s*.147,tileDark)
    for(let t of [-1,1])rod([x+t*r*.406,y+1.04*k,z],[x+t*r*.626,y+1.32*k,z],.09*k,glaze,7,.017*k)
  }
  function house(x,y,z,w,s,floors,lanterns=false){
     let u=w*.5,d=1.47*s
     box(x,y+.056*s,z,w+.55,.35*s,2*d+.36,'#504b43')
     for(let i=0;i<floors;i++){
       let b=y+i*2.34*s
       box(x,b+s,z,2*u,s*1.88,2*d,rand()>.5?'#c5a97b':'#b9764b')
       box(x,b+1.826*s,z,2*u+.316*s,.206*s,2*d+.24*s,wood)
       box(x,b+.15*s,z,2*u+.17*s,.229*s,2*d+.23*s,dark)
       for(let t of [-1,1]){
          let v=z+t*(d+.03*s)
          for(let j=0;j<4;j++){
             let a=x-u*(.75-j*.5),v2=v+t*.049*s
             box(a,b+s,v,u*.395,s*1.09,.111*s,black)
             box(a,b+1.055*s,v2,u*.33,s*.852,.087*s,rand()>.333?'#ffbb65':'#ba6038',3)
             for(let m of [-1,0,1])box(a+m*u*.084,b+1.068*s,v2+t*.055*s,.034*s,.83*s,.035*s,wood)
             for(let m of [-1,1])box(a,b+1.048*s+.226*m*s,v2+t*.055*s,u*.373,.045*s,.028*s,wood)
          }
          for(let j of [-1,0,1])box(x+u*j,b+s,v+t*.054*s,.146*s,1.89*s,.17*s,red)
          box(x+t*(u+.041*s),b+s,z,.109*s,1.081*s,d,black)
          box(x+t*(u+.1*s),b+s,z,.061*s,.824*s,d*.76,pale,3)
          if(lanterns)lantern(x+u*t,b+1.43*s,z+d+.504*s,s)
       }
       roof(x,b+1.94*s,z,u+.646*s,d+.65*s,.904*s)
       u*=.827;d*=.87
     }
     if(floors>2){
       let d=y+floors*2.34*s+.53*s
       rod([x,d,z],[x,d+1.65*s,z],.103*s,brass,8,.015)
       for(let i=0;i<3;i++)orb(x,d+.26*s*(i+1),z,.167*s,.116*s,brass)
     }
  }


  function pine(x,y,z,k,tone=0){
    let palette=[['#255850','#366c54','#819658'],['#7b2c20','#ae3823','#e76327'],['#a56226','#c18734','#eac363']][tone]
    let a=[x,y,z],b=[x+.55*k,y+1.49*k,z],d=add(b,[-.72*k,1.59*k,.11*k])
    rod(a,b,.246*k,umber,7,.141*k);rod(b,d,.135*k,wood,6,.081*k)
    for(let i=0;i<8;i++){
       let u=i/8,t=i*2.4,v=mix(b,d,u),q=add(v,[cos(t)*(1.51-u)*k,(.43+u*.48)*k,sin(t)*(.58+.42*rand())*k])
       rod(v,q,.077*k,umber,6,.027*k)
       for(let j=0;j<3;j++){
          let g=add(q,[.35*k*(rand()-.5),.165*j*k,.35*k*(rand()-.5)])
          oval(g,[(.89-.17*j)*k,(.251-.018*j)*k,(.695-j*.123)*k],palette[j],0,7,3)
       }
    }
  }
  function lilies(x,z,s){
    for(let i=0;i<10;i++){
       let a=x+rand()*1.84*s,b=z+rand()*1.71*s,t=(.095+.172*rand())*s
       disc(a,b,.021+i*.003,t,.013,i%2?'#3d7562':'#5a8858',0,8)
       if(i%4===0){spray(a,b,.08,.18*s,.194*s,'#e79062',0,7);orb(a,.169*s,b,.079*s,.104*s,pale,3,7,3)}
    }
  }
  const ht=scene===1?4:scene===2?5:3
  for(let i=0;i<3;i++){
    let x=i===0?-13.64:i===1?1.165:10.2
    box(x,-.49,-10.6,10.17,1.945,6.4,stone)
    for(let j=0;j<25;j++){
       let q=x+j*.4-4.85
       box(q,.23,-7.35,.39,.446,.33,rand()>.65?'#766353':'#826a59')
       box(q,.552,-7.42,.408,.194,.408,stone)
       if(j%5===0){
         rod([q,-.48,-7.13],[q,1.18,-7.13],.135,wood)
         disc(q,-7.13,1.145,.175,.104,gold)
         if(j!==0)box(q-1,.981,-7.13,2,.118,.089,wood)
       }
    }
    let where=i===2?9.84:i===0?-12.91:x
    house(where,.418,-10.7,4.89,1.19,i===2?ht:1+i,true)
    pine(x+(i===0?3.88:-3.45),.47,-8.62,1.036,i===0?0:1)
    if(i!==0)house(x+3.7,.754,-14,4.82,1.02,2+(i+scene)%2)
    for(let j=0;j<4;j++){
       let h=2.84+rand()*3.6
       if(i!==0&&i!==1)cyl([x+2.5*j-4,-1.3,-17],[x+2.5*j-4.44,h,-17],4,'#314957',7,0,.312)
    }
  }
  for(let i=-10;i<0;i++){
    let x=i+.15,t=1-((i+5)/6)**2,y=.28+t*1.63
    let q=.28+(1-((i+4)/6)**2)*1.63
    beam([x,y,-19],[x+1,q,-19],3,.376,'#6c655b')
    beam([x,y+.57,-17.56],[x+1,q+.57,-17.56],.119,.147,red)
    post(x,-17.56,y,y+.71,.105,red)
    if(i%2===0)lantern(x,y+1.059,-17.56,.898)
    if(i<-7||i>-4)post(x,-18,-.65,y,.27,wood)
  }
  for(let k of [-1,1]){
    for(let i=0;i<4;i++){
       let x=k*(12.2+.28*rand()),z=-9+i*5.8
       box(x,-.56,z,4.62,2,6,'#5c5750')
       house(x,.38,z,4.65,1.06,1+Math.floor(rand()*2),true)
       for(let n=0;n<5;n++){
         let t=z+1.1*n-2.3
         box(9.899*k,.159,t,.69,.75,1.08,stone)
         box(9.8*k,.592,t,.805,.108,1.08,'#97856b')
       }
       pine(10.32*k,.586,z+2.17,1.016,i%3)
    }
  }
  for(let k of [-1,1]){
    let n=k*(c.w===3?7.41:8.5)
    for(let j=0;j<14;j++){
       let x=n+k*.141*j,z=3.9+rand()*.21
       box(x,.103,z,.135,.139,1.605,boards[j%6])
       if(j%5===1)for(let s of [-1,1]){
         post(x,4+s*.656,-.493,.67,.079)
         disc(x,4+s*.656,.55,.094,.111,rope,0,8)
       }
    }
    for(let j=0;j<4;j++){
       let x=n+.726*k*rand(),z=3.87+.74*rand()
       box(x,.38,z,.45,.528,.38,wood)
       for(let t of [-1,1])box(x+.176*t,.39,z,.036,.53,.395,gold)
    }
    for(let i=-2;i<2;i++)lilies(3.48*i+rand()-1.97,k*(k===1?4.33:6.04),.82+rand()*.479)
    for(let n=0;n<11;n++){
       let q=rand()*18-10,b=k*(k===1?5.65:6.68)+rand()*.81
       disc(q,b,.051,.19,.051,red,0,7)
       box(q,.218,b,.202,.28,.202,pale,3,.5)
       box(q,.363,b,.237,.05,.237,gold,0,.5)
    }
  }
  if(scene===0||scene===2){
    let low=j=>[j,3.27+.031*j*j,-6.86]
    for(let j=-9;j<9;j++){
       rod(low(j),low(j+1),.024,wood,5)
       if(j>=-8&&j<=-4)continue
       if(j===-9||j===8)post(j,-6.86,-.3,5.5,.125,red)
       else if(j%2===0)lantern(j,low(j)[1]-.411,-6.86,.966)
       else {let [x,y,z]=low(j);tri([x-.38,y,z],[x+.38,y,z],[x,y-.66,z+.14],j%3===0?gold:glaze,0,Z)}
    }
  }
  group('Fly')
  for(let k of [-1,1]){
    let a=[.05,0,0],b=[-.12,.04,k*.32],d=[-.27,.01,k*.031],h=[.105,.247,k*.51]
    tri(a,b,d,ivory,3,up);tri(a,b,h,pale,3,up)
    tri([.141,.111,.003],a,[.029,.148,-.011],ivory,3,Z)
  }
  group('Lake')
  for(let i=-6;i<6;i++)for(let j=-5;j<5;j++){
    let p=(x,z)=>[8*(i+x),0,8*(j+z)]
    quad(p(0,0),p(0,1),p(1,1),p(1,0),blue,2,up)
  }
  return {items}
 }
 return {make}
})()
const LightRun=(()=>{
 const L=ReturnLight,K=Kite,{norm,sub,cross,add,dot,mul,mix,mat,pt,base,combine,ease,project}=K
 const {sin,cos,PI}=Math
 const X=[1,0,0],Y=[0,1,0],Z=[0,0,1]
 const camera=(eye,aim,fov)=>{
    let forward=norm(sub(aim,eye)),right=norm(cross(forward,Y)),high=cross(right,forward),q=1/Math.tan(fov*PI/360)
    return {eye,aim,forward,right,high,q,fov}
 }
 const shift=(c,j)=>L.world(c,j===0?-1:c.w,j===0?c.from:c.to)
 function view(c,aspect,t,open=1,out=0,top=0){
    let source=shift(c,0),target=shift(c,1)
    let v=aspect<1.38?1:0
    let look=add(source,[v?-.49:.43,1.05+.039*sin(.46*t),0])
    let start=add(look,[.31+.28*sin(t*.272),-.141+.043*sin(.27*t),v?5.86:4.41])
    let phi=(55+top*28)*PI/180,f=41,d=Math.max(13.72,(c.w===3?8:10.49)/aspect/Math.tan(f*PI/360)+1.44)
    let center=[0,.59,0.07]
    let board=add(center,[0,d*sin(phi),d*cos(phi)])
    let before=add(target,[-3.39,.804,.66])
    let leaving=add(before,[.29,1.51,7.41-.89*out])
    return camera(mix(mix(start,board,open),leaving,out),mix(mix(look,center,open),before,out),mix([34],[f],open)[0])
 }
 function ground(C,u,v,aspect,height=1){
    let ray=add(C.forward,add(mul(C.right,(u-.5)*2*aspect/C.q),mul(C.high,(.5-v)*2/C.q)))
    if(ray[1]>=-1e-5)return null
    return add(C.eye,mul(ray,(height-C.eye[1])/ray[1]))
 }
 function nearestUV(c,C,u,v,aspect,tol=0){
    let n=-1,big=Infinity
    for(let j=0;j<c.nodes.length;j++){
       let p=project(C,add(L.point(c,j),[0,1,0]),aspect)
       let d=Math.hypot((u-p[0])*aspect,v-p[1])
       if(d<big&&d<=Math.max(tol,.513*C.q/p[2])){big=d;n=j}
    }
    return n
 }
 function field(c,index){
    let {items}=BaySet.make(c,index)
    let actor=K.make().items.filter(a=>/^(Pilot|Lamp|Grip|Skiff)/.test(a.name))
    let paper=items.find(q=>q.name==='Fly')
    let res=[...actor,...items.filter(q=>!['Lake','Fly'].includes(q.name))]
    let range=Array.from({length:3},(_,j)=>({...paper,name:'Fly'+j}))
    res.push(...range,items.find(q=>q.name==='Lake'))
    return res
 }
 function scene(b,t,aspect,opt={}){
    const {c,s,r}=b
    let p=K.pose(55.75+.89*sin(t*1.754),{depart:false,rock:.64})
    let src=shift(c,0),goal=shift(c,1),open=opt.open??1,out=opt.out??0,top=opt.top||0
    let start=add(src,[0,1,0])
    let goalP=add(goal,[0,1,0])
    let C=view(c,aspect,t,open,out,top),to=add(goalP,[-1.69,0,0])
    let transit=opt.sail??0
    let fly=smooth(transit)
    function smooth(x){return x*x*(3-2*x)}
    let light=[mix([start[0]],[to[0]],fly)[0],1+.018*sin(t*1.93),0]
    light[2]=start[2]+(to[2]-start[2])*fly
    let yaw=Math.atan2(to[2]-start[2],to[0]-start[0])*ease(transit,0,.149)*(1-ease(transit,.815,1))
    let sink=Math.max(0,Math.min(1,opt.sink||0))
    if(transit>0&&transit<1){
       let pan=add(light,[-.3,.21,0])
       let pf=.84*Math.sin(transit*Math.PI)**2
       C=camera(mix(C.eye,add(pan,[.98,.942,5.91]),pf),mix(C.aim,pan,pf),C.fov)
    }
    let m=base(light,1,1,0,PI+yaw,.023*sin(1.962*t))
    let root=combine(m,mat(mul(p.light,-1))),beats={}
    for(let [id,v] of Object.entries(p.beats))if(/^(Pilot|Skiff|Lamp|Grip)/.test(id))beats[id]=combine(root,v)
    for(let [i,coord] of c.nodes.entries()){
       let phi=opt.angles?.[i]??(L.bit(s,i)?1:-1)*PI/4
       beats['Mirror'+i]=base(add(L.point(c,i),[0,-2.11*sink,0]),1,1,0,phi)
    }
    beats.Buoys=mat([0,-2.11*sink,0])
    let vessel=beats.Skiff.slice(12,15)
    for(let i=0;i<3;i++){
       if(i>=(opt.score??b.score)){beats['Fly'+i]=mat([0,-100,0]);continue}
       let a=t*1.28+i*2.087
       let center=transit>0?add(vessel,[-1.3-.756*i,1.964+.155*i,1.09*sin(a)]):add(goal,[1.35*cos(a),2.99+.17*sin(t*2.47+i),1.009*sin(a)])
       beats['Fly'+i]=base(center,1,.82,.135*sin(a),transit>0?0:a+PI/2,.392*sin(t*4+i))
    }
    const rays=r.pts.map(([x,z])=>add(L.world(c,x,z),[0,1,0]))
    if(!r.reach){
       let a=rays.at(-2),q=rays.at(-1)
       if(Math.hypot(...sub(q,a))>6.9)rays[rays.length-1]=mix(a,q,.85)
    }
    if(opt.turn!==undefined){let cut=r.hits.findIndex(i=>L.group(c,i)===opt.turn);if(cut>=0)rays.length=cut+2}
    const sun=norm([.426,.789,-.56])
    return {c,s,r,t,C,src,goal,goalP,beams:transit>0||sink>.08?[]:rays,light,vessel,beats,root,sun,aspect,open,out,top,transit}
 }
 return {view,camera,ground,project,nearestUV,shift,scene,field}
})()
if(typeof module!=='undefined')module.exports={BaySet,LightRun,Kite,ReturnLight}
