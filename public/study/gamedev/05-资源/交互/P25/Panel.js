function river(canvas,scheme=0,accent=1){
 const g=canvas.getContext('2d'),pi=Math.PI
 const hash=n=>((Math.sin(n*18.147)*24349.735)%1+1)%1
 g.save();g.setTransform(canvas.width/800,0,0,canvas.height/300,0,0)
 function paint(c,p){if(c){g.fillStyle=c;g.fill()}if(p){g.lineWidth=p[1];g.strokeStyle=p[0];g.stroke()}}
 function shape(a,c,p){g.beginPath();for(let i=0;i<a.length;i+=2)if(!i)g.moveTo(a[i],a[i+1]);else g.lineTo(a[i],a[i+1]);g.closePath();paint(c,p)}
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function dot(x,y,r,c,k=1){g.beginPath();g.ellipse(x,y,r,r*k,0,0,2*pi);paint(c)}
 function line(x,y,a,b,c,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);paint(null,[c,w])}
 function halo(x,y,d,c){let h=g.createRadialGradient(x,y,0,x,y,d);h.addColorStop(0,c);h.addColorStop(1,c.slice(0,7)+'00');rect(x-d,y-d,d*2,d*2,h)}
 let ink=scheme?'#392d36':'#0c2632',deep=scheme?'#4e3d46':'#124458',day=scheme?'#fdb373':'#72aab1',leaf=scheme?'#ebae6a':'#6bb2a7',lit='#ffda9d'
 const sky=g.createLinearGradient(0,0,0,235);sky.addColorStop(0,scheme?'#684c69':'#123451');sky.addColorStop(1,day)
 rect(0,0,800,300,sky);halo(578,95,156,'#ffcb8c91');dot(578,95,52,'#ffdda6')
 for(let i=0;i<190;i++){
  let x=hash(i*79)*825,y=3+hash(i+87)*176
  if(x<507||x>641)dot(x,y,hash(i+120)*1.4,'#ffebb57c')
 }
 for(let j=0;j<3;j++){
   let path=[-12,211];for(let x=-12;x<=815;x+=13){let y=135+j*28+18*Math.cos(x*.02-j*.79)+8*Math.sin(x*.05+j)+7*hash(x+j*811)-56*Math.pow(Math.max(0,Math.sin(x*.017-j*1.62)),6)
   path.push(x,y)}
   path.push(816,211);shape(path,[scheme?'#bd8071':'#437d8c',scheme?'#86595b':'#295968',deep][j])
 }
 for(let x=18;x<810;x+=44){
  let h=13+hash(x)*24,y=199-h
  rect(x-20,y,41,h,ink);shape([x-25,y-3,x-16,y-2,x,y-12,x+16,y-2,x+25,y-3,x+19,y+2,x-19,y+2],ink)
  for(let k=-2;k<=2;k++)if(hash(k*72+x)<.56)rect(x+k*6,y+6,3,5,lit)
 }
 function tower(x,y,k){
  g.save();g.translate(x,y);g.scale(k,k);rect(-12,-99,24,102,ink)
  for(let i=0;i<5;i++){
   let y=-38-i*17,w=29-2*i
   rect(-w*.52,y,w*1.04,14,ink)
   for(let j=-2;j<=2;j++)rect(j*4-1,y+3,2,6,'#f6bc7f')
   shape([-w,y-2,-w*.46,y-6,0,y-14,w*.46,y-6,w,y-2,w+2,y-6,w-1,y+1,-w,y+1,-w-2,y-6],ink)
  }
  line(0,-118,0,-140,ink,2.3);dot(0,-132,2.4,ink);g.restore()
 }
 tower(702,201,1.18);tower(245,201,.66)
 let water=g.createLinearGradient(0,198,0,300);water.addColorStop(0,day);water.addColorStop(1,deep);rect(0,198,800,105,water)
 for(let i=0;i<367;i++){
   let x=hash(i+3435)*820-5,y=198+104*hash(i+353)
   let c=Math.abs(x-562)<(y-190)*.64+18?lit:i%3===0?ink:leaf
   line(x-16,y,x+hash(i+1484)*29,y,c+(i%2?'59':'9e'),hash(i)+.8)
 }
 for(let i=0;i<8;i++){
  let x=399+18*i,y=64+Math.sin(i*.894)*15
  line(x-6,y-2,x,y+2,ink,1.5);line(x,y+2,x+4,y-3,ink,1.5)
 }
 function boat(x,y,s){
  g.save();g.translate(x,y);g.scale(s,s)
  dot(2,6,96,ink+'83',.08)
  shape([-112,-21,-72,-14,72,-14,118,-28,93,-2,81,2,-86,2],ink)
  shape([-42,-15,-33,-49,28,-49,41,-15],deep)
  rect(-43,-44,83,29,lit)
  for(let j=-42;j<=40;j+=7)rect(j,-46,2.7,34,ink)
  rect(-47,-25,95,3,ink);rect(-48,-16,98,4,ink)
  shape([-61,-51,-48,-50,-24,-59,0,-66,24,-59,49,-50,61,-51,47,-41,-48,-41],ink)
  line(-86,-9,-86,-55,ink,3);line(-87,-55,-66,-55,ink,2);line(-70,-55,-70,-41,ink,2)
  if(accent){dot(-70,-37,5,'#f98e4e',1.45);halo(-70,-37,19,'#ffc8778e');dot(-70,-37,2,lit,2.8)}
  shape([69,-15,76,-39,66,-47,72,-57,80,-53,78,-38,84,-15],ink);line(64,-42,98,15,ink,2.7)
  for(let j=0;j<12;j++)line(-38+64*hash(j+5),8+2*j,29+22*hash(44+j),8+2*j,lit+'7a',1.3)
  g.restore()
 }
 boat(506,248,.86);boat(86,222,.37)
 for(let x of [27,198,761]){rect(x,254,11,46,ink);rect(x-2,248,15,8,ink);rect(x,262,11,5,'#b97843')}
 line(0,268,242,282,ink,5);line(760,277,810,265,ink,4)
 g.restore()
}
const $=id=>document.getElementById(id),lib=Muster
let s,order=[],i=0,record=[],set=0,active=false,ready=false,began=0,blur=false
const type=()=>$('version').value,free=()=>$('mode').value==='free'
const full=[...lib.answers,'现有信息无法区分']
function node(host,tag,message,cl){let n=document.createElement(tag);n.textContent=message;if(cl)n.className=cl;host.append(n);return n}
for(let [id,values] of [['answer',full],['action',lib.actLabels]]){
 node($(id),'option','先读卡，再选择').value=''
 values.forEach((v,k)=>node($(id),'option',v).value=k)
}
function paint(){
 let m=lib.info(s),done=i>=6
 let show=free()||active||ready
 $('go').hidden=free()||active||ready||done
 $('next').hidden=free()||!ready||done
 $('next').textContent=i===5?'结束本组':'下一张'
 $('control').hidden=!free();$('questions').hidden=free()
 for(let k of ['answer','action','confidence','check'])$(k).disabled=!active
 $('version').disabled=$('mode').disabled=active
 $('list').replaceChildren()
 let rows=record.filter(v=>v.set===set)
 $('stats').textContent=free()?'自由演练，显示时钟只由操作推进。':'第 '+set+' 组　'+rows.length+' / 6 已记录　信息判断 '+rows.filter(a=>a.evidenceOK).length+' 对，行动 '+rows.filter(a=>a.actionOK).length+' 对。'
 $('result').textContent=show?'轮 '+s.round+'　'+(s.phase==='void'?'名单已变，本轮失效':m.yes+' / 4 就绪　'+(s.phase==='open'?'收集中，余 '+(s.limit-s.t)+' 秒':'本轮结束')):done?'本组结束。可另开一组。':'读卡前　/　准备好再开始'
 if(show&&type()==='B'){
  if(s.phase==='void')node($('list'),'p','本轮回执已归档。按当前名单重新询问。')
  else for(let j=0;j<4;j++){
   let k=s.res[j],p=node($('list'),'div','',k)
   node(p,'span',s.group[j]+(j===0?' · 我':''));node(p,'b',s.phase==='timeout'&&k==='nil'?'到时未回':lib.labels[k])
  }
 }
 if(free())$('trace').textContent='轮次 '+s.round+'　忽略 '+s.ignored+' 条\n'+s.events.slice(-4).map(q=>JSON.stringify(q)).join('\n')
}
function start(){
 set++;i=0;active=ready=false;order=lib.shuffle();s=lib.start()
 $('report').textContent=''
 paint()
}
$('go').onclick=()=>{
 s=lib.example(order[i]);active=true;ready=blur=false
 $('answer').value=$('action').value='';$('confidence').value='0';$('report').textContent=''
 paint();began=performance.now()
}
$('check').onclick=()=>{
 if(!active)return
 if(!$('answer').value||!$('action').value){$('report').textContent='请先完成两项判断。';return}
 let truth=lib.info(s),version=type(),expected=version==='A'&&[1,2,5].includes(truth.answer)?6:truth.answer
 let row={set,version,case:order[i],position:i+1,answer:+$('answer').value,action:+$('action').value,confidence:+$('confidence').value,truth:truth.answer,expected,expectedAction:truth.act,blur,ms:performance.now()-began}
 row.evidenceOK=row.answer===expected;row.actionOK=row.action===truth.act
 record.push(row);active=false;ready=true
 $('report').textContent='读卡判断'+(row.evidenceOK?'正确':'需复查')+'。可确定　'+full[expected]+'。后台记录　'+full[truth.answer]+'。本例建议　'+lib.actLabels[truth.act]+'。'
 paint()
}
$('next').onclick=()=>{i++;ready=false;$('report').textContent='';paint()}
$('new').onclick=()=>{if(!active||confirm('当前未交题会被标记中断，重开一组？')){if(active)record.push({set,version:type(),case:order[i],aborted:true});start()}}
$('mode').onchange=$('version').onchange=start
$('tick').onclick=()=>{s=lib.advance(s,20);paint()}
$('swap').onclick=()=>{s=lib.change(s);paint()}
$('again').onclick=()=>{s=lib.again(s);paint()}
$('late').onclick=()=>{s=lib.send(s,3,'yes',s.round-1);paint()}
for(let k of ['yes','no'])$(k).onclick=()=>{s=lib.send(s,+$('who').value,k);paint()}
window.addEventListener('blur',()=>{if(active)blur=true})
$('save').onclick=()=>{
 let a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify({source:'本书原创，练习输入',answers:full,actions:lib.actLabels,record,last:s},null,2)],{type:'application/json'}))
 a.href=u;a.download='P25-signals.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500)
}
river($('river'));start()
