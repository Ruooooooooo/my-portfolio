const SedgeChart=(()=>{
 const T=SedgeBend,ink='#21343b',cream='#fff1c7',sea='#20727b',red='#b5422b',gold='#e3a044',blue='#20535d',pale='#abe5db'
 const W=1000,H=774,u=14,X=x=>52+u*x,Y=y=>714-u*y,point=i=>[X(T.x(i)),Y(T.y(i))],cl=T.cl
 const hash=(a,b=0)=>{let j=Math.sin(211*a+73*b+.237)*7213.33;return j-Math.floor(j)}
 function pick(c,e){
   let r=c.getBoundingClientRect(),x=Math.round(((e.clientX-r.left)*W/r.width-52)/u),y=Math.round((714-(e.clientY-r.top)*H/r.height)/u)
   return T.ok(x,y)?T.id(x,y):null
 }
 function art(c,w=W,h=H){
  let g=c.getContext('2d')
  g.setTransform(c.width/w,0,0,c.height/h,0,0);g.lineJoin='round';g.lineCap='round'
  const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
  const tx=(s,x,y,d=16,col=ink,align='center',lim=620)=>{g.fillStyle=col;g.textAlign=align;g.textBaseline='middle';g.font='600 '+d+'px Georgia,"Microsoft YaHei UI"';g.fillText(s,x,y,lim)}
  function path(pts){g.beginPath();for(let i=0;i<pts.length;i++)g[i?'lineTo':'moveTo'](...pts[i])}
  function stroke(pts,f,n=1,d=[]){if(!pts.length)return;path(pts);g.setLineDash(d);g.lineWidth=n;g.strokeStyle=f;g.stroke();g.setLineDash([])}
  function line(x,y,a,b,col,d=1,ds=[]){stroke([[x,y],[a,b]],col,d,ds)}
  function disk(x,y,r,col,l,d=1){
   g.beginPath();g.arc(x,y,r,0,Math.PI*2)
   if(col){g.fillStyle=col;g.fill()}
   if(l){g.lineWidth=d;g.strokeStyle=l;g.stroke()}
  }
  function poly(color,...a){path(a);g.fillStyle=color;g.fill()}
  function tag(s,x,y,fill=ink,col=cream,n=15){
    g.font='600 '+n+'px Georgia,"Microsoft YaHei UI"';let w=g.measureText(s).width+14
    box(x-w/2,y-n*.79,w,n*1.58,fill);tx(s,x,y+.5,n,col)
  }
  return {g,box,tx,stroke,line,disk,poly,tag}
 }
 function sample(src,x,y){
   x=cl(x,0,64);y=cl(y,0,48)
   let a=Math.min(63,Math.floor(x)),b=Math.min(47,Math.floor(y)),k=x-a,j=y-b,i=T.id(a,b)
   return (src[i]*(1-k)+src[i+1]*k)*(1-j)+(src[i+T.w]*(1-k)+src[i+T.w+1]*k)*j
 }
 const pal=[[-6,[27,80,95]],[-1,[52,119,130]],[0,[93,164,161]],[.01,[193,183,128]],[2.2,[220,194,132]],[3.8,[177,180,120]],[6,[123,158,113]],[11,[71,122,101]],[19,[66,106,85]],[25,[120,132,101]],[37,[139,130,109]],[49,[236,222,185]]]
 function color(v){
   let j=1;while(j<pal.length-1&&pal[j][0]<v)j++
   let [a,ac]=pal[j-1],[b,bc]=pal[j],t=cl((v-a)/(b-a))
   return ac.map((n,i)=>n+(bc[i]-n)*t)
 }
 let stamps=new Map()
 function paper(high,contour){
   let key=high+':'+contour
   if(stamps.has(key))return stamps.get(key)
   let tmp=document.createElement('canvas')
   tmp.width=903;tmp.height=679
   let g=tmp.getContext('2d'),p=g.createImageData(903,679),water=T.tide[high]
   for(let j=0;j<679;j++)for(let i=0;i<903;i++){
     let x=(i-3)/14,y=48-(j-3)/14
     let h=sample(T.grid,x,y),o=(j*903+i)*4
     let v=h<=water?h-water:Math.max(.01,h),cols=color(v)
     let dx=sample(T.grid,x+.55,y)-sample(T.grid,x-.55,y)
     let dy=sample(T.grid,x,y+.55)-sample(T.grid,x,y-.55)
     let slope=Math.hypot(dx,dy)
     let k=v>0?1+cl((dx-dy)*.068,-.34,.27):1
     if(v>0&&contour&&h>3.7&&h%4<(slope+.4)*.102)k*=.72
     let grain=hash(i,j)*7-3.5+.94*Math.sin(i*.159+j*.431)
     for(let b=0;b<3;b++)p.data[o+b]=cols[b]*k+grain
     p.data[o+3]=255
   }
   g.putImageData(p,0,0);stamps.set(key,tmp);return tmp
 }
 function map(c,a,op={}){
   let h=a.q.high
   let z=art(c),{g,box,tx,stroke,line,disk,poly,tag}=z
   box(0,0,W,H,'#efe1b9')
   for(let y of [31,724])line(38,y,960,y,'#897c60',1.3)
   box(47,37,906,683,ink)
   g.drawImage(paper(h,op.contour!==false),49,39)
   for(let j=0;j<=48;j+=4){
     tx(j,27,Y(j),14)
     if(op.grid)line(X(0),Y(j),X(64),Y(j),'#2c42384d')
   }
   for(let i=0;i<=64;i+=4){
     tx(i,X(i),741,14)
     if(op.grid)line(X(i),Y(0),X(i),Y(48),'#2c42384d')
   }
   tx(op.title||'白 苇 洲   /   山 口 与 渡 路',43,17,17,ink,'left')
   tx('每格 8 m　　　　 '+(h?'高水 +1.88 m':'低水 ±0 m'),950,17,16,ink,'right')
   for(let i of T.cells){
     let [x,y]=point(i),a=hash(i),b=hash(i,8),r=T.grid[i]
     if(r<=T.tide[h]&&a<.24){let k=x+(b-.5)*8;line(k-5,y,k+5,y,'#fdf8df93',1.22);continue}
     if(!op.flat&&r>6.2&&r<20&&a<.41){
       let X=x+(b-.5)*10,Y=y+4,r=6+10*b
       line(X,Y,X,Y-r,'#5c583b',1.4)
       poly('#345a46a8',[X-r*.34,Y-3],[X,Y-r],[X+r*.36,Y-4])
       poly('#cccd77a1',[X-r*.34,Y-3],[X,Y-r],[X-.6,Y-4])
     }
     if(T.salt(i)&&op.protect!==false){
       box(x-7,y-7,14.2,14.2,'#fe9d4367');line(x-7,y+7,x+6,y-6,'#92492099',1.15)
       if(a>.58){
          line(x,y+3,x-4,y-5,'#955a24',1.5);line(x,y+3,x+4,y-5,'#955a24',1.5);line(x,y+3,x,y-8,'#83461c',1.6)
       }
     }
   }
   if(op.heat)op.heat(z)
   if(op.block)for(let i of T.cells)if(!a.walk(i)&&T.grid[i]>T.tide[h]){let [x,y]=point(i);box(x-7,y-7,14,14,'#752d3274')}
   for(let b of T.bridges){
      let [x,y]=point(b.left),[u]=point(b.right),on=T.open(a.q,b)
      if(!(a.q.mask&b.bit)){if(op.candidates)line(x,y,u,y,'#fff5cecc',2,[4,6]);continue}
      line(x,y,u,y,on?ink:'#702e2c',14)
      for(let j=x;j<u;j+=7)box(j,y-5,6,10,on?'#d6a569':'#80594f')
      if(!on){line(x,y,u,y,'#a2301b',3);tag('×',(x+u)/2,y,red)}
      if(op.bridgeNames)tag(b.name,(x+u)/2,y-24,on?blue:red,cream,15)
   }
   for(let s of op.paths||[]){
     if(!s?.path?.length)continue
     let pts=s.path.map(point)
     stroke(pts,s.edge||cream,(s.width||4)+3)
     stroke(pts,s.col||red,s.width||4,s.dash)
   }
   if(op.hubs!==false)for(let k in T.points){
     let m=T.points[k],[x,y]=point(m.i)
     if(op.hubFilter&&!op.hubFilter.includes(k))continue
     if(op.icons!==false){
       for(let j of [-1,1]){let u=x+j*17
         box(u-7,y-5,14,11,cream);box(u-2,y-1,4,7,ink)
         poly(j===1?blue:'#744334',[u-10,y-5],[u,y-14],[u+10,y-5])
       }
     }
     disk(x,y,14,op.ends?.includes(k)?red:ink,cream,2.1)
     tx(k,x,y+1,18,cream)
     if(op.names!==false)tag(m.label,x,y+26,'#f5e9cffe',ink,15)
   }
   if(op.sites)for(let [k,i] of op.sites.entries()){
     let [x,y]=point(i)
     disk(x,y,15,cream,red,2.1);tx(k?'乙':'甲',x,y,17,red)
   }
   if(T.inside(op.cursor)){
      let [x,y]=point(op.cursor)
      disk(x,y,18,null,ink,5);disk(x,y,18,null,'#fffad7',2.6)
   }
   tx('北',976,67,17)
   poly(ink,[966,116],[976,85],[986,116],[976,110])
   line(813,762,925,762,ink,3)
   for(let x of [813,869,925])line(x,758,x,766,ink,2)
   tx('64 m',803,762,14,ink,'right')
   tx(op.foot||'沿横轴向东，纵轴向北。橙斜线是护滩。',49,761,15,ink,'left',694)
   return z
 }
 function profile(c,a,run,at=0){
   const {tx,line,box,stroke,disk,tag}=art(c,1000,187)
   box(0,0,1000,187,ink)
   if(!run){tx('两头还没有接通。查水位、桥位和货物。',500,95,22,cream);return}
   let p=run.path,v=p.map(i=>a.surface[i]),top=Math.max(5,...v)+.75,water=T.tide[a.q.high]
   let X=t=>56+914*t/Math.max(.001,run.time),Y=v=>146-101*v/top
   tx('沿线高程   /   横轴为累计秒数',29,23,18,cream,'left')
   tx('累计上行 '+run.up.toFixed(1)+' m　　沿护滩 '+run.fragile.toFixed(1)+' m',970,23,17,gold,'right')
   for(let f of [0,.5,1]){
     let x=X(f*run.time);line(x,48,x,150,'#51747a',1);tx((f*run.time).toFixed(1),x,167,14,cream)
   }
   line(50,Y(water),970,Y(water),pale,2,[6,4]);tx(water,25,Y(water),13,pale)
   stroke(v.map((w,i)=>[X(run.schedule[i]),Y(w)]),cream,3)
   for(let [i,k] of p.entries())if(a.deck[k]>=0)disk(X(run.schedule[i]),Y(v[i]),3,gold)
   let j=cl(at,0,p.length-1)
   disk(X(run.schedule[j]),Y(v[j]),6,red,cream,2)
   tag(v[j].toFixed(2)+' m',cl(X(run.schedule[j]),72,936),Math.max(51,Y(v[j])-23),red,cream,14)
 }
 return {W,H,hash,ink,cream,sea,red,gold,blue,pale,u,X,Y,point,pick,art,sample,map,profile}
})()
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
const $=k=>document.getElementById(k),H=ClockRiver,T=H.T,I=H.I,J=H.J,V=SedgeChart
const compass=['北','东北','东','东南','南','西南','西','西北'],fmt=J.fmt,cl=T.cl
const newJob=typeof window.extraPass==='object'?H.valid(window.extraPass):H.fixed
let z=H.fresh(newJob),tape=[],to=H.H,yaw=215,pitch=-7,selection=null,part='diary'
let moving=null,drag=null,driver=null,s=null,drawToken=0,stepNo=0,historyRows=[],latest=null,glIssue='',pins=[]
const rolls=[['常规 · 晴',{}],['风雨 · 禁走竹索桥',{rain:1}],['先验两处白印',{need:2}],['晚到 · 茶签要七分钟',{fee:7}]]
if(newJob!==H.fixed)rolls.unshift(['自编委托',newJob])
const allNames=[...H.land].sort((a,b)=>[H.H,H.C,H.M,H.S,H.R].indexOf(b[0])<0?([H.H,H.C,H.M,H.S,H.R].indexOf(a[0])<0?0:-1):[H.H,H.C,H.M,H.S,H.R].indexOf(a[0])<0?1:[H.H,H.C,H.M,H.S,H.R].indexOf(a[0])-[H.H,H.C,H.M,H.S,H.R].indexOf(b[0]))
for(let [i,n] of allNames)$('where').add(new Option(n,i))
for(let [k,[n]] of rolls.entries())$('request').add(new Option(n,k))
for(let [k,[n]] of H.deals.entries())$('demo').add(new Option(n,k))
const past=()=>z.history.length<tape.length
function write(s){$('notice').textContent=s}
function facing(p,q){return (360+Math.atan2(q[0]-p[0],q[2]-p[2])*180/Math.PI)%360}
function view(m=z){return I.eyes(m.i,m.high?8:0)}
function headTo(i){
 let eye=view()
 let point=i===H.H?I.tower(3):I.eyes(i)
 if(z.i===i){
   if(i===H.H)point=[320,6.15,166.76]
   else if(i===H.C)point=[398,4.55,127]
   else if(i===H.S||i===H.R)point=[eye[0]+(i===H.S?1.37:-1.45),eye[1]-.34,eye[2]]
   else if(i===H.M)point=I.tower(3)
   else return
 }
 yaw=facing(eye,point)
 pitch=cl(Math.atan2(point[1]-eye[1],Math.hypot(point[0]-eye[0],point[2]-eye[2]))*180/Math.PI-1.5,-45,46)
}
function intro(){
    if(z.i===H.M){yaw=169;pitch=-8}
    else headTo(to)
}
function ready(){
   try{
     driver=IslandRenderer($('scene'),glsl)
     s=Quay.make({tide:1})
     let prop=DistrictProps.make({base:true,tide:1})
     s.items.push(...prop.items);s.count+=prop.count
   }catch(e){fail(e)}
}
function fail(e){
   glIssue=String(e.message).slice(0,210)
   $('sky').hidden=$('scene').hidden=true
   $('fallback').hidden=false
   $('fallback').textContent='可继续走图、敲钟、回看。三维取景未启用。'+glIssue
   driver=null
}
let properties=null,sceneStamp=''
function film(eye=view(),v=z.v,blend=0){
  let d=(Math.round(yaw/45)%8+8)%8
  $('site').textContent=H.title(z.i)+(z.high?' · 高台':'')
  $('direction').textContent=compass[d]+'　'+String(Math.round((yaw%360+360)%360)%360).padStart(3,'0')+'°'
  if(!driver)return
  try{
    s.state.tide=+v.high
    let token=[v.now,z.call,z.stamps,eye,blend].join('/')
    if(token!==sceneStamp){
       properties=DistrictProps.make({v,eye,stamps:z.stamps,call:z.call,tide:+v.high,subT:blend})
       sceneStamp=token
    }
    let atm=QuayAtmos[v.storm?3:v.now<571?0:v.now<675?1:2]
    if(v.now<240&&!v.storm)atm={...atm,sun:[.36,.34,-.91],light:[1.69,1.02,.58],top:[.09,.22,.45],amb:[.516,.62,.785],sky:[1.8,.92,.49],air:[.73,.663,.584],density:.0019}
    let opts={...atm,fov:65,debug:0,reflect:$('mirror').checked,shadow:$('shadow').checked,radius:+$('range').value,extras:properties}
    let cap=driver.render(s,[...eye,yaw,pitch],opts)
    let row={frame:++stepNo,step:z.history.length,t:v.now,x:+eye[0].toFixed(1),z:+eye[2].toFixed(1),radius:opts.radius,width:$('scene').width,tide:+v.high,reflect:+opts.reflect,shadow:+opts.shadow,...cap}
    row.cpu=+row.cpu.toFixed(3)
    latest=row;historyRows.push(row);if(historyRows.length>200)historyRows.shift()
    if(part==='rendering')costs()
   }catch(e){fail(e)}
}
function repaint(){
  if(drawToken)return
  drawToken=requestAnimationFrame(()=>{drawToken=0;if(!moving){film();planMap()}})
}
function costs(){
 let q=latest
 if(!q||!driver){$('cost').textContent='未能绘制。'+glIssue;return}
 let f=n=>n.toLocaleString('en-US'),unit=n=>(n/1048576).toFixed(2)+' MiB'
 $('cost').textContent='F'+q.frame+'　'+q.passes+' 趟　'+q.calls+' 次调用　'+f(q.triangles)+' 三角形\n主场景 '+f(q.main)+' 三角形　VBO '+f(q.bytes)+' B\n植被 '+q.cells+'/'+q.total+' 块　'+unit(q.brush)+'\n进 '+q.loaded+' 块 '+f(q.brought)+' B　退 '+q.evicted+' 块 '+f(q.out)+' B\n其他上传 '+f(q.copy)+' B　绘制提交 '+q.cpu.toFixed(2)+' ms'
 let {box,tx,line,stroke,disk}=V.art($('plot'),920,286)
 box(0,0,920,286,'#edece2')
 let m=historyRows.length
 for(let [j,[k,col,name]] of [['brought','#a3482c','植被传入'],['brush','#24473f','植被驻留']].entries()){
   let peak=Math.max(...historyRows.map(v=>v[k])),y=123+134*j
   tx(name+'　上界 '+f(peak)+' B',16,y-97,18,col,'left')
   line(18,y,902,y,'#838575')
   let pts=historyRows.map((v,i)=>[18+882*i/Math.max(1,m-1),y-76*v[k]/Math.max(1,peak)])
   stroke(pts,col,2.3)
   disk(...pts.at(-1),4,col)
 }
 $('extrema').textContent='F'+historyRows[0].frame+' – F'+stepNo+'　植被累计上传 '+unit(historyRows.reduce((t,v)=>t+v.brought,0))+'。包含这段记录中的所有上传。'
}
function profileLabel(i){
   return i===H.H?'塔':i===H.C?'学':i===H.M?'寺':i===H.R?'松':i===H.S?'印':(H.title(i)||'').slice(0,1)
}
function planMap(){
 let p=selection,j=+z.v.high
 let a=mapLand[j],op={icons:false,names:false,hubs:false,title:'白 苇 洲　/　行 路',foot:'钟在塔下，寺在山上。向北为上。',paths:[]}
 let visited=[z.q.origin,...z.history.filter(v=>v>=0)]
 op.paths.push({path:visited,width:4,col:'#20423b',edge:'#fbf5cdab'})
 if(p?.path.length>1)op.paths.push({path:p.path,width:6,col:V.red})
 if($('mask').checked&&latest)op.heat=({box,line})=>{
   for(let id of latest.keys){
       let x=V.X(id%9*8),y=V.Y((Math.floor(id/9)+1)*8),here=Math.floor(T.x(z.i)/8)+9*Math.floor(T.y(z.i)/8)===id
       box(x,y,112,112,here?'#102d49ae':'#fce2af55')
       for(let d of [0,112]){line(x+d,y,x+d,y+112,V.blue,2);line(x,y+d,x+112,y+d,V.blue,2)}
   }
 }
 let {tx,line,box,disk,tag,poly}=V.map($('map'),a,op)
 if(z.v.storm){
   let [x,y]=V.point(T.bridges[3].left),[u]=V.point(T.bridges[3].right)
   line(x,y,u,y,V.red,6);tag('桥禁入',(x+u)/2,y-27,V.red,V.cream,21)
 }
 pins=[]
 for(let [i,n] of allNames.slice().reverse()){
   let big=[H.H,H.M,H.C,z.q.permit,z.q.finish].includes(i),clue=[H.S,H.R].includes(i)
   let [x,y]=V.point(i)
   pins.push([x,y,i,big?23:12])
   let color=to===i?V.red:z.seen.includes(i)?'#335f56':V.ink
   if(big){
     disk(x,y,18,color,V.cream,2.8)
     tx(profileLabel(i),x,y+1,22,V.cream)
   }else if(clue){
     disk(x,y,9,'#fff9e7',z.taken.includes(i)?V.sea:'#733b22',3)
   }else disk(x,y,6.5,color,V.cream,2)
 }
 if(part==='schedule')for(let g of z.v.actors){
    let [u,w]=J.pos(g,z.t),x=V.X(u),y=V.Y(w)
    line(x,y,x+g.id*8-15,y-29,J.c[g.id],2)
    tag(J.people[g.id][0],x+g.id*15-27,y-29-g.id%2*32,J.c[g.id],V.cream,21)
 }
 if(!z.done&&to!==z.i){
   let [x,y]=V.point(to)
   disk(x,y,23,null,'#ffefc3',4);disk(x,y,26,null,V.red,3)
 }
 let [x,y]=V.point(z.i),a0=yaw*Math.PI/180
 disk(x,y,23,null,V.ink,9);disk(x,y,23,null,'#fff',5)
 const pt=(k,r)=>[x+Math.sin(a0+k)*r,y-Math.cos(a0+k)*r]
 poly(V.red,pt(-.34,26),pt(0,47),pt(.34,26))
}
const mapLand=[0,1].map(high=>T.field({mask:10,high,kind:0}))

function addEntry(dst,t,txt){
   let row=document.createElement('div'),mark=document.createElement('span')
   row.className='log';mark.textContent=fmt(t);row.append(mark,document.createTextNode(txt));dst.append(row)
}
function agenda(){
 let o=z.q,g=z.v,p=g.closed
 let needs=o.need&&!H.met(z)?'先在石上白印和挂绳松中查验 '+o.need+' 处。':''
 let clause=o.pledge?'赶时间可以直走。若想让'+J.groups[o.pledge-1]+'优先，到'+H.title(o.permit)+'取签，花 '+o.fee+' 分钟。':'两家货，谁先来谁先走。'
 $('paper').textContent=z.done?'事情办完了。到行记看这趟改了谁的生意。':p?'本班已收船。'+(z.bill.who<0?'空单也要交。':J.groups[z.bill.who]+'的货已经发走。')+'交单处在'+H.title(o.finish)+'。':z.call>=0?'钟声传到西岸，余伯赶来后还要十二分钟开台。收船时只发一家货。':needs+(z.seal?'优先签在手。赶去塔下敲钟。':clause)+' 11:52 收船。'
 $('clock').textContent=fmt(z.t)
 $('weather').textContent=(g.storm?'竹索桥禁入':'竹索桥通')+'　'+(g.high?'涨潮':'低水')
 $('target').textContent=H.prompt(z)
 $('air').textContent=past()?'回看至第 '+z.history.length+' 步':moving?'沿山路前行':(z.seal?J.groups[o.pledge-1]+'优先签　':'')+(z.call>=0?'已敲钟　':'')+(z.paper?(z.bill.who<0?'空船单':'船单'):'')
 $('receipt').hidden=!z.done
 if(z.done){
    let reason=z.bill.who<0?'白帆未开。'+z.bill.why+'。':z.bill.who?'茶坞卸下旧篓，西抄坊换了回程的扁担。':'纸行把新纸送出了渡口。茶户收了伞。'
    if(z.bill.who===0&&g.trust[1]===0)reason='只有纸行赶上。阿虹要等下趟。'
    $('receipt').textContent=reason+'　信用变动　纸 '+g.trust[0]+'　茶 '+g.trust[1]+'。'
 }
 $('actions').replaceChildren()
 if(past()){
    let b=document.createElement('button');b.textContent='接手续走';b.onclick=adopt;$('actions').append(b)
 }else if(z.done){
    let b=document.createElement('button');b.textContent='去回看';b.onclick=()=>panel('movie',true);$('actions').append(b)
 }else for(let k of H.actions(z)){
   if(k===9||k===5&&H.actions(z).length>2)continue
   let b=document.createElement('button')
   b.textContent=H.label(z,k).replace(/ ＋(\d+)$/,' · $1 分')
   if(k===6||k===7)b.textContent+=' · '+H.price(z,k)+' 分'
   b.dataset.k=k;b.disabled=!!moving;b.onclick=()=>run([-1-k]);$('actions').append(b)
 }
 $('explain').textContent=z.done?'回到钟响前，再试一条路。':z.high?'你在高架上。走路前点下架，登架和下架共耗 12 分钟。':past()?'回看时可以自由看向别处。接手后再走，会改写这一段路。':'拖动画面环顾，W 前进，A、D 转向。点地图或选地名，再按动身。只有走路、办事和等待才走时。'
 $('undo').disabled=!z.history.length||!!moving
 $('skip').hidden=!moving
 $('pauseTime').disabled=!!moving||past()||!H.actions(z).includes(5)
 $('waitNext').disabled=!!moving||past()||z.done||z.high||z.t>=719
 for(let id of ['left','right','face','request','load','input','show','change','history','fork','restart','head','tail','where'])$(id).disabled=!!moving
 $('fork').disabled=!!moving||!past()
}
function records(){
 let g=z.v
 $('explored').textContent='到过 '+z.seen.length+' 个格心　·　'+z.seen.filter(i=>H.land.has(i)).length+' 处有名地点　·　停下查看 '+z.taken.length+' 处'
 $('notes').replaceChildren()
 for(let [t,q] of z.notes.slice().reverse())addEntry($('notes'),t,q)
 $('mail').replaceChildren()
 for(let e of z.events.slice(0,g.count).reverse())addEntry($('mail'),e.t,(e.id>=0?J.people[e.id]:'全村')+'　'+e.msg)
 $('people').textContent=g.actors.map(q=>J.people[q.id]+'　'+q.stage+'　'+(q.e?'往'+J.name(q.target):H.title(q.i))+(q.cargo?'　挑担':'')).join('\n')+'\n\n库存　纸 '+g.stock[0]+'　茶 '+g.stock[1]+'　　已售　纸 '+g.sold[0]+'　茶 '+g.sold[1]+'\n芦 '+g.reeds+' 丛　白鹭 '+g.gulls+' 只'
 $('history').max=tape.length;$('history').value=z.history.length
 $('traceText').textContent='第 '+z.history.length+' / '+tape.length+' 步　'+fmt(z.t)+'　'+H.title(z.i)+(past()?'　此处可接手':'　已到末尾')
 $('routeLog').replaceChildren()
 for(let i=z.history.length-1;i>=Math.max(0,z.history.length-18);i--){
     let item=document.createElement('div');item.className='log';item.textContent=(i+1)+'　'+(tape[i]<0?H.ids[-1-tape[i]]:H.title(tape[i]))
     if(tape[i]===-9&&z.q.pledge===1)item.textContent=(i+1)+'　盖纸签'
     $('routeLog').append(item)
 }
 if(part==='rendering')costs()
}
function destination(i){
  to=i
  let option=$('where').querySelector('[data-plain]')
  if(option)option.remove()
  if(!H.land.has(i)){let o=new Option(H.title(i),i);o.dataset.plain='1';$('where').add(o)}
  $('where').value=i
  selection=H.plan(z,to)
  let blocked=z.done||past()||moving||z.high||z.t>=719
  $('walk').disabled=!!blocked||!selection||selection.path.length<2
  $('arrival').textContent=z.done?'已交单。':past()?'回看中，未改行程。':z.high?'下架后可走。':!selection?'这里不能走到，或今天来不及。':to===z.i?'已在此地。':Math.round(selection.metres)+' 米　'+selection.delta+' 分钟　约 '+fmt(selection.until)+' 到'+(selection.reroute?'　途中重选路':'')
  for(let [k,d] of [['up',1],['down',-1]])$(k).disabled=!!blocked
  planMap()
}
function nextPlace(){
 if(z.paper)return z.q.finish
 if(z.t<J.close&&z.call<0&&!H.met(z))return !z.stamps[0]?H.S:H.R
 return H.H
}
function sync(redraw=true,notify=true){
 agenda();records();destination(to)
 if(notify)write(z.notes.at(-1)?.[1]||'')
 if(redraw)film()
 if($('mask').checked)planMap()
}
function born(q,ops=[],note=''){
 halt()
 let tmp=H.replay(q,ops)
 z=tmp;tape=ops.slice();to=nextPlace()
 intro();sync();if(note)write(note)
}
function panel(k,focus=false){
 part=k
 document.querySelectorAll('#logbook>nav button').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.for===k));$(b.dataset.for).hidden=b.dataset.for!==k})
 if(focus)$('pane').scrollIntoView({block:'start'})
 records();planMap()
}
function rewind(n){
 if(moving)return
 z=H.replay(z.q,tape.slice(0,n));to=nextPlace()
 if(z.i===H.H||z.i===H.C)headTo(z.i)
 sync()
}
function adopt(){
 if(moving||!past())return
 tape=tape.slice(0,z.history.length);sync();write('保留到这里。可以改走别处。')
}
function after(op){
 if(op===-9||op===-2||op===-4||op===-1||op===-3)to=nextPlace()
 if(op===-7)headTo(H.H)
 if(op===-1){headTo(H.H);strike()}
 if((op===-3||op===-10&&z.v.closed)&&z.i===H.H){yaw=270;pitch=-10}
}
function hydrate(ops){
 for(let a of ops){H.dispatch(z,a);tape.push(a);after(a)}
}
function halt(){
 if(!moving)return
 cancelAnimationFrame(moving.id);moving=null;to=nextPlace();sync();write('停在最近走完的一格。')
}
function run(ops,auto=false){
 if(!ops.length||moving||past())return
 try{
  if(!$('move').checked||ops[0]<0){
    hydrate(ops)
    if(auto)headTo(z.i)
    sync()
    if(ops.at(-1)>=0&&!H.land.has(z.i))write('到 '+H.title(z.i)+'，当前 '+fmt(z.t)+'。')
    return
  }
  let j=0,u=null,perfStart,stop=()=>{
    moving=null;if(auto)headTo(z.i);sync()
    if(!H.land.has(z.i))write('到 '+H.title(z.i)+'。')
  }
  moving={id:0};sync(false,false)
  function tick(time){
   if(!moving)return
   try{
     if(!u){
       const e=H.field(z).steps[z.i].find(e=>e.to===ops[j])
       if(!e){stop();write('前面的路变了。请再选一次目的地。');return}
       u={a:view(),b:I.eyes(ops[j]),d:e.time};perfStart=time
       if(auto){yaw=facing(u.a,u.b);pitch=-6}
     }
     let f=cl((time-perfStart)/360),pos=u.a.map((a,i)=>a+(u.b[i]-a)*f)
     let t=z.t+u.d*f,sub=t-Math.floor(t)
     if(f<1)film(pos,z.vs[Math.floor(t)],sub)
     else{
        hydrate([ops[j]]);j++;u=null
        if(j===ops.length){stop();return}
        film();agenda();destination(to);write(z.notes.at(-1)[1])
     }
     moving.id=requestAnimationFrame(tick)
   }catch(e){halt();write('停下了。'+e.message)}
  }
  moving.id=requestAnimationFrame(tick)
 }catch(e){sync();write(e.message)}
}

let resonance=null
function strike(){
 if(!$('sound').checked)return
 try{
   if(!resonance)resonance=new AudioContext()
   let c=resonance,t=c.currentTime+.01
   c.resume().catch(()=>{$('sound').checked=false})
   for(let [hz,amp,decay] of [[292,.048,2.4],[297,.023,1.9],[608,.026,2.1],[807,.045,1.2],[1197,.016,1.3],[1713,.031,.65],[2321,.013,.3],[3348,.02,.15]]){
     let o=c.createOscillator(),g=c.createGain()
     o.frequency.value=hz
     g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.005)
     g.gain.exponentialRampToValueAtTime(.00004,t+decay)
     o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+decay+.04)
   }
 }catch(e){$('sound').checked=false}
}
function turn(a){
 if(moving)return
 yaw=(Math.round(yaw/45)*45+a+360)%360;pitch=-6;repaint()
}
function step(d){
 if(moving||past())return
 let angle=Math.round(yaw/45)*Math.PI*.25
 let x=T.x(z.i)+Math.round(Math.sin(angle))*d,y=T.y(z.i)+Math.round(Math.cos(angle))*d
 if(!T.ok(x,y)){write('前面是洲界。');return}
 let next=T.id(x,y)
 run([next])
}
$('left').onclick=()=>turn(-45);$('right').onclick=()=>turn(45)
$('up').onclick=()=>step(1);$('down').onclick=()=>step(-1)
$('face').onclick=()=>{headTo(to);repaint()}
$('walk').onclick=()=>{if(selection)run(selection.path.slice(1),true)}
$('skip').onclick=halt
$('pauseTime').onclick=()=>run([-6]);$('waitNext').onclick=()=>run([-10])
$('where').onchange=()=>destination(Number($('where').value))
$('map').onclick=e=>{
 if(moving)return
 let c=$('map'),r=c.getBoundingClientRect(),x=(e.clientX-r.left)*1000/r.width,y=(e.clientY-r.top)*774/r.height
 let chosen=pins.map(([a,b,i,w])=>[Math.hypot(a-x,b-y),i,w]).filter(([d,i,w])=>d<w).sort((a,b)=>a[0]-b[0])[0]
 let target=chosen?chosen[1]:V.pick(c,e)
 if(target!==null)destination(target)
}
$('undo').onclick=()=>{if(!moving&&z.history.length){rewind(z.history.length-1);adopt();write('撤回至 '+fmt(z.t)+'，'+H.title(z.i)+'。')}}
$('scene').onpointerdown=e=>{
 if(moving||e.button!==0)return
 $('scene').setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch,e.pointerId]
}
$('scene').onpointermove=e=>{
 if(!drag||moving||drag[4]!==e.pointerId)return
 let k=120/$('scene').clientWidth
 yaw=(drag[2]+(e.clientX-drag[0])*k+3600)%360
 pitch=cl(drag[3]-(e.clientY-drag[1])*k,-64,66)
 repaint()
}
$('scene').onpointerup=$('scene').onpointercancel=$('scene').onlostpointercapture=()=>drag=null
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.repeat||/input|select|textarea/i.test(e.target.tagName))return
 let key=e.key.toLowerCase()
 let k={w:'up',s:'down',a:'left',d:'right',q:'face',arrowleft:'left',arrowright:'right',arrowup:'up',arrowdown:'down',escape:'skip',z:'undo'}[key]
 if(k){e.preventDefault();if(key==='escape'&&!moving&&document.body.classList.contains('focus'))$('full').click();else if(!$(k).disabled)$(k).click()}
})
$('full').onclick=()=>{let yes=document.body.classList.toggle('focus');$('full').textContent=yes?'展开地图':'只看街景'}
$('backtrack').onclick=()=>panel('movie',true)
document.querySelectorAll('#logbook>nav button').forEach(b=>b.onclick=()=>panel(b.dataset.for))
$('history').oninput=e=>rewind(+e.target.value)
$('fork').onclick=adopt
$('head').onclick=()=>rewind(0);$('tail').onclick=()=>rewind(tape.length)
$('restart').onclick=()=>born(z.q)
function describe(){
 let q={...H.fixed,...rolls[+$('request').value][1]}
 $('jobText').textContent=H.title(q.origin)+'　'+fmt(q.start)+' 出发。'+(q.rain?'08:00 起封竹索桥。':'无风。')+(q.pledge?H.title(q.permit)+'签需 '+q.fee+' 分钟。':'没有优先签。')+(q.need?'查 '+q.need+' 处白印，':'')+'交单在'+H.title(q.finish)+'。'
}
$('request').onchange=describe
$('change').onclick=()=>{born({...H.fixed,...rolls[+$('request').value][1]});scrollTo(0,0)}
$('show').onclick=()=>{let r=H.record(+$('demo').value);born(r.settings,r.list);$('fileState').textContent='已读入“'+r.name+'”，可拖动回看。'}
function out(file,text,type='application/json'){
 let a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type}))
 a.download=file;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),1600)
}
$('export').onclick=$('save').onclick=()=>out('River-'+tape.length+'.json',JSON.stringify({format:'clock-river/1',settings:z.q,history:tape},null,2))
$('input').onclick=()=>$('load').click()
$('load').onchange=async e=>{
 let f=e.target.files[0];e.target.value=''
 if(!f)return
 try{
   if(f.size>40000)throw Error('存档大于 40 KB')
   let row=plainTable(await f.text(),40000,8)
   exactFields(row,'format settings history','存档')
   exactFields(row.settings,'format rain start origin permit finish fee pledge need','委托')
   let tmp=H.load(row)
   if(moving)throw Error('请先停下')
   born(tmp.q,tmp.history);$('fileState').textContent='已读 '+tape.length+' 步。'
 }catch(e){$('fileState').textContent='未替换。'+e.message}
}
for(let id of ['mirror','shadow','range','mask','pixels']){
 $(id).onchange=()=>{
    if(id==='pixels'){$('scene').width=+$('pixels').value;$('scene').height=$('scene').width*9/16}
    film();planMap()
 }
}
$('fresh').onclick=()=>film()
$('pic').onclick=()=>{if(!driver)return;$('scene').toBlob(blob=>{if(blob)out('Marsh-'+z.i+'-'+z.t+'.png',blob,'image/png')})}
$('csv').onclick=()=>{
 if(!latest)return
 let header=Object.keys(latest).filter(k=>k!=='keys')
 out('Brush.csv',[header.join(','),...historyRows.map(row=>header.map(k=>row[k]).join(','))].join('\r\n'),'text/csv;charset=utf-8')
}
$('sound').onchange=()=>{if(!$('sound').checked&&resonance){resonance.close();resonance=null}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()})
$('scene').addEventListener('webglcontextlost',e=>{e.preventDefault();fail(Error('图形上下文已失效，恢复前可以保存行程。'))})
$('scene').addEventListener('webglcontextrestored',()=>{glIssue='';$('sky').hidden=$('scene').hidden=false;$('fallback').hidden=true;ready();sync()})
ready();describe();to=nextPlace();intro();sync()
