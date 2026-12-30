const $=id=>document.getElementById(id),canvas=$('art'),rig=TrialRenderer.make(canvas)
let live=false,paused=false,viewOnly=true,origin=0,ms=0,cursor=0,lastScreen=-1,runID,commands,cancelAt,data,mine,press=false,lastSample=0,measuring=false,vol=0,lastBatch=null
let keys=new Set(),pointer=new Map(),inputQueue=[],archive=[]
function options(){
 return {quality:+$('quality').value,detail:$('info').checked,day:$('day').checked,weather:$('fog').checked,metal:!$('frost').checked,soft:$('soft').checked}
}
function held(code){return keys.has(code)||Array.from(pointer.values()).includes(code)}
function input(){
 let x=+(held('KeyD')||held('ArrowRight'))-+(held('KeyA')||held('ArrowLeft')),
     z=+(held('KeyS')||held('ArrowDown'))-+(held('KeyW')||held('ArrowUp'))
 let cmd={dx:x,dz:z,press};press=false;return cmd
}
function change(id,down,ptr=null){
 if(!live||viewOnly||paused)return
 if(id==='Space'&&down)press=true
 if(ptr===null){if(down)keys.add(id);else keys.delete(id)}
 else {if(down)pointer.set(ptr,id);else pointer.delete(ptr)}
 let at=(performance.now()-origin)/ms
 inputQueue.push({at:Math.max(0,Math.ceil(at)),cmd:input()})
}
const allow=['KeyW','KeyA','KeyS','KeyD','Space','ArrowUp','ArrowLeft','ArrowDown','ArrowRight']
document.addEventListener('keydown',e=>{
 if(!live||paused||viewOnly||!allow.includes(e.code)||e.metaKey||e.altKey||e.ctrlKey)return
 e.preventDefault();if(!e.repeat)change(e.code,true)
})
document.addEventListener('keyup',e=>{if(allow.includes(e.code))change(e.code,false)})
for(let btn of document.querySelectorAll('[data-key]')){
 btn.onpointerdown=e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);change(btn.dataset.key,true,e.pointerId)}
 btn.onpointerup=btn.onpointercancel=btn.onlostpointercapture=e=>{if(pointer.has(e.pointerId))change(btn.dataset.key,false,e.pointerId)}
}
let heldCmd=SealTrial.empty()
function get(f){
 let shield=false
 while(inputQueue.length&&inputQueue[0].at<=f){
  let r=inputQueue.shift();heldCmd=r.cmd;shield=shield||heldCmd.press
 }
 return {dx:heldCmd.dx,dz:heldCmd.dz,press:shield}
}
function clearInput(){
 keys.clear();pointer.clear();press=false;heldCmd=SealTrial.empty();inputQueue=[]
}
function log(msg){$('banner').textContent=msg}
function draw(f){
 let s=data[f];lastScreen=f
 let r=rig.paint(s,options())
 $('frame').value=f;$('frameV').value='F'+f+' / '+(f/60).toFixed(3)+' s'
 $('stats').innerHTML='中心距 '+r.dist.toFixed(4)+' m　生命 '+s.health+'<br>本轮已判定 '+s.hitCount+' 次　'+TrialRenderer.hud[s.verdict]+'<br>活粒 '+r.parts+'　拖尾 '+r.trail+' 段<br>盾 '+(s.guard<0?'未用':'F'+s.guard+' 到 F'+(s.guard+8))
}
function idle(){
 cancelAnimationFrame(runID);live=false;paused=false;clearInput()
 for(let k of ['script','frame','every','slow','save','import','measure'])$(k).disabled=measuring
 $('stop').textContent='暂停'
}
function seek(f){
 if(measuring)return
 if(live&&!viewOnly){log('先完成本轮，或重新选择挑战。');return}
 idle();draw(Math.min(72,Math.max(0,f)))
}
function record(){
 let summary=SealTrial.snapshot(commands,cancelAt)
 let where=summary.events[0]
 archive.unshift('F'+where.f+'　'+TrialRenderer.hud[where.event]+'　距中心 '+Math.hypot(where.x,where.z).toFixed(3)+' m　盾 '+(where.guard<0?'无':'F'+where.guard))
 archive=archive.slice(0,6);$('history').textContent='最近记录　'+archive.join('　／　')
}
function finish(){
 draw(72);if(!viewOnly){mine=SealTrial.snapshot(commands,cancelAt);$('script').value='mine';record()}
 idle();log((viewOnly?'回放完成':'挑战完成')+'。'+TrialRenderer.hud[data[72].verdict]+'。可定位 F36 或切换质量再回放。')
}
function loop(now){
 if(!live||paused)return
 let f=Math.min(72,Math.floor((now-origin)/ms)),period=+$('every').value
 if(f<0){
  let t=Math.max(0,Math.ceil((origin-now)/100))
  log('准备　'+(t/10).toFixed(1)+' s　·　可以先按住方向')
  let g=canvas.getContext('2d');g.fillStyle='#102c3a';g.fillRect(0,0,canvas.width,canvas.height);g.fillStyle='#fdf3d6';g.font='46px system-ui';g.textAlign='center';g.fillText('准备　'+(t/10).toFixed(1),576,328)
 }else{
   if(cursor===0)log(viewOnly?'正在回放记录。':'走出大圈，或在落地前举盾。')
   while(cursor<=f){
    if(!viewOnly){let cmd=get(cursor);commands[cursor]=cmd;data[cursor]=SealTrial.step(cursor?data[cursor-1]:SealTrial.setup(),cmd,-1)}
    cursor++
   }
   let present=Math.floor(f/period)*period
   if(f===72){finish();return}
   if(lastScreen!==present)draw(present)
 }
 runID=requestAnimationFrame(loop)
}
function start(replay){
 if(measuring)return
 if(live&&!viewOnly&&replay){log('先完成本轮，或重新开始。');return}
 idle();live=true;viewOnly=replay;ms=1000/60*($('slow').checked?4:1);origin=performance.now()+(replay?0:1000);cursor=0;lastScreen=-1
 if(!replay){commands=[];data=[];cancelAt=-1}
 for(let k of ['script','frame','every','slow','save','import','measure'])$(k).disabled=true
 runID=requestAnimationFrame(loop)
}
function pause(){
 if(!live)return
 if(paused){origin+=performance.now()-lastSample;paused=false;$('stop').textContent='暂停';runID=requestAnimationFrame(loop)}
 else{paused=true;lastSample=performance.now();cancelAnimationFrame(runID);clearInput();$('stop').textContent='继续';log('已暂停，松开移动键。继续后重新按住方向。')}
}
window.addEventListener('blur',()=>{if(live&&!paused)pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&live&&!paused)pause()})
function setup(){
 if(measuring)return;idle()
 let k=$('script').value;cancelAt=k==='23'?23:-1
 if(k==='mine'&&!mine){$('script').value=k='28';log('还没有完整的挑战记录，先看 F28 举盾。')}
 if(k==='mine'){
  let doc=SealTrial.validate(mine);commands=doc.commands;cancelAt=doc.cancelAt
 }else commands=SealTrial.commands(k==='16'||k==='17'?+k:80,k==='27'||k==='28'?+k:-1)
 data=SealTrial.replay(commands,cancelAt).records
 draw(k==='23'?23:36)
}
$('script').onchange=()=>{log('已切换样本，按回放从开头观看。');setup()}
$('start').onclick=()=>start(false);$('watch').onclick=()=>start(true);$('stop').onclick=pause
$('one').onclick=()=>seek(lastScreen+1);$('land').onclick=()=>seek(36)
$('frame').oninput=()=>seek(+$('frame').value)
for(let k of ['quality','info','soft','day','fog','frost'])$(k).onchange=()=>{if(!live&&!measuring)draw(lastScreen)}

function file(obj,name,type){
 let a=document.createElement('a'),url=URL.createObjectURL(new Blob([obj],{type}))
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
$('save').onclick=()=>{
 if(live||measuring)return
 let doc=SealTrial.snapshot(commands,cancelAt,{options:options(),every:+$('every').value,slow:$('slow').checked})
 file(JSON.stringify(doc,null,2),'Seal-'+doc.outcome+'.json','application/json')
}
$('png').onclick=()=>{let a=document.createElement('a');a.href=canvas.toDataURL();a.download='Seal-F'+lastScreen+'.png';a.click()}
$('import').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 let f=e.target.files[0];if(!f)return
 try{
  if(f.size>250000)throw Error('太大')
  let o=JSON.parse(await f.text());SealTrial.validate(o);if(live||measuring)return
  mine=o;$('script').value='mine';setup();log('已按命令重新计算，保留本机当前画质和显示选项。')
 }catch(q){log('未载入，文件格式或命令不符合本章约定。')}
 e.target.value=''
}
const controls=Array.from(document.querySelectorAll('input,button,select'))
$('measure').onclick=async()=>{
 if(live||measuring)return
 let v=lastScreen,local=options(),q=TrialRenderer.make(canvas),rows=[],cost=[]
 measuring=true
 for(let e of controls)e.disabled=true
 let total=219
 for(let i=0;i<total;i++){
  if(i%4===0){$('result').textContent='绘制提交　'+i+' / '+total;await new Promise(ok=>requestAnimationFrame(ok))}
  let k=i%73,start=performance.now()
  q.paint(data[k],local)
  let a=performance.now()-start
  if(i>=73){rows.push([i-73,a]);cost.push(a)}
 }
 cost.sort((a,b)=>a-b)
 lastBatch={rows,options:local}
 $('result').textContent='本轮质量 '+['低','中','高'][local.quality]+'　样本 146　中位 '+((cost[72]+cost[73])/2).toFixed(3)+' ms　P95 '+cost[138].toFixed(3)+' ms。仅为浏览器 Canvas 提交，不等于 GPU 耗时。'
 for(let e of controls)e.disabled=false
 measuring=false;draw(v)
}
$('csv').onclick=()=>{if(lastBatch)file('frame,ms\n'+lastBatch.rows.map(q=>q.join(',')).join('\n'),'Canvas-Q'+lastBatch.options.quality+'.csv','text/csv')}
setup()
