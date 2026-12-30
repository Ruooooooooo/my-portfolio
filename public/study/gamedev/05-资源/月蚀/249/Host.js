const F=FlightTest,$=k=>document.getElementById(k),seat=i=>F.seats[i]
let archive=[],data=F.summarize([]),index=0
const make=(tag,text)=>{let n=document.createElement(tag);if(text!=null)n.textContent=text;return n}
const label=v=>v?'乙':'甲'
function view(id,header,rows){
 let table=document.createElement('table')
 for(let [j,a] of [header,...rows].entries()){
    let tr=make('tr')
    for(let f of a){
       let cell=make(j?'td':'th')
       if(f instanceof Node)cell.append(f)
       else cell.textContent=f
       tr.append(cell)
    }
    table.append(tr)
 }
 let sc=make('div');sc.className='sc';sc.append(table)
 $(id).replaceChildren(sc)
}
function detail(i){
 index=i
 let r=data.rows[i],t=r.o
 $('number').textContent=label(t.group)+'组　'+String(t.id).padStart(3,'0')+' 号　'+(t.ended?'完成':'已中止')
 for(let [k,row] of [...$('list').querySelectorAll('tr')].entries())row.classList.toggle('active',k===i+1)
 view('proof',['题目','最初','最后','应答','改选','有提示','切出','秒'],F.plan.map((p,k)=>{
    let a=r.rows[k]
    return [p.tag,seat(a?.first??8),seat(a?.answer??8),seat(p.answer),a?.edits??'—',a?a.help?'有':'无':'—',a?a.away?'是':'否':'—',a?(a.ms/1000).toFixed(3):'—']
 }))
}
function render(message=''){
 let filled=!!archive.length
 $('label').textContent=filled?(data.origin?'演练数据　/　非真人':'现场文件　/　请核对来源'):'还没有记录'
 $('notice').textContent=message
 $('more').hidden=$('out').hidden=!filled
 $('example').disabled=filled;$('load').disabled=!!data.origin
 if(!filled){
   for(let k of ['base','list','proof','times'])$(k).replaceChildren()
   $('number').textContent='';return
 }
 let groups=data.groups,ratio=(a,n)=>n?a+' / '+n:'—'
 view('base',['版本','两题独立答对','完成六题','主问题交齐','双对含提示','跳过主问题'],groups.map((g,k)=>[label(k),ratio(g.free,g.n),g.ended,g.paired,g.both,g.skip]))
 $('base').append(make('p','只用交齐主问题的编号。'+groups.map((g,k)=>label(k)+' '+ratio(g.free,g.paired)).join('　')+'。'))
 view('list',['编号','组','练 1','练 2','题 1','题 2','题 3','题 4','独立答对两题'],data.rows.map((r,j)=>{
   let b=make('button',String(r.o.id).padStart(3,'0'));b.onclick=()=>detail(j)
   let cols=F.plan.map((p,k)=>{let a=r.rows[k];return !a?'—':seat(a.answer)+(a.correct?' ✓':' ×')+(a.help?' 提示':'')})
   return [b,label(r.o.group),...cols,r.free?'是':'否']
 }))
 view('times',['题','收到','正确','跳过','获提示','切出','改过','计时数','中位秒'],groups.flatMap((g,k)=>g.detail.map((r,j)=>[label(k)+' · '+F.plan[j].title,r.n,r.right,r.pass,r.help,r.away,r.edits,r.timed,r.median==null?'—':(r.median/1000).toFixed(4)])))
 detail(0)
}
function commit(items){
 let d=F.summarize(items)
 archive=items;data=d;render()
}
$('load').onclick=()=>$('files').click()
let ticket=0
$('files').onchange=async e=>{
 let files=[...e.target.files];e.target.value=''
 if(!files.length)return
 let epoch=++ticket
 try{
   if(files.length+archive.length>999)throw Error('超过编号范围')
   let next=[]
   for(let f of files){
      if(f.size>16000)throw Error('文件超过 16 KB')
      let s=plainTable(await f.text(),16000)
      if(s.origin!==0)throw Error('现场入口只收试飞网页导出的非演练格式')
      next.push(s)
   }
   if(epoch===ticket)commit(archive.concat(next))
 }catch(err){if(epoch===ticket)$('notice').textContent='本批未并入。'+err.message}
}
$('example').onclick=()=>{ticket++;commit(F.mock())}
$('clear').onclick=()=>{ticket++;commit([])}
$('out').onclick=()=>{
 let a=make('a'),blob=new Blob([JSON.stringify({format:'flight-summary/1',kind:data.origin?'演练，非真人':'现场文件，来源待核',groups:data.groups},null,1)],{type:'application/json'})
 let url=URL.createObjectURL(blob)
 a.href=url;a.download=data.origin?'试飞-演练汇总.json':'试飞-文件汇总.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
render()
