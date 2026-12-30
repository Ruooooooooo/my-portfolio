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
 let seen=new Map()
 function under(n){
   if(seen.has(n))return seen.get(n)
   let u=document.createElement('canvas');u.width=1440;u.height=1264
   let c=u.getContext('2d');c.scale(2,2)
   const {disk,star,arc,halo,line}=tools(c)
   halo(360,313,347,'#37537479');halo(360,277,178,'#4a4e8260')
   let seed=3178,rand=()=>{seed=seed*16807%2147483647;return seed/2147483647}
   for(let i=0;i<1190;i++){
     let x=rand()*720,y=rand()*632,d=Math.hypot(x-360,y-316)
     if(d>343||d<130)continue
     let w=rand()**5;c.globalAlpha=(.2+.8*rand())*Math.min(1,(343-d)/45)
     if(w>.93)star(x,y,1.2+rand()*3,i%2?teal:gold,1.3)
     else disk(x,y,.4+w,i%2?pearl:'#83a1b9')
   }
   c.globalAlpha=1
   for(let r of [154,158,213,239,282])disk(360,316,r,null,r===158?'#847768':'#46546b',r===239||r===213?.88:.7)
   for(let i=0;i<144;i++){
      let col=i%6?'#47566b':'#b89367'
      line(...at(i,144,221),...at(i,144,i%6?228:235),col,i%6?.9:1.4)
   }
   for(let i=0;i<n;i++){
     let a=i/n*tau-Math.PI/2,b=a+tau/n
     arc(360,316,226,a+.18,b-.18,'#978469',1.35)
     arc(360,316,278,a+.08,b-.08,'#625e64',1.1)
     star(...at(i+.5,n,226),7,pearl,1.28)
     for(let k of [-1,1])disk(...at(i+.5+k*.067,n,226),2.2,gold)
   }
   seen.set(n,u)
   return u
 }
 function draw(canvas,g,z,selection=-1,flying=null,guide=true){
   let c=canvas.getContext('2d'),n=g.n,v=g.q.values
   c.setTransform(canvas.width/720,0,0,canvas.height/632,0,0)
   c.clearRect(0,0,720,632);c.drawImage(under(n),0,0,720,632)
   const {line,disk,halo,arc,star,path}=tools(c)
   const accent=colors[z.s.player],turn=g.way(z.s.player)
   const tip=g.options(z.s).find(t=>t.i===selection),aim=guide&&tip?tip.shade:-1
   function note(s,x,y,size,f,serif=false){
     c.fillStyle=f;c.font='600 '+size+'px '+(serif?'Georgia, Cambria,serif':'"Microsoft YaHei UI",sans-serif')
     c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)
   }
   if(aim>=0&&turn){
     let a=selection/n*tau-Math.PI/2,b=aim/n*tau-Math.PI/2
     c.beginPath();c.arc(360,316,174,a,b,turn<0);c.strokeStyle=accent;c.lineWidth=2.5;c.stroke()
     c.save();c.translate(...at(aim,n,174));c.rotate(b+turn*Math.PI/2)
     path('M 0 0 L -16 -7 L -12 0 L -16 7 Z',accent);c.restore()
   }
   for(let i=0;i<n;i++){
     const [x,y]=at(i,n),eaten=!(z.s.bits&(1<<i)),black=i===z.s.shade
     let r=31+v[i]*1.65,picked=tip?.i===i
     if(eaten){
        let k=z.history.indexOf(i)
        disk(x,y,24,ink,colors[k%2]+'99',1.2)
        star(x,y,6.7,colors[k%2],1.45)
        continue
     }
     if(!black)halo(x,y,r*1.7,picked?accent+'88':'#f5cb693e')
     if(black){
       disk(x,y,r,ink,'#888fa3',2)
       c.save();c.beginPath();c.arc(x,y,r-3,0,tau);c.clip()
       for(let j=-2*r;j<2*r;j+=7)line(x+j-r,y-r,x+j+r,y+r,'#3e4863',1.2)
       c.restore()
       disk(x,y,r*.66,ink)
       note(v[i],x,y-4,33,'#b0bbcc',true);note('影',x,y+18,14,pearl)
     }else{
       let grad=c.createRadialGradient(x-r*.36,y-r*.46,1,x+2,y+5,r*1.23)
       grad.addColorStop(0,'#fffbe4');grad.addColorStop(.62,picked?accent:'#ffe4a8');grad.addColorStop(1,picked?accent:'#c58657')
       disk(x,y,r,grad,'#f9e9bd',1.2)
       arc(x,y,r-4,.45,2.4,'#84634788',1.3)
       for(let j=0;j<7;j++){let a=j*.82+i*1.32,b=(.65+.13*Math.sin(j))*r;disk(x+Math.sin(a)*b,y+Math.cos(a)*b,2.7+1.1*Math.cos(j),'#8b4b3922')}
       note(v[i],x,y-1,42,ink,true)
     }
     let k=298,[a,b]=at(i,n,k)
     if(picked||i===aim)disk(x,y,r+6,null,accent,picked?3:2.2)
     let label=String.fromCharCode(65+i)
     note(label,a,b,22,i===aim?accent:black?'#939eae':'#d6dcd9',i!==aim)
   }
   let player=z.end?(z.delta>=0?0:1):z.s.player
   c.save();c.translate(360,309)
   if(flying){
      let [x,y]=at(flying.i,n),a=flying.t,d=Math.sin(a*Math.PI)**2
      c.translate((x-360)*d,(y-309)*d)
      c.rotate(tau*(flying.i>n/2?flying.i-n:flying.i)/n*d)
      c.scale(1-.5*d,1-.5*d);player=a<.5?flying.who:player
   }else if(tip)c.rotate(.055*Math.sin(tip.i/n*tau))
   if(z.end&&!z.delta&&!flying){
      for(let i=0;i<2;i++){c.save();c.translate(i?68:-68,i?24:-24);c.scale(.48,.48);moth(c,i);c.restore()}
   }else moth(c,player,.88,flying?Math.sin(flying.t*6*Math.PI):0)
   c.restore()
 }
 return {colors,ink,edge,pearl,at,moth,tools,draw}
})()
