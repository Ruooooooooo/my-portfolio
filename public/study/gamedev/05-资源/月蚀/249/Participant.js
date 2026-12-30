const TracePlate=(()=>{
 const info='依次取走月亮。每次取走一枚后，旧影解除。从刚取走的位置顺时针跳过空位，下一枚还在的月亮被影子遮一手。若只剩最后一枚，就不遮。'
 const legend='朱圈是这次要取的月。叉是已空，斜纹是旧影。'
 const moon='<path d="M 0 -12 C 22 -34 71 -42 88 -36 Q 82 -12 59 -7 Q 54 0 40 3 Q 54 6 49 16 Q 39 43 21 31 Q 34 49 28 57 L 1 21 Z" fill="currentColor"/><path d="M 5 2 L 79 -31 Q 57 -24 54 -9 L 8 12 Z" fill="#fbf7ea"/><circle cx="35" cy="16" r="10" fill="#fbf7ea"/><circle cx="33" cy="14" r="7" fill="currentColor"/><path d="M 0 -9 Q 9 -38 21 -44" fill="none" stroke="currentColor" stroke-width="2"/><path d="M 8 -8 Q 43 -51 75 -35 L 33 -29 Z" fill="#fbf7ea"/>'
 const moth='<g color="#253f50"><g>'+moon+'</g><g transform="scale(-1 1)">'+moon+'</g><ellipse rx="7" ry="28" fill="#ae482b"/><circle cy="-19" r="7" fill="#253f50"/></g>'
 function plate(k,arc=false,sel=-1,paper=false){
   let d=FlightTest.plan[k],p='tr'+k,navy='#253f50',rust='#b54121',paperC='#fbf7ea'
   function point(i,r){return [230+Math.sin(i*Math.PI/3)*r,220-Math.cos(i*Math.PI/3)*r]}
   let s='<svg viewBox="0 0 460 440" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+d.title+'，取走 '+FlightTest.letter(d.take)+'"><defs><pattern id="'+p+'" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#fbf7ea"/><path d="M 0 0 V 7" stroke="#556873" stroke-width="3"/></pattern></defs>'
   for(let r of [159,166])s+='<circle cx="230" cy="220" r="'+r+'" fill="none" stroke="#91a097" stroke-width="1"/>'
   for(let j=0;j<6;j++){
      let [x,y]=point(j+.5,162)
      s+='<path d="M -6 -4 L 4 0 L -6 4" fill="none" stroke="#5d7170" stroke-width="2.5" transform="translate('+x+' '+y+') rotate('+(j+.5)*60+')"/>'
   }
   s+='<g transform="translate(230 217) scale(.93)">'+moth+'</g>'
   if(arc&&d.answer<6){
     let a=d.take,b=d.answer,[x,y]=point(a,115),[u,v]=point(b,115)
     s+='<path d="M '+x+' '+y+' A 115 115 0 '+(+((b-a+6)%6>3))+' 1 '+u+' '+v+'" stroke="'+rust+'" stroke-width="5" fill="none"/><path d="M -12 -8 L 7 0 L -12 8 Z" fill="'+rust+'" transform="translate('+u+' '+v+') rotate('+(b*60)+')"/>'
   }
   for(let j=0;j<6;j++){
     let [x,y]=point(j,162),gone=!(d.s.bits&(1<<j)),dark=d.s.shade===j
     s+='<g transform="translate('+x+' '+y+')" data-i="'+j+'">'
     if(!paper)s+='<circle r="53" fill="transparent"/>'
     if(j===sel)s+='<circle r="53" fill="#6c977924" stroke="#2e7059" stroke-width="3"/>'
     if(d.take===j)s+='<circle r="45" stroke="'+rust+'" fill="none" stroke-width="4"/>'
     let paint=dark?'url(#'+p+')':gone?'none':'#f0d594'
     s+='<circle r="37" stroke="'+navy+'" fill="'+paint+'" stroke-width="1.8" '+(gone?'stroke-dasharray="3 5"':'')+'/>'
     if(gone)s+='<path d="M -16 -15 L 16 15 M -16 15 L 16 -15" stroke="#798b8f" fill="none" stroke-width="3"/>'
     else s+='<circle r="23" fill="'+(dark?navy:'#f0d594')+'"/>'
     let px=+Math.sign(x-230)
     let xx=gone?(px===0?54:px*55):0,yy=gone?16:9
     s+='<text x="'+xx+'" y="'+yy+'" font-family="Georgia,serif" font-weight="bold" font-size="28" fill="'+(dark?paperC:navy)+'" text-anchor="middle">'+FlightTest.letter(j)+'</text></g>'
   }
   return s+'</svg>'
 }
 return {plate,moth,info,legend}
})()

const F=FlightTest,G=TracePlate,$=s=>document.getElementById(s)
let o=null,mode='setup',q=null,picks=[],since=0,away=0
$('rule').textContent=G.info;$('legend').textContent=G.legend
$('logo').innerHTML=G.moth
function phase(n){
 mode=n
 for(let s of ['task','setup','finish'])$(s).hidden=s!==n
 $('stop').hidden=n!=='task'
}
function paint(){
 let arc=q.k<2&&o.group===1
 $('sheet').innerHTML=G.plate(q.k,arc,picks.at(-1))
 for(let [i,b] of [...$('choices').children].entries()){
   b.setAttribute('aria-pressed',String(picks.at(-1)===i))
   b.disabled=!!$('ok').dataset.next
 }
 $('ok').disabled=!picks.length
}
function ask(){
 q=F.plan[o.steps.length];picks=[];away=0
 $('part').textContent=q.title;$('feedback').textContent=''
 $('help').disabled=false;$('help').checked=false
 $('request').textContent='取走 '+F.letter(q.take)+'，接下来遮住哪一枚？'
 $('ok').textContent='确定';$('ok').dataset.next=''
 paint();since=performance.now()
}
function respond(j){
 if(mode!=='task'||!q||$('ok').dataset.next)return
 if(picks.at(-1)===j)return
 if(picks.length===50)picks.pop()
 picks.push(j);paint()
}
for(let i=0;i<8;i++){
 let b=document.createElement('button')
 b.textContent=F.seats[i];b.onclick=()=>respond(i)
 $('choices').append(b)
}
$('sheet').onclick=e=>{let a=e.target.closest('[data-i]');if(a)respond(+a.dataset.i)}
$('begin').onsubmit=e=>{
 e.preventDefault();o=F.body(+$('code').value,+$('group').value)
 F.parse(o);phase('task');ask()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='task'&&!$('ok').dataset.next)away=1})
function end(){
 phase('finish')
 o.ended=+(o.steps.length===6)
 F.parse(o)
 $('endText').textContent=o.ended?'谢谢，已经答完。':'这一趟先到这里。'
 $('local').textContent='有 '+o.steps.length+' 次确定的回答。可以保存一份不含姓名的文件，也可以清空。没有上传。'
 q=null;picks=[]
}
$('ok').onclick=()=>{
 if(mode!=='task'||!picks.length)return
 if($('ok').dataset.next){ask();return}
 let item={index:q.k,picks:picks.slice(),ms:Math.min(7200000,Math.max(0,Math.round(performance.now()-since))),away,help:+$('help').checked}
 o.steps.push(item)
 if(q.k<2){
   $('ok').dataset.next='1';$('ok').textContent='继续'
   $('help').disabled=true
   $('feedback').textContent=q.k===0?'取走 C，旧影解除，顺时针下一枚是 D。':'取走 A，B 已经空了，影子落在 C。'
   paint()
 }else if(o.steps.length<6)ask()
 else end()
}
$('stop').onclick=end
$('get').onclick=()=>{
 let a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}))
 a.href=url;a.download='试飞-'+String(o.id).padStart(3,'0')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2200)
}
$('discard').onclick=()=>{
 o=null;q=null;picks=[];phase('setup');$('code').value='';$('sheet').replaceChildren()
 $('part').textContent=$('feedback').textContent=$('request').textContent=$('local').textContent=''
 $('help').checked=false;for(let b of $('choices').children)b.removeAttribute('aria-pressed')
}
document.addEventListener('keydown',e=>{
 if(mode!=='task'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT')return
 if(/^[a-f]$/i.test(e.key)){e.preventDefault();respond(e.key.toUpperCase().charCodeAt(0)-65)}
})
