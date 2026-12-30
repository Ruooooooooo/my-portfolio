const $=k=>document.getElementById(k),make=(tag,t)=>{let n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n}
const N=NightGarden,B=BloomTrail,V=NightPlate,O=NightScenery,D=MoonDial
const key='moth-garden-twelve-1'
let game=B.begin(),state=null,g=null,z=null,pick=-1,active=-1,arc=true,busy=false,flight=0,sequence=0,pending=null,film=[],index=0,canStore=true
const names=['金蛾','青蛾'],digit=k=>String(k+1).padStart(2,'0')
$('still').checked=matchMedia('(prefers-reduced-motion: reduce)').matches
function message(t){$('message').textContent=t}
function storeBook(){
 try{localStorage.setItem(key,JSON.stringify(game));canStore=true}catch{canStore=false;message('本机无法自动留存，请到“存取”保存花历。')}
}
function set(s,remember=true){
 state=B.read(s);game=state.save;g=state.g;z=state.z;pick=-1
 if(remember)storeBook()
}
function begin(){
 try{
   let old=localStorage.getItem(key)
   set(old?plainTable(old):B.begin(),false)
 }catch{set(B.begin(),false);message('未能读回旧花历。也可以从存档文件继续。')}
 loadNight()
}
function dawn(){O.paintSky($('night'),game.index)}
const mview=()=>document.querySelector('main')
function loadNight(){
 busy=false;cancelAnimationFrame(flight);sequence++
 $('folio').hidden=true;mview().hidden=false
 let l=B.levels[game.index]
 $('serial').textContent=digit(game.index)
 $('stageTitle').textContent=l.name
 $('cue').textContent=l.cue
 $('moon').dataset.blossom=game.index
 if(active!==game.index){dawn();active=game.index}
 let area=$('hits')
 area.replaceChildren()
 for(let i=0;i<g.q.ring.length;i++){
    let a=make('button'),[x,y]=V.at(i,g.q.ring.length)
    a.style.left=x/7.2+'%';a.style.top=y/6.32+'%';a.dataset.i=i
    a.onclick=()=>select(i)
    area.append(a)
 }
 sync()
}
function go(k){
 if(busy)return
 set(B.jump(game,k));message('');loadNight()
}
function recordText(z){
 let j=z.log.at(-1)
 if(!j)return '青蛾后取'
 return names[j.before.p]+'取 '+N.letter(j.i)+'　+'+j.gain
}
function updateBars(w){
 $('mine').textContent=w.score[0];$('foe').textContent=w.score[1]
 $('wind').textContent=g.q.way===1?'都顺时针':g.q.way===2?'金顺 · 青逆':'都逆时针'
 $('brain').textContent=g.q.brain?'青蛾算到最后':'青蛾只取最亮'
 $('dew').textContent=g.q.dew?'余露 '+w.s.dew+'　每滴 +2':'无露珠'
 $('last').textContent=recordText(w)
}
function info(){
 if(z.done){
    if(state.pass){
       if(state.clear.length===B.levels.length)return '十二夜花齐，窗前天亮了。'
       return B.levels[game.index].poem+(state.pure?'　金星。':'')
    }
    return z.delta?'青蛾多了 '+Math.abs(z.delta)+' 分。回看上一口，试试另一枚。':'平分月光。这一晚还没开花。'
 }
 if(pick>=0){
    let t=g.move(z.s,pick)
    return '取 '+N.explain(z.s,pick)+(arc?(t.s.shade<0?'，最后一枚不遮':'，遮 '+N.letter(t.s.shade)+(t.dust?'，它涨到 '+t.s.ring[t.s.shade]+' 分':'')):'，再点一次确认')
 }
 return z.moves.length?(z.s.shade<0?'轮到你。':'轮到你。'+N.letter(z.s.shade)+' 被遮住了。'):'选一枚月亮。吃完比分，高过青蛾就开花。'
}
function lock(flag){
 busy=flag
 for(let b of document.querySelectorAll('header button,footer button,#hits button'))b.disabled=flag
}
function sync(){
 lock(false);updateBars(z)
 $('atlas').textContent='花历 '+state.clear.length+' / 12'
 for(let b of $('hits').children){
   let i=+b.dataset.i
   b.disabled=!N.vacant(z.s,i)
   b.setAttribute('aria-label',N.explain(z.s,i)+(!z.s.ring[i]?' 已取':i===z.s.shade?' 被遮':''))
   b.setAttribute('aria-pressed',String(i===pick))
 }
 $('line').textContent=info()
 $('choose').textContent=z.done?(state.pass?(B.next(game)<0?'看花历':'下一夜'):'再试一次'):(pick<0?'取月':'取 '+N.letter(pick)+'　+'+z.s.ring[pick])
 $('choose').disabled=pick<0&&!z.done
 $('undo').disabled=!game.moves.length&&pick<0
 $('aid').disabled=z.done
 $('aid').textContent=game.help?'再指路':'指路'
 $('guide').textContent=arc?'弧线开':'弧线关';$('guide').setAttribute('aria-pressed',String(arc))
 $('trace').disabled=!z.moves.length&&!game.book.some(t=>t.level===game.index)
 D.draw($('moon'),g.q,z,pick,arc)
}
function select(i){
 if(busy||!N.vacant(z.s,i)||z.done)return
 if(i===pick)return confirmTurn()
 pick=i;sync()
}
function commit(next,cb){
 let id=++sequence,show=state.z,newGame=B.read(next),list=newGame.z.moves
 let phases=list.slice(show.moves.length)
 lock(true)
 let k=0
 const step=()=>{
   if(sequence!==id)return
   if(k===phases.length){set(next);sync();if(cb)cb();return}
   let who=show.s.p,i=phases[k++],before=show
   show=g.replay([...before.moves,i])
   let then=performance.now(),dt=$('still').checked?0:515
   $('line').textContent=names[who]+'取 '+N.explain(before.s,i)+(show.s.shade<0?'':'，遮 '+N.letter(show.s.shade))
   let tick=now=>{
      if(sequence!==id)return
      let t=dt?Math.max(0,Math.min(1,(now-then)/dt)):1
      updateBars(t<.5?before:show)
      if(t<1){D.draw($('moon'),g.q,t<.5?before:show,-1,false,{i,p:who,t});flight=requestAnimationFrame(tick)}
      else{
        D.draw($('moon'),g.q,show)
        if($('still').checked||k===phases.length)step()
        else setTimeout(step,160)
      }
   }
   flight=requestAnimationFrame(tick)
 }
 step()
}
function confirmTurn(){
 if(busy)return
 if(z.done){
    let idx=state.pass?B.next(game):game.index
    if(idx<0)atlas()
    else go(idx)
 }else if(pick>=0)commit(B.round(game,pick))
}
$('choose').onclick=confirmTurn
$('restart').onclick=()=>go(game.index)
$('guide').onclick=()=>{arc=!arc;sync()}
$('undo').onclick=()=>{if(pick<0)set(B.undo(game));pick=-1;sync()}
$('aid').onclick=()=>{
 set(B.guide(game));let q=g.suggest(z)[0];pick=q.i;sync()
 $('line').textContent='建议 '+N.letter(q.i)+'。接下来应对得当，终局能领先 '+q.margin+' 分。'
 if(q.margin<=0)$('line').textContent='选 '+N.letter(q.i)+' 仍会'+(q.margin?'落后 '+(-q.margin)+' 分。':'平分。')+' 可以悔棋。'
}
function atlas(){
 if(busy)return
 let book=state.clear,has=book.length===B.levels.length
 $('folio').hidden=false;mview().hidden=true
 $('folioTitle').textContent=has?'十二夜花齐':'今夜走哪一程'
 $('folioText').textContent=(has?'天亮前，金蛾把最后一滴露还给了杏树。':'从第一夜开始，或选一朵花直接试。')+'　已开 '+book.length+' 朵，金星 '+book.filter(t=>t.pure).length+' 颗。'
 let list=$('levels');list.replaceChildren()
 O.atlas($('leaf'),book,game.index)
 for(let [k,l] of B.levels.entries()){
    let b=make('button'),name=digit(k)+' '+l.name,t=state.clear.find(r=>r.i===k)
    b.title=name+' · '+(t?'最好领先 '+t.z.delta+' 分':'未开')
    b.dataset.gold=t?.pure?'1':'0';b.setAttribute('aria-label',b.title)
    b.style.left=(120+(k<4||k>=8?k%4:3-k%4)*252)/10+'%';b.style.top=(88+168*Math.floor(k/4))/5.22+'%'
    let can=make('canvas');can.width=160;can.height=160
    let c=can.getContext('2d')
    O.drawFlower(c,80,80,1.2,k,!!t)
    b.append(can,make('span',name+(t?.pure?' ✦':'')));b.onclick=()=>{go(k);window.scrollTo(0,0)}
    list.append(b)
 }
}
$('atlas').onclick=()=>{if(!$('folio').hidden)loadNight();else atlas()}
document.querySelector('.back').onclick=loadNight
function dialog(title,k){
 $('noteTitle').textContent=title
 for(let a of ['rules','saves','movie'])$(a).hidden=k!==a
 $('page').showModal()
}
$('how').onclick=()=>dialog('先吃哪一枚','rules')
$('hide').onclick=()=>$('page').close()
$('archive').onclick=()=>{
 pending=null;$('pending').hidden=true;$('problem').textContent=''
 $('status').textContent=(canStore?'在本机保留当前进度。':'建议导出花历。')+'已开 '+state.clear.length+' 朵。'
 dialog('花历与进度','saves')
}
$('save').onclick=()=>{
 let a=make('a'),u=URL.createObjectURL(new Blob([JSON.stringify(game,null,1)],{type:'application/json'}))
 a.href=u;a.download='夜花十二帖-'+state.clear.length+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2500)
}
$('read').onclick=()=>$('file').click()
let epoch=0
$('file').onchange=async e=>{
 let f=e.target.files[0];e.target.value=''
 if(!f)return
 let stamp=++epoch
 $('pending').hidden=true;pending=null
 try{
   if(f.size>25000)throw Error('文件超过 25 KB')
   let r=B.read(plainTable(await f.text(),25000))
   if(epoch!==stamp)return
   pending=r.save;$('pending').hidden=false
   $('problem').textContent='';$('incoming').textContent='文件停在“'+B.levels[r.i].name+'”，已开 '+r.clear.length+' 朵。换用会覆盖此页的进度。'
 }catch(err){$('problem').textContent='旧进度未动。'+err.message}
}
$('page').onclose=()=>{epoch++;pending=null}
$('accept').onclick=()=>{if(pending){set(pending);$('page').close();loadNight()}}
function review(i){
 index=Math.max(0,Math.min(film.length,i))
 $('cursor').value=index;$('count').textContent=index
 let w=g.replay(film.slice(0,index))
 let now=film[index],t=w.log.at(-1)
 $('moviePlate').dataset.blossom=game.index
 D.draw($('moviePlate'),g.q,w,now??-1,true)
 $('reviewStep').textContent='金 '+w.score[0]+'　青 '+w.score[1]+'　'+(t?recordText(w):'开局')
 let line=''
 if(w.done)line='终局净分 '+w.delta+'。可以退回到金蛾出手前。'
 else if(now===undefined)line='走到当前进度了。关掉回看，可以接着取月。'
 else if(w.s.p)line='青蛾将取 '+N.explain(w.s,now)+'。'+(g.q.brain?'它会算到最后。':'它只取当前最亮。')
 else{
   let list=g.suggest(w),best=list[0],mine=list.find(a=>a.i===now)
   let diff=best.margin-mine.margin
   line='原来取 '+N.letter(now)+'。'+(diff>0?'若改取 '+N.letter(best.i)+'，后续应对得当，最终净分最多能多 '+diff+'。':'这一手没丢掉能保住的净分。')
 }
 $('reviewDelta').textContent=line
 $('prev').disabled=index===0;$('next').disabled=index===film.length
 $('adopt').disabled=w.done||!!w.s.p
 $('history').textContent='金蛾先手　'+film.map(N.letter).join(' → ')
}
$('trace').onclick=()=>{
 let best=game.book.find(t=>t.level===game.index)
 let host=$('reviewPick');host.replaceChildren()
 let choices=[['刚才这一局',game.moves],['收下的胜局',best?.moves]].filter(t=>t[1]?.length)
 for(let [title,list] of choices){
    let b=make('button',title)
    b.onclick=()=>{
       for(let n of host.children)n.setAttribute('aria-pressed',String(n===b))
       film=list.slice();$('cursor').max=film.length;review(film.length)
    }
    host.append(b)
 }
 host.firstChild.click()
 dialog('重走这一夜','movie')
}
$('cursor').oninput=e=>review(+e.target.value)
$('prev').onclick=()=>review(index-1)
$('next').onclick=()=>review(index+1)
$('adopt').onclick=()=>{
 set({...game,moves:film.slice(0,index),help:1})
 $('page').close();loadNight()
}
document.addEventListener('keydown',e=>{
 if($('page').open||busy||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return
 if(!$('folio').hidden){if(e.key==='Escape')loadNight();return}
 if(/^[a-h]$/i.test(e.key)){
    e.preventDefault()
    let i=e.key.toUpperCase().charCodeAt(0)-65
    $('hits').children[i]?.focus({preventScroll:true})
    select(i)
 }else if(e.key==='Enter'&&pick>=0&&e.target.closest('#hits')){e.preventDefault();confirmTurn()}
 else if(e.key==='Escape'){pick=-1;sync()}
})
let jumpSky=0
window.addEventListener('resize',()=>{cancelAnimationFrame(jumpSky);jumpSky=requestAnimationFrame(dawn)})
begin()
