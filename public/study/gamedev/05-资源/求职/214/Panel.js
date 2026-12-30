const ui=k=>document.getElementById(k),cv=ui('view'),H=Hoist,driver=Renderer(cv,glsl)
const nums={hour:['天光关键帧',0,100,1],shop:['顶灯',0,4,.01],bounce:['暖反弹',0,.7,.005],oil:['备用油灯',0,8,.05],pos:['油灯 X',-.4,3,.01],height:['油灯高度',.6,2.8,.01],fog:['雾密度',0,.16,.001],ev:['曝光补偿',-3,5,.05]}
const initial={...H.presets.work,pos:2.21,height:1.62,scale:1280,mode:2,debug:0,shot:0}
let last,vopts,scene,stamp='',other={...initial,...H.presets.rescue},raf,measured,playing=false,busy=false
for(let [i,[t]] of H.views.entries())ui('shot').add(new Option(t,i))
for(let [i,t] of ['完整','固有色','油灯贡献','直射与光束','标识','灰度','顶灯贡献','环境与暖反弹','曝光伪色'].entries())ui('debug').add(new Option(t,i))
for(let [k,[t,a,b,d]] of Object.entries(nums))ui('knobs').insertAdjacentHTML('beforeend','<label>'+t+'<output id="'+k+'V"></output><input type="range" min="'+a+'" max="'+b+'" step="'+d+'" id="'+k+'"></label>')
const keys=[...Object.keys(nums),'shot','mode','scale','debug']
function params(){return Object.fromEntries(keys.map(k=>[k,+ui(k).value]))}
function stop(){cancelAnimationFrame(raf);playing=false;ui('sweep').textContent='过一遍灯光'}
function draw(){
 let p=params(),s=p.pos+' '+p.height
 if(s!==stamp){
  scene=Quay.make({oil:[p.pos,p.height,4.92]});stamp=s
 }
 if(p.scale!==cv.width){cv.width=p.scale;cv.height=p.scale*9/16}
 for(let k in nums)ui(k+'V').textContent=p[k]
 vopts=H.params(p)
 last=driver.render(scene,H.views[p.shot].slice(1),vopts)
 ui('stats').textContent=H.views[p.shot][0]+'　'+ui('debug').selectedOptions[0].text+'　'+cv.width+' × '+cv.height+'　'+last.passes+' 趟 / '+last.calls+' 次绘制　'+last.triangles+' 个三角形提交'
}
function show(p){for(let k of keys)ui(k).value=p[k];draw()}
function edit(){stop();measured=null;ui('read').textContent='显示参数已变，需重新查表。'}
for(let k of keys)ui(k).oninput=()=>{edit();draw()}
for(let [k,v] of Object.entries(H.presets)){
 let b=document.createElement('button');b.textContent=v.name;b.id=k;b.onclick=()=>{edit();show({...params(),...v,debug:0})}
 ui('presets').append(b)
}
function pixels(){
 let gl=cv.getContext('webgl2'),p=new Uint8Array(cv.width*cv.height*4)
 gl.readPixels(0,0,cv.width,cv.height,gl.RGBA,gl.UNSIGNED_BYTE,p)
 return p
}
function meter(){
 stop()
 let p=params();show({...p,debug:0});let full=pixels()
 show({...p,debug:4});let m=H.analyze(full,pixels())
 show(p);measured={params:p,...m}
 const f=x=>x===null?'无':x.toFixed(1)
 ui('read').textContent='完整层亮度码中位。手轮 '+f(m.wheel.median)+'，背板 '+f(m.plate.median)+'，差 '+f(m.gap)+'。全帧任一通道满码 '+(100*m.all.clip/m.all.n).toFixed(2)+'%。区域像素 '+m.wheel.n+' / '+m.plate.n+'。'
 return measured
}
ui('meter').onclick=meter;ui('lock').onclick=()=>{other=params();ui('read').textContent='已记住全部参数。'}
ui('pair').onclick=()=>{edit();let p=params();show(other);other=p};ui('reset').onclick=()=>{edit();show(initial)}
ui('sweep').onclick=()=>{
 if(playing)return stop()
 edit();playing=true;ui('sweep').textContent='暂停'
 let arr=[0,52,98,99,128,157,190],pieces=['work','even','late','out','out','rescue','rescue'].map(k=>H.presets[k])
 let i=0,p={...params(),debug:0}
 function loop(){
  let t=arr.findIndex(x=>x>i)
  if(t<0)return stop()
  let f=(i-arr[t-1])/(arr[t]-arr[t-1])
  for(let k of ['hour','shop','oil','fog','ev','bounce'])p[k]=pieces[t-1][k]*(1-f)+pieces[t][k]*f
  show(p);i++;raf=requestAnimationFrame(loop)
 }
 loop()
}
function save(name,href){let a=document.createElement('a');a.download=name;a.href=href;a.click()}
ui('save').onclick=()=>{
 let href=URL.createObjectURL(new Blob([JSON.stringify({params:params(),submitted:last,measured,search:window.scanResult??null,gpu:window.gpuResult??null},null,2)],{type:'application/json'}))
 save('绞盘灯位.json',href);setTimeout(()=>URL.revokeObjectURL(href),1000)
}
ui('snap').onclick=()=>save('绞盘.png',cv.toDataURL())
show(initial)
async function gpuTime(){
 if(busy)return
 stop()
 const gl=cv.getContext('webgl2'),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
 if(!ext){ui('read').textContent='此后端未开放独立 GPU 时钟，请保留画质记录。';return}
 const before=params(),sel=Array.from(document.querySelectorAll('input,button,select')),spin=()=>new Promise(done=>setTimeout(done,12))
 busy=true;sel.forEach(b=>b.disabled=true)
 let q=null
 try{
  let test={...before,debug:0}
  show(test)
  let pos=H.views[test.shot].slice(1)
  const v={...vopts},rows=[]
  gl.getParameter(ext.GPU_DISJOINT_EXT)
  for(let r=-3;r<15;r++){
   let row={}
   for(let j=0;j<3;j++){
    const k=((r%2===0?j:2-j)+r+6)%3
    ui('read').textContent='GPU 异步查询 · '+(r+4)+' / 18 · 光束采样档 '+k
    q=gl.createQuery()
    gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
    try{driver.render(scene,pos,{...v,mode:k})}finally{gl.endQuery(ext.TIME_ELAPSED_EXT)}
    gl.flush()
    let done=false
    for(let i=0;i<200;i++){
     await spin()
     if(gl.isContextLost()||gl.getParameter(ext.GPU_DISJOINT_EXT))throw Error('时钟中断，本批作废')
     if(gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)){done=true;break}
    }
    if(!done)throw Error('等待计时超时')
    let ns=gl.getQueryParameter(q,gl.QUERY_RESULT);gl.deleteQuery(q);q=null
    if(!Number.isFinite(ns)||ns<=0)throw Error('时间戳无效，本批作废')
    row[k]=ns/1e6
   }
   if(r>=0)rows.push(row)
  }
  let median=[0,1,2].map(i=>rows.map(r=>r[i]).sort((a,b)=>a-b)[7])
  window.gpuResult={kind:'GPU elapsed whole render ms, EXT_disjoint_timer_query_webgl2',params:test,rows,median}
  ui('read').textContent='GPU 时间中位数，毫秒。关 / 8 / 32　'+median.map(x=>x.toFixed(3)).join(' / ')+'。稳定投影缓存和场景绘制，见参数单。'
 }catch(e){ui('read').textContent=e.message}
 finally{if(q)gl.deleteQuery(q);sel.forEach(b=>b.disabled=false);busy=false;show(before)}
}
ui('gpu').onclick=gpuTime
async function sweep(){
 if(busy)return
 stop()
 const previous=params(),sel=Array.from(document.querySelectorAll('input,button,select'))
 busy=true;sel.forEach(k=>k.disabled=true)
 try{
  let all=[],shots=[0,1,2,3],p={...initial,...H.presets.rescue,scale:640}
  show(p)
  let bare={...scene,items:scene.items.filter(k=>k.name!=='Oil_Light')}
  bare.count=bare.items.reduce((s,k)=>s+k.faces.length,0)
  let base=shots.map(i=>{
   driver.render(bare,H.views[i].slice(1),H.params({...p,debug:4}))
   return H.analyze(new Uint8Array(640*360*4),pixels()).wheel.n
  })
  for(let pos of [-.4,-.15,.1,.35,1.8,2.05,2.3,2.55])for(let height of [.85,1.55,2.3]){
    ui('read').textContent='备用灯候选 '+(all.length+1)+' 至 '+(all.length+2)+' / 48'
    await new Promise(done=>requestAnimationFrame(done))
    let cand=[2.65,4.2].map(oil=>({pos,height,oil,rows:[]}))
    for(let shot of shots){
      show({...p,shot,pos,height,debug:4});let mask=pixels()
      for(let o of cand){
       show({...p,shot,pos,height,oil:o.oil})
       let r=H.analyze(pixels(),mask)
       o.rows.push({shot,gap:r.gap,retain:r.wheel.n/base[shot],wheel:r.wheel.median,plate:r.plate.median})
      }
    }
    for(let o of cand)all.push({...o,minGap:Math.min(...o.rows.map(r=>r.gap)),retain:Math.min(...o.rows.map(r=>r.retain))})
  }
  all.sort((a,b)=>b.minGap-a.minGap)
  let kept=all.filter(q=>q.retain>=.97)
  let pick=kept[0]
  window.scanResult={params:p,base,all,pick}
  if(!pick){show(previous);ui('read').textContent='没有候选达到要求。';return}
  let {pos,height,oil}=pick
  show({...p,pos,height,oil,scale:1280,shot:0});measured=null
  ui('read').textContent='48 组中 '+kept.length+' 组通过。已切到候选第一位，按四镜头最小差排序，当前恢复 1280 宽，须逐镜复核。完整记录在灯位单。'
 }catch(e){show(previous);ui('read').textContent='筛选中断。'+e.message}
 finally{sel.forEach(k=>k.disabled=false);busy=false}
}
ui('scan').onclick=sweep
