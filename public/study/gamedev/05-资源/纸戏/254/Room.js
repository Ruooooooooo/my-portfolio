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

const H=ShowHouse
function boxoffice(){
 let v=H.demo(),t=H.issue(v)
 for(let [k,moves,stars,tag] of [
    [11,[G.tap(4),G.set(100),G.set(0),G.set(100)],5,4],
    [12,[G.tap(4),G.set(100)],2,2],
    [13,[G.set(100)],0,1]
 ])v=H.collect(v,H.receipt(t,k,moves,stars,tag))
 v=H.save(v,G.demo('hit'),1)
 v=H.apply(v,{op:'submit',id:2})
 return v
}
function labelVersion(k){return '第 '+String(k).padStart(2,'0')+' 版'}
function updateReceipt(host){
 let t=host.ticket,moves=host.moves
 $('tariff').textContent=(t?t.name:'')+'　'+(t?labelVersion(t.id):'')
 $('finish').disabled=!moves.length
}
function rating(){
 let items=$('tag')
 H.tags.forEach((v,i)=>items.append(new Option(v,i)))
}
function authorNote(t,moves){
 return H.receipt(t,+$('seat').value,moves,+$('star').value,+$('tag').value)
}

let book=boxoffice(),selected=2,stamp=0,current=null
const game=stageSignal(G.demo(),(a,b,c,moves)=>updateReceipt({ticket:current,moves}))
const code=k=>String(k).padStart(2,'0'),star=n=>n?n+' 分':'未打分'
const status=t=>$('status').textContent=t
const note=(tag,word)=>el(tag,{},word)
const button=(id,word,fn,send=false)=>{
    let a=el('button',id?{id}: {},word)
    if(send)a.className='send'
    a.onclick=fn;return a
}
function menu(id,title,values,start=0){
 let a=el('label',{},title),s=el('select',{id})
 values.slice(start).forEach((v,i)=>s.append(new Option(v,i+start)))
 a.append(s);return a
}
function update(v=book,k=selected,msg=''){
 book=v;selected=k
 let r=book.rows[k-1],active=book.live,f=book.rows[active-1],seen=!!f,pick=r||null
 $('scope').textContent=H.exposure[v.scope]+(active?'　/　'+labelVersion(active):'')
 $('live').textContent=seen?'正在放 '+code(active)+'　　选中 '+code(k):'没有对外放映'
 $('entry').disabled=book.scope!==2
 $('entry').textContent=book.scope===2?'到场看戏 →':book.scope===1?'目录中不可见':'尚未上场'
 $('issue').disabled=$('off').disabled=!active
 $('name').textContent=v.name
 $('run').textContent=active?code(active):'—'
 $('plan').textContent=f?G.goals[f.q.goal]:'等一张通过的稿'
 $('venue').textContent=f?H.exposure[v.scope]:'留空'
 let stage=f?f.q.stage:PaperDesk.fresh()
 A.postcard($('cover'),stage,f?.q.goal===2 ? .44 : .74)
 $('editions').replaceChildren()
 for(let e of book.rows.slice().reverse()){
    let b=button('','',()=>update(book,e.id))
    b.setAttribute('aria-pressed',String(e.id===k));b.dataset.reel=e.id
    b.append(note('span',code(e.id)),note('span',e.parent?'从 '+code(e.parent)+' 另存':'独立来稿'),note('span',e.id===v.live?'正放映':H.status[e.state]))
    $('editions').append(b)
 }
 if(!book.rows.length)$('editions').append(note('p','还没有底片。'))
 if(k===book.rows.length)$('editions').scrollTop=0
 $('add').disabled=book.rows.length>=H.cap
 let area=$('actions');area.replaceChildren()
 let ratings=$('counts'),details=$('dossier')
 ratings.replaceChildren();details.replaceChildren()
 $('response').textContent=r?code(k)+' 的回条':'回条'
 if(r){
   let a=H.summary(r)
   for(let [num,word] of [[a.responses,'张回条'],[a.done,'张达成'],[a.stars,'人次评分'],[a.average===null?'—':a.average.toFixed(1),'均分']]){
      let part=el('span');part.append(note('b',num),' '+word);ratings.append(part)
   }
   for(let n of r.notes.slice(-5).reverse()){
     let row=el('p')
     for(let field of [String(n.person).padStart(3,'0'),n.solved?'已达成':'未达成',star(n.stars),H.tags[n.tag]])row.append(note('span',field))
     details.append(row)
   }
   let set=el('div',{class:'buttons'})
   area.append(note('p',labelVersion(k)+'　'+H.status[r.state]+(r.reason?' · '+H.reasons[r.reason]:'')))
   if(r.state==='draft'){
      set.append(button('submit','检查并送审',()=>submit({op:'submit',id:k}),true))
   }else if(r.state==='waiting'){
      set.append(button('approve','审过，待放映',()=>submit({op:'review',id:k,reason:0}),true),button('reject','退修',()=>why('review',k)))
   }else if(r.state==='clear'){
      if(v.live!==k||v.scope!==2)set.append(button('list','放进目录',()=>submit({op:'show',id:k,scope:2}),true))
      if(v.live!==k||v.scope!==1)set.append(button('link','改为凭票',()=>submit({op:'show',id:k,scope:1}),v.live===k))
      if(r.ever)set.append(button('hold','暂扣',()=>why('hold',k)))
   }
   set.append(button('preview','试这版',()=>play(H.pack(v.name,k,r.q),false)))
   area.append(set)
   let last=el('div',{class:'buttons minor'})
   last.append(button('fork','另存草稿',()=>saveAs(r.q,k)),button('out','取接线稿 ↓',()=>download(r.q,'接线-'+code(k)+'.json')))
   if(r.ever)last.append(button('demoReply','加演练回条',()=>fake(k)))
   area.append(last)
   if(a.reports)area.append(note('p','有 '+a.reports+' 张建议复核。'))
 }
 status(msg||'本页只在这本离线簿里演练。刷新会回到示例，离开前可存整簿。')
}
function submit(e){
 try{let v=H.apply(book,e);update(v,e.id,'已记入 '+code(e.id)+'。现在'+(v.live?'放映 '+labelVersion(v.live)+'。':'暂无放映。'))}
 catch(err){status(err.message)}
}
function saveAs(q,parent){
 try{let v=H.save(book,q,parent);update(v,v.rows.length,'另存为新稿。正在放的那一版没有变。')}
 catch(err){status(err.message)}
}
function open(title){
 $('title').textContent=title
 let w=$('text');w.replaceChildren()
 if(!$('sheet').open)$('sheet').showModal();$('sheet').scrollTop=0
 return w
}
const shut=()=>$('sheet').close()
$('hide').onclick=shut
function why(op,k){
 let w=open(op==='review'?'请作者修订':'暂停这份底片')
 w.append(menu('reason','说明',H.reasons.slice(0,op==='review'?5:6),1),note('p','将保留历史、演练回条和版本号。已取走的文件仍能独立打开。'),
 button('reasonOK','记入簿子',()=>{let reason=+$('reason').value;shut();submit({op,id:k,reason})},true))
}
function fake(k){
 let w=open('加一张演练回条'),r=H.get(book,k)
 w.append(note('p','以下内容是演练样例，和真人数据分开。'))
 let x=H.suggestion(r.q)
 for(let [n,m,star,tag] of [[901,x.r.best,5,4],[902,[G.set(100)],1,5],[903,[G.set(60)],0,1]]){
    let a=button('fake'+n,n+'　'+(star?star+' 分':'不评分')+'　'+H.tags[tag],()=>{
       shut()
       try{
         let p=H.receipt(H.pack(book.name,k,r.q),n,m,star,tag)
         update(H.collect(book,p),k,'已在 '+code(k)+' 记下演练回条。')
       }catch(err){status(err.message)}
    })
    a.disabled=r.notes.some(r=>r.person===n);w.append(a)
 }
}
function play(ticket,canReturn){
 current=H.open(ticket)
 $('audience').hidden=true;$('shop').hidden=true;$('room').hidden=false
 $('error').textContent=canReturn?'':'仅试放。要交回条请先正式放映。'
 $('hand').hidden=$('finish').hidden=!canReturn
 $('star').value='0';$('tag').value='0'
 game.reset(current.q)
 window.scrollTo(0,0)
}
function leave(){
 game.cancel();$('audience').hidden=false;$('room').hidden=true;$('shop').hidden=false;current=null;window.scrollTo(0,0)
}
rating()
$('return').onsubmit=e=>{
 e.preventDefault()
 if($('finish').hidden)return
 try{
   const r=authorNote(current,game.moves)
   download(r,'回条-'+r.ticket.id+'-'+r.person+'.json')
   $('error').textContent='回条已交给浏览器保存。文件未发送。'
 }catch(err){$('error').textContent=err.message}
}
$('hand').onclick=()=>{
 try{
   const r=authorNote(current,game.moves),v=H.collect(book,r)
   leave();update(v,r.ticket.id,'已按原版号记入这张回条。')
 }catch(err){$('error').textContent=err.message}
}
$('entry').onclick=()=>play(H.issue(book),true)
$('close').onclick=leave
$('audience').onclick=()=>{
 if(book.scope===2)play(H.issue(book),true)
 else {
    let w=open('今天的目录')
    w.append(note('p','这出戏不在目录。收到文件的人可以从本地戏票进入。'),button('importNow','读本地票',()=>{shut();$('file').click()}))
 }
}
$('off').onclick=()=>submit({op:'hide',id:book.live})
$('issue').onclick=()=>{let t=H.issue(book);download(t,'戏票-'+t.name+'-'+code(t.id)+'.json')}
$('archive').onclick=()=>download(H.file(book),'整簿-'+book.name+'.json')
$('add').onclick=()=>{
 let w=open('收新稿')
 w.append(note('p',selected?'以选中的第 '+code(selected)+' 版为来源。只保存新版本，不接管正在放映的稿。':'从一份接线稿起步。'))
 for(let [id,name] of [['hit','同一趟放花'],['evening','天黑再放花'],['miss','船停偏了'],['collision','两条线抢灯'],['double','猫跳两次']])w.append(button('add-'+id,name,()=>{shut();saveAs(G.demo(id),selected)}))
 w.append(button('addFile','从接线本取文件…',()=>{shut();$('file').click()}))
}
$('records').onclick=()=>{
 let w=open('放映记录')
 if(!book.events.length)w.append(note('p','还没有条目。'))
 let k=0
 for(let [i,e] of book.events.entries()){
    if(e.op==='save')k++
    let words={save:'来稿',submit:'送审',review:e.reason?'退修':'通过',show:H.exposure[e.scope],hide:'撤下',hold:'暂扣',note:'收回条 '+(e.person||'')}
    w.append(note('p',String(i+1).padStart(3,'0')+'　'+code(e.id||k)+'　'+words[e.op]+(e.reason?' · '+H.reasons[e.reason]:'')+(e.op==='note'?'　'+star(e.stars)+' · '+H.tags[e.tag]:'')))
 }
}
$('guide').onclick=()=>{
 let w=open('这是一场本地演练')
 for(let a of ['首页是有三张合成回条的示例。另起一簿可以从自己的接线稿开始。放映操作只改内存，不上传，也没有登录、身份认证或线上审核。','保存整簿可带走版本与处理记录。观众进目录只能看到正在放映且列出的版本。改为凭票或撤下，会停止目录入口，已经导出的票仍可播放。','选择一行查那一版的回条。只看最近五张，全部处理过程在“查记录”里。座号是演练标识。旧版回条只计入旧版。','读文件支持整簿、戏票、观众回条和接线稿。早期票面会在内存里转换。请先存下正在改的簿子。'])w.append(note('p',a))
}
$('clean').onclick=()=>{
 let w=open('另起一簿')
 let a=el('input',{id:'creator','aria-label':'新片名',maxlength:16,value:'晚班渡船'})
 w.append(note('p','另起一簿会替换此处的所有临时记录。可以先存整簿。'),button('before','存整簿 ↓',()=>$('archive').click()),a,button('begin','按这个片名另起',()=>{
    try{let v=H.read(H.blank(a.value));shut();update(v,0)}catch(err){a.setCustomValidity(err.message);a.reportValidity()}
 },true))
 a.oninput=()=>a.setCustomValidity('')
}
$('import').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 let f=e.target.files[0];e.target.value=''
 if(!f)return
 let n=++stamp
 try{
    if(f.size>1150000)throw Error('文件超过 1150 KB')
    let x=plainTable(await f.text(),1150000,17)
    if(stamp!==n)return
    if(x.v==='post-show/1'){
       let v=H.collect(book,x)
       leave();update(v,x.ticket.id,'回条已归到对应版次。');return
    }
    if(x.v==='show-house/1'){
       let v=H.read(x),w=open('换成这份整簿')
       w.append(note('p',v.name+'　'+v.rows.length+' 版，'+v.events.length+' 笔。确认会替换此处的全部记录。'),button('saveOld','保存当前簿子 ↓',()=>$('archive').click()),button('use','换用此簿',()=>{shut();leave();update(v,v.rows.length,'整簿已核对并装入。')},true))
       return
    }
    if(x.v==='pull-wire/1'){let q=G.read(x);leave();saveAs(q,selected);return}
    let t=H.open(x)
    play(t,true)
    if(x.v==='pull-reel/1')$('error').textContent='已转换旧票格式，原文件未改。'
 }catch(err){if(n===stamp){if(current)$('error').textContent=err.message;else status('原簿未动。'+err.message)}}
}
update()
