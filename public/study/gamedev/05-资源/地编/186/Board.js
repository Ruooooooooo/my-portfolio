function Board(g,s,options={}){
 const {trail=[],last='',sign=true,focus=null,mark=[],zones=null,quiet=false,heat=null,arrows=[],future=true,gray=false,expose=false}=options
 const {tile,W,H,light}=Carry
 const unit=60,U=x=>x*unit+30,V=y=>y*unit+30
 let seed=2061
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const ink='#152e39',umber='#594333',line='#77583e',teal='#244f5b',mint='#94decb',paper='#fff3c9',red='#b74028',gold='#f4ae3c'
 const b=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 function path(a,c,width=2,closed=false,fill=null,dash=[]){
  g.beginPath();g.setLineDash(dash);for(let j=0;j<a.length;j+=2)g.lineTo(a[j],a[j+1])
  if(closed)g.closePath()
  if(fill){g.fillStyle=fill;g.fill()}
  if(c){g.lineWidth=width;g.strokeStyle=c;g.stroke()}
  g.setLineDash([])
 }
 const poly=(a,c,edge=null,w=2)=>path(a,edge,w,true,c)
 function text(t,x,y,n,c=paper,align='center',weight=700){g.textAlign=align;g.textBaseline='middle';g.font=weight+' '+n+'px "Microsoft YaHei",sans-serif';g.fillStyle=c;g.fillText(t,x,y)}
 function ball(x,y,r,c,edge=null,w=2,r2=r){g.beginPath();g.ellipse(x,y,r,r2,0,0,Math.PI*2);if(c){g.fillStyle=c;g.fill()}if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke()}}
 function local(x,y,fn){g.save();g.translate(x,y);fn();g.restore()}
 function arrow(x,y,u,v,col,w=3){
  path([x,y,u,v],col,w)
  let a=Math.atan2(v-y,u-x)
  poly([u,v,u-12*Math.cos(a-.51),v-12*Math.sin(a-.51),u-12*Math.cos(a+.51),v-12*Math.sin(a+.51)],col)
 }
 function floor(c){return c!=='~'&&c!=='#'&&(c!=='='||s.down)}
 g.save();g.scale(g.canvas.width/(W*unit),g.canvas.height/(H*unit))
 let z=g.createLinearGradient(0,0,0,660)
 z.addColorStop(0,'#164557');z.addColorStop(.55,'#237783');z.addColorStop(1,'#13404f')
 b(0,0,900,660,gray?'#4d6067':z)
 if(!gray)for(let j=0;j<520;j++){
  let x=rnd()*900,y=rnd()*660,w=5+rnd()**2*45,k=rnd()>.52?'#accfb446':'#082e413b'
  path([x,y,x+w*.68,y,x+w,y+1],k,.5+rnd()*1.7)
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let t=tile(x,y)
  if(!floor(t))continue
  let u=60*x,v=60*y
  if(!floor(tile(x,y+1))){
   b(u+4,v+4,60,67,'#092c3888')
   b(u,v+55,60,10,'#6f4931')
   for(let i of [6,50]){b(u+i,v+48,6,22,umber);b(u+i,v+57,6,3,'#c39d62')}
  }
  let wood=['J','G','F','='].includes(t)
  if(wood){
   b(u,v,60,60,umber)
   for(let i=0;i<6;i++){
    b(u+.6,v+i*10+.7,59,9,gray?'#8f9795':['#b57f54','#b8824a','#c19257'][i%3])
    for(let k of [7,51])b(u+k,v+10*i+4,2,2,umber)
   }
  }else{
   b(u,v,60,60,gray?'#9fa9a5':'#bfa478')
   b(u+.8,v+.8,58.5,58.5,gray?'#ced5cd':['#dec499','#dfbe91','#e6c99c','#e2c79b'][Math.floor(rnd()*4)])
   if(!gray)for(let j=0;j<3;j++)b(u+rnd()*46+2,v+rnd()*52+4,2+rnd()*9,1.6,'#825b2f34')
  }
  if(!floor(tile(x-1,y)))b(u,v,3,60,umber)
  if(!floor(tile(x+1,y)))b(u+57,v,3,60,umber)
  if(!floor(tile(x,y-1)))b(u,v,60,3,umber)
  if(!floor(tile(x,y+1)))b(u,v+57,60,3,umber)
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(tile(x,y)!=='#')continue
  let u=U(x),v=V(y)
  if(gray){b(u-30,v-30,60,60,'#314952');continue}
  local(u,v,()=>{
   let dir=tile(x,y+1)==='#'||tile(x,y-1)==='#'
   b(-25,-24,63,64,'#352a2044')
   b(-29,-27,58,57,'#ad7147')
   b(-21,8,42,22,umber)
   if(dir)g.rotate(Math.PI/2)
   b(-30,-31,60,53,ink);b(-30,-27,60,24,'#617375')
   for(let a=-26;a<=28;a+=7){
    b(a,-25,2,20,'#859292');b(a,0,2,19,'#415766')
   }
   b(-30,-5,60,6,'#8d6e46');b(-30,-5,60,2,'#cf994d')
  })
 }
 if(!s.down){
  for(let side of [-1,1]){
   let x=U(12)+side*24
   path([x,301,x+side*5,314,x,333,x+side*5,350],paper,2,false,null,[3,4])
  }
  b(U(12)-25,303,50,8,umber);b(U(12)-23,305,46,3,gold)
 }
 if(heat)for(let i=0;i<heat.length;i++){
  let x=i%W,y=Math.floor(i/W),t=heat[i]
  if(t>0){g.globalAlpha=.14+Math.min(1,t)*.78;b(x*60+1,y*60+1,58,58,'#bc251e');g.globalAlpha=1}
 }
 for(let [x,y,c] of mark)b(x*60+3,y*60+3,54,54,c)
 if(['light','trap'].includes(s.mode)){
  for(let [x,y] of light(s.t,s.mode)){
   b(60*x+3,60*y+3,54,54,'#c23235a3')
   for(let j=0;j<4;j++)path([60*x+4,60*y+6+j*12,60*x+56,60*y+6+j*12],'#581b225e',3)
  }
  if(future)for(let [x,y] of light(s.t+1,s.mode)){
   let u=x*60+5,v=y*60+5
   path([u,v,u+50,v,u+50,v+50,u,v+50],red,4,true,null,[7,4])
   text('!',u+25,v+24,29,red)
  }
 }
 let a=trail.map(q=>[U(q.x),V(q.y)])
 if(a.length>1){let arr=a.flat();path(arr,ink,6);path(arr,mint,3,false,null,[9,5])}
 for(let [x,y,p,q,c=ink] of arrows)arrow(U(x),V(y),U(p),V(q),c,4)
 if(!gray){
  let x=U(3),y=V(5)
  arrow(x-8,y-8,x-8,y+12,paper,2);arrow(x+8,y+8,x+8,y-12,paper,2)
  if(s.ticket){
   let u=U(7);poly([u-24,y,u-14,y-11,u+14,y-11,u+24,y,u+14,y+11,u-14,y+11],'#af582f',umber)
   b(u-14,y-7,28,14,'#f7d487');b(u-2,y-7,4,14,red)
  }
 }
 for(let [id,[x,y]] of Object.entries(Carry.pos)){
  let v=tile(x,y)
  local(U(x),V(y),()=>{
   let col=({S:teal,W:red,G:'#783524',J:ink,F:'#245c66',C:'#855728'})[v]
   if((v==='F'&&!s.ticket)||(v==='G'&&s.down)||(v==='C'&&s.rack))col='#685f52'
   if(v==='W'||v==='S'){
    poly([-24,-17,0,-28,24,-17,22,21,0,26,-22,21],col,umber)
    path([-17,-14,0,-20,17,-14],paper,2)
   }else if(v==='G'){
    ball(0,0,22,col,umber,3)
    for(let a=0;a<8;a++){g.rotate(Math.PI/4);b(-2,18,4,8,umber)}
   }else{
    ball(0,0,21,col,umber,2)
   }
   if(!quiet)text(({J:'跃',F:s.ticket?'渡':'空',G:s.down?'通':'轮',C:s.rack?'取':'托',S:'交',W:'罩'})[v],0,1,22)
   else ball(0,0,4,paper)
  })
 }
 if(zones){
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   let n=zones[y*W+x];if(n!==2)b(x*60,y*60,60,60,n===1?'#0d273d8f':'#112936')
  }
 }
 if(focus){let [x,y]=focus;path([x*60+2,y*60+2,x*60+58,y*60+2,x*60+58,y*60+58,x*60+2,y*60+58],red,4,true,null,[5,4])}
 if(!quiet){
  local(U(s.x),V(s.y),()=>{
   ball(2,17,17,'#211c1766',null,1,7)
   poly([-9,1,-15,17,0,20,15,17,9,1],red,ink,2)
   path([-6,14,-7,23],ink,5);path([6,14,7,23],ink,5)
   ball(0,-6,13,'#d7955b',ink,2)
   ball(0,-11,20,'#eda842',ink,2,10)
   poly([-16,-13,0,-26,16,-13,5,-10,-5,-10],'#ffda70',ink,1.7)
   b(-8,-4,5,4,ink);b(4,-4,5,4,ink)
   b(-13,4,26,5,'#5b2530')
   if(s.hold){
    poly([-10,18,-6,5,6,5,10,18,9,23,-9,23],'#def7ed',ink,2.1)
    b(-7,18,14,3,teal)
    if(s.rack)b(-11,23,22,4,woodTint())
   }
   const symbol=({J:'跃',F:'渡',G:'轮',C:'托',S:'交',W:'罩'})[tile(s.x,s.y)]
   if(symbol){ball(19,-19,10,ink,paper,1);text(symbol,19,-19,13)}
   if(s.end)ball(0,0,29,null,s.end==='finish'?mint:red,4)
  })
 }
 function woodTint(){return '#98522d'}
 if(!quiet){
  text('北岸　玻璃房',32,29,22,paper,'left')
  text('南岸　交灯台',31,632,22,paper,'left')
  text(sign?'抱罩禁止跳跃　·　放桥要腾手或有托架':'从三处过水　·　走到设施再用',868,633,19,paper,'right',500)
  text(['light','trap'].includes(s.mode)?'巡光　实线当前　虚线下一拍':s.mode==='rush'?'余 '+(Carry.limit-s.t)+' 拍':'每次有效动作一拍',868,29,19,paper,'right',500)
 }
 g.restore()
}
