function deliver(text,type,name){
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}))
 a.href=u;a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(u),3000)
}
const $=id=>document.getElementById(id),P=MothPress,N=P.N


function engraving(canvas,q){
 let c=canvas.getContext('2d'),{moth,at,tools}=NightPlate,{disk,star,line,arc,path}=tools(c)
 let a='#896336',g='#c2a16a',r='#b52d16',j='#516f68',d=Math.PI/180
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,720,632)
 for(let k of [121,152,153,169,213,226,245,251,274])disk(360,316,k,null,k===153||k===251?a:g,k===153?2:.9)
 for(let i=0;i<360;i++){
   let u=i%5?270:i%15?264:254
   line(...at(i,360,274),...at(i,360,u),i%5?g:a,1)
   if(i%5===0){
      line(...at(i+.5,360,153),...at(i+.6,360,164),a,1.1)
      if(!(i%15))star(...at(i,360,184),6,j,1.33)
      else disk(...at(i,360,184),1.5,a)
   }
 }
 let n=q.ring.length
 for(let i=0;i<n;i++){
   let [x,y]=at(i,n)
   disk(x,y,51,'#f7f3e8',g,1.5)
   c.fillStyle=a;c.font='500 25px Georgia,serif';c.textAlign='center';c.textBaseline='middle'
   c.fillText(N.letter(i),...at(i,n,299))
   for(let s of q.way===2?[1,-1]:q.way===1?[1]:[-1]){
      c.save();c.translate(...at(i+.5,n,226+(q.way===2?s*10:0)));c.rotate(i*2*Math.PI/n+Math.PI/n+(s<0?Math.PI:0))
      path('M -12 -7 L 14 0 L -12 7 L -5 0 Z',s>0?r:j)
      c.restore()
   }
 }
 c.save();c.translate(360,310);moth(c,1,1);c.restore()
 for(let i=0;i<q.dew;i++){
   c.save();c.translate(360+(i-(q.dew-1)/2)*24,435)
   path('M 0 -13 C -2 -6 -11 2 -7 7 Q -1 14 6 8 Q 13 3 0 -13',j)
   disk(-3,5,2,'#ebeacf')
   c.restore()
 }
}

let q=P.first(),past=[],future=[],r=null,letter=null
const make=(tag,t='')=>{const a=document.createElement(tag);a.textContent=t;return a}
const signed=k=>k>0?'+'+k:String(k).replace('-','−')
function commit(v,tip=''){
 v=N.order(v)
 if(P.sign(q)!==P.sign(v)){
   past.push(q);if(past.length>100)past.shift();future=[]
   q=v
 }
 draw(tip)
}
function draw(tip=''){
 r=N.stats(q)
 $('feedback').textContent=tip||'同分先取字母靠前的月。每滴露给影子底下的月加 2 分。'
 $('count').value=q.ring.length
 $('wind').value=q.way;$('ai').value=q.brain
 $('dew').replaceChildren()
 for(let k=0;k<=q.ring.length-2;k++)$('dew').append(new Option(k,k))
 $('dew').value=q.dew
 $('undo').disabled=!past.length;$('redo').disabled=!future.length
 $('id').textContent=P.pretty(q)
 engraving($('seal'),q)
 let area=$('values')
 if(area.children.length!==q.ring.length){
   area.replaceChildren()
   for(let i=0;i<q.ring.length;i++){
      let a=make('input'),[x,y]=NightPlate.at(i,q.ring.length)
      a.style.left=x/7.2+'%';a.style.top=y/6.32+'%';a.inputMode='numeric'
      a.setAttribute('aria-label',N.letter(i)+' 的分数，输入 1 至 9')
      a.onfocus=a.onclick=()=>a.select()
      const edit=num=>{let v=N.order(q);v.ring[i]=num;commit(v);a.select()}
      a.oninput=()=>{
        let valid=a.value.match(/[1-9]/g)
        if(valid)edit(+valid.at(-1))
        else {a.value=q.ring[i];a.select()}
      }
      a.onkeydown=e=>{
        if(e.altKey||e.metaKey||e.ctrlKey)return
        if(e.key==='ArrowUp'||e.key==='ArrowDown'){
           edit(Math.max(1,Math.min(9,q.ring[i]+(e.key==='ArrowUp'?1:-1))))
           e.preventDefault()
        }else if(e.key==='Enter')area.children[(i+1)%q.ring.length].focus()
      }
      area.append(a)
   }
 }
 for(let [i,v] of q.ring.entries())area.children[i].value=v
 $('bars').replaceChildren()
 let size=Math.max(4,...r.start.map(Math.abs))
 for(let [i,v] of r.start.entries()){
   let row=make('div'),s=make('span'),bar=make('i')
   row.className='gain '+(v<0?'neg':v>0?'pos':'')
   let pc=50*v/size
   bar.style.width=Math.abs(pc)+'%';bar.style.left=(50+Math.min(pc,0))+'%'
   s.append(bar);row.append(make('b',N.letter(i)),s,make('strong',signed(v)))
   $('bars').append(row)
 }
 $('counting').textContent=r.wins?r.games+' 条走法，'+r.wins+' 条赢'+(r.even?'，'+r.even+' 条平':''):'没有胜路，换个数试试'
 $('phrase').textContent=r.wins?'总取最亮，'+(r.delta===0?'打成平手。':(r.delta>0?'赢 ':'输 ')+Math.abs(r.delta)+' 分。')+'最好的走法能赢 '+r.max+' 分。':'先手最好也只能'+(r.max<0?'输 '+(-r.max)+' 分。':'平分。')+'先改到能赢，再保存挑战。'
 $('export').disabled=!r.wins
 const words=(name,line)=>name+'　 '+P.encode(line)+'　 '+N.table(q).replay(line).score.join(' 比 ')
 $('one').textContent=words('尽力',r.line)
 $('two').textContent=words('抢大',r.greedy)
}
$('count').onchange=e=>{
 let k=+e.target.value,x=N.order(q)
 x.ring=[...q.ring,1,2,3,4].slice(0,k);x.dew=Math.min(x.dew,k-2);commit(x,'尾部补足或裁短，所有位置重新等分。撤回可回到上一盘。')
}
for(let [id,key] of [['wind','way'],['dew','dew'],['ai','brain']])$(id).onchange=e=>commit({...q,[key]:+e.target.value})
$('undo').onclick=()=>{if(past.length){future.push(q);q=past.pop();draw()}}
$('redo').onclick=()=>{if(future.length){past.push(q);q=future.pop();draw()}}
function show(title,id){
 $('title').textContent=title
 for(let n of ['swaps','samples','receive'])$(n).hidden=n!==id
 $('page').showModal();$('page').scrollTop=0
}
$('preset').onclick=()=>{
 let deck=[['双九',P.first()],['杏初',N.pack([1,2,9,4],0,1,0)],['莲房',N.pack([3,6,7,2,6,5],3)],['破晓旧盘',P.dated()],['空纸',N.pack([1,1,1,1])]]
 $('choices').replaceChildren()
 for(let [name,v] of deck){
    let a=make('button',name);a.append(make('b',P.pretty(v)))
    a.onclick=()=>{commit(v);$('page').close()}
    $('choices').append(a)
 }
 show('取一张底稿','samples')
}
$('hide').onclick=()=>$('page').close()
$('swap').onclick=()=>{
 let list=P.combos(q).sort((a,b)=>a.r.wins-b.r.wins||a.r.delta-b.r.delta)
 let paint=()=>{
    let div=$('list');div.replaceChildren()
    let head=make('div')
    head.className='entry';for(let t of ['交换','胜路','抢大','最佳'])head.append(make('span',t))
    div.append(head)
    for(let {i,j,id,r:v} of list){
       if($('strict').checked&&(v.wins!==1||v.delta>=0))continue
       let a=make('button');a.className='entry';a.dataset.code=''+i+j
       for(let t of [id,v.wins,signed(v.delta),signed(v.max)])a.append(make('span',t))
       a.onclick=()=>{commit(v.q,'对调了 '+id+'。可以撤回。');$('page').close()}
       div.append(a)
    }
    if(div.children.length===1)div.append(make('p',list.length?'没有同时满足两个要求的交换。':'全盘同分。先让其中两枚不同。'))
 }
 $('strict').checked=false;$('strict').onchange=paint;paint()
 show('同一把月光','swaps')
}
$('export').onclick=()=>{
 deliver(P.playHTML(q,source),'text/html','虫笺-'+P.pretty(q)+'.html')
 $('feedback').textContent='已请求浏览器保存。题面与程序都在这份文件里，用浏览器打开就能走一盘。'
}
$('load').onclick=()=>$('file').click()
let stamp=0
$('file').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 const mark=++stamp
 try{
   if(file.size>3000)throw Error('回信超过 3 KB')
   let t=P.read(plainTable(await file.text(),3000))
   if(mark!==stamp)return
   letter=t
   $('same').textContent=(P.sign(t.q)===P.sign(q)?'与当前题面相同。':'另一张题，尚未替换。')+'　'+P.pretty(t.q)
   $('message').textContent=P.encode(t.z.moves)+'　金 '+t.z.score[0]+' 比 青 '+t.z.score[1]+'。比最优少 '+t.cost+' 分净分。'
   $('notes').replaceChildren()
   for(let a of t.issues)$('notes').append(make('p','第 '+(a.k+1)+' 手选了 '+N.letter(a.was)+'。改成 '+N.letter(a.best)+'，这一手可多保住 '+a.diff+' 分。'))
   if(!t.issues.length)$('notes').append(make('p','这局没有丢掉能保住的分。'))
   show('收到的棋谱','receive')
 }catch(err){$('feedback').textContent='回信未读入。'+err.message}
}
$('apply').onclick=()=>{if(letter)commit(letter.q);$('page').close()}
draw()
