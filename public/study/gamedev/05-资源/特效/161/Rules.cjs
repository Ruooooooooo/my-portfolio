const TideStage=(()=>{
const PI=Math.PI,tau=PI*2, sat=x=>Math.min(1,Math.max(x,0)),lerp=(x,y,t)=>x+(y-x)*t
const smooth=t=>sat(t)**2*(3-2*sat(t))
const noise=k=>{let z=Math.sin(k*15.8782+17.3)*22391.117;return z-Math.floor(z)}
const ease=(frame,peak=36)=>{
 let f=frame
 let age=f-peak
 let ring=f>=0&&f<peak?.62+.36*smooth((f-6)/(peak-6)):0
 let inner=f>=0&&f<peak?1-smooth((f-5)/(peak-5)):0
 let drop=smooth((f-peak+7)/7)
 let y=f<peak?lerp(115+21*smooth((f-peak+18)/10),0,drop*drop):0
 let pulse=age<0?0:(1-smooth(age/9))**1.4
 let cut=age<0?0:sat(age/15)
 return {age,ring,inner,drop,y,pulse,cut,stamp:f>=0?(f<peak?smooth(f/8):1-smooth(age/9)):0,echo:age<0?0:1-smooth(age/36)}
}
function draw(canvas,opt={}){
 const {frame=24,x=416,z=285,r=2.4,foeX=1.83,foeZ=.35,peak=36,weak=false,clean=0,fx=null,fog=0,scale=1,info=false,visible=true,day=false,prior=0,swap=false,read=1,decal=1,stamp=1,echo=1}=opt
 let {ring,inner,drop,y,pulse,cut,age,stamp:seal,echo:tail}=ease(frame,peak)
 const g=canvas.getContext('2d',{willReadFrequently:true}),H=456,W=768
 g.save();g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);g.clearRect(0,0,W,H)
 let origin=(X=0,Z=0,Y=0)=>[x+X*70,z+Z*39-Y*58]
 function path(pts,fill=null,line=null,lw=1,closed=true){
   g.beginPath();for(let [i,[a,b]] of pts.entries()){if(i===0)g.moveTo(a,b);else g.lineTo(a,b)}
   if(closed)g.closePath()
   if(fill){g.fillStyle=fill;g.fill()}
   if(line){g.lineWidth=lw;g.strokeStyle=line;g.stroke()}
 }
 function seg(X,Y,U,V,c,w=1){path([[X,Y],[U,V]],null,c,w,false)}
 function rect(X,Y,w,h,c){g.fillStyle=c;g.fillRect(X,Y,w,h)}
 function oval(X,Y,a,b,c,l=null,w=1,start=0,end=tau){
  g.beginPath();g.ellipse(X,Y,Math.max(.05,a),Math.max(.05,b),0,start,end)
  if(c){g.fillStyle=c;g.fill()}
  if(l){g.strokeStyle=l;g.lineWidth=w;g.stroke()}
 }
 function grad(X,Y,U,V,...cols){let s=g.createLinearGradient(X,Y,U,V);cols.forEach((c,i)=>s.addColorStop(i/(cols.length-1),c));return s}
 function glow(X,Y,rd,c){let s=g.createRadialGradient(X,Y,0,X,Y,rd);s.addColorStop(0,c);s.addColorStop(1,c.slice(0,7)+'00');rect(X-rd,Y-rd,2*rd,2*rd,s)}
 function local(X,Y,a,b,fn){g.save();g.translate(X,Y);g.scale(a,b);fn();g.restore()}
 function alpha(v,fn){g.save();g.globalAlpha*=sat(v);fn();g.restore()}
 function rock(X,Y,a,c){path([[X-56*a,Y],[X-15*a,Y-33*a],[X,Y-70*a],[X+16*a,Y-53*a],[X+43*a,Y-9*a],[X+83*a,Y]],c)}
 function lamp(X,Y,a=1){
  local(X,Y,a,a,()=>{
   seg(0,-22,0,32,'#171c28',3);glow(0,0,35,'#ed722c73')
   oval(0,0,10,15,'#ec733d');oval(0,0,6,15,'#fdba60');rect(-6,-16,12,3,'#562e30');rect(-6,13,12,3,'#572832')
   seg(0,17,0,28,'#db6528',3)
  })
 }
 const gold=swap?'#eafa9e':'#ffe1a0',orange=swap?'#29eda7':'#ff713f',deep=swap?'#0f4f44':'#802929',ink='#141c29'
 function env(){
  rect(0,0,W,H,day?'#ded1ae':grad(0,0,0,320,'#20354e','#326579','#344c57'))
  glow(605,60,151,day?'#fffadfc7':'#f2b67f78');oval(605,53,31,31,'#ffe4ac')
  for(let j=0;j<2;j++)for(let i=0;i<12;i++)rock(73*i+31*j,99+6*j,(.32+noise(i+j*68)*.71)*(j===1?.81:1)*(1-.47*Math.exp(-(((73*i+31*j-604)/85)**2))),day?(j?'#938f78':'#b0ad97'):(j?'#223f4e':'#355661'))
  for(let i=0;i<140;i++){
    let a=noise(23*i)*810-35,b=104+noise(i+200)*37
    seg(a,b,a+noise(17*i+7)*80,b,i%3===0?'#d4c49266':'#759ba359',noise(15*i)*2)
  }
  for(let i=-1;i<8;i++){
    let h=i*142-16
    rect(h,101,11,50,'#262e38');rect(h-2,98,15,4,'#926954');if(i%2===1)lamp(h+6,82,.7)
  }
  rect(0,110,W,5,'#181f2b');rect(0,108,W,2,'#b38469');rect(0,124,W,3,'#1a2532')
  for(let i=0;i<16;i++){
    let Y=142+i*21
    let h=i%3*71
    for(let j=-1;j<4;j++){
     let a=h+j*266
     let colors=day?['#a9856a','#9c7f65','#96745d','#90765f']:['#354959','#3a4c57','#2d4151','#334452']
     rect(a,Y,265,20,colors[(4+i+3*j)%4])
     seg(a,Y,a+265,Y,day?'#c7aa84':'#57646a')
     for(let k=0;k<6;k++){let X=a+202*noise(i*57+j*5+k*2),Y1=Y+2+noise(j+18*i+k)*16
      seg(X,Y1,X+57*noise(k+70*j+i)+3,Y1,'#1a212b34',.8)}
     for(let k of [a+6,a+259])oval(k,Y+11,1.9,1.15,'#182c3b')
    }
  }
  for(let i of [72,689]){
    rect(i,142,12,314,'#372c2f');rect(i+2,142,6,314,'#85543e')
    for(let j=0;j<11;j++)rect(i+3,145+32*j,5,5,'#ba8b60')
  }
  for(let [X,Y] of [[70,180],[50,308],[716,219],[727,399]]){
   oval(X,Y,29,12,'#131d2d83')
   rect(X-11,Y-53,22,53,'#232634');rect(X-6,Y-53,15,53,'#382d38')
   oval(X,Y-51,14,6,'#846049');rect(X-11,Y-38,22,6,'#98603b');lamp(X,Y-77,.95)
  }
  if(!day)rect(0,0,W,H,'#09142b22')
  if(fog>0)alpha(fog,()=>{for(let j=0;j<80;j++){
    let a=noise(j+113)*835-30,b=150+(noise(j+35)+frame*.0025)%1*320
    glow(a,b,14+34*noise(j*18),'#dbc1a3ba');seg(a-8,b-4,a+7,b+4,'#ffdcab',2)
  }})
 }
 function hero(X,Y){
  local(X,Y,1,1,()=>{
   oval(0,-1,24,8,'#0c192691')
   let o=Math.sin(frame*.115)*2
   path([[-7,-37+o],[-31,-15+o],[-16,-16+o],[-34,-2],[-3,-6],[8,-26]],'#186b71','#152634',2)
   seg(-17,-12,-32,-3,'#51d6ce',2);seg(-20,-5,-5,-10,'#e4c377',2)
   for(let j of [-1,1]){seg(j*3,-24,j*9,-4,ink,8);seg(j*9-4,-3,j*9+4,-3,'#c49365',3)}
   path([[-11,-41+o],[6,-42+o],[16,-16+o],[-13,-16+o]],'#46a49c',ink,2)
   path([[4,-40+o],[9,-34+o],[13,-18+o],[-6,-18+o]],'#185766')
   seg(-11,-26+o,11,-29+o,'#ffd38a',3);seg(13,-53+o,20,0,'#f2d497',2)
   oval(0,-43+o,10,10,'#e2ae82');oval(0,-49+o,20,6,'#32292b')
   path([[-21,-50+o],[0,-63+o],[21,-50+o]],'#deb061')
   seg(-20,-50+o,20,-50+o,'#ffe299',3)
   oval(0,0,8,4,null,'#86fff0',2);oval(0,0,2.6,2,'#d9fff9')
  })
 }
 const rd=r*70,rb=r*39,dist=Math.hypot(foeX,foeZ),inside=dist<=r+1e-9
 function mark(){
  if(ring<=0||!decal)return
  let center=prior===0?ring:.28,outer=prior===0?.95:.53
  local(x,z,1,39/70,()=>{
   alpha((.12+.13*center)*read,()=>oval(0,0,rd,rd,orange))
   alpha(outer*read,()=>{
    oval(0,0,rd-5,rd-5,null,deep,10)
    oval(0,0,rd-1.5,rd-1.5,null,gold,3)
    oval(0,0,rd-10,rd-10,null,orange,4)
    if(!weak)for(let i=0;i<12;i++){
      let k=i*tau/12;g.save();g.rotate(k)
      path([[rd-28,0],[rd-12,-7],[rd-16,0],[rd-12,7]],gold)
      if(i%3===0)path([[rd-39,0],[rd-23,-6],[rd-27,0],[rd-23,6]],orange)
      g.restore()
    }
   })
   if(!weak){
    alpha(.45*center*read,()=>{
     for(let i=0;i<4;i++)oval(0,0,rd-32,rd-32,null,orange,2,frame*.021+PI*i/2+.14,frame*.021+PI*(i+1)/2-.12)
     for(let i=0;i<4;i++){g.rotate(PI/2);path([[18,0],[40,-12],[64,0],[40,12]],null,gold,2)}
    })
    alpha(.84*center*read,()=>oval(0,0,Math.max(4,(rd-26)*inner),Math.max(4,(rd-26)*inner),null,gold,4))
   }
   path([[-13,0],[0,-13],[13,0],[0,13]],deep,gold,2)
   path([[-6,0],[0,-6],[6,0],[0,6]],gold)
  })
 }
 function airborne(){
  alpha(seal*stamp,()=>local(x,z-y,1-.24*drop+.12*pulse,1+.18*drop,()=>{
   if(!weak)for(let i=0;i<5;i++){let q=(frame/23+i*.224)%1
     let side=i%2===0?1:-1
     alpha(1-q,()=>seg(side*(33+i*4),-12-q*57,side*(33+i*4),-29-q*80,orange,2))
   }
   glow(0,-32,64+16*drop,'#f8844080')
   path([[0,-99],[-15,-79],[-8,-63],[9,-63],[15,-79]],deep,gold,3)
   path([[0,-89],[-6,-79],[0,-73],[6,-79]],gold)
   path([[-24,-54],[-12,-67],[12,-67],[24,-54],[30,-12],[39,-4],[-39,-4],[-30,-12]],deep,orange,3)
   path([[-24,-54],[-16,-60],[-12,-10],[-30,-12]],orange)
   path([[9,-59],[18,-54],[27,-12],[12,-12]],'#482131')
   for(let i of [-55,-49,-16,-11,-5])seg(-25+i*.07,i,25-i*.07,i,gold,i===-5?4:2)
   path([[0,-46],[-11,-32],[0,-19],[11,-32]],orange,gold,2)
   oval(0,-32,3,4,gold);oval(0,-3,38,5,deep,gold,3)
   if(drop>0)for(let i=0;i<5;i++)alpha(drop*(1-i/6)*.5,()=>rect(-28+14*i,-150+12*noise(i),3,97,gold))
  }))
 }
 function impact(){
   if(age<0)return
   alpha(tail*echo,()=>local(x,z,1,39/70,()=>{
     let r0=rd*(.38+.62*(1-(1-cut)**3))
     oval(0,0,r0,r0,null,orange,4+17*(1-cut))
     if(!weak){
      oval(0,0,r0-7,r0-7,null,gold,2+6*(1-cut))
      for(let j=0;j<8;j++)oval(0,0,r0*.87,r0*.87,null,gold,1.5,tau*j/8+.4+cut,tau*j/8+.7+cut)
     }
   }))
   alpha(pulse*echo,()=>{
     glow(x,z-20,136,'#fff3b9fc');oval(x,z,rd,rb,'#ffb54344',gold,4)
     for(let j=0;j<12;j++){
       let a=tau*j/12,h=61+85*noise(j+12),u=Math.cos(a),v=Math.sin(a)
       function pt(m,n){return [x+u*m-v*n,z+(v*m+u*n)*.57]}
       path([pt(9,0),pt(38,-9),pt(h,0),pt(38,9)],j%2?orange:gold)
     }
     path([[x,z-125],[x+12,z-20],[x+53,z],[x,z+9],[x-53,z],[x-12,z-20]],'#fff3c3')
   })
   if(!weak)alpha(tail*echo*.72,()=>{
     for(let j=0;j<24;j++){
       let a=tau*j/24,d=35+(rd*.77)*noise(j+567)
       let m=sat(age/(12+15*noise(j))),h=80*m*(1-m)*(1+noise(65*j)*3)
       let u=x+Math.cos(a)*d*m,v=z+Math.sin(a)*d*m*.56-h
       if(m<1)seg(u,v,u+Math.cos(a)*6,v-8*(1-2*m),j%2?gold:orange,2)
     }
   })
 }
 env()
 if(visible){
   mark()
   if(y>0&&seal>.1)alpha(seal*stamp,()=>oval(x,z,33,10,'#1e152b4b'))
   if(fx&&fx.back)fx.back(g,origin,alpha)
   airborne()
   impact()
 }
 if(visible&&fx&&fx.front)fx.front(g,origin,alpha)
 hero(...origin(foeX,foeZ))
 if(info){
  g.setLineDash([6,5]);oval(x,z,rd,rb,null,'#faffff',1.6);g.setLineDash([])
  let [i,j]=origin(foeX,foeZ)
  seg(x,z,i,j,'#8aeeee',1.6);oval(i,j,5,4,'#ffffff',ink)
 }
 if(clean===3){
   g.save();g.globalCompositeOperation='source-over';rect(0,0,W,H,'#18222d')
   if(visible){mark();airborne();impact()}hero(...origin(foeX,foeZ));g.restore()
 }
 g.restore()
 if(clean===1||clean===2){
  let a=g.getImageData(0,0,canvas.width,canvas.height),b=a.data
  for(let i=0;i<b.length;i+=4){
   let v=b[i]*.2126+b[i+1]*.7152+b[i+2]*.0722
   if(clean===2)v=v>=170?248:24
   b[i]=b[i+1]=b[i+2]=v
  }
  g.putImageData(a,0,0)
 }
 return {frame,inside,dist,age,y,pulse,inner,seal,ring,tail,origin,rd,rb}
}
return {draw,ease}
})()
if(typeof module==='object')module.exports=TideStage
