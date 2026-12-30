const H=ReturnLight,R=LightRun,K=Kite,J=Journey,audio=WaterSound.live()
let run=H.blank(),b=H.summary(run),phase='cover',turn=null,anim=null,mode='canal',fx,frame,spots=[],clue=-1,elapsed=1.22,then=0,rendered=0,serial=0
const colors=['一','二','三'],simplify=()=>mode==='plan',quiet=()=>$('pause').checked,terrain=$('lake'),chart=$('map')
$('pause').checked=matchMedia('(prefers-reduced-motion: reduce)').matches
const mark=(s='')=>{$('alert').textContent=s}
const clamp=x=>Math.max(0,Math.min(1,x))
function tell(i){
 let c=b.c,v=c.nodes[i],pair=H.pivot(c,H.group(c,i)),k=H.bit(b.s,i)
 let pos=['上','中','下'][v[1]]+'排第 '+(v[0]+1)+' 列'
 return pos+(c.seals.includes(i)?' 红羽镜':' 镜')+(k?' 左上到右下':' 左下到右上')+(b.r.mask&1<<i?' 已照亮':'')+(pair.length>1?' 联动 '+(pair.find(x=>x!==i)+1)+' 号镜':'')
}
function targets(){
 let parent=$('targets')
 if(phase!=='play'||anim){parent.hidden=true;return}
 parent.hidden=false
 if(parent.childElementCount!==b.c.nodes.length){
   parent.replaceChildren()
   b.c.nodes.forEach((pos,i)=>{
      let n=document.createElement('button');n.dataset.node=i
      n.onclick=ev=>{if(ev.detail<2)pick(i)}
      n.onpointerenter=()=>siblings(i)
      n.onpointerleave=()=>siblings(-1)
      n.onfocus=()=>siblings(i)
      n.onblur=()=>siblings(-1)
      n.onkeydown=event=>{
         let dir=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(event.key)
         if(dir<0)return
         event.preventDefault()
         let dx=[1,0,-1,0][dir],dz=[0,1,0,-1][dir]
         let best=Infinity,id=i
         for(let [j,q] of b.c.nodes.entries()){
            let x=q[0]-pos[0],z=q[1]-pos[1],t=x*dx+z*dz,p=Math.abs(x*dz-z*dx)
            let cost=t+3*p+p/(t||1)
            if(t>.01&&cost<best){best=cost;id=j}
         }
         parent.children[id].focus()
      }
      parent.append(n)
   })
 }
 let width=visible().clientWidth,height=visible().clientHeight
 for(let [i,j] of [...parent.children].entries()){
   let [x,y,r]=spots[i],q=Math.max(32,Math.min(height*r*2,.97*Math.min(...spots.map(([u,v],n)=>n===i?1e6:Math.hypot((x-u)*width,(y-v)*height)))))
   Object.assign(j.style,{width:q+'px',height:q+'px',left:(x*100)+'%',top:(y*100)+'%'})
   let name=(i+1)+' 号　'+tell(i)
   if(j.title!==name){j.title=name;j.setAttribute('aria-label',name)}
   j.classList.toggle('spot',clue===H.group(b.c,i))
 }
}
function siblings(id){
 let k=id<0?-1:H.group(b.c,id)
 for(let [i,n] of [...$('targets').children].entries())n.classList.toggle('pair',id>=0&&i!==id&&k===H.group(b.c,i))
}
function message(){
 if(phase!=='play')return
 let s=b.r.reach?(b.bonus?'红羽镜也亮了，纸鹭随船。':'塔亮了。再找一条经过红羽镜的路？'):
 ['拨动水上的镜子，让光照进右边的灯塔。','铜杆两头一同转。照过红羽镜，能带回一只纸鹭。','镜子的两面都能反光。'][b.index]
 if(b.steps&&!b.r.reach&&b.index===0)s='光去了'+b.r.exit+'边。每拨一次，镜子转四分之一圈。'
 if(clue>=0){
   let j=H.pivot(b.c,clue)[0]
   s='试试'+['上','中','下'][b.c.nodes[j][1]]+'排第 '+(b.c.nodes[j][0]+1)+' 列的镜子。'+(b.r.reach?'这次想把红羽也捎上。':'')
 }
 $('line').textContent=s
 let route=b.r.hits.map(k=>k+1).join('、')
 $('detail').textContent='拨镜 '+b.steps+' 次　·　纸鹭 '+b.score+' 只'+(b.r.reach?'　·　灯塔已亮':b.r.hits.length?'　·　光向'+b.r.exit+'离开':'')
 $('line').setAttribute('aria-label',s+' 经过镜号 '+route+'。'+$('detail').textContent)
}
function screen(){
  let cover=phase==='cover',end=phase==='end',play=phase==='play'
  $('card').hidden=!cover&&!end;$('card').className=end?'end':''
  $('chop').hidden=end;$('keep').hidden=!end
  $('closing').hidden=true;$('skip').hidden=phase!=='motion'
  $('control').hidden=!play
  $('where').textContent=cover?'':end?'泊岸':colors[b.index]+'　'+b.c.name
  $('headline').textContent=cover?'照归':['灯到空埠','一鹭引路','双鹭还乡','三鹭同归'][b.score]
  $('subtitle').textContent=cover?'借一盏灯，护一程船。':'三处灯火，'+b.total+' 次拨镜。'+(b.score===3?'灯落在水里，翅膀收进了纸里。':'还有 '+(3-b.score)+' 只纸鹭等在红羽镜旁。')
  $('start').textContent=cover?'解缆　→':'再走一回　→'
  $('go').hidden=!b.r.reach;$('go').textContent=b.index===2?'归岸　→':'行船　→'
  $('undo').disabled=$('again').disabled=!b.steps
  $('hint').hidden=!!b.bonus
  $('plan').disabled=!fx||phase==='motion'
  $('gear').disabled=phase==='motion'
  $('plan').textContent=simplify()?'看实景':'看简图'
  terrain.hidden=simplify();chart.hidden=!simplify()
  message()
}
function visible(){return simplify()?chart:terrain}
function resize(){
 let el=visible(),q=$('cheap').checked?.74:Math.max(el.clientWidth<630?1.53:1,Math.min(1.7,window.devicePixelRatio||1))
 let max=$('cheap').checked?958:1830,w=Math.max(310,Math.round(Math.min(max,el.clientWidth*q))),h=Math.round(w*el.clientHeight/Math.max(1,el.clientWidth))
 if(el.width!==w||el.height!==h){el.width=w;el.height=h}
}
function render(update=true){
 let o={open:phase==='cover'?0:1,lite:$('cheap').checked}
 if(phase==='end')Object.assign(o,J.exit(1))
 if(anim)Object.assign(o,anim.opts)
 if(turn)Object.assign(o,J.swings(turn.prev,turn.k,turn.f))
 if(simplify()){
    spots=flatBoat(chart,b,phase)
 }else{
    try{
       frame=fx.draw(b,quiet()?1.22:elapsed,o)
       spots=b.c.nodes.map((a,i)=>{
          let p=R.project(frame.C,K.add(H.point(b.c,i),[0,1,0]),frame.aspect)
          return [p[0],p[1],.468*frame.C.q/p[2]]
       })
    }catch(e){fail(e);return}
 }
 if(update)targets()
}
function fail(e){
 fx=null;mode='plan';$('pause').checked=true;turn=null
 if(anim){anim=null;phase='play'}
 mark('已改用简图，进度保留。'+String(e.message).slice(0,109))
 screen();resize();render()
}
function refresh(){screen();resize();render()}
function move(type){
 if(phase==='motion')return
 if(quiet()||simplify())return done(type)
 let focus=document.activeElement?.matches(':focus-visible')
 phase='motion';turn=null;anim={type,start:performance.now(),duration:type==='launch'?1270:3290,focus,opts:type==='launch'?{open:0}:J.exit(0)}
 if(type==='cross')audio.emit('sail')
 refresh()
}
function done(type){
 let focus=anim?.focus??document.activeElement?.matches(':focus-visible')
 anim=null;turn=null
 if(type==='cross'&&b.index===H.bays.length-1)phase='end'
 else{
   if(type==='cross')run=H.act(run,'next')
   b=H.summary(run);phase='play'
 }
 clue=-1;refresh()
 if(focus)(phase==='play'?$('targets').firstElementChild:$('start')).focus({preventScroll:true})
}
function pick(i){
 if(phase!=='play'||!Number.isInteger(i)||!b.c.nodes[i])return
 const k=H.group(b.c,i)
 if(b.steps>=512){mark('本湾已拨了 512 次。退一步或重摆后再继续。');return}
 let old=b
 run=H.act(run,k);b=H.summary(run);clue=-1;mark()
 turn=simplify()||quiet()?null:{k,prev:old,f:0,start:performance.now()}
 audio.emit('mirror',spots[i][0]*2-1)
 const id=++serial
 if(b.r.reach)setTimeout(()=>{if(id===serial&&phase==='play'&&b.r.reach)audio.emit('lit',.65)},turn?280:0)
 refresh()
}
function tick(now){
 let diff=then?now-then:0;then=now
 if(!document.hidden&&!$('notebook').open){
    if(!quiet())elapsed+=Math.min(diff*.001,.12)
    if(anim){
       let p=clamp((now-anim.start)/anim.duration)
       if(p===1)done(anim.type)
       else{
          anim.opts=anim.type==='launch'?{open:K.ease(p,0,1)}:J.exit(p)
          render(false)
       }
    }else if(turn){
       turn.f=clamp((now-turn.start)/304)
       if(turn.f>=1)turn=null
       render(false)
    }else if(!quiet()&&!simplify()&&now-rendered>1000/27){
       rendered=now;render(false)
    }
 }
 requestAnimationFrame(tick)
}
$('start').onclick=()=>{run=H.blank();b=H.summary(run);clue=-1;mark();move('launch')}
$('skip').onclick=()=>{if(anim)done(anim.type)}
$('go').onclick=()=>{if(phase==='play'&&b.r.reach)move('cross')}
function edit(k){
 if(phase!=='play')return
 run=H.act(run,k);b=H.summary(run);clue=-1;turn=null;serial++;mark();refresh()
}
$('undo').onclick=()=>edit('undo')
$('again').onclick=()=>edit('reset')
$('hint').onclick=()=>{
 if(phase!=='play'||b.bonus)return
 let s=H.table(b.c,b.s)
 clue=(b.r.reach?s.plus:s.best).path[0]??-1
 mark();render();message()
}
$('plan').onclick=()=>{if(!fx||phase==='motion')return;turn=null;mode=simplify()?'canal':'plan';refresh()}
$('sound').onclick=async()=>{
 try{
   if(audio.enabled)audio.stop()
   else await audio.start()
   $('sound').textContent=audio.enabled?'静音':'听水'
 }catch(e){mark('浏览器未能开启环境音。')}
}
$('pause').onchange=$('cheap').onchange=()=>{turn=null;refresh()}
$('gear').onclick=()=>{
 if(phase==='motion')return
 if(turn){turn=null;render()}
 $('journal').replaceChildren()
 for(let i=0;i<3;i++){
   let q=b.rows[i],p=document.createElement('p')
   for(let s of [colors[i]+'　'+H.bays[i].name,!q?'未到':(!q.r.reach?'灯未点亮':q.bonus?'点灯，带鹭':'塔已亮')+'　'+q.steps+' 次']){
     let span=document.createElement('span');span.textContent=s;p.append(span)
   }
   $('journal').append(p)
 }
 $('tech').textContent=simplify()?'简图与实景共用镜向和光路。':'画面 '+terrain.width+' × '+terrain.height+'　水面倒影 '+frame.stats.reflections.join(' × ')
 $('notebook').showModal()
}
$('close').onclick=()=>$('notebook').close()
$('shot').onclick=()=>keepShot(visible(),'照归-'+b.c.name)
$('home').onclick=()=>{$('notebook').close();run=H.blank();b=H.summary(run);phase='cover';turn=null;clue=-1;mark();refresh()}
$('save').onclick=$('keep').onclick=()=>offer('照归-航记.json',run)
$('read').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 let f=e.target.files[0];e.target.value=''
 if(!f)return
 try{
    H.ok(f.size<=32000,'文件过大')
    let z=H.read(plainTable(await f.text(),32000))
    $('notebook').close();run=z;b=H.summary(run);phase='play';clue=-1;turn=null;mark();refresh()
 }catch(err){$('tech').textContent='未读入。'+String(err.message).slice(0,96)}
}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||$('notebook').open)return
 let id={m:'plan',z:'undo',h:'hint'}[e.key.toLowerCase()]
 if(id&&phase==='play'&&$('short').checked){e.preventDefault();$(id).click()}
 if(e.key==='Escape'&&anim)done(anim.type)
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&audio.enabled){audio.stop();$('sound').textContent='听水'}})
terrain.addEventListener('webglcontextlost',ev=>{ev.preventDefault();fail(Error('图形上下文已断开'))})
window.addEventListener('resize',refresh)
try{fx=LitCanal(terrain);refresh()}catch(e){fail(e)}
requestAnimationFrame(tick)
