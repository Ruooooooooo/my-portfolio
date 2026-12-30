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
function issue(v,template){
 let {H,q}=TicketPress.validate(v)
 return template.replace('__stamp__',H.J.fmt(H.J.close)).replace('__closing__',String(v.limit)).replace('__job__',JSON.stringify(q))
}
const P=TicketPress,V=SedgeChart,$=k=>document.getElementById(k),T=SedgeBend,fmt=P.base.J.fmt
const make=(tag,text='')=>{let n=document.createElement(tag);n.textContent=text;return n}
let v={...P.preset},result=null,chosen=null,until=null,mode='job',hot=[],lastUrl='',timer=0
const fields=['origin','permit','finish']
const people=['纸行','茶户']
for(let [j,[key]] of P.examples.entries())$('samples').add(new Option(key,j))
let ids=[...P.base.land.keys()].filter(i=>i!==P.base.H)
for(let [k,f] of fields.entries()){
 let n=make('div');n.className='pair'
 let r=make('input');r.type='radio';r.name='choice';r.value=f;r.checked=k===1;r.id='at'+f
 let t=make('span',['出发','取签','交单'][k]);t.onclick=()=>r.click();r.setAttribute('aria-label','点图更改'+t.textContent)
 let el=make('select');el.id=f;el.setAttribute('aria-label',t.textContent)
 for(let i of ids)el.add(new Option(P.base.title(i),i))
 el.onchange=()=>{r.checked=true;update(f,+el.value)}
 n.append(r,t,el);$('places').append(n)
}
for(let [f,title,m,n] of [['start','出发',100,215],['limit','收船',280,430],['fee','领签用时',1,35],['need','必看白印',0,2]]){
 let l=make('label');l.append(make('span',title))
 let r=make('input'),o=make('output')
 r.type='range';r.min=m;r.max=n;r.step=1;r.id=f;r.setAttribute('aria-label',title);o.id='of'+f
 r.oninput=()=>{
   v[f]=+r.value;labels();clearTimeout(timer)
   $('build').disabled=$('sample').disabled=$('trial').disabled=$('report').disabled=true
   $('stamp').textContent='试走中…';$('notice').textContent='';$('sub').textContent=''
   timer=setTimeout(paint,110)
 }
 r.onchange=()=>{clearTimeout(timer);paint()}
 l.append(o,r);$('timing').append(l)
}
for(let [key,n,values,first] of [['pledge','货主',['纸行','茶户'],1],['rain','天气',['晴','风雨'],0]]){
 let l=make('label');l.className='pick';l.append(make('span',n))
 let el=make('select');el.id=key
 for(let [k,t] of values.entries())el.add(new Option(t,k+first))
 el.onchange=()=>update(key,+el.value);l.append(el);$('timing').append(l)
}
function update(k,val){
 clearTimeout(timer);v[k]=val;paint()
}
function labels(){
 for(let f of Object.keys(v))if($(f))$(f).value=v[f]
 for(let f of ['start','limit'])$('of'+f).textContent=fmt(v[f])
 $('offee').textContent=v.fee+' 分';$('ofneed').textContent=v.need+' 处'
}
function map(){
 let H=result.H,planned=chosen.save?.history||[],i=planned.indexOf(-4)
 let go=[v.origin,...planned.slice(0,i<0?planned.length:i).filter(n=>n>=0)]
 let back=i<0?[]:[H.H,...planned.slice(i+1).filter(n=>n>=0)]
 let {tx,line,tag,disk,stroke}=V.map($('map'),T.field({mask:10,kind:0,high:1}),{
   hubs:false,icons:false,grid:false,title:'白苇洲　·　高水地面',foot:'返程与来路重叠时，细蓝线压在红线上。',
   paths:[{path:go,col:'#9b281c',width:10},{path:back,col:'#225673',width:4,edge:'#edfaf2'}]})
 hot=[]

 let points=[...H.land].map(([i,name])=>{
    let [x,y]=V.point(i),jobs=fields.map((k,j)=>v[k]===i?'始签终'[j]:'').join('')
    let big=!!jobs||i===H.H,clue=i===H.S||i===H.R
    return {i,name,x,y,jobs,big,clue}
 })
 let taken=points.map(p=>[p.x,p.y,p.big?19:12,p.big?19:12]),tasks=[],overlaps=0
 if(v.rain){
    let [x,y]=V.point(T.bridges[3].left),[u]=V.point(T.bridges[3].right)
    taken.push([(x+u)/2,y-28,82,16])
 }
 let order=points.slice().sort((a,b)=>+b.big-+a.big)
 for(let {i,name,x,y,jobs,big,clue} of order){
    if(i!==H.H)hot.push([x,y,i])
    let fill=i===H.H?V.ink:V.red
    if(big){
      disk(x,y,17,fill,V.cream,3);tx(i===H.H?'钟':jobs[0],x,y+.5,22,V.cream)
    }else if(clue){disk(x,y,12,'#fffaf0','#6c4331',3);tx('印',x,y,15,V.ink);continue}
    else disk(x,y,9,V.ink,V.cream,2.2)
    let label=name+(jobs.length>1?'·'+jobs:''),w=(big?10.6:9)*label.length+10,h=big?18:13,fixed=null
    let gap=big?24:15
    let spots=[[0,-gap-h],[0,gap+h],[w+gap,0],[-w-gap,0],[-w/2,-gap-h],[-w/2,gap+h],[w/2,-gap-h],[w/2,gap+h]]
    for(let [dx,dy] of [...spots,...spots.map(([dx,dy])=>[dx*1.53,dy*1.51]),...spots.map(([dx,dy])=>[dx*2.3,dy*2.3])]){
       let a=x+dx,b=y+dy
       if(a-w<54||a+w>938||b-h<45||b+h>711||taken.some(([p,q,k,l])=>Math.abs(a-p)<k+w+2&&Math.abs(b-q)<l+h+2))continue
       fixed=[a,b];break
    }
    if(!fixed){overlaps++;continue}
    let [u,w0]=fixed
    taken.push([u,w0,w,h])
    tasks.push(()=>{
      let d=Math.hypot(u-x,w0-y),r=(big?18:10)/d
      if(d>gap+h+9)line(x+(u-x)*r,y+(w0-y)*r,u,w0,'#28392f',1.5)
      tag(label,u,w0,big?'#fff1d6':'#f9f3dbe5',big?fill:'#24322d',big?21:17)
    })
 }
 tasks.forEach(f=>f())
 $('map').dataset.skipped=overlaps
 if(v.rain){
   let [x,y]=V.point(T.bridges[3].left),[u]=V.point(T.bridges[3].right)
   line(x,y,u,y,V.red,4,[7,4]);tag('08:00–10:23 禁入',(x+u)*.5,y-28,V.red,V.cream,17)
 }
}
function graph(){
 let {tx,box,line,disk}=V.art($('timeline'),1100,212)
 let end=Math.max(v.limit,chosen.arrival||0,chosen.open||0,...(chosen.ready||[]))+35
 let X=t=>131+(t-90)*902/(end-90)
 box(0,0,1100,212,'#fbfaf7')
 for(let [k,[n,t]] of [['敲钟',chosen.rang],['开台',chosen.open],['纸到',chosen.ready?.[0]],['茶到',chosen.ready?.[1]]].entries()){
   let y=58+42*k,c=k<2?'#92321d':'#2c594f'
   tx(n,14,y,22,c,'left')
   if(!(t>=0)){tx('未完成',140,y,19,V.ink,'left');continue}
   line(X(v.start),y,X(t),y,c,8)
   disk(X(t),y,9,V.cream,c,3)
   tx(fmt(t),X(t)+17,y,19,c,'left')
 }
 line(X(v.limit),38,X(v.limit),203,'#bc7334',2,[5,4])
 tx('收船 '+fmt(v.limit),X(v.limit),21,22,'#843816')
 tx('出发 '+fmt(v.start),Math.min(X(v.start),X(v.limit)-148),21,22,V.ink)
}
function show(row){
 let h=result.H;chosen=row
 $('sample').disabled=!row.save
 for(let [i,n] of [...$('rows').querySelectorAll('button')].entries())n.setAttribute('aria-pressed',String(row===result.rows[i]))
 map();graph()
 let note=row.error?'未走通　'+row.error:row.met?'办妥 · '+people[row.who]+'发货':row.who<0?'空单 · '+row.reason:!row.signed?'没取签 · '+people[row.who]+'发货':'拿了签，发货的是'+people[row.who]
 $('stamp').textContent=note;$('stamp').className=row.met?'ok':''
 let m=row.error?'途中折返或到得太晚。':row.title+'。'+fmt(row.rang)+' 敲钟，'+(row.open<0?'收船前未开台。':fmt(row.open)+' 开台。')+fmt(row.end)+' 交单。'
 $('notice').textContent=m
 const stress=result.pressure
 $('sub').textContent='共试 '+result.rows.length+' 种次序，'+result.viable.length+' 种办妥。'+(result.viable.length?stress.met?'最快敲钟的成功走法多看两分钟仍可办妥。':stress.error&&stress.error.includes('题记')?'起点本身是线索，题记另测。':'最快敲钟的成功走法多看两分钟会错过委托。':'未找到能办妥的次序，可继续试走。')
}
function paint(){
 clearTimeout(timer);labels();result=P.inspect(v)
 $('msg').textContent='';$('verdict').textContent=''
 let host=$('rows');host.replaceChildren()
 let header=make('div');header.className='labels'
 for(let s of ['办事顺序','钟响','开台','发货','已取签','交回'])header.append(make('span',s))
 host.append(header)
 for(let r of result.rows){
    let b=make('button')
    for(let s of [r.title,fmt(r.rang),fmt(r.open),r.who<0?'—':people[r.who],r.error?'—':r.signed?'是':'否',r.end?fmt(r.end):'—'])b.append(make('span',s))
    b.onclick=()=>show(r);host.append(b)
 }
 $('build').disabled=$('trial').disabled=$('report').disabled=false
 show(result.pick)
}
$('map').onclick=e=>{
 let r=$('map').getBoundingClientRect(),X=(e.clientX-r.left)*1000/r.width,Y=(e.clientY-r.top)*774/r.height
 let p=hot.map(([x,y,i])=>[Math.hypot(X-x,Y-y),i]).sort((a,b)=>a[0]-b[0])[0]
 if(p[0]<=28)update(document.querySelector('[name=choice]:checked').value,p[1])
 else $('msg').textContent='点有名字的小圆。钟楼位置固定。'
}
function pick(){
 clearTimeout(timer);v={...P.preset,...P.examples[+$('samples').value][1]};paint()
}
$('samples').onchange=pick;$('reset').onclick=pick
function file(name,body,type='application/json'){
 let s=typeof body==='string'?body:JSON.stringify(body,null,1),url=URL.createObjectURL(new Blob([s],{type}))
 let a=make('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2500)
}
$('save').onclick=()=>file('Island-P29.json',v)
$('sample').onclick=()=>{if(chosen.save)file('Route-P29.json',chosen.save)}
$('report').onclick=()=>file('Check-P29.json',{settings:v,options:result.rows,pressure:result.pressure})
$('build').onclick=()=>file('白苇洲·'+P.base.title(v.permit)+'的签.html',issue(v,template),'text/html;charset=utf-8')
$('trial').onclick=()=>{
 if(lastUrl)URL.revokeObjectURL(lastUrl)
 lastUrl=URL.createObjectURL(new Blob([issue(v,template)],{type:'text/html;charset=utf-8'}))
 let test=window.open(lastUrl,'_blank')
 if(!test)$('msg').textContent='请用导出游戏，在本地打开。'
 else test.opener=null
}
$('load').onclick=()=>{mode='job';$('file').click()}
$('review').onclick=()=>{mode='trip';$('file').click()}
$('file').onchange=async e=>{
 let f=e.target.files[0];e.target.value=''
 if(!f)return
 let log=$(mode==='job'?'msg':'verdict')
 try{
    if(f.size>32000)throw Error('文件超过 32 KB')
    let data=plainTable(await f.text())
    if(mode==='job'){
       P.validate(data);v=data;paint();log.textContent='已读草稿。下拉清单可另换试单。'
    }else{
       let q=P.compare(v,result.rows,data)
       log.textContent=(q.met?'委托已办妥。':q.s.done?'交单了，但未按要求办妥。':'还在途中。')+'记录到 '+fmt(q.s.t)+'，'+q.history.length+' 步。'+(q.match?'完全复现 '+q.match:'与内置试走的逐步记录不同。')
    }
 }catch(err){log.textContent='未替换。'+err.message}
}
paint()
