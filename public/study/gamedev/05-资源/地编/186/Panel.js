const $=s=>document.getElementById(s),ctx=$('board').getContext('2d'),pad=[...document.querySelectorAll('#pad button')]
let session,first=null,trail=false,feedback
const modeNames={open:'送灯罩',light:'避巡光',rush:'交班',trap:'旧版巡光'},hintNames={jump:'跃到对岸',ride:'坐船',rack:'领托架',bridge:'摇轮',put:'放回灯罩',take:'取灯罩',finish:'交付'}
function start(){
 session=FerryRecord.fresh($('task').value,$('sign').value)
 first=null;feedback=Carry.say.start
 $('tip').textContent='点击按钮显示下一步，会记一次求助。'
 paint()
}
function paint(){
 let s=session.s,road=trail?[...session.stack,s]:[],k=Carry.tile(s.x,s.y)
 Board(ctx,s,{trail:road,sign:session.sign==='B'})
 $('status').textContent='本局　'+modeNames[session.mode]+'　·　路牌 '+session.sign+'　·　'+s.t+' 拍'
 $('stats').textContent='所在格 ('+s.x+', '+s.y+')　'+(Carry.loc[k]||'巷道')+'　／　'+(s.end?Carry.say[s.end]:s.hold?'回南岸交灯台，按 E 交付':'去北岸玻璃房，按 E 取罩')
 $('msg').textContent=feedback
 $('brief').textContent=['light','trap'].includes(s.mode)?'巡光每个有效动作推进一拍。红条为当前照射格，红色虚框是下一拍。动作结束时站在新光区就失败。':s.mode==='rush'?'34 拍内送达。无效输入不扣时间。':'每次过断栈和登船都要踩在对应格上按 E。'
 $('next').textContent=s.end?'撤回后可重试，或先导出这次操作。':'操作记录 '+session.rows.length+' 条　·　求助 '+session.rows.filter(q=>q.kind==='hint').length+' 次'
 $('bag').replaceChildren(...[[s.hold?'抱着灯罩':'空手',s.hold],[s.ticket?'船签 1':'船签 0',s.ticket],[s.rack?'有托架':'无托架',s.rack],[s.down?'桥已落':'桥吊起',s.down]].map(([label,on])=>{let p=document.createElement('span');p.textContent=label;p.className=on?'on':'';return p}))
 $('undo').disabled=!session.stack.length;$('hint').disabled=!!s.end;pad.forEach(b=>b.disabled=!!s.end)
}
function input(key){
 if(session.s.end&&key!=='Z')return
 if(key==='Z'&&!session.stack.length)return
 if(first===null)first=performance.now()
 let row
 try{row=FerryRecord.push(session,key,!session.rows.length?0:Math.max(0,Math.round(performance.now()-first)))}catch(e){feedback=e.message;paint();return}
 if(row.kind!=='hint')$('tip').textContent='按当前状态重新求解。'
 if(row.kind==='hint'){
  let p=Carry.plan(session.s)
  let action=p&&p.path[0]
  let verb=p?(hintNames[Carry.move(session.s,action).kind]||Carry.words[action]):''
  $('tip').textContent=p?'可行最短路线还需 '+p.path.length+' 拍。下一步试 '+verb+'。':'按当前规则无法完成。试着撤回一步，找出哪条路断了。'
  feedback=$('tip').textContent
 }else if(key==='Z')feedback='已撤回一条玩法输入。'
 else feedback=session.s.end?Carry.say[session.s.end]:Carry.say[row.kind]
 paint()
}
for(let b of pad)b.onclick=()=>input(b.dataset.k)
$('undo').onclick=()=>input('Z')
$('hint').onclick=()=>input('?')
$('begin').onclick=start
$('reset').onclick=()=>{$('task').value=session.mode;$('sign').value=session.sign;start()}
$('trail').onclick=()=>{trail=!trail;$('trail').setAttribute('aria-pressed',trail);paint()}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return
 if(e.key===' '&&e.target.tagName!=='CANVAS'&&e.target.tagName!=='BODY')return
 let k={w:'U',s:'D',a:'L',d:'R',e:'E',' ':'T',arrowup:'U',arrowdown:'D',arrowleft:'L',arrowright:'R'}[e.key.toLowerCase()]
 if(k){e.preventDefault();input(k)}
})
$('save').onclick=()=>{
 let a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(FerryRecord.pack(session),null,2)],{type:'application/json'}))
 a.href=url;a.download='Carry-'+session.mode+'-'+session.sign+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
start()
