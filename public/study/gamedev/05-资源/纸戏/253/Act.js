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

const CatchPaper=(()=>{
 const A=TidePrint,E=PaperDesk,cut=A.bb
 const hit=new Map()
 function contains(z,t,x,y){
    const [u,v]=E.unrotate(z,x,y),[x0,y0,w,h]=cut[z.kind]
    if(u<x0||u>=x0+w||v<y0||v>=y0+h)return false
    let key=z.kind+':'+t
    if(!hit.has(key)){
       if(hit.size>=20)hit.delete(hit.keys().next().value)
       let box=document.createElement('canvas');box.width=w;box.height=h
       let c=box.getContext('2d',{willReadFrequently:true})
       c.translate(-x0,-y0);A.piece(c,z.kind,t)
       hit.set(key,c.getImageData(0,0,w,h).data)
    }
    let b=hit.get(key)
    return b[(Math.floor(u-x0)+w*Math.floor(v-y0))*4+3]>48
 }
 function pick(s,t,x,y){
    if(x<0||x>E.W||y<0||y>E.H)return []
    return s.parts.filter(p=>contains(E.S.pose(p,t),t,x,y)).map(p=>p.id).reverse()
 }
 function corners(z){
   let [x,y,w,h]=cut[z.kind],a=z.r*Math.PI/180,k=z.s/100
   return [[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x+w*.5,y]].map(([u,v])=>[z.x+k*(u*Math.cos(a)-v*Math.sin(a)),z.y+k*(u*Math.sin(a)+v*Math.cos(a))])
 }
 return {contains,pick,corners}
})()

const PortSignal=(()=>{
 const A=TidePrint,W=PaperWire
 function shine(c,kind,flight=1){
   let {path,save,disk,rect,star,line}=A.tool(c)
   if(kind.lamp){
      let x=959,y=309
      let a=c.createLinearGradient(x,y,x-572,128);a.addColorStop(0,'#fff5beef');a.addColorStop(1,'#fffeda02')
      path('M947 301 L326 39 L301 208 L946 319Z',a)
      let f=c.createRadialGradient(x,y,1,x,y,81);f.addColorStop(0,'#fff099');f.addColorStop(1,'#ffd34700')
      disk(x,y,83,f);star(x,y,40,'#fffbd3')
      disk(x,y,13,'#ffffff')
   }
   if(kind.bloom){
      let r=A.rnd(9550)
      for(let [x,y,k,offset] of [[652,137,115,.03],[400,106,84,.18],[746,224,60,.35],[102,100,80,.04]]){
         let tick=Math.max(0,(flight-offset)/(1-offset)),t=Math.min(1,tick)
         if(!t)continue
         if(t<.34){line(x,y+300-t*900,x,y+323-t*900,'#fff1a8',3.5);continue}
         let b=(t-.34)/.66,reach=1-(1-b)**2
         let count=50
         disk(x,y,k*(1-reach)*.27,'#ffe275')
         for(let i=0;i<count;i++){
            let a=i*2*Math.PI/count,o=Math.cos(a),p=Math.sin(a)
            let c1=['#fff2c1','#ffc34f','#eb553a','#cbefe8','#fffbcf'][i%5]
            let distance=k*(.72+r()*.36),v=reach*distance,y0=y+28*b*b
            let dx=x+o*v,dy=y0+p*v,prev=v*(.54+r()*.36)
            if(i%2===0)line(dx,dy,x+o*prev,y0+p*prev-8*b*b,c1,i%3?2.7:1.6)
            else star(dx,dy,i%3?3:6,c1)
            disk(x+o*v*.39,y0+p*v*.39,2.7,c1)
            if(i%11===0)star(x+o*v*1.2,y0+p*v*1.2,7,'#fffacc')
         }
      }
   }
 }
 function show(canvas,q,s,u=s.pos,f=1){
    return A.postcard(canvas,q.stage,u/100,{sun:s.night?2:q.stage.sun===2?0:q.stage.sun,fx:c=>shine(c,s,f)})
 }
 return {show}
})()

const G=PaperWire,glow=PortSignal,focus=CatchPaper
const stageSignal=(q,notice=()=>{})=>{
   q=G.read(q)
   let s=G.start(q),moves=[],run=null,raf=0,print=0,lock=false,last=null
   const apply=()=>glow.show($('screen'),q,s)
   function cancel(){cancelAnimationFrame(raf);raf=0;print++;lock=false}
   function light(){
      let start=performance.now()
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){apply();return}
      const tick=now=>{
         let f=Math.max(0,Math.min(1,(now-start)/1350))
         glow.show($('screen'),q,s,s.pos,f)
         if(f<1)raf=requestAnimationFrame(tick)
         else raf=0
      }
      raf=requestAnimationFrame(tick)
   }
   function paint(boom=false){
      $('slider').value=s.pos
      $('position').textContent=s.pos+'%'
      $('goal').textContent=(G.goal(q,s)?'已达成　':'目标　')+G.goals[q.goal]
      $('goal').dataset.done=+G.goal(q,s)
      $('notes').textContent=(s.stub?'有船票':'无船票')+'　·　'+(s.lamp?'灯亮':'灯暗')+'　·　'+(s.bloom?'有烟花':'无烟花')
      $('buttons').replaceChildren()
      let ids=[...new Set(q.rules.filter(a=>a.when==='tap').map(a=>a.a))]
      for(let id of ids){
         let b=el('button',{'data-tap':id},'点 '+G.tag(q.stage,id))
         b.onclick=()=>act(G.tap(id))
         $('buttons').append(b)
      }
      $('history').textContent=moves.length?moves.map(t=>G.label(q,t)).join('　/　'):''
      $('stepback').disabled=!moves.length
      $('zero').disabled=s.pos===0;$('all').disabled=s.pos===100
      $('say').textContent=last?last.err?last.err+' 已撤销整步。':last.log.length?last.log.map(a=>'#'+a.id+' '+a.status).join('　'):'没有触发接线。':'点台上纸件或下方同名按钮。拖动先预览，松手触发。'
      if(boom)light();else apply()
      notice(q,s,last,moves.slice())
   }
   function act(m){
     if(lock)return
     if(moves.length>=128){cancel();paint();$('say').textContent='走完 128 步。请撤一步或重排。';return}
     cancel()
     if(m.type==='set'&&s.pos===m.n){paint();return}
     last=G.step(q,s,m)
     if(!last.err){moves.push(m);s=last.s}
     paint(last.log.some(v=>v.status==='执行'&&v.slot==='bloom'&&v.value))
   }
   function reset(replace=q,info=''){
      cancel();q=G.read(replace)
      s=G.start(q);moves=[];last=null;paint()
      if(info)$('say').textContent=info
   }
   function skim(t){
     cancel()
     glow.show($('screen'),q,s,t)
     $('slider').value=t;$('position').textContent=t+'%'
   }
   function pull(t){
      if(s.pos===t||lock)return
      if(matchMedia('(prefers-reduced-motion: reduce)').matches){act(G.set(t));return}
      cancel();let at=performance.now(),from=s.pos
      const drive=now=>{
        let k=Math.max(0,Math.min(1,(now-at)/(11*Math.abs(t-from))))
        let f=.5-.5*Math.cos(k*Math.PI),v=Math.round(from+(t-from)*f)
        $('slider').value=v;$('position').textContent=v+'%'
        glow.show($('screen'),q,s,v)
        if(k<1)raf=requestAnimationFrame(drive)
        else {lock=false;act(G.set(t))}
      }
      lock=true;raf=requestAnimationFrame(drive)
   }
   $('screen').onclick=e=>{
      if(lock)return
      const r=e.target.getBoundingClientRect(),x=(e.clientX-r.left)*1080/r.width,y=(e.clientY-r.top)*624/r.height
      let a=focus.pick(q.stage,s.pos/100,x,y)
      let id=a[0]
      if(!id){$('say').textContent='这儿是背景。';return}
      act(G.tap(id))
   }
   $('zero').onclick=()=>pull(0)
   $('all').onclick=()=>pull(100)
   $('stepback').onclick=()=>{
      cancel();moves.pop();s=G.replay(q,moves).s;last=null;paint()
      $('say').textContent='已退一步。'
   }
   $('restart').onclick=()=>reset()
   $('slider').oninput=e=>skim(+e.target.value)
   $('slider').onchange=e=>act(G.set(+e.target.value))
   $('slider').onpointercancel=()=>{cancel();paint()}
   $('slider').onkeydown=e=>{if(e.key==='Escape'){cancel();paint()}}
   return {reset,paint,act,pull,cancel,get q(){return q},get s(){return s},get last(){return last},get moves(){return moves.slice()},get locked(){return lock}}
}

let q=G.demo(),past=[],draft=null,stamp=0
const two=i=>String(i).padStart(2,'0')
function showCircuit(game,s,last,moves){
 $('lines').replaceChildren()
 for(let [n,r] of game.rules.entries()){
   let found=last?.log.find(v=>v.id===r.id)
   let line=el('div',{class:'cable','data-state':found?found.status==='执行'?'run':'fail':'idle'})
   let row=el('div',{class:'beam'})
   row.append(el('b',{},two(r.id)))
   for(let [k,word] of [G.describe(game,r),G.tests[r.test],G.labels[r.doit]].entries()){
      let b=el('button',{'data-rule':r.id,'data-index':k,'aria-label':'更改 '+r.id+' 号 '+word},word)
      b.onclick=()=>edit(r,k)
      row.append(b)
   }
   let count=r.cap?'已用 '+s.uses[n]+' / '+r.cap+' 次':'不限次'
   line.append(row,el('small',{},(found?found.status+'　·　':'')+count))
   $('lines').append(line)
 }
 if(!game.rules.length)$('lines').append(el('p',{},'给舞台续上第一行。'))
 $('undo').disabled=!past.length;$('add').disabled=q.rules.length>=9
 $('want').value=q.goal
 let area=$('trace');area.replaceChildren()
 if(!moves.length&&!last)area.append(el('p',{},'每一次操作先读当时的状态，各条线决定好动作，最后一起写回。'))
 let z=G.replay(q,moves),prev=last?.err?s:z.log.at(-1)?.before
 if(prev){
    area.append(el('p',{},'本次读到　'+[prev.stub?'有票':'没票',prev.lamp?'灯亮':'灯暗',prev.bloom?'烟花已放':'还没有烟花',prev.night?'夜间':'白天'].join('　')))
    for(let row of last?.log||z.log.at(-1)?.log||[]){
       let m=row.point
       area.append(el('p',{},'#'+row.id+' '+row.status+(m?'。船上坐标 x '+m.x.toFixed(1)+'，脚底相对船顶 '+m.gap.toFixed(1)+'。':'。')+'条件为“'+G.tests[row.cond]+'”。'))
    }
    if(last?.err)area.append(el('p',{},last.err))
 }
}
const game=stageSignal(q,showCircuit)
function loadNext(next,msg='',keep=true){
 let z=G.read(next)
 if(keep&&JSON.stringify(q)!==JSON.stringify(z)){past.push(q);if(past.length>60)past.shift()}
 q=z;draft=null;$('edit').hidden=true
 game.reset(q);$('notice').textContent=msg||'点任一接线块修改。每次操作先读旧状态，最后一起生效。'
}
function fill(id,ls,v){
 let area=$(id);area.replaceChildren()
 for(let [k,label] of ls)area.append(new Option(label,k))
 if(v!==undefined)area.value=String(v)
 if(area.options.length&&area.selectedIndex<0)area.selectedIndex=0
}
const seq=a=>a.map((v,i)=>[i,v])
fill('want',seq(G.goals))
function actor(){
 const w=$('event').value
 let list=k=>q.stage.parts.filter(t=>k===-1||t.kind===k).map(p=>[p.id,G.tag(q.stage,p.id)])
 $('aSlot').hidden=w!=='tap'&&w!=='land'
 $('bSlot').hidden=w!=='land'
 $('mark').hidden=w!=='cross'
 $('edge').disabled=w!=='cross'
 $('aLabel').textContent=w==='land'?'乘客':'纸件'
 fill('actor',list(w==='land'?3:-1),draft?.a);fill('boat',list(1),draft?.b)
}
function edit(r=null,which=0){
 draft=r
 fill('event',Object.entries(G.names),r?.when||'cross')
 fill('test',seq(G.tests),r?.test??0);fill('effect',seq(G.labels),r?.doit??5)
 fill('cap',seq(['不限','一次','两次','三次']),r?.cap??1)
 $('edge').value=r?.when==='cross'?r.a:60;actor()
 $('remove').hidden=!r
 $('choose').textContent=r?'改 '+two(r.id)+' 号接线':'接一条新线'
 $('edit').hidden=false
 $(['event','test','effect'][which]).focus({preventScroll:true})
 $('edit').scrollIntoView({block:'nearest'})
}
$('event').onchange=actor
$('add').onclick=()=>edit()
$('dismiss').onclick=()=>{draft=null;$('edit').hidden=true}
$('remove').onclick=()=>{if(draft)loadNext({...q,rules:q.rules.filter(v=>v.id!==draft.id)})}
$('edit').onsubmit=e=>{
 e.preventDefault()
 try{
   let w=$('event').value,id=draft?.id
   if(!id){id=1;while(q.rules.some(t=>t.id===id))id++}
   const a=w==='cross'?+$('edge').value:w==='return'?0:+$('actor').value
   const b=w==='land'?+$('boat').value:0
   let r=G.rule(id,w,a,b,+$('test').value,+$('effect').value,+$('cap').value)
   let rules=draft?q.rules.map(t=>t.id===id?r:t):q.rules.concat(r)
   loadNext({...q,rules},'已接好 '+two(id)+' 号。请重新试拉。')
 }catch(error){$('notice').textContent=error.message;$('notice').scrollIntoView({block:'nearest'})}
}
$('want').onchange=e=>loadNext({...q,goal:+e.target.value})
$('undo').onclick=()=>{if(past.length)loadNext(past.pop(),'已撤回上次改动，试玩从头开始。',false)}
for(let [name,m] of [['怎么还得再跳一次','double'],['同一趟放花','hit'],['船停偏了','miss'],['两条线抢一盏灯','collision'],['天黑再放花','evening']]){
 let b=el('button',{'data-case':m},name)
 b.onclick=()=>{loadNext(G.demo(m));$('sheet').close()}
 $('cases').append(b)
}
$('cases').append(el('p',{},'打开摆台稿时先试着保留当前接线。若找不到对应纸件，可先用空线本载入这份舞台。'))
const blank=el('button',{},'新建空线本，保留此刻的舞台')
blank.onclick=()=>{loadNext(G.make(q.stage));$('sheet').close()}
$('cases').append(blank)
function modal(name,sample){
 $('title').textContent=name;$('cases').hidden=!sample;$('report').hidden=sample
 $('sheet').showModal()
}
$('hide').onclick=()=>$('sheet').close()
$('samples').onclick=()=>modal('打开一份底稿',true)
$('proof').onclick=()=>{
 let area=$('report');area.replaceChildren()
 let say=t=>area.append(el('p',{},t)),route=a=>a.map(m=>G.label(q,m)).join(' → ')
 let r=G.visit(q)
 say('本次检查 '+r.states+' 种状态，尝试 '+r.tested+' 次输入。拉杆代表位置为 '+r.points.join('、')+'%。每次松手算一次输入。')
 if(!r.complete)say('已到检查上限。没走到的部分仍待确认。')
 if(r.best)say(r.best.length?'找到 '+r.best.length+' 步的走法。'+route(r.best):'开场已经满足目标。')
 else say(r.complete?'当前目标不可达。':'还没找到完成方法。')
 if(r.conflict)say(r.conflict.msg+route(r.conflict.path))
 if(r.blocked.length)say('从未执行的接线　'+r.blocked.join('、'))
 for(let r of q.rules)if(r.when==='land'){
    let h=G.probe(q.stage,r.a,r.b)
    say('#'+r.id+' '+(h.hit?'接住':'没接住')+'。脚底在船上 x='+h.x.toFixed(1)+'，离船顶 '+h.gap.toFixed(1)+'。允许 x 从 −123 到 133，竖直差最多 10。')
 }
 say('检查只用离散输入。点名按钮也能触发，没测过人能否看出应该点哪里。')
 modal('从起点试遍走法',false)
}
$('export').onclick=()=>{download(q,'接线-'+q.rules.length+'条.json');$('notice').textContent='保存当前已接好的线，不含编辑中未接的线和本轮试玩。'}
$('load').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 let f=e.target.files[0];e.target.value=''
 if(!f)return
 let id=++stamp
 try{
   if(f.size>24000)throw Error('稿件大于 24 KB。')
   let data=plainTable(await f.text(),24000)
   if(id!==stamp)return
   let wire=data.v==='pull-wire/1'
   let incoming=wire?G.read(data):G.attach(q,data)
   loadNext(incoming,wire?'已读接线稿。':'已接上新舞台。请核实纸件编号和角色。')
 }catch(err){$('notice').textContent='原稿保留。'+err.message}
}
loadNext(q)
