/* 插画统一为 720 × 360 设计单位。输出 2×，诊断实验可按物理像素改绘。 */
const plotAPI='ctx,K,P,R,T,B,Y,M,W,L,D,bg,box,line,poly,circle,oval,txt,tag,arr,curve,grid,axis,seg,bar,plot,img,mix,clamp,sat,frac,lerp,rad,fmt,len,grad,noise,report,panel,row,flow,sphere,px'.split(',');
function makePlot(ctx,write){
 const K='#142f38',P='#fbf6e8',R='#d55330',T='#167368',B='#325db2',Y='#f0bd52',M='#586c6e',W='#ffffff',L='#dbded4',D='#0d2230';
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),sat=x=>clamp(x),lerp=(x,y,t)=>x+(y-x)*t,frac=x=>x-Math.floor(x),rad=t=>Math.PI*t/180,fmt=(n,p=2)=>Number(n).toFixed(p),len=(x,y)=>Math.hypot(x,y),noise=(x,y=0)=>frac(Math.sin(x*127.1+y*311.7)*43758.5453);
 function mix(a,b,k){let u=parseInt(a.replace('#',''),16),v=parseInt(b.replace('#',''),16);return '#'+[16,8,0].map(shift=>Math.round(lerp(u>>shift&255,v>>shift&255,sat(k))).toString(16).padStart(2,'0')).join('')}
 function finish(fill,stroke,w){if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w||1.5;ctx.stroke()}}
 function box(x,y,w,h,color=K,round=0,stroke=null,lw=1){ctx.beginPath();if(round)ctx.roundRect(x,y,w,h,round);else ctx.rect(x,y,w,h);finish(color,stroke,lw)}
 function bg(color=P){box(0,0,720,360,color)}
 function line(x1,y1,x2,y2,color=K,w=2,dash=[]){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])}
 function poly(points,fill=K,stroke=null,w=1.5,closed=true){if(!points.length)return;ctx.beginPath();let pts=Array.isArray(points[0])?points:Array.from({length:points.length/2},(_,i)=>points.slice(2*i,2*i+2));for(let i=0;i<pts.length;i++){if(!i)ctx.moveTo(...pts[i]);else ctx.lineTo(...pts[i])}if(closed)ctx.closePath();finish(fill,stroke,w)}
 function seg(points,color=K,w=2){poly(points,null,color,w,false)}
 function circle(x,y,r,fill=K,stroke=null,w=1.5){ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,Math.PI*2);finish(fill,stroke,w)}
 function oval(x,y,rx,ry,fill=K,stroke=null,w=1.5,angle=0){ctx.beginPath();ctx.ellipse(x,y,Math.abs(rx),Math.abs(ry),angle,0,Math.PI*2);finish(fill,stroke,w)}
 function txt(msg,x,y,size=18,color=K,align='left',weight=500,max=690){ctx.font=weight+' '+size+'px "Microsoft YaHei UI","PingFang SC","Noto Sans CJK SC",sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(String(msg),x,y,max)}
 function tag(msg,x,y,color=K,size=17,fill=P){ctx.font='600 '+size+'px "Microsoft YaHei UI",sans-serif';let w=ctx.measureText(msg).width+22;box(x-w/2,y-size*.86,w,size*1.72,color,5);txt(msg,x,y,size,fill,'center',600)}
 function arr(x,y,X,Y,color=K,w=3,h=10){let r=Math.atan2(Y-y,X-x);if(len(X-x,Y-y)<1)return;line(x,y,X-h*.68*Math.cos(r),Y-h*.68*Math.sin(r),color,w);poly([X,Y,X-h*Math.cos(r-.5),Y-h*Math.sin(r-.5),X-h*Math.cos(r+.5),Y-h*Math.sin(r+.5)],color)}
 function curve(x,y,x1,y1,x2,y2,X,Y,color=K,w=2){ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x1,y1,x2,y2,X,Y);finish(null,color,w)}
 function grid(x=30,y=28,w=660,h=300,s=30,col=L){for(let u=0;u<=w+.001;u+=s)line(x+u,y,x+u,y+h,col,1);for(let v=0;v<=h+.001;v+=s)line(x,y+v,x+w,y+v,col,1)}
 function axis(x,y,w,h,col=M){arr(x,y,x+w,y,col,2);arr(x,y,x,y-h,col,2)}
 function bar(x,y,w,h,f,color=T,rail=L){box(x,y,w,h,rail);box(x,y,w*sat(f),h,color)}
 function plot(x,y,w,h,fn,col=R,width=3,N=200){let pts=[];for(let i=0;i<=N;i++){let t=i/N;let v=fn(t);if(Number.isFinite(v))pts.push([x+t*w,y+h*(1-v)])}seg(pts,col,width)}
 function grad(x,y,X,Y,colors){let g=ctx.createLinearGradient(x,y,X,Y);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g}
 function px(x,y,w,h,fn,res=1){let canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(w*res));canvas.height=Math.max(1,Math.round(h*res));let g=canvas.getContext('2d'),z=g.createImageData(canvas.width,canvas.height);for(let j=0,k=0;j<canvas.height;j++)for(let i=0;i<canvas.width;i++){let c=fn((i+.5)/canvas.width,(j+.5)/canvas.height,i,j);if(typeof c==='number')c=[c,c,c];if(typeof c==='string'){let u=parseInt(c.slice(1),16);c=[u>>16&255,u>>8&255,u&255]}z.data[k++]=c[0];z.data[k++]=c[1];z.data[k++]=c[2];z.data[k++]=c.length>3?c[3]:255}g.putImageData(z,0,0);ctx.drawImage(canvas,x,y,w,h)}
 const img=px;
 function report(...values){write(values.map(v=>String(v)).join('　·　'))}
 function panel(x,y,w,h,title='',fill=W,col=K){box(x,y,w,h,fill,8);if(title)txt(title,x+16,y+24,18,col,'left',650,w-32)}
 function row(labels,y,sel=-1,x=24,width=672){let u=width/labels.length;labels.forEach((s,i)=>{box(x+i*u+3,y-22,u-6,44,i===sel?T:L,6);txt(s,x+i*u+u/2,y,17,i===sel?W:K,'center',600,u-14)})}
 function flow(labels,sel=0,y=165){let each=690/labels.length;labels.forEach((s,i)=>{let x=15+i*each;if(i>0)arr(x-12,y,x+9,y,M,2);box(x+12,y-31,each-24,62,i===sel?R:K,8);txt(s,x+each*.5,y,18,W,'center',600,each-34)})}
 function sphere(x,y,r,fn,base='#00000000',res=1){px(x-r,y-r,r*2,r*2,(u,v)=>{let X=u*2-1,Y=1-v*2,z=1-X*X-Y*Y;if(z<0)return base==='#00000000'?[0,0,0,0]:base;return fn(X,Y,Math.sqrt(z),u,v)},res)}
 return {ctx,K,P,R,T,B,Y,M,W,L,D,bg,box,line,poly,circle,oval,txt,tag,arr,curve,grid,axis,seg,bar,plot,img,mix,clamp,sat,frac,lerp,rad,fmt,len,grad,noise,report,panel,row,flow,sphere,px};
}
function mountLab(node,def,draw){
 node.innerHTML='<div class="lab-image"><canvas width="1440" height="720" aria-label="'+def.id+' 实验画面"></canvas></div><div class="readout" aria-live="polite"></div><div class="dials"></div><div class="lab-foot"><span></span><button type="button" class="flat reset">还原</button><button type="button" class="flat save">保存图片</button></div>';
 const $=s=>node.querySelector(s),can=$('canvas'),ctx=can.getContext('2d',{alpha:false,willReadFrequently:true}),out=$('.readout'),controls=$('.dials');
 $('.lab-foot span').textContent=def.hint;
 const slots=def.knobs.map(([label,lo,hi,step,val,unit])=>{
 let names=null,heading=label
 const custom={'八点风雨':['无风','风雨'],'优先茶户':['按先后','茶户优先'],'原色／灰／三档':['原色','灰','三档'],'看中心／看窗边':['看中心','看窗边'],'波宽档 8、16、32':['8','16','32'],'故障件 A 至 D':['A','B','C','D']}
 if(lo===0&&hi<=4&&step===1){
   let tokens=label.split(/\s+[0-4]\s*/u)
   if(tokens.length===hi+2&&tokens.every(s=>s.trim().length>0)){heading=tokens[0];names=tokens.slice(1)}
   else if(custom[label]?.length===hi+1){names=custom[label];heading=label.split(/[ ／]/)[0];if(label.includes('／'))heading='观察'}
 }
 const wrap=document.createElement(names?'div':'label'),rng=document.createElement('input'),show=document.createElement('output'),caps=document.createElement('span');
 caps.textContent=heading;rng.type='range';rng.min=lo;rng.max=hi;rng.step=step;rng.value=val;rng.setAttribute('aria-label',label);
 wrap.append(caps,show,rng)
 if(names){
   wrap.className='choose'
   let set=document.createElement('div')
   set.className='enum';set.setAttribute('role','group');set.setAttribute('aria-label',heading)
   for(let [j,text] of names.entries()){
     let b=document.createElement('button');b.type='button';b.textContent=text;b.title=j+' · '+text
     b.onclick=()=>{rng.value=j;rng.dispatchEvent(new Event('input',{bubbles:true}))}
     set.append(b)
   }
   rng.hidden=true;show.hidden=true;wrap.append(set)
 }else{
   rng.title='双击还原本项';rng.ondblclick=()=>{rng.value=val;paint()}
 }
 controls.append(wrap);return {rng,show,initial:val,unit:unit||'',names,wrap,heading}

 });
 let frame=0;
 function paint(){
 const args=slots.map(s=>{let v=Number(s.rng.value)
   s.rng.style.setProperty('--at',100*(v-Number(s.rng.min))/(Number(s.rng.max)-Number(s.rng.min))+'%')
   if(s.names){s.wrap.querySelectorAll('button').forEach((b,j)=>{b.classList.toggle('active',j===v);b.setAttribute('aria-pressed',String(j===v))})}
   s.show.textContent=s.names?s.names[v]:s.rng.value+s.unit;return v});
 while(args.length<3)args.push(0);
 out.textContent='';ctx.save();try{
 ctx.setTransform(2,0,0,2,0,0);ctx.lineJoin=ctx.lineCap='round';
 let canvas=makePlot(ctx,s=>out.textContent=s);canvas.bg();
 draw(...args,canvas);
 }finally{ctx.restore()}
 if(!out.textContent)out.textContent=slots.map((s,i)=>s.heading+' '+s.show.textContent).join('　·　');
 can.setAttribute('aria-label',def.id+'　'+def.hint+'　'+out.textContent);
 return out.textContent;
 }
 slots.forEach(s=>s.rng.oninput=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)});
 $('.reset').onclick=()=>{slots.forEach(s=>s.rng.value=s.initial);paint()};
 $('.save').onclick=()=>{
 let copy=document.createElement('canvas');copy.width=1440;copy.height=862;let g=copy.getContext('2d');g.drawImage(can,0,0);g.fillStyle='#f7f7f4';g.fillRect(0,720,1440,142);g.fillStyle='#222320';g.font='bold 30px "Microsoft YaHei"';g.fillText(def.id+' · '+def.title+'   /   '+slots.map((s,i)=>s.heading+' '+s.show.textContent).join('　'),32,772,1376);g.font='26px "Microsoft YaHei"';g.fillText(out.textContent,32,827,1376);
 let dl=document.createElement('a');dl.download=def.id+'-'+def.title+'-实验.png';dl.href=copy.toDataURL();dl.click()
 };
 paint();return {paint,slots,can};
}

function standalone(exp){
 const el=s=>document.querySelector(s),{slots,can}=exp
 let controls=el('.dials'),foot=el('.lab-foot')
 let note=foot.querySelector('span')
 note.className='guidance';note.remove()
 let board=document.createElement('div'),dial=document.createElement('section'),compare=document.createElement('div'),ref=document.createElement('div'),clip=document.createElement('button'),look=document.createElement('button')
 board.className='studySheet';dial.className='tune';compare.className='take';ref.className='savedInk'
 clip.type=look.type='button';clip.textContent='记下这组';look.textContent='对照';look.hidden=ref.hidden=true
 compare.append(clip,look)
 dial.append(controls,foot)
 foot.prepend(compare)
 board.append(el('.lab-image'),el('.readout'),ref)
 el('#lab').append(board,dial);dial.prepend(note)
 let stored=null
 const data=()=>slots.map(s=>s.heading+' '+s.show.textContent).join('　')
 function compareTo(v){
   look.setAttribute('aria-pressed',String(v));look.textContent=v?'收起对照':'对照'
   ref.hidden=!v;board.classList.toggle('twin',v)
 }
 clip.onclick=()=>{
   exp.paint()
   const cv=document.createElement('canvas')
   cv.width=can.width;cv.height=can.height
   cv.getContext('2d').drawImage(can,0,0)
   let record=document.createElement('div')
   record.className='past'
   stored=slots.map(s=>s.rng.value)
   let label=document.createElement('span');label.textContent='留样　'+data()
   let note=document.createElement('div');note.textContent=el('.readout').textContent
   let use=document.createElement('button');use.type='button';use.textContent='用这组数值'
   use.onclick=()=>{slots.forEach((s,i)=>s.rng.value=stored[i]);exp.paint()}
   record.append(label,use);ref.replaceChildren(cv,record,note)
   clip.textContent='更新留样';look.hidden=false;compareTo(true)
 }
 look.onclick=()=>compareTo(ref.hidden)
}