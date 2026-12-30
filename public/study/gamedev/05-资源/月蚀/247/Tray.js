const Porcelain=(()=>{
 const pi=Math.PI,tau=2*pi,rose='#9b332c',navy='#254965',tea='#554330',ice='#fffbe3',steel='#91b7b5',sugar='#fff8d3',mint='#407767'
 const point=(j,r=198)=>[320+Math.sin(j*pi/3)*r,320-Math.cos(j*pi/3)*r]
 function pen(c){
   function path(d,f,s,w=1){
     if(typeof d==='string')d=new Path2D(d)
     if(f){c.fillStyle=f;c.fill(d)}
     if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(d)}
   }
   function oval(x,y,a,b,f,s=null,w=1,th=0){
     let d=new Path2D();d.ellipse(x,y,a,b,th,0,tau);path(d,f,s,w)
   }
   function disk(x,y,r,f,s,w){oval(x,y,r,r,f,s,w)}
   function crv(x,y,r,a,b,s,w=1){let d=new Path2D();d.arc(x,y,r,a,b);path(d,null,s,w)}
   function dot(x,y,r,f='#fff3d2'){disk(x,y,r,f)}
   function pct(x,y,w,h,label,col,size=22){
      let d=new Path2D();d.rect(x-w/2,y-h/2,w,h);path(d,ice,col,1.2)
      txt(label,x,y,size,col)
   }
   function txt(label,x,y,size=24,col=tea,serif=true){
     c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
     c.font='bold '+size+'px '+(serif?'Georgia, "Songti SC",SimSun,serif':'"Microsoft YaHei UI",sans-serif')
     c.fillText(label,x,y)
   }
   return {path,oval,disk,crv,dot,pct,txt}
 }
 function petal(c,n,base,r0,r1,r2,dye,inner,outer){
   let b=new Path2D(),a=0
   for(let i=0;i<n;i++){
     a=tau*i/n
     let x=r0*Math.cos(a),y=base+r0*Math.sin(a)
     if(!i)b.moveTo(x,y)
     b.bezierCurveTo(r1*Math.cos(a+r2),base+r1*Math.sin(a+r2),r1*Math.cos(a+tau/n-r2),base+r1*Math.sin(a+tau/n-r2),r0*Math.cos(a+tau/n),base+r0*Math.sin(a+tau/n))
   }
   b.closePath()
   pen(c).path(b,dye,inner,outer)
 }
 function bun(c,index,dusted=0){
   let {path,oval,disk,crv,dot}=pen(c)
   let seed=1420+441*index,rand=()=>{seed=seed*48271%2147483647;return seed/2147483647}
   let skins=['#f0b04f','#ffbb9b','#854a2e','#e9cb86','#b2ca80','#cf6a48']
   let rims=['#b65b2d','#ca7454','#552d27','#cb8753','#6b834c','#943927']
   oval(5,12,56,50,'#59341a22')
   oval(3,10,52,51,'#6e331d45')
   c.save();c.rotate(.09*(index%3-1))
   let col=skins[index],rim=rims[index]
   if(index===0||index===3||index===4){
      let n=[12,0,0,7,10][index]
      for(let k=8;k>=0;k-=2){
        petal(c,n,k,43,60,.04,k===8?tea:k===0?col:rim,rim,1.2)
      }
      for(let i=0;i<n;i++){
        c.save();c.rotate((i+.5)*tau/n)
        oval(40,0,9,4,index===4?'#dbe39b':'#ffdf93')
        dot(47,0,1.2)
        c.restore()
      }
      disk(0,0,36,col,rim,2);disk(0,0,33,col,'#f9e1b3',1.8)
      if(index===3){
        for(let i=0;i<8;i++){
           c.save();c.rotate(tau*i/8)
           oval(17,0,15,7,'#e19342','#b9622d',1.4,.06)
           oval(20,0,9,4,'#ffca73',null,1,.06)
           c.restore()
        }
        disk(0,0,10,'#9c3728');dot(-2,-3,3,'#ec7664')
      }else if(index===0){
        disk(0,0,27,'#9e2726',rim,2)
        disk(1,-2,23,'#ce4533')
        for(let i=0;i<15;i++){let a=rand()*tau;dot(Math.cos(a)*(2+rand()*18),Math.sin(a)*18,1.8,'#e57244')}
        crv(0,0,22,3.6,4.7,ice,3.4)
        dot(-18,-5,2.4);dot(7,-19,1.6)
      }else{
        for(let i=0;i<5;i++){
           c.save();c.rotate(tau*i/5)
           oval(15,-2,14,7,'#779057',mint,1,.17)
           oval(16,-3,9,4,'#bed77e',null,1,.17)
           c.restore()
        }
        disk(0,0,7,'#fce3a3')
      }
   }else if(index===1){
      let shape='M 0 -52 C 9 -36 50 -38 50 2 C 49 41 26 49 0 47 C -25 54 -54 39 -52 3 C -51 -35 -8 -36 0 -52Z'
      c.save();c.translate(0,6);path(shape,rim,tea,1);c.restore()
      let grad=c.createLinearGradient(3,-37,-20,38)
      grad.addColorStop(0,'#f98772');grad.addColorStop(.64,'#ffdab4');grad.addColorStop(1,'#fff1cb')
      path(shape,grad,rim,1.5)
      path('M 1 -48 C -23 -14 8 11 -2 45',null,rim,2.4)
      path('M -23 -12 C -6 8 -45 12 -46 35 Q -16 35 -23 -12',mint)
      path('M -23 -12 Q -24 23 -42 30',null,'#9cc188',1.7)
      path('M 0 27 Q 9 4 34 -4 Q 30 28 0 27Z','#639967')
      path('M 2 25 Q 13 12 30 1',null,'#ced596',1.7)
      oval(-21,-19,4,9,ice,null,0,.9)
   }else if(index===2){
      disk(0,6,51,rim,tea,2);disk(0,0,50,col,tea,2);disk(0,0,44,'#e5af66',ice,1.6)
      c.beginPath()
      for(let j=0;j<=290;j++){
         let a=-j*.061,r=3+j*.136
         c.lineTo(Math.sin(a)*r,Math.cos(a)*r)
      }
      c.lineWidth=9;c.strokeStyle='#683524';c.stroke()
      c.lineWidth=3;c.strokeStyle='#ffdd9d';c.stroke()
      for(let j=0;j<8;j++){let a=j*tau/8;oval(46*Math.cos(a),46*Math.sin(a),5,2,'#fbcb96',null,0,a+pi/2)}
   }else{
     for(let t of [8,4,0]){
       let d=new Path2D();d.roundRect(-44,-42+t,88,84,14);path(d,t?rim:col,tea,1.3)
     }
     let d=new Path2D();d.roundRect(-36,-35,72,70,10);path(d,'#e59a53',rim,2.6)
     for(let j of [-18,0,18]){
       for(let k of [-18,0,18]){
         c.save();c.translate(j,k);c.rotate(pi/4)
         oval(0,0,10,5,'#be6231',rim,1)
         oval(-1,0,7,3,'#ffda8f')
         c.restore()
       }
     }
   }
   for(let i=0;i<48;i++){let x=rand()*77-38,y=rand()*79-38;if(x*x+y*y<1800)dot(x,y,.6+rand()*.8,rand()>.6?'#ffefb357':'#67271d48')}
   if(dusted>0)for(let j=0;j<dusted*55;j++){
      let a=rand()*tau,d=Math.sqrt(rand())*42
      dot(Math.sin(a)*d,Math.cos(a)*d,1.3+rand()*1.8,'#fffae2cc')
   }
   c.restore()
 }
 function tray(element,g,z,focus=-1){
    let c=element.getContext('2d'),{disk,dot,crv,oval,path,pct,txt}=pen(c)
    c.setTransform(element.width/640,0,0,element.height/640,0,0);c.clearRect(0,0,640,640)
    c.lineJoin='round';c.lineCap='round'
    disk(325,331,300,'#422b2430')
    disk(320,326,299,'#b29464',tea,1.3)
    disk(320,320,300,'#fff3ca',navy,2.5);disk(320,320,290,null,navy,4)
    disk(320,320,278,null,navy,1.5);disk(320,320,273,'#fcf4dc',navy,2)
    for(let j=0;j<120;j++){let a=j*tau/120,x=320+Math.sin(a)*284,y=320-Math.cos(a)*284;oval(x,y,4,2.6,navy,null,0,a)}
    for(let i=0;i<6;i++){
       c.save();c.translate(320,320);c.rotate((i+.5)*tau/6)
       for(let j of [-1,1]){
          c.save();c.scale(j,1)
          path('M 0 -246 Q 1 -209 14 -197 C 32 -177 43 -189 37 -203 Q 29 -213 22 -203 Q 21 -196 26 -195',null,navy,2.5)
          path('M 3 -224 Q 4 -252 44 -249 Q 21 -238 27 -231 Q 20 -226 3 -224Z',navy)
          path('M 3 -224 Q 13 -237 29 -242',null,steel,1.6)
          for(let j=0;j<3;j++)dot(15+j*7,-218+j*.6,2,navy)
          c.restore()
       }
       disk(0,-253,5,navy)
       c.restore()
    }
    disk(320,320,106,null,navy,2);disk(320,320,100,null,navy,1)
    for(let j=0;j<36;j++){let a=j*tau/36;dot(320+94*Math.sin(a),320+94*Math.cos(a),1.8,navy)}
    let r=g.q.recipe,next=g.options(z).includes(focus)?g.next(z,focus):null
    let ink=z.p?navy:rose
    let mid=z.offer.length?'挑一块':r===3?'配一盘':'取一块'
    let done=!g.alive(z).length
    txt(done?'分完了':Ginger.names[z.p],320,294,done?31:39,ink)
    txt(done?(z.pts[0]===z.pts[1]?'平分':Ginger.names[+(z.pts[0]<z.pts[1])]+'胜'):mid,320,341,24,tea)
    if(r===2)txt('糖霜 '+z.sugar+' 勺',320,373,17,rose)
    for(let i=0;i<6;i++){
       let [x,y]=point(i);c.save();c.translate(x,y)
       if(z.ring[i]){
          if(next&&(i===focus||i===next.j&&!z.offer.length&&r!==1||i===next.j&&r===1&&next.delta>0)||z.offer.includes(i)){
            let d=i===focus?ink:mint
            disk(0,0,65,d+'12',d,3)
          }
          bun(c,i,Math.max(0,(z.ring[i]-g.q.ring[i])/2))
          if(i===z.lid){
             disk(0,0,57,'#31556ac7',navy,2)
             disk(-3,-4,45,'#25496569',steel,2)
             crv(-2,-3,50,3.32,4.6,'#ffffff9a',4)
             disk(0,0,21,navy,ice,1.6);txt('盖',0,0,23,ice)
          }
          pct(0,54,72,32,Ginger.letter(i)+'  '+z.ring[i],i===z.lid?navy:tea,22)
       }else{
         dot(-22,20,4,'#88432355');dot(-24,28,2,'#be8346');dot(19,-14,3,'#9e672a46')
         txt(Ginger.letter(i),0,0,17,'#94846b')
       }
       c.restore()
    }
 }
 return {point,pen,bun,tray}
})()
