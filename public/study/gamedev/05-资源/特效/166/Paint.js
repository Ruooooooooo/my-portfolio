const TrialRenderer=(()=>{
const hud={ready:'预警',cancel:'打断 · 取消',block:'格挡',safe:'避开',hit:'受击'}
function make(scene){
 let sprites=null,lastQuality=null,n0=-1
 function paint(s,opt={}){
  let {quality=2,detail=true,day=false,weather=true,soft=false,metal=true,after=false}=opt
  let f=s.f,age=f-36,cancel=s.verdict==='cancel',n=quality===0?0:quality===1?16:48
  if(quality!==lastQuality||n0!==n||!sprites||sprites.stats().tick>Math.max(0,age*2)){
    sprites=SealSparks.make({total:n,kids:quality===2?2:0,trail:quality===2?9:3,seed:71})
    lastQuality=quality;n0=n
  }
  if(age>=0&&!cancel)sprites.seek(age*2)
  let trail=0
  let result=TideStage.draw(scene,{frame:f,foeX:s.x,foeZ:s.z,weak:quality===0,info:detail&&!cancel,day,
     echo:soft?.33:1,visible:!cancel,fog:weather?[0,.05,.13][quality]:0,fx:{front:(g,o,a)=>{
       if(age>=0&&n)trail=SealSparks.draw(g,o,a,sprites)
     }}})
  let g=scene.getContext('2d')
  g.save();g.setTransform(scene.width/768,0,0,scene.height/456,0,0)
  let [x,y]=result.origin(s.x,s.z)
  function row(text,x,y,c,size=15,align='left'){g.font='600 '+size+'px system-ui';g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;g.fillText(text,x,y)}
  function pill(x,y,w,h){g.fillStyle='#081e2ada';g.beginPath();g.roundRect(x,y,w,h,6);g.fill()}
  function line(x,y,a,b,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
  function circle(x,y,r,c,w){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke()}
  if(weather&&quality===2){
   g.save();g.strokeStyle='#abcdd33d'
   for(let i=0;i<42;i++){
    let u=((i*91-f*2)%800+800)%800-9,v=((i*45+f*5)%524+524)%524-30
    line(u,v,u-5,v+11,'#e4f5f02f',1.1)
   }
   g.restore()
  }
  if(s.active||s.verdict==='block'&&age>=0&&age<=14){
   let active=s.active,fade=active?1:1-age/15
   g.save();g.translate(x,y-30);g.globalAlpha=fade
   let r=active?39:39+age
   circle(0,0,r,'#133c49',5);circle(0,0,r,'#7ee7e0',3);circle(0,0,r-6,'#ffdf96',1.5)
   for(let i=0;i<8;i++){
     let t=f*.078+i*Math.PI/4
     g.save();g.rotate(t);line(0,r-6,-4,r-11,'#fff3bb',2);line(0,r-6,4,r-11,'#fff3bb',2);g.restore()
   }
   g.restore()
  }
  if(!cancel&&s.verdict==='hit'&&age>=0&&age<21){
   g.save();g.globalAlpha=1-(age/21)**2
   for(let k=0;k<6;k++){
    let t=k*Math.PI/3;let co=Math.cos(t),si=Math.sin(t)
    line(x+(20+age)*co,y-28+(20+age)*si,x+(30+age*1.4)*co,y-28+(30+age*1.4)*si,'#ff834a',2.6)
   }
   row('−30',x,y-84-age*1.3,'#ffefd0',22,'center');g.restore()
  }
  if(!metal&&f<36&&!cancel){
    for(let i=0;i<6;i++){
      let angle=i*Math.PI/3,t=f/36,d=2.1-1.4*t
      let [xp,yp]=result.origin(Math.cos(angle)*d,Math.sin(angle)*d)
      g.save();g.translate(xp,yp);g.rotate(-.41+angle);g.fillStyle='#8addfe'
      g.beginPath();g.moveTo(-3,0);g.lineTo(0,-13);g.lineTo(4,0);g.lineTo(0,6);g.fill();g.restore()
    }
  }
  pill(15,15,203,55);pill(595,15,157,55)
  row('巡夜员　'+s.health,28,32,'#f7e7b8',15)
  line(27,53,206,53,'#634044',7);line(27,53,27+1.79*s.health,53,'#70ddc4',7)
  row(s.active?'举盾中':s.guard<0?'盾可用':'本轮盾已用',671,33,s.active?'#92fff0':'#fff1d5',15,'center')
  row(!metal?'霜晶装饰':'铜屑',671,54,'#a8c9c4',13,'center')
  let tex=cancel?'技能已取消':f<36?'落地前 '+(36-f)+' 步':hud[s.verdict]+'　·　判定结束'
  pill(257,408,254,33);row(tex,384,424,'#f4f2d1',16,'center')
  if(detail){pill(16,408,157,33);row('F'+f+'  /  '+Math.hypot(s.x,s.z).toFixed(3)+' m',25,425,'#a6ddde',15)}
  g.restore()
  return {trail,parts:age<0||cancel?0:sprites.stats().live,dist:result.dist}
 }
 return {paint}
}
return {make,hud}
})()
