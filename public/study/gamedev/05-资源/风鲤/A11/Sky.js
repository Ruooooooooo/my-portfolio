// A paper landscape for the two streamers. No external artwork or image fetches.
function AprilSky(){
 const c=document.createElement('canvas'),W=c.width=1200,H=c.height=840
 const a=c.getContext('2d'),tau=2*Math.PI,{sin,cos}=Math
 let n=3591
 const R=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
 function wash(stops){
   let g=a.createLinearGradient(0,0,0,H)
   for(let [j,k] of stops)g.addColorStop(j,k)
   return g
 }
 function ink(draw,k,w=0){
   a.beginPath();draw()
   if(w){a.lineWidth=w;a.strokeStyle=k;a.stroke()}
   else{a.fillStyle=k;a.fill()}
 }
 function shape(d,k,w=0){let q=new Path2D(d);if(w){a.lineWidth=w;a.strokeStyle=k;a.stroke(q)}else{a.fillStyle=k;a.fill(q)}}
 function disc(x,y,r,k){ink(()=>a.arc(x,y,r,0,tau),k)}
 function box(x,y,w,h,k){a.fillStyle=k;a.fillRect(x,y,w,h)}
 function thread(x,y,X,Y,w,col){ink(()=>{a.moveTo(x,y);a.lineTo(X,Y)},col,w)}
 box(0,0,W,H,wash([[0,'#93c2c2'],[.32,'#ced9bd'],[.68,'#ffe2ab'],[.9,'#f8d5a1']]))
 disc(979,184,102,'#eb5d3b')
 a.lineCap='round';a.lineJoin='round'
 function bank(x,y,k,p,ang=0){
    a.save();a.translate(x,y);a.scale(k,k);a.rotate(ang)
    let d='M-362 3 Q-186 -6 -165 -16 Q-155 -26 -135 -26 L-56 -26 C-38 -26 -24 -34 -32 -43 C-47 -65 -21 -80 25 -82 Q216 -90 288 -85 Q63 -79 50 -70 Q23 -63 55 -56 L124 -53 Q176 -50 179 -38 Q182 -25 158 -20 Q325 -22 431 -12 Q155 -9 149 -3 Q66 4 -362 3Z'
    shape(d,p);thread(-220,12,65,9,3,p);thread(-111,19,-52,18,1.7,p)
    a.restore()
 }
 bank(16,170,1.26,'#fff1cb80',-.056)
 bank(616,103,.67,'#ffe9b98a',-.06)
 bank(1134,222,.98,'#fff0c2b8',-.036)
 bank(674,407,1,'#fff2ce8c',-.055)
 bank(87,460,.85,'#fff0bcc2',-.015)
 for(let t=0;t<23;t++){
    let x=R()*1240-20,y=65+R()*420
    thread(x,y,x+R()*150,y-4,1+R()*2,'#fff4ce55')
 }
 // Folded mountain ranges in three inks
 function ridge(base,w,h,salt,fill,edges){
    let last=0,line=[]
    for(let x=-12;x<1224;x+=4){
       last=last*.71+(R()-.5)*5
       let y=base+h*(.58*sin(x/w+salt)+.26*cos(.25+x/w*2.63)+.09*cos(1.1+x/w*6.4)+.04*sin(x/w*14+salt))+last
       line.push([x,y])
    }
    ink(()=>{a.moveTo(-20,H);for(let [x,y] of line)a.lineTo(x,y);a.lineTo(1230,H)},fill)
    for(let [x,y] of line)if(R()<.67){
      let v=2+R()*34
      thread(x,y+3,x-v*.46,y+v,1.4,edges)
    }
 }
 ridge(570,98,86,2,'#e1bc90','#deb889')
 ridge(624,142,92,3,'#96aaa0','#aac1ac')
 ridge(681,90,68,1,'#658f8e','#87a6a0')
 const pagoda=(x,y,s)=>{
   a.save();a.translate(x,y);a.scale(s,s)
   let dark='#436c70',pal='#e5ba84'
   box(-18,-96,36,101,dark);thread(0,-138,0,-107,3,dark)
   for(let i=0;i<4;i++)disc(0,-127+i*5,2.8,dark)
   for(let j=0;j<4;j++){
      let k=1-j*.086,hy=-18-j*24
      a.save();a.translate(0,hy);a.scale(k,1)
      for(let t=-12;t<16;t+=8)box(t,4,4,9,pal)
      shape('M-44 -6 Q-36 2 -10 -15 L-6 -19 L6 -19 L10 -15 Q36 2 44 -6 L36 1 L20 6 L-20 6 L-36 1Z',dark)
      thread(-41,-3,-41,2,1.5,dark);thread(41,-3,41,2,1.5,dark)
      a.restore()
   }
   a.restore()
 }
 pagoda(1110,669,1.15)
 for(let i=0;i<100;i++){
    let x=R()<.44?R()*286:915+R()*308,y=692-22*cos((x+56)*.011)-8*R()
    let h=R()*35+3
    ink(()=>{a.moveTo(x,y-h);a.lineTo(x-h*.17,y);a.lineTo(x+h*.15,y)},'#456e70')
 }
 shape('M0 660 Q116 631 278 692 L800 710 Q934 700 1058 668 Q1144 629 1200 662 L1200 838 L0 838Z','#476f71')
 box(0,698,1200,158,wash([[.825,'#a0bfad'],[.905,'#699c9a'],[1,'#477c82']]))
 for(let j=0;j<670;j++){
    let y=701+141*R(),x=R()*1240-30
    let h=(y-700)*.045+1
    let f=Math.abs(x-970)<R()*116
    box(x,y,R()*23*h*.45+3,.48+.45*h*R(),f?'#ffda92aa':(R()<.45?'#c4cfaa77':'#43757575'))
 }
 for(let j=0;j<3;j++){
    let x=1085-29*j,y=734+6*j,k=1-j*.14
    if(j===1){x=332;y=746}
    if(j===2){x=481;y=716}
    a.save();a.translate(x,y);a.scale(k,k)
    thread(0,-68,0,0,1.8,'#304d57')
    shape('M3 -61 Q20 -34 20 -10 L2 -5Z','#ffe0a0')
    shape('M-4 -55 Q-20 -30 -18 -10 L-3 -8Z','#fae0aa')
    shape('M-28 -4 L28 -6 L19 3 L-17 3Z','#274d58')
    thread(-6,7,17,7,2,'#304f62aa')
    a.restore()
 }
 for(let j=0;j<11;j++){
    let x=648-j*21+R()*4,y=116+Math.abs(j-6)*6+12*R()
    a.save();a.translate(x,y);a.rotate(-.14);let k=(j%3)*.17+.52;a.scale(k,k)
    shape('M-12 -3 Q-1 -2 0 4 Q5 -2 15 1 Q6 0 -1 7 Q-3 1 -12 -3Z','#3c5655')
    a.restore()
 }
 // Jointed bamboo spar
 const X=83
 for(let i=0;i<6;i++){
   let y=73+i*153
   box(X-12,y,24,158,'#764534');box(X-8,y,8,158,'#ab6041');box(X+4,y,6,158,'#522f2d')
   thread(X-5,y+12,X-5,y+104,2,'#c68b52')
   box(X-13,y,26,8,'#5d332e');box(X-13,y+2,26,3,'#edb961')
 }
 disc(X,61,25,'#653d36');disc(X-1,58,23,'#de853b');disc(X-7,54,13,'#ffd677')
 for(let j=0;j<2;j++){
   let y=249+305*j
   for(let u=-2;u<=2;u++)thread(X-15,y+u*5+2,X+13,y+u*5-2,5,u%2?'#e19e60':'#eee0af')
   disc(X+12,y+1,6,'#623934')
 }
 // A few reeds overlap the river at the lower left.
 for(let i=0;i<18;i++){
    let x=R()*255,y=741+R()*88
    let h=100+R()*93
    a.save();a.translate(x,y);a.rotate(.44*R()-.25)
    let col=x>117?'#2d5960':'#234957'
    shape('M0 202 Q-9 63 32 0 Q-1 75 6 200Z',col)
    shape('M0 185 Q17 '+h*.22+' -79 -4 Q-18 '+h*.22+' 6 190Z',col)
    a.restore()
 }
 // dry paper grain
 const data=a.getImageData(0,0,W,H)
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){
    const g=14*(R()-.48)+1.55*sin(.24*x+sin(y*.04))+1.1*sin(y*.44)
    for(let j=0;j<3;j++)data.data[i+j]+=g
 }
 return data
}
