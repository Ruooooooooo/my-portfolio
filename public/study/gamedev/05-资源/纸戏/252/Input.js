function download(value,name,mime='application/json'){
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([typeof value==='string'?value:JSON.stringify(value,null,1)],{type:mime+';charset=utf-8'}))
 a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),3000)
}
function el(tag,attrs={},t){
 let v=document.createElement(tag)
 for(let k of Object.keys(attrs))v.setAttribute(k,attrs[k])
 if(t!==undefined)v.textContent=t
 return v
}
const $=id=>document.getElementById(id),S=PullShow,A=TidePrint
function tile(kind,w=136,h=94){
 let v=el('canvas',{width:w*2,height:h*2,'aria-hidden':'true'})
 A.icon(v,kind)
 return v
}
function playPull(show,done=()=>{},ms=1460){
 let f=0,finish=0
 const stop=(end=false)=>{cancelAnimationFrame(f);f=0;if(end)done()}
 function play(a,b){
    stop()
    let start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:ms*Math.abs(b-a)
    function tick(v){
       let p=duration?Math.min(1,Math.max(0,(v-start)/duration)):1
       show(a+(b-a)*(.5-.5*Math.cos(p*Math.PI)))
       if(p<1)f=requestAnimationFrame(tick)
       else stop(true)
    }
    f=requestAnimationFrame(tick)
 }
 return {stop,play,playing:()=>!!f}
}

const E=PaperDesk,F=CatchPaper,dock=$('surface'),c=dock.getContext('2d'),frame=el('canvas',{width:1620,height:936})
let hist=E.history(E.handoff(),[2]),t=0,v=null,drag=null,knobs=[],multi=false,pan=false,space=false,stamp=0,ratio=1,live=false
const ui={x:'横向 X',y:'纵向 Y',s:'比例 %',r:'初角 °',spin:'转角 °',h:'抛高'}
const num={x:[0,1080],y:[0,624],s:[20,180],r:[-180,180],spin:[-360,360],h:[-260,260]}
const viewEdit=()=>!live&&(t===0||t===1)
const nameOf=p=>S.names[p.kind]+' '+String(p.id).padStart(2,'0')
const msg=m=>$('status').textContent=m
const link=()=>$('both').checked?2:t
function help(){
 if(!viewEdit())return '预览到 '+Math.round(t*100)+'%。选起点或落点，继续摆。'
 if(space||pan)return '拖动平移画布。点缩放百分数复位。'
 let {s,ids}=hist.show,p=E.find(s,ids.at(-1))
 if(!p)return '在画面或台上名册中选纸件。想同时移动几张，打开多选。'
 let w=E.end(p,t)
 return (link()===2?'两端同移':t?'只移落点':'只移起点')+'　'+nameOf(p)+'　('+w.x+', '+w.y+')　圆把手旋转，方把手缩放。'
}
function fit(reset=false){
 let r=dock.getBoundingClientRect()
 if(!r.width||!r.height)return
 let width=r.width,height=r.height
 ratio=Math.min(window.devicePixelRatio||1,2,3600/width)
 dock.width=Math.round(width*ratio);dock.height=Math.round(height*ratio)
 let z=!reset&&v?v.z:1
 v=E.view(width,height,z)
 paint()
}
function paint(guides={}){
 if(!v)return
 const {s,ids}=hist.show,open=viewEdit()
 $('fit').textContent=Math.round(v.z*100)+'%'
 c.setTransform(ratio,0,0,ratio,0,0)
 c.fillStyle='#203443';c.fillRect(0,0,v.w,v.h)
 c.fillStyle='#7993a18a'
 for(let x=v.w/2%17;x<v.w;x+=17)for(let y=v.h/2%17;y<v.h;y+=17)c.fillRect(x,y,1.3,1.3)
 const poses=A.postcard(frame,s,t)
 c.drawImage(frame,v.x,v.y,E.W*v.k,E.H*v.k)
 knobs=[]
 if(!open){let z=poses.find(a=>a.id===ids.at(-1));$('preview').textContent=z?'此刻支点 ('+Number(z.x.toFixed(1))+', '+Number(z.y.toFixed(1))+')，朝向 '+Number(z.r.toFixed(1))+'°。选起点或落点继续改。':'';return}
 const {path,disk,line,rect}=A.tool(c),small=innerWidth<820
 const pt=(x,y)=>E.toScreen(v,x,y)
 const outline='#172f42',light='#fff7d4',shade='#ff4426',fine='#dcffde'
 let main=E.find(s,ids.at(-1))
 if(main){
   if(main.dx||main.dy||main.h){
     c.save()
     let edge=F.corners(S.pose(main,t)).slice(0,4).map(p=>pt(...p))
     c.beginPath();c.rect(0,0,v.w,v.h)
     edge.forEach((p,k)=>k?c.lineTo(...p):c.moveTo(...p))
     c.closePath();c.clip('evenodd')
     c.beginPath()
     for(let j=0;j<=64;j++){
       let q=S.pose(main,j/64)
       let p=pt(q.x,q.y)
       j?c.lineTo(...p):c.moveTo(...p)
     }
     c.strokeStyle=outline;c.lineWidth=3;c.stroke()
     c.setLineDash([5,5]);c.strokeStyle=light;c.lineWidth=2.4;c.stroke();c.setLineDash([])
     let other=E.end(main,1-t),endXY=pt(other.x,other.y),handle=F.corners(S.pose(main,t))[4],hx=pt(...handle),angle=S.pose(main,t).r*Math.PI/180;if(Math.hypot(endXY[0]-hx[0]-Math.sin(angle)*26,endXY[1]-hx[1]+Math.cos(angle)*26)>15)disk(...endXY,4.5,shade,light,1.5);c.restore()
   }
   for(let id of ids){
     let z=poses.find(z=>z.id===id),primary=id===main.id
     let pts=F.corners(z).map(p=>pt(...p)),[cx,cy]=pt(z.x,z.y)
     let border=new Path2D()
     pts.slice(0,4).forEach(([x,y],j)=>j===0?border.moveTo(x,y):border.lineTo(x,y))
     border.closePath();c.strokeStyle=outline;c.lineWidth=3;c.stroke(border)
     c.strokeStyle=primary?light:fine;c.lineWidth=1.65;c.stroke(border)
     disk(cx,cy,4,outline,light,1.6)
     if(primary){
       let [X,Y]=pts[4],a=z.r*Math.PI/180,x=X+Math.sin(a)*26,y=Y-Math.cos(a)*26
       line(X,Y,x,y,outline,3);line(X,Y,x,y,light,1.5)
       disk(x,y,small?8:7,shade,light,2.5)
       let [u,l]=pts[2],r=small?8:7
       rect(u-r,l-r,r*2,r*2,outline,light)
       knobs=[{x,y,mode:'rotate'},{x:u,y:l,mode:'scale'}]
     }
   }
 }
 if(guides.x){let x=pt(guides.x.v,0)[0];line(x,0,x,v.h,'#ff3852',1.5)}
 if(guides.y){let y=pt(0,guides.y.v)[1];line(0,y,v.w,y,'#ff3852',1.5)}
}
function fields(){
 let {s,ids}=hist.show,p=E.find(s,ids.at(-1)),editable=viewEdit()
 $('inspect').hidden=!p
 $('fields').disabled=!editable;$('fields').hidden=!editable
 $('preview').hidden=editable
 $('where').textContent=t===1?'落点':t===0?'起点':'试拉中'
 $('pick').textContent=p?ids.length>1?'已选 '+ids.length+' 张':nameOf(p):'未选纸件'
 if(p){
   let a=E.end(p,+(t===1))
   for(let k in num)if(document.activeElement!==$('n'+k))$('n'+k).value=k==='x'||k==='y'?a[k]:p[k]
   $('jet').hidden=p.kind>2;$('drive').checked=!!p.drive
 }
 for(let k of ['top','bottom','dup','remove'])$(k).disabled=!editable||!ids.length
 $('dup').disabled=$('dup').disabled||s.parts.length+ids.length>E.cap
}
function lists(){
 let {s,ids}=hist.show
 $('layers').replaceChildren()
 $('total').textContent=s.parts.length+' / '+E.cap
 $('sun').selectedIndex=s.sun
 let active=0
 for(let p of s.parts.slice().reverse()){
   let b=el('button',{'aria-pressed':String(ids.includes(p.id)),'data-layer':p.id,'aria-label':nameOf(p)})
   b.append(el('span',{},String(p.id).padStart(2,'0')),tile(p.kind,80,56),el('b',{},S.names[p.kind]))
   b.onclick=e=>{if(!drag){select(p.id,e.shiftKey||multi);refresh();$('layers').querySelector('[data-layer="'+p.id+'"]')?.focus({preventScroll:true})}}
   $('layers').append(b)
   if(ids.at(-1)===p.id)active=b
 }
 if(active){
   let p=$('layers'),b=active.getBoundingClientRect(),r=p.getBoundingClientRect()
   if(b.top<r.top||b.bottom>r.bottom)p.scrollTop+=b.top-r.top
 }
 if(!s.parts.length)$('layers').append(el('p',{},'从纸件栏加一张。'))
}
function controls(){
 const open=viewEdit()
 $('time').value=Math.round(t*100)
 $('start').setAttribute('aria-pressed',String(!t&&!live))
 $('finish').setAttribute('aria-pressed',String(t===1&&!live))
 $('mul').setAttribute('aria-pressed',String(multi))
 $('pan').setAttribute('aria-pressed',String(pan))
 $('play').textContent=live?'暂停':'试拉'
 $('undo').disabled=!hist.counts[0];$('redo').disabled=!hist.counts[1]
 for(let b of $('source').children)b.disabled=!open||hist.show.s.parts.length>=E.cap
 $('sun').disabled=!open
 dock.style.cursor=space||pan?'grab':open?'default':'pointer'
}
function refresh(info=''){
 fields();lists();controls();paint();msg(info||help())
}
function select(id,change){
 let old=hist.now.ids
 hist.select(!id?[]:change?old.includes(id)?old.filter(k=>k!==id):[...old,id]:[id])
}
function commit(s,ids=hist.now.ids,info=''){
 if(drag)return
 hist.commit(s,ids);refresh(info)
}
const player=playPull(time=>{t=time;controls();paint();msg(help())},()=>{live=false;refresh()},1790)
function stop(){player.stop();live=false}
function seek(at){
 if(drag)return
 stop();t=at;refresh()
}
function trial(){
 if(drag)return
 if(live){stop();refresh();return}
 live=true;refresh();player.play(t,t>=.999?0:1)
}


function point(e){
 let r=dock.getBoundingClientRect()
 return [e.clientX-r.left,e.clientY-r.top]
}
const knob=(x,y)=>knobs.find(k=>Math.hypot(k.x-x,k.y-y)<(innerWidth<820?19:13))
function start(e){
 if(drag||!e.isPrimary||e.button>1)return
 dock.parentElement.focus({preventScroll:true})
 let [x,y]=point(e),[X,Y]=E.toLocal(v,x,y),mode='move',toggle=0
 if(pan||space||e.button===1)mode='pan'
 else if(!viewEdit()){trial();return}
 else {
   let k=knob(x,y)
   if(k)mode=k.mode
   else{
      let a=F.pick(hist.now.s,t,X,Y),last=hist.now.ids.at(-1)
      let id=e.altKey?a[(a.indexOf(last)+1)%a.length]:a[0]
      if(!id){if(!multi&&!e.shiftKey)select(0);refresh();return}
      if(multi||e.shiftKey){if(hist.now.ids.includes(id))toggle=id;else select(id,true)}
      else if(!hist.now.ids.includes(id)||e.altKey)select(id)
      else hist.select([...hist.now.ids.filter(n=>n!==id),id])
   }
 }
 let {s,ids}=hist.now,p=E.find(s,ids.at(-1)),a=p?E.end(p,t):{x:0,y:0}
 drag={s,ids,p,toggle,id:e.pointerId,x,y,X,Y,a,v,mode,sel:link(),snap:$('snap').checked,moved:false}
 dock.setPointerCapture(e.pointerId)
 e.preventDefault()
 refresh()
}
function motion(e){
 let [x,y]=point(e)
 const h=drag
 if(!h){
   if(!viewEdit()||space||pan)return
   dock.style.cursor=knob(x,y)?'crosshair':F.pick(hist.now.s,t,...E.toLocal(v,x,y)).length?'move':'default'
   return
 }
 if(h.id!==e.pointerId)return
 if(!h.moved&&Math.hypot(x-h.x,y-h.y)<2.5)return
 h.moved=true
 if(h.mode==='pan'){
    v=E.view(h.v.w,h.v.h,h.v.z,h.v.px+x-h.x,h.v.py+y-h.y)
    paint();return
 }
 let [X,Y]=E.toLocal(h.v,x,y),s=h.s,g={},p=h.p,a=h.a,snap=h.snap&&!e.altKey
 if(h.mode==='move'){
    const result=E.move(s,h.ids,h.sel,X-h.X,Y-h.Y,{snap,align:true,tol:Math.min(24,6/h.v.k),end:!!t})
    s=result.s;g=result.guide
 }else if(h.mode==='scale'){
    let r=Math.hypot(X-a.x,Y-a.y)/Math.max(.001,Math.hypot(h.X-a.x,h.Y-a.y))
    let val=E.clamp(p.s*r,20,180)
    s=E.adjust(s,h.ids,'s',snap?Math.round(val/5)*5:val)
 }else{
    let delta=Math.atan2(Y-a.y,X-a.x)-Math.atan2(h.Y-a.y,h.X-a.x)
    let val=p.r+delta*180/Math.PI
    s=E.adjust(s,h.ids,'r',snap?Math.round(val/15)*15:val)
 }
 hist.preview(s,h.ids);fields();paint(g);msg(help()+(Object.keys(g).length?'　已对齐':''))
}
function finish(e,accept=false){
 if(!drag||e&&drag.id!==e.pointerId)return
 const h=drag
 if(accept)motion(e)
 drag=null
 if(h.mode==='pan'){if(!accept)v=h.v}
 else if(accept){hist.accept();if(h.toggle&&!h.moved)select(h.toggle,true)}
 else hist.cancel()
 if(dock.hasPointerCapture(h.id))dock.releasePointerCapture(h.id)
 refresh(!accept?'已取消这次拖动。':'')
}
dock.onpointerdown=start
dock.onpointermove=motion
dock.onpointerup=e=>finish(e,true)
dock.onpointercancel=dock.onlostpointercapture=e=>finish(e)
dock.onwheel=e=>{
 if(e.ctrlKey||e.metaKey||drag)return
 e.preventDefault()
 v=E.zoom(v,v.z*Math.exp(-.0016*E.clamp(e.deltaY,-240,240)),...point(e));paint()
}
$('out').onclick=()=>{if(!drag){v=E.zoom(v,v.z/1.25,v.w/2,v.h/2);paint()}}
$('in').onclick=()=>{if(!drag){v=E.zoom(v,v.z*1.25,v.w/2,v.h/2);paint()}}
$('fit').onclick=()=>{if(!drag)fit(true)}
$('pan').onclick=()=>{pan=!pan;if(pan)multi=false;refresh()}
$('mul').onclick=()=>{multi=!multi;if(multi)pan=false;refresh()}
$('start').onclick=()=>seek(0)
$('finish').onclick=()=>seek(1)
$('time').oninput=e=>seek(+e.target.value/100)
$('play').onclick=trial
$('both').onchange=()=>msg(help())
function toggleUndo(dir){
 if(drag){finish();return}
 stop();if(t>0&&t<1)t=0
 if(dir)hist.redo();else hist.undo()
 refresh()
}
$('redo').onclick=()=>toggleUndo(true)
$('undo').onclick=()=>toggleUndo(false)
for(let key of ['top','bottom'])$(key).onclick=()=>{
 let {s,ids}=hist.now;commit(E.reorder(s,ids,key==='top'))
}
$('remove').onclick=()=>{
 let {s,ids}=hist.now;commit({...s,parts:s.parts.filter(p=>!ids.includes(p.id))},[])
}
$('dup').onclick=()=>{
 let {s,ids}=E.duplicate(hist.now.s,hist.now.ids);commit(s,ids)
}
$('sun').onchange=e=>commit({...hist.now.s,sun:e.target.selectedIndex})
$('drive').onchange=e=>commit(E.adjust(hist.now.s,hist.now.ids,'drive',+e.target.checked))
for(let [k,label] of Object.entries(ui)){
 let line=el('label',{},label),[lo,hi]=num[k],a=el('input',{id:'n'+k,type:'number',min:lo,max:hi,step:1,'aria-label':label})
 line.append(a);$('numbers').append(line)
 a.onkeydown=e=>{
   if(e.key==='Enter'){e.preventDefault();a.blur()}
   if(e.key==='Escape'){e.preventDefault();a.value=a.dataset.prev;a.blur()}
 }
 a.onfocus=()=>{a.dataset.prev=a.value;a.select()}
 a.onchange=()=>{
    const {s,ids}=hist.now,p=E.find(s,ids.at(-1)),n=a.valueAsNumber
    if(!viewEdit()||!p)return
    let q=s,m=''
    if(!S.between(n,lo,hi))m='请输入 '+lo+' 至 '+hi+' 的整数。'
    else if(k==='x'||k==='y'){
       let at=E.end(p,t)[k]
       q=E.move(s,ids,link(),k==='x'?n-at:0,k==='y'?n-at:0).s
       if(E.end(E.find(q,p.id),t)[k]!==n)m='同移的支点到了边缘，已停在能走到的位置。'
    }else q=E.adjust(s,ids,k,n)
    let z=E.find(q,p.id)
    a.value=k==='x'||k==='y'?E.end(z,t)[k]:z[k]
    commit(q,ids,m)
 }
}
for(let [kind,name] of S.names.entries()){
 let b=el('button',{'data-piece':kind,'aria-label':'加入'+name})
 b.append(tile(kind,106,88),el('span',{},name));b.onclick=()=>{
    if(!viewEdit())return
    let {s,ids}=E.add(hist.now.s,kind);commit(s,ids)
 }
 $('source').append(b)
}
document.addEventListener('keydown',e=>{
 if($('sheet').open||e.target.closest('input,select'))return
 if(e.key==='Escape'){finish();return}
 if(e.code==='Space'&&!e.target.closest('button')){space=true;controls();e.preventDefault();return}
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
   e.preventDefault();toggleUndo(e.key.toLowerCase()==='y'||e.shiftKey);return
 }
 if(drag||!hist.now.ids.length||!viewEdit())return
 const key=e.key
 if(key==='Delete'||key==='Backspace'){e.preventDefault();$('remove').click();return}
 if(e.ctrlKey&&key.toLowerCase()==='d'){e.preventDefault();if(!$('dup').disabled)$('dup').click();return}
 const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[key]
 if(dir){e.preventDefault();let k=e.shiftKey?12:1;commit(E.move(hist.now.s,hist.now.ids,link(),dir[0]*k,dir[1]*k).s)}
})
window.addEventListener('keyup',e=>{if(e.code==='Space'){space=false;controls()}})
window.addEventListener('blur',()=>{space=false;finish();controls()})
new ResizeObserver(()=>{if(drag)finish();fit()}).observe(dock)


function replace(v){
 stop();if(drag)finish()
 let s=E.read(v)
 t=0;pan=false;multi=false
 commit(s,s.parts.length?[s.parts.at(-1).id]:[],'已换底稿。想拿回刚才的摆法，点撤回。')
 fit(true)
}
function dialog(name,b){
 if(drag)return
 stop();refresh()
 $('dialogTitle').textContent=name
 $('examples').hidden=!b;$('manual').hidden=b
 $('sheet').showModal()
}
$('hide').onclick=()=>$('sheet').close()
$('cards').onclick=()=>dialog('选一张底稿',true)
$('help').onclick=()=>dialog('摆台尺的用法',false)
for(let [name,template] of [['等船',E.handoff()],['接到了',E.handoff(true)],['原作',E.ticket()],['空舞台',E.fresh()]]){
 let b=el('button'),a=el('canvas',{width:504,height:292})
 A.postcard(a,template,name==='接到了'?.55:0)
 b.append(a,el('span',{},name));b.onclick=()=>{replace(template);$('sheet').close()}
 $('examples').append(b)
}
$('save').onclick=()=>{if(!drag){download(hist.now.s,'摆台-'+hist.now.s.parts.length+'张.json');msg('舞台已交给浏览器保存。')}} 
$('load').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 let f=e.target.files[0];e.target.value=''
 if(!f)return
 let id=++stamp
 try{
    if(f.size>14000)throw Error('稿件大于 14 KB。')
    let q=E.read(plainTable(await f.text(),14000))
    if(stamp===id)replace(q)
 }catch(error){msg('未改当前舞台。'+error.message)}
}
fit();refresh()
