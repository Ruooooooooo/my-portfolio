function spherePreview(canvas,m){
 const w=canvas.width,h=canvas.height,g=canvas.getContext('2d'),a=g.createImageData(w,h),pixels=a.data
 const rgb=v=>v.slice(1).match(/../g).map(q=>parseInt(q,16)/255)
 const [shadow,base,lit]=Glaze.palette[m.palette].map(rgb)
 const sat=v=>Math.min(1,Math.max(0,v)),mix=(a,b,t)=>a+(b-a)*t
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){
  let x=(i-w*.5)/(h*.408),y=(j-h*.47)/(h*.408),r=x*x+y*y
  let light=sat(.85-j/h*.48-x*.04),cast=Math.exp(-((y-1.01)**2*140+(x-.2)**2*2.7))
  let bg=[mix(.12,.2,light),mix(.2,.31,light),mix(.23,.36,light)].map(v=>v*(1-.65*cast))
  let color=bg
  if(r<=1){
   let z=Math.sqrt(1-r),L=sat(-.52*x-.64*y+.565685*z),rim=1-z,H=.5-.5*y
   let v=Glaze.sample(m,L,rim,H)
   let glint=Math.pow(sat(-.291*x-.361*y+.885*z),90)
   let lip=Math.pow(sat(rim),3)*sat(-2*x)
   color=base.map((v0,n)=>sat(mix(shadow[n],mix(v0,lit[n],.19*L),v)+.55*glint+lip*.28+(.018*Math.cos(y*110+z*4)))*(.96+.04*L))
  }
  for(let n=0;n<3;n++)pixels[k+n]=Math.round(color[n]*255)
  pixels[k+3]=255
 }
 g.putImageData(a,0,0)
}
function pathPreview(c,m){
 const g=c.getContext('2d'),lib=Glaze
 g.fillStyle='#11343a';g.fillRect(0,0,1260,350)
 if(!m)return
 let seq=lib.order(m)
 function text(t,x,y,k,col='#fff1cf'){g.fillStyle=col;g.font='500 '+k+'px system-ui';g.fillText(t,x,y)}
 text(m.id+'  /  '+m.name+'　有效路径',36,53,32)
 seq.forEach((k,i)=>{
   let x=36+304*i,y=103
   g.fillStyle=k==='paint'?'#a94421':i===0?'#32637c':'#14655f'
   g.fillRect(x,y,244,128)
   text(lib.nodes[k],x+20,y+51,34)
   text(k==='band'?'T '+m.threshold+'　±'+m.feather:k==='paint'?lib.themes[m.palette]:'0 → 1',x+20,y+101,27)
   if(i+1<seq.length)text('→',x+250,y+80,47)
 })
 let inactive=Object.keys(lib.inputs).filter(k=>!seq.includes(k)).map(k=>lib.nodes[k])
 text('未进入最后输出的处理节点　'+(inactive.join('、')||'无'),36,303,27,'#b6e1d5')
}
const $=id=>document.getElementById(id),lib=Glaze
let session=lib.make(),chosen=['M01','M02','M03'],draft=null,compare=false,canvases=[],seen=new WeakMap()
function add(host,tag,text){
 let n=document.createElement(tag);n.textContent=text;host.appendChild(n);return n
}
for(let m of session.rows){
 const l=add($('gallery'),'label',''),c=add(l,'canvas',''),row=add(l,'div','')
 c.width=288;c.height=214;c.setAttribute('aria-label',m.name+' 预览')
 let box=add(row,'input','')
 box.type='checkbox';box.id=m.id;box.checked=chosen.includes(m.id)
 add(row,'b',m.id+' '+m.name)
 let q=add(l,'small','')
 q.id='small'+m.id;canvases.push(c)
 box.onchange=()=>updateSelection()
}
function value(v){return lib.nodes[v]||lib.themes[v]||String(v)}
function message(t){$('alert').textContent=t}
function updateSelection(ids){
 if(ids)session.rows.forEach(m=>$(m.id).checked=ids.includes(m.id))
 chosen=session.rows.map(m=>m.id).filter(id=>$(id).checked);stop();message('选择集已更新。改参数后重新预览。')
}
for(let [k,v] of Object.entries(lib.labels))add($('field'),'option',v).value=k
function form(){
 let k=$('field').value,n=['threshold','feather'].includes(k),rel=$('mode').value==='add',t=k==='threshold'
 $('modeBox').hidden=$('numberBox').hidden=!n;$('choiceBox').hidden=n
 if(n){
   let low=rel?(t?-100:-24):t?0:1,high=t?100:rel?24:25
   $('slider').min=low;$('slider').max=high
   $('limit').textContent=(rel?'增量 ':'取值 ')+low+' 到 '+high
   $('val').value=$('slider').value=rel?'5':t?'40':'5'
 }else{
   $('choice').replaceChildren()
   let ops=k==='palette'?Object.keys(lib.themes):lib.inputs[k]
   for(let id of ops)add($('choice'),'option',value(id)).value=id
 }
 stop();message('参数已切换。请修改取值，或点「按当前值预览」。')
}
function read(){
 let k=$('field').value,n=['threshold','feather'].includes(k)
 return {field:k,mode:n?$('mode').value:'set',value:n?$('val').valueAsNumber:$('choice').value}
}
function stop(){
 draft=null;compare=false;draw()
}
function propose(){
 compare=false;draft=null
 try{
  let delta=read(),p=lib.plan(session.rows,chosen,delta)
  draft={revision:session.version,chosen:chosen.slice(),delta,...p}
  message(p.changed?'仅预览。核对全部变化再提交。':'没有可提交的变化。')
 }catch(e){message(e.message+' 已保留已提交版本。')}
 draw()
}
function draw(){
 let rows=draft&&!compare?draft.result:session.rows
 let field=$('field').value,sel=session.rows.filter(m=>chosen.includes(m.id)),raw=[...new Set(sel.map(m=>value(m[field])))]
 $('mix').textContent='已提交的'+lib.labels[field]+'　'+(raw.length>1?'多值（'+raw.join('、')+'）':raw[0]||'未选择')
 $('stats').textContent='版本 '+session.version+'　选中 '+chosen.length+' 件　'+(draft?compare?'对照提交前':'预览改动 '+draft.changed+' 件':'当前已提交')
 $('apply').disabled=!draft?.changed||compare;$('compare').disabled=!draft;$('compare').textContent=compare?'看预览':'看提交前'
 $('undo').disabled=!session.undo.length;$('redo').disabled=!session.redo.length
 rows.forEach((m,i)=>{
   let c=canvases[i],cache=JSON.stringify(m)
   if(seen.get(c)!==cache){spherePreview(c,m);seen.set(c,cache)}
   $('small'+m.id).textContent=(m.lock?'只读 · ':'')+'分界 '+m.threshold+'　±'+m.feather+'　'+lib.themes[m.palette]
 })
 $('diff').replaceChildren()
 if(draft)for(let d of draft.diff){
   add($('diff'),'p',d.id+'　'+value(d.from)+' → '+value(d.to)+'　'+d.action+(d.relevant?'':' · 未接输出'))
 }
 let first=rows.find(m=>chosen.includes(m.id))
 pathPreview($('graph'),first)
 $('ports').textContent=first?first.id+'　分阶 ← '+value(first.band)+'　反相 ← '+value(first.invert)+'　配色 ← '+value(first.paint):'未选材质'
 $('history').replaceChildren()
 add($('history'),'h3','可撤销 '+session.undo.length+'　可重做 '+session.redo.length)
 for(let u of session.undo.slice(-5).reverse())add($('history'),'p',lib.labels[u.delta.field]+'　'+(u.delta.mode==='add'?'加 ':'设为 ')+value(u.delta.value)+'　'+u.diff.filter(d=>d.action==='修改').map(d=>d.id).join(' '))
}
$('apply').onclick=()=>{
 if(!draft||compare)return
 try{
  let d=draft
  if(lib.commit(session,d.chosen,d.delta,d.revision))message('已提交 '+d.changed+' 件，可撤销一次还原。')
 }catch(e){message(e.message)}
 stop()
}
function undo(back){
 if(lib.move(session,back))message(back?'已撤销一笔，按每件原值还原。':'已重做一笔。')
 else message('没有相应历史。')
 stop()
}
$('undo').onclick=()=>undo(true);$('redo').onclick=()=>undo(false)
$('all').onclick=()=>updateSelection(session.rows.map(m=>m.id))
$('clear').onclick=()=>updateSelection([])
$('initial').onclick=()=>updateSelection(['M01','M02','M03'])
$('cancel').onclick=()=>{stop();message('预览已撤去。')}
$('compare').onclick=()=>{if(draft){compare=!compare;draw()}}
$('preview').onclick=propose
$('field').onchange=$('mode').onchange=form
$('slider').oninput=()=>{$('val').value=$('slider').value;propose()}
$('val').oninput=()=>{if(Number.isFinite($('val').valueAsNumber))$('slider').value=$('val').value;propose()}
$('choice').onchange=propose
$('download').onclick=()=>{
 let u=URL.createObjectURL(new Blob([JSON.stringify({schema:1,revision:session.version,rows:session.rows},null,2)],{type:'application/json'})),a=document.createElement('a')
 a.href=u;a.download='178-glaze-v'+session.version+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)
 message('已请求下载已提交参数，不含预览和撤销历史。')
}
$('load').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 let file=e.target.files[0];e.target.value='';if(!file)return
 try{
  if(file.size>100000)throw Error('文件过大')
  let data=JSON.parse(await file.text())
  if(data.schema!==1)throw Error('格式版本不支持。')
  let next=lib.make(data.rows)
  if(!confirm('将从文件恢复六件材质并清掉当前撤销历史。继续吗？'))return
  session=next;stop();message('已恢复，新会话从版本 0 开始。')
 }catch(err){message('恢复失败。'+err.message.slice(0,100))}
}
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.altKey||e.repeat)return
 if(e.key==='Escape'){stop();message('预览已撤去。');return}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){
  e.preventDefault();undo(!e.shiftKey)
 }
})
form()
