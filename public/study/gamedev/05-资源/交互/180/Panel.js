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

const $=id=>document.getElementById(id),lib=Proposal
let session=Glaze.make(),decision=null,historyRows=[],approvedAt=null
function note(t){$('status').textContent=t}
function node(host,tag,msg,cl){
 let n=document.createElement(tag);n.textContent=msg
 if(cl)n.className=cl
 host.appendChild(n);return n
}
function record(op,meta=''){historyRows.push({n:historyRows.length+1,op,revision:session.version,meta})}
function show(){
 let v=decision
 $('stats').textContent='版本 '+session.version+'　'+(v?v.allow?'复核通过，等你决定':'存在问题，已阻止提交':'等候检查')+'。记录 '+historyRows.length+' 步。'
 $('prompt').value=lib.prompt(session);$('apply').disabled=!v?.allow;$('undo').disabled=!session.undo.length
 $('review').replaceChildren();$('gallery').replaceChildren()
 let sample=session.rows
 if(v?.allow)sample=Glaze.plan(session.rows,v.ids,{field:'threshold',mode:'add',value:5}).result
 for(let m of sample){
  let card=node($('gallery'),'div','')
  let canvas=node(card,'canvas','');canvas.width=172;canvas.height=132;canvas.setAttribute('aria-label',m.name)
  spherePreview(canvas,m)
  node(card,'span',m.id+' / '+m.threshold)
 }
 if(!v){
  for(let m of session.rows)node($('review'),'p',m.id+' '+m.name+'　'+Glaze.order(m).join(' → ')+(m.lock?'　只读':''))
  return
 }
 for(let r of v.rows){
  let row=node($('review'),'section','',r.issues.length?'problem':'ok')
  node(row,'strong',r.id+'　'+r.name+'　'+(r.locked?'只读':'可写')+'　'+(r.chosen?'提议 '+r.from+' → '+r.to:'未提议'))
  node(row,'small','实际　'+r.path.join(' → '))
  if(!r.match)node(row,'small','候选声称　'+r.raw.join(' → '))
  if(r.issues.length)node(row,'b',r.issues.join('，'))
  if(r.chosen||r.need){
   let b=node(row,'button',r.chosen?'移出候选':'加入候选')
   b.id='toggle'+r.id;b.onclick=()=>edit(r.id,r.chosen)
   if(!r.match&&r.need){
     let q=node(row,'button','按实图更新证据')
     q.onclick=()=>edit(r.id,false)
   }
  }
 }
}
function invalidate(text){
 decision=null;approvedAt=null;$('apply').disabled=true;show();note(text||'候选已变，更改后重新检查。')
}
function setRaw(a){
 $('raw').value=JSON.stringify(a,null,2)
 invalidate()
}
function edit(id,remove){
 if(!decision||approvedAt!==$('raw').value)return
 let q=JSON.parse(approvedAt)
 q.items=q.items.filter(r=>r.id!==id)
 if(!remove)q.items.push({id,path:Glaze.order(session.rows.find(r=>r.id===id))})
 record(remove?'移出':'按实际路径加入',id);setRaw(q);review()
}
function review(){
 try{
   let raw=$('raw').value
   let v=lib.inspect(session,raw)
   decision=v;approvedAt=raw
   record('检查',v.rows.map(r=>({id:r.id,chosen:r.chosen,issues:r.issues})))
   show();note(v.allow?'上方是提议后的预览。核对四件的变化，确认才会写入。':'候选存在问题，上方仍是已提交版本。可在列表里逐项修正。')
 }catch(e){record('拒绝',e.message);invalidate(e.message)}
}
function make(k){
 record('示例',k);setRaw(lib.sample(session,k))
 note('已放入候选，文档没有变化。')
}
$('make').onclick=()=>make($('example').value)
$('raw').oninput=()=>invalidate()
$('inspect').onclick=review
$('rebuild').onclick=()=>make('good')
$('apply').onclick=()=>{
 if(!decision?.allow||approvedAt!==$('raw').value){invalidate();return}
 try{
  let ids=decision.ids.slice()
  if(!lib.apply(session,approvedAt))throw Error('未写入。')
  record('提交',ids);invalidate('已提交一笔。旧候选已失效。')
 }catch(e){record('拒绝',e.message);invalidate(e.message)}
}
$('undo').onclick=()=>{if(Glaze.move(session)){record('撤销');invalidate('已还原上一笔，版本号继续递增。')}}
$('v').onclick=()=>{
 Glaze.commit(session,['M01'],{field:'threshold',mode:'set',value:session.rows[0].threshold===33?34:33},session.version)
 record('模拟外部修改');invalidate('源数据已变，原提议不能直接提交。模拟事件也记录在当前历史中。')
}
$('reset').onclick=()=>{
 if(!confirm('清空练习记录并重建初始六件？'))return
 historyRows=[];session=Glaze.make();$('memo').value='';make($('example').value)
}
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('prompt').value);note('已复制任务。')}catch{$('prompt').select();note('请用复制快捷键取走已选文字。')}
}
$('save').onclick=()=>{
 let u=URL.createObjectURL(new Blob([JSON.stringify({origin:'本地演示，不证明调用过任何模型',historyRows,revision:session.version,rows:session.rows,raw:$('raw').value,note:$('memo').value},null,2)],{type:'application/json'}))
 let a=document.createElement('a');a.href=u;a.download='180-audit.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)
}
make('extra');review()
