const NightPlate=(()=>{
 const tau=2*Math.PI,ink='#101830',edge='#33415a',pearl='#fff0c7',teal='#8bdbd5',gold='#ffc662',vermilion='#fa946a'
 const colors=[gold,teal]
 function at(i,n,r=226){let a=tau*i/n;return [360+r*Math.sin(a),316-r*Math.cos(a)]}
 function tools(c){
   const disk=(x,y,r,col,stroke=null,w=1)=>{c.beginPath();c.arc(x,y,r,0,tau);finish(col,stroke,w)}
   function finish(f,s,w){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
   const line=(x,y,X,Y,s,w=1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);finish(null,s,w)}
   const path=(p,f,s,w=1)=>{let a=new Path2D(p);if(f){c.fillStyle=f;c.fill(a)}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(a)}}
   const star=(x,y,r,f,k=1)=>{c.beginPath();for(let j=0;j<8;j++){let a=j*tau/8,b=r*(j%2?.24:1);c.lineTo(x+b*Math.sin(a),y+b*Math.cos(a)*k)}c.closePath();finish(f)}
   const arc=(x,y,r,a,b,s,w=1)=>{c.beginPath();c.arc(x,y,r,a,b);finish(null,s,w)}
   const halo=(x,y,r,col)=>{let grad=c.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00');disk(x,y,r,grad)}
   return {disk,line,path,arc,star,halo}
 }
 function moth(c,player=0,scale=1,flap=0){
   const {disk,path,line,arc,star}=tools(c)
   const [pale,light,mid,tone,red]=player?['#ebfff1','#91e0ca','#599ba1','#355371','#ffab6d']:['#fff1bd','#ffc65a','#da824a','#733c49','#76bdb2']
   const black='#15172d'
   c.save();c.scale(scale,scale);c.lineCap='round';c.lineJoin='round'
   for(let side of [-1,1]){
     c.save();c.scale(side,1)
     c.save();c.rotate(-.12*flap);c.scale(1-.23*flap,1)
     path('M 1 14 C 18 75 55 90 59 130 C 70 117 69 97 64 77 C 88 74 98 60 102 41 Q 109 33 106 19 L 84 -12 L 32 -16 Z',tone,light,1.2)
     path('M 53 76 Q 77 124 42 154 Q 52 130 39 107 L 8 38 Z',mid,light,1)
     path('M 19 25 Q 54 106 50 131 Q 65 99 39 44 Z',black)
     path('M 14 36 Q 40 62 57 65 L 74 47 L 87 56 Q 97 47 98 36 L 112 10 L 70 -10 L 2 0 Z',light)
     path('M 5 18 Q 44 47 53 68 Q 80 53 83 29 L 114 -8 L 48 -16 Z',mid)
     for(let j=0;j<7;j++){let a=.19+j*.15;line(7,4,8+Math.cos(a)*79,3+Math.sin(a)*58,tone,.9)}
     disk(54,43,18,black,pale,2.6);disk(54,43,13,red);disk(50,40,10,black)
     star(52,42,6,pale,1.3);disk(59,35,2,pale)
     path('M 13 28 C 12 -4 105 -40 157 -70 L 151 -50 Q 145 -7 134 -2 Q 134 8 123 11 Q 119 22 107 23 Q 103 35 87 27 Q 53 8 13 28Z',light,pale,1.3)
     path('M 8 9 Q 89 -5 157 -70 L 150 -45 Q 108 9 86 2 Q 75 1 61 8 L 22 20 Z',tone)
     path('M 8 11 Q 102 -21 151 -61 Q 148 -35 127 -30 Q 120 -16 109 -19 Q 93 -3 91 0 L 48 9 L 14 23 Z',mid)
     path('M 9 -3 Q 35 -49 97 -64 Q 140 -73 157 -70 C 141 -34 105 -21 85 -2 Q 37 -2 8 21 Z',pale,tone,.8)
     path('M 10 0 C 45 -35 79 -61 145 -68 Q 121 -43 85 -32 L 70 -12 L 9 14 Z',light)
     path('M 12 10 Q 71 -41 138 -63 L 89 -33 L 53 -5 Z',mid)
     path('M 17 13 Q 74 -36 114 -50 L 65 -14 Z',tone)
     for(let j=0;j<8;j++){
       let t=j/7,x=146-61*t,y=-50+79*t
       path('M 9 11 Q 64 '+(j*4-20)+' '+x+' '+y,null,tone,1.15)
       if(j>2){disk(x-6,y-8,3.5,tone);disk(x-6,y-8,1.3,light)}
     }
     path('M 7 1 Q 33 -61 84 -62 Q 145 -71 161 -75 Q 152 -43 114 -35 Q 121 -41 120 -47 Q 90 -46 68 -33 Q 56 -28 43 -18 Z',tone,pale,1.1)
     path('M 10 -2 Q 31 -52 82 -57 L 149 -71 Q 60 -43 10 -2 Z',light)
     path('M 12 -1 Q 44 -47 88 -53 Q 112 -55 131 -61 Q 82 -41 44 -18 Z',red)
     for(let i=0;i<4;i++)star(108+i*11,-55-(i*i*.9),2.6-i*.26,black)
     disk(76,-26,22,black,pale,1.7)
     disk(76,-26,17,mid,light,1)
     disk(76,-26,13,pale)
     disk(80,-30,11,black)
     star(78,-29,5,light,1.38);star(86,-26,2,pale)
     path('M 13 -4 Q 41 -40 66 -43 Q 40 -24 50 -12 Q 25 -6 16 8 Z',black)
     path('M 11 1 Q 30 -29 45 -32 Q 29 -18 34 -10 Z',light)
     for(let j=0;j<4;j++)star(28+j*7,1-j*1.6,2.7,pale,1.3)
     c.restore()
     path('M 5 -20 Q 20 -69 41 -80 Q 37 -56 16 -46 L 6 -19 Z',light)
     for(let j=0;j<10;j++)line(15+j*2.4,-45-j*3.34,15+j*2.5,-37-j*3.55,tone,1.4)
     path('M 5 -25 Q 23 -80 43 -82',null,pale,1.1)
     star(43,-82,3,light);path('M 3 28 Q 18 50 18 60',null,light,1.4)
     c.restore()
   }
   path('M -11 6 Q -11 32 0 55 Q 11 32 11 6 Z',mid,black,2)
   for(let y=12;y<45;y+=6){let d=(46-y)*.23;line(-d,y,d,y,black,2)}
   disk(0,-25,10,pale,tone,2)
   for(let dx of [-10,10])disk(dx,-24,4,black,light)
   path('M -15 -12 L 0 -21 L 15 -12 L 12 8 L 0 21 L -12 8 Z',black,pale,1.2)
   star(0,-1,8,red,1.6)
   c.restore()
 }
 return {colors,ink,edge,pearl,teal,gold,at,moth,tools}
})()

const NightScenery=(()=>{
 const {moth,tools,pearl,gold,teal,colors}=NightPlate
 const tau=2*Math.PI
 const palettes=[
  ['#11162d','#43385d','#f39e79','#a44a55','#ffada0','#233452','#1b263e','#101b2f'],
  ['#0d2036','#175567','#87c9ae','#607436','#ffd485','#1a5560','#123743','#0e222c'],
  ['#171337','#453956','#eb8761','#a33244','#ff9250','#3e414d','#2b293e','#161728'],
  ['#10192e','#364b67','#efb778','#8a564c','#f6c892','#354458','#202943','#111b2e']
 ]
 function random(s){return ()=>{s=s*48271%2147483647;return s/2147483647}}
 function drawFlower(c,x,y,size,id,sun=true,angle=0){
   const {disk,arc,star,line,path}=tools(c),r=random(710+id),k=id%4
   const [deep,sky,high,carmine,pink,lake,ridge,low]=palettes[Math.floor(id/3)%4]
   let a=sun?pink:'#74888c',b=sun?carmine:'#394957',d=sun?pearl:'#a1a992'
   c.save();c.translate(x,y);c.rotate(angle+id*.19);c.scale(size,size)
   let n=[5,8,13,6][k],offset=k===2?8:0
   for(let i=0;i<n;i++){
      c.save();c.rotate(tau*i/n+.08*r())
      let len=.85+.2*r()
      c.scale(len,len)
      let shape=[
        'M 0 -2 C -13 -5 -40 -24 -27 -47 Q -21 -56 -6 -53 L 0 -45 L 7 -54 Q 33 -57 30 -29 Q 26 -15 0 -2 Z',
        'M 0 -7 C -15 -19 -30 -31 -9 -53 L 0 -68 Q 26 -38 14 -24 Q 11 -17 0 -7 Z',
        'M 0 -14 C -10 -37 -5 -54 -17 -57 Q 2 -68 6 -46 Q 8 -23 0 -14 Z',
        'M 0 -5 C -10 -28 -28 -35 -35 -22 Q -49 -52 -5 -59 L 10 -64 L 3 -45 Q 23 -17 0 -5 Z'
      ][k]
      path(shape,a,b,1.6)
      path('M 0 -8 Q -7 -16 -4 -37 Q 0 -24 4 -20 Z',b)
      for(let j=-1;j<=1;j++)line(0,-13,j*4,-28-r()*14,b,.74)
      c.restore()
   }
   disk(0,0,12+offset,b,low,1.2)
   disk(0,0,7+offset,d)
   for(let i=0;i<n*2;i++){
     let x=Math.cos(i*Math.PI/n),y=Math.sin(i*Math.PI/n),len=15+offset+5*r()
     line(x*7,y*7,x*len,y*len,b,1.1);disk(x*len,y*len,1.7,d)
   }
   disk(0,0,4,b)
   for(let i=0;i<offset*2;i++)disk((r()-.5)*17,(r()-.5)*17,1.2,b)
   c.restore()
 }
 function paintSky(canvas,id){
   let rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height
   if(w<=0||h<=0)return
   let scale=Math.min(devicePixelRatio||1.5,2,3240/w)
   canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
   let c=canvas.getContext('2d')
   let X=w*900/h
   c.setTransform(canvas.width/X,0,0,canvas.height/900,0,0)
   const r=random(2763+id*141),{arc,disk,star,halo,line,path}=tools(c)
   const [deep,sky,high,carmine,pink,lake,ridge,low]=palettes[Math.floor(id/3)]
   let grad=c.createLinearGradient(0,0,0,900)
   for(let [p,col] of [[0,deep],[.45,sky],[.7,high],[.705,lake],[1,deep]])grad.addColorStop(p,col)
   c.fillStyle=grad;c.fillRect(0,0,X,900)
   let sunX=X*(id%2?.14:.85),y=604
   halo(sunX,y,289,high+'ae')
   disk(sunX,y,44,pearl);arc(sunX,y,50,0,tau,pink,1.1)
   for(let j=0;j<64;j++){
      let yy=438+193*r(),x=X*r()
      line(x,yy,x+14+r()*118,yy,pink+'38',r()*2)
   }
   for(let i=0;i<X*.88;i++){
      let x=r()*X,y=r()*530,a=r()
      c.globalAlpha=.18+.56*r()
      if(a<.016)star(x,y,2+4*r(),pearl,1.6)
      else disk(x,y,.26+.85*r(),i%3?pearl:teal)
   }
   c.globalAlpha=1
   for(let i=0;i<4;i++){
      c.beginPath();c.moveTo(-10,639)
      let u=r()*99
      for(let x=-20;x<X+30;x+=7){
        let v=537+i*25+Math.sin(u+x*.015)*24+Math.sin(u+x*.036)*16+r()*8+Math.sin(x*.094)*5
        v-=Math.max(0,1-5*Math.min(x,X-x)/X)*i*32
        c.lineTo(x,v)
      }
      c.lineTo(X+20,640);c.closePath();c.fillStyle=[sky+'66',lake+'a9',ridge+'d8',low][i];c.fill()
   }
   for(let j=0;j<420;j++){
      let x=r()*X,y=639+r()*211,dx=Math.abs(x-sunX)
      line(x,y,x+r()*47+4,y,dx<80*r()?pink+'ac':teal+'34',.75+r()*1.1)
   }
   function vine(x,y,size,color,angle){
     c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size)
     path('M 0 10 Q 25 -70 -12 -230',null,color,5.5)
     for(let j=0;j<8;j++){
       let side=j%2?1:-1
       c.save();c.translate(5-Math.pow(j-3,2)*.87,-35-j*23)
       let len=(1-j*.055)*(.6+.57*r())
       c.scale(side*len,len)
       path('M 0 0 Q 15 -77 115 -56 Q 77 -52 59 -24 Q 47 -1 0 0 Z',color)
       path('M 6 -7 Q 25 -37 93 -53',null,teal+'4b',1.35)
       c.restore()
     }
     c.restore()
   }
   let fx=Math.min(X*.19,314)
   for(let side of [-1,1]){
     c.save();if(side===1){c.translate(X,0);c.scale(-1,1)}
     for(let i=0;i<19;i++){
        let t=i/19
        vine(t*fx*1.72,930,(1.6-t*1.36)*(.5+.7*r()),i%2?ridge:low,r()-.43)
     }
     for(let j=0;j<4;j++){
        let x=fx*(j*.29-.03),y=620+114*r()+47*j
        path('M '+(x-61)+' 935 Q '+(x+26)+' '+(y+102)+' '+x+' '+y,null,low,6)
        drawFlower(c,x,y,(1.28-j*.2)*(X<900?.72:1),(id+j%2)%12,true,r()*.5)
     }
     for(let i=0;i<7;i++)vine(fx*r(),953,.5+r()*.77,deep,r()*.9-.43)
     c.restore()
   }
   let sh=c.createRadialGradient(X/2,393,136,X/2,393,Math.max(850,X*.69))
   sh.addColorStop(0,deep+'d9');sh.addColorStop(.39,deep+'d2');sh.addColorStop(.76,deep+'52');sh.addColorStop(1,deep+'39')
   c.fillStyle=sh;c.fillRect(0,0,X,900)
   let yshade=c.createLinearGradient(0,0,0,900)
   for(let [p,col] of [[0,deep+'a4'],[.13,deep+'16'],[.63,deep+'00'],[.91,low+'63'],[1,deep+'d4']])yshade.addColorStop(p,col)
   c.fillStyle=yshade;c.fillRect(0,0,X,900)
   for(let j=0;j<6200;j++){
     let x=r()*X,y=r()*900
     c.fillStyle=j%2?'#eff9d813':'#00000017';c.fillRect(x,y,r()+.6,1.5)
   }
 }
 function atlas(canvas,book,active){
    let c=canvas.getContext('2d'),{line,disk,arc,star,path}=tools(c)
    c.setTransform(2,0,0,2,0,0)
    c.clearRect(0,0,1000,522)
    let xy=Array.from({length:12},(_,k)=>[120+(k<4||k>=8?k%4:3-k%4)*252,88+168*Math.floor(k/4)])
    function name(t,x,y,size,col){
       c.font='600 '+size+'px SimSun,serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y)
    }
    path('M 85 84 Q 240 13 370 80 Q 530 138 624 87 C 900 -40 1102 290 859 254 L 620 248 Q 430 210 371 260 C 250 302 -26 119 19 364 Q 39 425 121 421 C 466 354 487 495 858 426',null,'#b4c7a0',2)
    for(let [k,[x,y]] of xy.entries()){
      let t=book.find(v=>v.i===k)
      disk(x,y,64,'#17243a',active===k?gold:'#677a82',active===k?3.5:1.2)
      drawFlower(c,x,y,.81,k,!!t)
      if(t?.pure)star(x+48,y-40,12,gold,1.35)
      name(String(k+1).padStart(2,'0')+'　'+BloomTrail.levels[k].name,x,y+83,22,t?pearl:'#bdc9ca')
    }
 }
 return {palettes,paintSky,drawFlower,atlas,random}
})()

const MoonDial=(()=>{
 const {moth,tools,pearl,gold,teal,colors,at}=NightPlate,N=NightGarden
 const tau=Math.PI*2
 function draw(canvas,q,z,pick=-1,guide=true,flight=null){
    let c=canvas.getContext('2d'),{s,done,score,moves}=z,v=s.ring,n=v.length
    c.setTransform(canvas.width/720,0,0,canvas.height/632,0,0);c.clearRect(0,0,720,632)
    let {disk,line,star,arc,path,halo}=tools(c)
    let ink='#11213b',rand=NightScenery.random(8),col=colors[s.p]
    let left=N.live(s),can=N.vacant(s,pick),d=N.dir(s,q)
    let shade=can&&guide&&left.length>2?left[(left.indexOf(pick)+d+left.length)%left.length]:-1
    function txt(t,x,y,size,dye,serif=true){
       c.font='600 '+size+'px '+(serif?'Georgia, SimSun,serif':'"Microsoft YaHei UI",sans-serif')
       c.textAlign='center';c.textBaseline='middle';c.fillStyle=dye;c.fillText(t,x,y)
    }
    disk(360,316,266,ink+'64')
    for(let k=0;k<240;k++){let x=rand()*610+55,y=rand()*600+16;if(Math.hypot(x-360,y-316)<255)disk(x,y,.55+rand()*.91,'#d3e9f066')}
    for(let b of [150,157,218,234,274])disk(360,316,b,null,b===157?'#afa18f88':'#93afbc55',1.3)
    let grad=c.createRadialGradient(360,280,24,360,310,169);grad.addColorStop(0,'#ae829b61');grad.addColorStop(1,'#4b619a00');disk(360,315,166,grad)
    for(let k=0;k<192;k++)line(...at(k,192,220),...at(k,192,k%4?225:234),k%4?'#e5dabc77':'#f5dc9f',1.3)
    for(let j=0;j<n;j++){
       let a=tau*(j+.5)/n
       c.save();c.translate(...at(j+.5,n,226));c.rotate(a+(d<0?Math.PI:0))
       path('M -14 -7 L 7 0 L -14 7 L -6 0 Z',col)
       c.restore()
       star(...at(j+.5,n,157),7,'#eee7c9')
    }
    if(shade>=0){
       c.beginPath();c.arc(360,316,173,pick*tau/n-Math.PI/2,shade*tau/n-Math.PI/2,d===-1)
       c.strokeStyle=col;c.lineWidth=3.6;c.stroke()
       c.save();c.translate(...at(shade,n,173));c.rotate(shade*tau/n)
       path('M -8 4 L 0 -10 L 8 4 Z',col);c.restore()
    }
    for(let j=0;j<n;j++){
       let [x,y]=at(j,n),h=moves.indexOf(j),r=34+Math.min(v[j],10)*1.04,shadow=j===s.shade
       if(!v[j]){
         disk(x,y,25,ink,colors[h%2]+'cc')
         star(x,y,9,colors[h%2],1.27);continue
       }
       if(!shadow)halo(x,y,76,j===pick?col+'b2':'#fbd37138')
       let tint=c.createRadialGradient(x-15,y-17,4,x+2,y+6,r*1.09)
       tint.addColorStop(0,'#fff6da');tint.addColorStop(.58,j===pick?col:'#ffe5a4');tint.addColorStop(1,'#cf8855')
       disk(x,y,r,shadow?ink:tint,shadow?'#bbbbc6':pearl,2)
       if(shadow){
          c.save();c.beginPath();c.arc(x,y,r-4,0,tau);c.clip()
          for(let k=-88;k<94;k+=7)line(x+k-45,y-45,x+k+45,y+45,'#667185',1.75)
          disk(x,y,r*.65,ink)
          c.restore();txt('影',x,y+18,16,pearl,false)
       }else{
          arc(x,y,r-4,.44,2.25,'#93574381',1.2)
          for(let k=0;k<9;k++){
             let a=k*.82+j,b=(.7+.12*rand())*r
             disk(x+b*Math.sin(a),y+b*Math.cos(a),1.3+3*rand(),'#a6563524')
          }
       }
       txt(v[j],x,shadow?y-7:y-1,shadow?29:43,shadow?'#ecf2ee':ink)
       if(v[j]>q.ring[j]){
          disk(x+r*.77,y-r*.74,14,teal,ink,1.75)
          txt('+'+(v[j]-q.ring[j]),x+r*.77,y-r*.74,16,ink)
       }
       if(j===pick||j===shade){disk(x,y,r+7,null,col,3);star(x+.66*r,y+.83*r,j===pick?8:5,col,1.2)}
       txt(N.letter(j),...at(j,n,296),23,j===pick||j===shade?col:pearl)
    }
    let which=done?+(z.delta<0):s.p
    c.save();c.translate(360,305)
    if(flight){
       let [x,y]=at(flight.i,n),t=flight.t,f=Math.sin(t*Math.PI)**2
       c.translate((x-360)*f,(y-305)*f)
       c.rotate((flight.i>n/2?flight.i-n:flight.i)*tau/n*f)
       c.scale(1-f*.54,1-f*.54);which=t<.47?flight.p:which
    }
    if(done&&!z.delta&&!flight){
       for(let p of [0,1]){c.save();c.translate(p?68:-68,p?26:-26);moth(c,p,.42);c.restore()}
    }else if(done&&z.delta>0&&!flight){
       let k=canvas.dataset.blossom?+canvas.dataset.blossom:0
       NightScenery.drawFlower(c,0,3,1.82,k,true)
       c.save();c.translate(87,-55);c.rotate(.47);moth(c,0,.45);c.restore()
    }else moth(c,which,.87,flight?Math.sin(flight.t*6*Math.PI):0)
    c.restore()
    if(!done&&!flight&&s.dew){
       for(let t=0;t<s.dew;t++){
          let x=360+(t-(s.dew-1)/2)*23
          c.save();c.translate(x,421)
          path('M 0 -13 C -2 -8 -13 2 -6 8 C -1 14 9 10 8 2 Z',teal,ink,1.1)
          disk(-3,3,2,pearl);c.restore()
       }
    }
 }
 return {draw}
})()
