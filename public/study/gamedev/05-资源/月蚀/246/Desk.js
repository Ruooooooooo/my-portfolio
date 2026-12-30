const M=MoonMoth,V=NightPlate,$=k=>document.getElementById(k),canvas=$('canvas')
const {label,letter}=M
const node=(n,t='')=>{let q=document.createElement(n);q.textContent=t;return q}
const title=q=>M.cabinet.find(p=>p[1].join()===q.values.join())?.[0]||'来稿'
const names=['金蛾','青蛾']
const flag=(el,open)=>{$(el).setAttribute('aria-expanded',String(open));$($(el).getAttribute('aria-controls')).hidden=!open}
const write=m=>{$('message').textContent=m;$('message').hidden=!m}
let g=M.game(),z=g.run(),mode='wise',sel=-1,locked=false,flight=0,alarm=0
M.cabinet.forEach(([name,v],j)=>$('board').add(new Option(name+' · '+v.length+' 枚',j)))
M.directions.forEach((name,j)=>$('style').add(new Option(name,j)))
function forecast(){
 if($('analysis').hidden)return
 let host=$('variations');host.replaceChildren()
 let full=z.end?g.run():z,d=full.score[full.s.player]-full.score[1-full.s.player]
 const signed=x=>x>0?'+'+x:String(x)
 $('result').textContent=(z.end?'回到第一口，':'')+'若双方从下一手起都取最优，'+names[full.s.player]+'最后能领先几分？'
 for(let q of g.inspect(full.s)){
   let e=node('button')
   e.setAttribute('aria-pressed',String(!z.end&&sel===q.i))
   e.append(node('span',label(g.q,q.i)),node('em',signed(d+q.diff)),node('span',q.shade<0?'不遮':'遮 '+letter(q.shade)))
   host.append(e)
   e.onclick=()=>{
     if(locked)return
     if(z.end){z=g.run();sel=-1}
     choose(q.i,false);$('stage').scrollIntoView({block:'nearest'})
   }
   e.disabled=locked
 }
 let s=sel<0?null:g.move(z.s,sel)
 let steps=s?[sel,...g.line(s)]:g.line(full.s)
 $('key').textContent=(s?'从 '+letter(sel)+' 开始的一种后续':'一种最优走法')+'　'+steps.map(i=>label(g.q,i)).join(' → ')+'。负数表示落后，包含已得分。'+(z.end?'点上面任一列重开并试选。':'点上面任一列可试选。')
}
function sync(paint=true){
 let p=z.s.player,who=names[p],tip=g.options(z.s).find(q=>q.i===sel),way=g.way(p)
 let over=z.end,inHand=!over&&tip
 $('mine').textContent=z.score[0];$('foe').textContent=z.score[1]
 for(let j of [0,1]){
   let a=$(j?'right':'left'),b=$(j?'two':'one')
   b.textContent=over?z.delta===0?'平局':(z.delta>0)===(j===0)?'胜':'负':p===j?mode==='pair'?'展翅':j?'思考中':'轮到你':''
   a.replaceChildren()
   for(let t of z.track.filter(t=>t.who===j)){
      let item=node('li');item.append(node('small',letter(t.i)),node('em','+'+t.gain))
      a.append(item)
   }
 }
 let intro=who+'　点一枚月，看它会遮住谁'
 if(z.track.length&&sel<0)intro=names[1-p]+'取了 '+label(g.q,z.s.i)+'。'+who+'，轮到你了'
 let done=z.delta===0?'平分月光':names[+(z.delta<0)]+'赢了 '+Math.abs(z.delta)+' 分'
 $('cue').textContent=over?done:locked&&p&&mode!=='pair'?'青蛾正要展翅…':inHand?who+'取 '+label(g.q,sel)+'，'+(tip.shade<0?'下手没有影子':'下手遮住 '+label(g.q,tip.shade)):intro
 $('cue').style.color=V.colors[over?+(z.delta<0):p]
 $('play').disabled=locked||!inHand&&!over
 $('play').textContent=over?'再来一局':inHand?'取 '+letter(sel)+'　＋'+g.q.values[sel]:'取月'
 $('play').style.background=$('play').disabled?'':V.colors[p]
 $('undo').disabled=locked||!z.track.length&&sel<0
 for(let id of ['record','read','review','options','go'])$(id).disabled=locked
 let rule=way?'取走一枚，沿'+(way<0?'逆':'顺')+'时针遮住下一枚，只挡对方一手。独剩一枚不遮。':'取走一枚，月亮之间互不遮挡。'
 $('rules').textContent=(g.q.style===2?'金顺青逆。这一手，':'')+rule+'吃完比分。'
 $('mark').textContent=title(g.q)+'  /  '+M.directions[g.q.style]+'  /  '+(mode==='pair'?'双人':mode==='wise'?'青蛾算到底':'青蛾取最亮')
 for(let e of $('places').children){
    let i=+e.dataset.i
    e.disabled=locked||!(z.s.bits>>i&1)||z.s.shade===i
    e.setAttribute('aria-label',label(g.q,i)+(!(z.s.bits>>i&1)?' 已取':z.s.shade===i?' 被遮':''))
    e.setAttribute('aria-pressed',String(sel===i))
 }
 forecast()
 if(paint)V.draw(canvas,g,z,sel)
}
function choose(i,twice=true){
 if(locked||z.end||!g.options(z.s).some(q=>q.i===i))return
 if(i===sel&&twice){act();return}
 sel=i;sync()
}
function animate(i){
  locked=true;sel=-1
  let who=z.s.player
  z=g.run([...z.history,i])
  sync(false)
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:495
  let begin=performance.now()
  function frame(m){
    let t=duration?Math.min(1,(m-begin)/duration):1
    if(t<1){V.draw(canvas,g,z,-1,{i,t:Math.max(0,t),who});flight=requestAnimationFrame(frame)}
    else if(mode!=='pair'&&z.s.player&&!z.end){
      V.draw(canvas,g,z);alarm=setTimeout(()=>animate(g.pick(z.s,mode).i),180)
    }else{locked=false;sync()}
  }
  flight=requestAnimationFrame(frame)
}
function act(){
 if(locked)return
 if(z.end)return start(g.q,mode)
 if(sel>=0)animate(sel)
}
function start(q,m,his=[]){
 let newg=M.game(q),next=newg.run(his)
 cancelAnimationFrame(flight);clearTimeout(alarm)
 mode=m;g=newg;z=next;sel=-1;locked=false
 write('');flag('options',false);flag('review',false);$('review').textContent='拆开这一步 ＋'
 let h=$('places');h.replaceChildren()
 for(let i=0;i<g.n;i++){
    let e=node('button'),[x,y]=V.at(i,g.n)
    e.dataset.i=i;e.style.left=x/7.2+'%';e.style.top=y/6.32+'%';e.onclick=()=>choose(i);h.append(e)
 }
 sync()
}
$('reset').onclick=()=>start(g.q,mode)
$('undo').onclick=()=>{
  if(locked)return
  if(sel!==-1)sel=-1
  else z=g.run(z.history.slice(0,mode==='pair'?-1:-2))
  sync()
}
$('play').onclick=act
$('review').onclick=()=>{
 flag('review',$('analysis').hidden)
 $('review').textContent=$('analysis').hidden?'拆开这一步 ＋':'收起拆解 －'
 forecast()
 if(!$('analysis').hidden)$('analysis').scrollIntoView({block:'nearest'})
}
$('options').onclick=()=>{
 if(locked)return
 let k=M.cabinet.findIndex(p=>p[1].join()===g.q.values.join())
 $('board').value=k<0?0:k;$('style').value=g.q.style;$('kind').value=mode
 flag('options',$('tune').hidden)
}
$('go').onclick=()=>start({...g.q,values:M.cabinet[+$('board').value][1],style:+$('style').value},$('kind').value)
$('cancel').onclick=()=>flag('options',false)
document.addEventListener('keydown',e=>{
 if(locked||e.repeat||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT/.test(e.target.tagName))return
 if(e.key==='Escape'){
    sel=-1;flag('options',false);sync()
 }else if(/^[a-h]$/i.test(e.key)){e.preventDefault();let i=e.key.toUpperCase().charCodeAt(0)-65;$('places').children[i]?.focus({preventScroll:true});choose(i)}
 else if(e.key==='Enter'&&sel>=0&&(e.target.tagName!=='BUTTON'||e.target.closest('#places'))){
    e.preventDefault();act()
 }
})
$('record').onclick=()=>{
 let a=node('a'),u=URL.createObjectURL(new Blob([JSON.stringify(g.save(z.history),null,1)],{type:'application/json'}))
 a.href=u;a.download='食月蛾-'+title(g.q)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)
}
$('read').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 let f=e.target.files[0];e.target.value=''
 if(!f)return
 try{
   if(f.size>8000)throw Error('棋谱超过 8 KB')
   let d=M.load(plainTable(await f.text(),8000))
   start(d.q,'pair',d.history);write('已读入 '+d.history.length+' 手，双方都可接手。')
 }catch(x){write('保留原局。'+x.message)}
}
start(M.initial,mode)
