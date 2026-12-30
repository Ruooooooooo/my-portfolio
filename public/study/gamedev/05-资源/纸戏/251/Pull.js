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
let work=S.work(),source=S.read(work),past=[],future=[],at=0,editing=false,compare=false,epoch=0
const player=playPull(show)
function show(t=at){
 at=t
 const v=compare?source:work
 A.postcard($('frame'),S.stage(v.t),t)
 $('at').textContent=Math.round(t*100)+'%'
 $('rope').value=Math.round(t*100)
 $('pull').textContent=t>=.999?'拉回来':'拉一下'
 $('screen').setAttribute('aria-label',S.str(v.t)+'。点一下拉到另一端。')
}
function stop(){player.stop()}
function pull(){if(player.playing()){stop();return}player.play(at,at>=.999?0:1)}
$('pull').onclick=$('screen').onclick=pull
$('rope').oninput=e=>{stop();show(+e.target.value/100)}
function describe(){
 let d=S.diff(source.t,work.t)
 let v=compare?source:work,example=S.examples.find(a=>S.code(a.t)===S.code(v.t))
 $('name').textContent=compare?'原来的戏':example?example.title:S.opts[1][v.t[1]]+'与'+S.opts[0][v.t[0]]
 $('msg').textContent=compare?'保持拉杆位置，切回去对照。':d.length?d.map(t=>t.old+' → '+t.now).join('　'):'点画面，或拖动下方的红把手。'
 $('fork').textContent=editing?'只看戏':'我来改一处'
 $('undo').disabled=!past.length||compare;$('redo').disabled=!future.length||compare
 $('peek').textContent=compare?'看我的':'看原作'
 $('peek').setAttribute('aria-pressed',String(compare))
 $('peek').disabled=!d.length
 for(let k=0;k<5;k++)for(let j=0;j<3;j++){
    let b=$('items').children[k].querySelectorAll('button')[j]
    b.setAttribute('aria-pressed',String(v.t[k]===j));b.disabled=compare
 }
 for(let k of ['save','send'])$(k).disabled=compare
 document.querySelector('aside').hidden=!editing
 document.querySelector('main').classList.toggle('editing',editing)
 show()
}
function switchTo(v){
 stop();source=S.read(v);work=S.read(v);past=[];future=[];compare=false;at=0;editing=false;describe()
}
function change(i,k){
 if(compare||work.t[i]===k)return
 stop();past.push(work);if(past.length>80)past.shift()
 let list=work.t.slice();list[i]=k
 work=S.code(source.t)===S.code(list)?S.read(source):S.change(work,i,k,S.code(work.t)===S.code(source.t))
 future=[]
 if(i===3)at=0
 describe()
 if(i===3)player.play(0,1)
}
for(let i=0;i<5;i++){
 let item=el('div',{class:'group'}),row=el('div',{class:'row',role:'group','aria-label':S.groups[i]})
 item.append(el('p',{},S.groups[i]),row)
 for(let [k,name] of S.opts[i].entries()){
   let b=el('button',{'data-choice':i+'-'+k})
   if(i<=2)b.append(tile(i*3+k))
   if(i===4)b.append(el('i',{style:'background:'+['#7dcacb','#f9966c','#173763'][k]}))
   b.append(document.createTextNode(name))
   b.onclick=()=>change(i,k);row.append(b)
 }
 $('items').append(item)
}
$('undo').onclick=()=>{if(!compare&&past.length){stop();future.push(work);work=past.pop();describe()}}
$('redo').onclick=()=>{if(!compare&&future.length){stop();past.push(work);work=future.pop();describe()}}
$('peek').onclick=()=>{stop();compare=!compare;describe()}
$('fork').onclick=()=>{stop();editing=!editing;compare=false;describe();if(editing&&innerWidth<826)document.querySelector('aside').scrollIntoView({block:'nearest'})}
function openDialog(title,id){
 stop();$('title').textContent=title
 for(let k of ['samples','ticket','stub'])$(k).hidden=k!==id
 $('page').showModal()
}
for(let rec of S.examples){
 let b=el('button'),c=el('canvas',{width:416,height:240})
 A.postcard(c,S.stage(rec.t),.51)
 b.append(c,el('span',{},rec.title))
 b.onclick=()=>{switchTo(S.work(rec.t));$('page').close()}
 $('offers').append(b)
}
$('sample').onclick=()=>openDialog('今天演哪出','samples')
$('hide').onclick=()=>$('page').close()
$('load').onclick=()=>{$('issue').textContent='';$('digits').value='';openDialog('收小票','ticket')}
$('take').onsubmit=e=>{
 e.preventDefault()
 try{switchTo(S.parse($('digits').value.trim()));$('page').close()}catch(e){$('issue').textContent=e.message}
}
$('open').onclick=()=>$('file').click()
$('page').onclose=()=>epoch++
$('file').onchange=async e=>{
  let f=e.target.files[0];e.target.value=''
  if(!f)return
  const id=++epoch
  try{
    if(f.size>4096)throw Error('文件要在 4 KB 内')
    let t=S.read(plainTable(await f.text(),4096))
    if(id!==epoch)return
    switchTo(t);$('page').close()
  }catch(error){if(id===epoch)$('issue').textContent='上一出还在。'+error.message}
}
$('send').onclick=$('save').onclick=()=>{
 $('number').textContent=S.code(work.t)
 $('trail').textContent=S.str(work.t)
 $('extra').textContent=work.from.length?'最近的底稿　'+work.from.map(S.code).join(' ← '):'这份没有带更早的底稿。'
 openDialog('这出戏的小票','stub')
}
$('json').onclick=()=>download(work,'拉纸戏-'+S.code(work.t)+'.json')
switchTo(work)
