const ui=k=>document.getElementById(k),C=ui('v'),F=LanternLink,renderer=Renderer(C,glsl)
const w=Quay.make({oil:F.origin}),base=Hoist.params({...Hoist.presets.rescue,mode:0,debug:0})
const flags={depth:'用场景深度',air:'环境浮尘与火舌',streak:'火头与轨迹',burst:'命中与火星',scorch:'断续指示环',echo:'冷色回声',quiet:'减弱闪光',trim:'收紧核心网格'}
for(let [k,t] of Object.entries(flags))ui('checks').insertAdjacentHTML('beforeend','<label>'+t+'<input id="'+k+'" type="checkbox"></label>')
for(let [i,[n]] of Hoist.views.entries())ui('shot').add(new Option(n,i))
let active=false,id,monitor,cache
const fields=Object.keys(F.init)
function set(a){for(let k of fields)ui(k)[k in flags?'checked':'value']=a[k]}
function read(){return Object.fromEntries(fields.map(k=>[k,k in flags?ui(k).checked:+ui(k).value]))}
function draw(p=read()){
 let v=F.shot(p.shot)
 if(C.width!==p.scale){C.width=p.scale;C.height=p.scale*9/16}
 let d=F.emit(p,v),verts=new Float32Array(d.data)
 let stat=renderer.render(w,v,base)
 renderer.effects(verts,v,p)
 cache={p,objects:d.objects,verdict:d.verdict,scene:stat,upload:verts.byteLength}
 ui('ft').textContent=p.f+' / 84';ui('tt').textContent=p.trail+' 帧'
 ui('stats').textContent='F'+p.f+'　'+(d.verdict.powered?'手轮已接通':d.verdict.on?'飞行准备或途中':'已打断')+'　·　接通事件 '+d.verdict.events+'　·　特效 ' +Object.values(d.objects).reduce((a,b)=>a+b,0)+' 元件 / '+(verts.length/30)+' 三角形 / 一次提交 / '+verts.byteLength+' 字节'
}
function stop(){active=false;cancelAnimationFrame(id);ui('go').textContent='播放一次'}
function seek(f){ui('f').value=f;draw()}
for(let k of fields)ui(k).oninput=()=>{stop();draw();ui('read').textContent='设置已改。旧量表按采样时的参数单列。'}
ui('go').onclick=()=>{
 if(active){stop();return}
 let t0=performance.now(),a=+ui('f').value;if(a>=84||a===35)a=0
 active=true;ui('go').textContent='停住'
 let n=+ui('rate').value,old=a-1,sent=[]
 function show(t){
  let k=Math.min(84,a+Math.max(0,Math.floor((t-t0)*.06*n)))
  sent.push(...F.advance(old,k,+ui('abort').value));old=k;seek(k);ui('read').textContent='此段播放发出 '+sent.length+' 次接通事件。跳过显示帧也检查跨过的拍。';if(k>=84)stop();else id=requestAnimationFrame(show)
 }
 id=requestAnimationFrame(show)
}
ui('prev').onclick=()=>{stop();seek(+ui('f').value-1)}
ui('next').onclick=()=>{stop();seek(+ui('f').value+1)}
ui('hit').onclick=()=>{stop();seek(32)}
ui('reset').onclick=()=>{stop();set(F.init);draw();monitor=null;ui('read').textContent='已恢复。'}
function count(p){
 draw(p);let gl=C.getContext('webgl2'),pixels=new Uint8Array(C.width*C.height*4),hist=Array(33).fill(0)
 gl.readPixels(0,0,C.width,C.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
 for(let i=0;i<pixels.length;i+=4)hist[Math.round(pixels[i]/8)]++
 let area=C.width*C.height,lower=hist.reduce((s,n,i)=>s+n*i,0)
 return {hist,area,lower,share:1-hist[0]/area,dense:hist.slice(8).reduce((a,b)=>a+b,0),sat:hist[32]}
}
function meter(p=read()){
 stop()
 let full=count({...p,debug:2}),use=count({...p,debug:3});draw(p)
 monitor={full,use,...cache}
 function val(m){return '覆盖 '+(100*m.share).toFixed(2)+'%，至少 '+m.lower+' 层·像素，≥8 层 '+m.dense+' 像素，满码 '+m.sat}
 ui('read').textContent='几何 '+val(full)+'。有效 '+val(use)+'。'
 return monitor
}
ui('meter').onclick=()=>meter()
function file(name,url){let a=document.createElement('a');a.href=url;a.download=name;a.click()}
ui('grab').onclick=()=>{stop();file('借火-'+ui('f').value+'.png',C.toDataURL())}
ui('save').onclick=()=>{
 let u=URL.createObjectURL(new Blob([JSON.stringify({now:cache,lastMeasure:monitor},null,2)],{type:'application/json'}))
 file('借火.json',u);setTimeout(()=>URL.revokeObjectURL(u),1000)
}
function contact(){
 stop()
 let v=document.createElement('canvas');v.width=1920;v.height=598
 let c=v.getContext('2d');c.fillStyle='#102330';c.fillRect(0,0,v.width,v.height)
 ;[0,8,18,27,32,35,46,76].forEach((f,i)=>{
   draw({...read(),f,scale:640});let x=i%4*480,y=Math.floor(i/4)*299
   c.drawImage(C,x,y,480,270);c.fillStyle='#f3e6c8';c.font='bold 18px system-ui';c.fillText('F'+f,x+12,y+292)
 })
 draw();return v.toDataURL()
}
ui('sheet').onclick=()=>file('八格.png',contact())
set(F.init);draw()
