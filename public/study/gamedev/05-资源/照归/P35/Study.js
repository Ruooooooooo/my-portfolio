const H=ReturnLight,L=LightRun,scene=document.createElement('canvas'),result=$('result'),ctx=result.getContext('2d')
let f,base,extra,mode=4,index=0,stamp,timing=null,state,opts,output,coords,summary
const buffers=[0,1].map(()=>document.createElement('canvas'))
function draw(){
 let x=+$('split').value/100,w=result.width,h=result.height,v=Math.round(w*x)
 ctx.drawImage(buffers[1],0,0)
 if(v)ctx.drawImage(buffers[0],0,0,v,h,0,0,v,h)
 if(x>0&&x<1){
   ctx.fillStyle='#1c312c';ctx.fillRect(v-2,0,4,h);ctx.fillStyle='#ffee9d';ctx.fillRect(v-1,0,2,h)
 }
 $('layer').hidden=x===1
 $('legend').firstElementChild.style.visibility=x===0?'hidden':'visible'
 $('ratio').textContent=$('split').value+'%'
}
function refresh(){
 index=$('take').selectedIndex
 const i=[0,1,2,2,2][index],pages=Journey.solved.slice(0,i+1)
 if(index<=1)pages[i]=[]
 state=H.summary({v:'heron-crossing/1',pages})
 opts={open:index===0?0:1,top:+(index===4),lite:!!+$('quality').value,...(index===3?Journey.exit(1):{})}
 if(+$('shadow').value)opts.mapSize=+$('shadow').value
 if(+$('pcf').value!==-1)opts.compare=+$('pcf').value
 if(+$('mirror').value)opts.div=+$('mirror').value
 $('factor').firstElementChild.textContent=Object.keys(opts).some(k=>['div','mapSize','compare'].includes(k))?'单项覆盖生效中':'只改一项'
 let w=+$('pixels').value,h=w*9/16
 for(let el of [scene,result,...buffers]){el.width=w;el.height=h}
 for(let [j,cv] of buffers.entries()){
    let view=f.draw(state,1.22,j?{...opts,mode}:opts)
    if(!j)output=view
    cv.getContext('2d',{willReadFrequently:true}).drawImage(scene,0,0)
 }
 for(let k of document.querySelectorAll('[data-mode]')){
    k.setAttribute('aria-pressed',String(+k.dataset.mode===mode))
    if(+k.dataset.mode===mode)$('layer').textContent=k.textContent
 }
 $('guide').textContent=[
    '去掉灯光和空气透视，看船腹、颈杆和背后街巷还分得开吗？这里只对几何体换色，天空保留原画。',
    '背面会翻到朝向相机的一侧。看镜框转折和屋瓦。颜色来自世界法线乘半再加半。',
    '白色表示未被深度图挡住。看镜座投影边缘，切到单次比较，比较锯齿。这里只显示遮挡，不含余弦。',
    '右侧只留水面，显示扰动前的倒影。找房檐倒影的直线。把分界拖过它，看水波和水色分别改了什么。',
    '右侧保留光束与照明，去掉最后一道描边、微粒、光晕、平滑和暗角。拖到鹭的眼圈或远处栏杆看。'
 ][mode-1]
 const s=output.stats
 $('info').textContent='合成帧　'+s.calls+' 次绘制\n网格　'+(s.vertices/3).toLocaleString()+' 三角形\n各阶段共提交　'+s.triangles.toLocaleString()+' 三角形\n阴影 '+s.shadows+'²　倒影 '+s.reflections.join(' × ')
 let key=JSON.stringify([index,w,opts])
 if(stamp!==key){timing=null;$('reader').textContent='';stamp=key}
 description()
 draw()
}
function description(){
 summary={v:'one-light-frame/1',time:1.22,index,bay:state.index,mask:state.s,opts,debug:mode,split:+$('split').value,frame:output.stats,eye:output.C.eye,aim:output.C.aim,timing}
}
function sample(e){
 let r=result.getBoundingClientRect(),w=result.width,h=result.height
 let x=Math.floor((e.clientX-r.left)*w/r.width),y=Math.floor((e.clientY-r.top)*h/r.height)
 if(x<0||x>=w||y<0||y>=h)return
 let parts=buffers.map(v=>[...v.getContext('2d').getImageData(x,y,1,1).data.slice(0,3)].join(' '))
 $('sample').textContent='('+x+', '+y+')　合成 '+parts[0]+'　'+$('layer').textContent+' '+parts[1]
}
for(let k of ['take','quality','pixels','shadow','pcf','mirror'])$(k).onchange=refresh
for(let k of document.querySelectorAll('[data-mode]'))k.onclick=()=>{mode=+k.dataset.mode;refresh()}
$('split').oninput=()=>{description();draw()}
$('clear').onclick=()=>{for(let id of ['pcf','mirror','shadow'])$(id).selectedIndex=0;refresh()}
result.onpointermove=result.onpointerdown=sample
$('freeze').onclick=()=>keepShot(result,'照归-'+index+'-'+mode)
$('params').onclick=()=>offer('照归-帧记录.json',summary)
$('measure').onclick=async()=>{
 let list=[...document.querySelectorAll('button,input,select')]
 for(let k of list)k.disabled=true
 try{
   timing=await timeLight(f,state,1.22,opts,21,s=>$('reader').textContent=s)
   $('reader').textContent='21 次　中位数 '+timing.p50.toFixed(3)+' ms\nP95　'+timing.p95.toFixed(3)+' ms'
 }catch(e){timing=null;$('reader').textContent=e.message}
 finally{for(let k of list)k.disabled=false;description()}
}
try{f=LitCanal(scene);refresh()}catch(e){$('err').textContent='对帧需要 WebGL 2。'+e.message;for(let k of document.querySelectorAll('button,input,select'))k.disabled=true}
