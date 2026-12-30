const ui=id=>document.getElementById(id),cv=ui('view'),scene=Quay.make({simple:false})
const sliders={path:['步行位置',0,1000,1,360],shift:['横移 / 厘米',-65,65,1,0],fov:['视场',38,90,1,58],lines:['线频',1,36,.5,12],pig:['压墨',0,1,.01,.76],drift:['主线相位',0,1,.01,0]}
const selects=['shot','look','mode','anchor','scale'],flags=['mirror','shadow','routeUse']
let active=false,raf=0,other,driver,last,vopts
function params(){
 let a={}
 for(let k of [...selects,...Object.keys(sliders)])a[k]=+ui(k).value
 for(let k of flags)a[k]=ui(k).checked
 return a
}
function show(o){
 for(let k of [...selects,...Object.keys(sliders)])ui(k).value=o[k]
 for(let k of flags)ui(k).checked=o[k]
 draw()
}
function draw(){
 let v=params(),cam=v.routeUse?Quay.path(v.path/1000):Quay.shots[v.shot].slice(1);cam[0]+=v.shift/100
 for(let k in sliders)ui(k+'T').textContent=v[k]
 if(cv.width!==v.scale){cv.width=v.scale;cv.height=9*v.scale/16}
 vopts={...QuayAtmos[1],...v,debug:0,reflect:v.mirror}
 last=driver.render(scene,cam,vopts)
 ui('stats').textContent=ui('look').selectedOptions[0].text+'　'+cv.width+' × '+cv.height+'　'+(v.routeUse?'步行 '+v.path:Quay.shots[v.shot][0])+'　坐标 '+cam.slice(0,3).map(x=>x.toFixed(2)).join(' / ')+'　'+last.passes+' 趟 · '+last.calls+' 次绘制 · '+last.triangles+' 个三角形提交'
}
function stop(){cancelAnimationFrame(raf);active=false;ui('route').textContent='走一遍'}
function file(name,href){let a=document.createElement('a');a.href=href;a.download=name;a.click()}
function run(){
 if(active){stop();return}
 active=true;ui('routeUse').checked=true;ui('route').textContent='停步'
 let n=0;function move(){ui('path').value=n;draw();if(n===1000)stop();else{n+=5;raf=requestAnimationFrame(move)}}
 move()
}
for(let [name,...c] of Quay.shots)ui('shot').add(new Option(name,ui('shot').options.length))
for(let [k,[s,lo,hi,d,v]] of Object.entries(sliders)){
 ui('grid').insertAdjacentHTML('beforeend','<label>'+s+'<output id="'+k+'T"></output><input id="'+k+'" min="'+lo+'" max="'+hi+'" step="'+d+'" value="'+v+'" type="range"></label>')
}
for(let k of [...selects,...flags,...Object.keys(sliders)])ui(k).oninput=()=>{
 stop();if(k==='shot')ui('routeUse').checked=false;if(k==='path')ui('routeUse').checked=true
 draw()
}
const initial={...params(),shot:2}
other={...initial,look:0}
ui('route').onclick=run
ui('store').onclick=()=>{other=params();ui('read').textContent='已记住当前机位和全部参数，改完点上次 / 当前即可比较。'}
ui('pair').onclick=()=>{stop();let prev=params();show(other);other=prev}
ui('reset').onclick=()=>{stop();other={...initial,look:0};show(initial)}
ui('image').onclick=()=>{stop();file('港口-'+params().look+'-'+params().mode+'.png',cv.toDataURL('image/png'))}
ui('save').onclick=()=>{stop();let href=URL.createObjectURL(new Blob([JSON.stringify({params:params(),submitted:last,camera:params().routeUse?'步行':Quay.shots[params().shot][0],benchmark:window.benchmark??null,gpu:window.gpuResult??null},null,2)],{type:'application/json'}));file('港口参数.json',href);setTimeout(()=>URL.revokeObjectURL(href),2000)}
ui('cost').onclick=()=>{stop();draw();let q=driver.sample();ui('read').textContent='稳态提交见画面下方。亮度码平均 '+q.mean.toFixed(2)+' / 255，亮度码超过 226 的像素 '+q.bright+'。统计含同步回读，不用这次操作测耗时。'}
ui('read').textContent='试试沿桥走动，观察主刻线是否随表面移动。蓝色诊断通道为单轴近似候选，红绿为两向相位变化。切换机位时退出步行。'
try{driver=Renderer(cv,glsl);show(initial)}catch(e){ui('stats').textContent=e.message;throw e}
let busy=false
async function measure(){
 if(busy)return
 stop()
 let gl=cv.getContext('webgl2'),data=new Uint8Array(4),before=params(),sel=Array.from(document.querySelectorAll('input,button,select'))
 let rows=[],cold
 busy=true;sel.forEach(b=>b.disabled=true)
 try{
  let test={...before,look:1}
  const sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,data)
  show(test);sync()
  let pos=test.routeUse?Quay.path(test.path/1000):Quay.shots[test.shot].slice(1);pos[0]+=test.shift/100
  let v={...vopts}
  for(let r=-2;r<9;r++){
    let stats={}
    for(let j=0;j<3;j++){
      const k=(j+r+3)%3
      ui('read').textContent='同步测量中 · '+(r+3)+' / 11 · 过滤 '+k
      await new Promise(res=>setTimeout(res,10))
      let t0=performance.now()
      cold=driver.render(scene,pos,{...v,mode:k})
      sync();stats[k]=performance.now()-t0
    }
    if(r>=0)rows.push(stats)
  }
  let median=[0,1,2].map(i=>rows.map(r=>r[i]).sort((a,b)=>a-b)[4])
  window.benchmark={kind:'CPU wall ms incl 1 pixel blocking readback',params:test,submitted:cold,rows,median}
  ui('read').textContent='含读回等待的墙钟中位数，毫秒。点 / 匀盒 / 面积　'+median.map(x=>x.toFixed(2)).join(' / ')+'。软件或硬件环境需另记。导出用参数单。'
 }catch(e){ui('read').textContent='读回失败 '+e.message}
 finally{sel.forEach(b=>b.disabled=false);busy=false;show(before)}
}
ui('bench').onclick=measure
async function gpuTime(){
 if(busy)return
 stop()
 const gl=cv.getContext('webgl2'),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
 if(!ext){ui('read').textContent='此后端未开放独立 GPU 时钟，可改测含回读的等待。';return}
 const before=params(),sel=Array.from(document.querySelectorAll('input,button,select')),spin=()=>new Promise(done=>setTimeout(done,12))
 busy=true;sel.forEach(b=>b.disabled=true)
 let q=null
 try{
  let test={...before,look:1}
  show(test)
  let pos=test.routeUse?Quay.path(test.path/1000):Quay.shots[test.shot].slice(1);pos[0]+=test.shift/100
  const v={...vopts},rows=[]
  gl.getParameter(ext.GPU_DISJOINT_EXT)
  for(let r=-3;r<15;r++){
   let row={}
   for(let j=0;j<3;j++){
    const k=((r%2===0?j:2-j)+r+6)%3
    ui('read').textContent='GPU 异步查询 · '+(r+4)+' / 18 · 过滤 '+k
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
  ui('read').textContent='GPU 时间中位数，毫秒。点 / 匀盒 / 面积　'+median.map(x=>x.toFixed(3)).join(' / ')+'。包含反射和场景绘制，见参数单。'
 }catch(e){ui('read').textContent=e.message}
 finally{if(q)gl.deleteQuery(q);sel.forEach(b=>b.disabled=false);busy=false;show(before)}
}
ui('gpu').onclick=gpuTime
