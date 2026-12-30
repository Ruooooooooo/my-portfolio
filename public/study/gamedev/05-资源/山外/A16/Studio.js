// 山外  /  A16.  A cable, ten different translations of the terrain.
// Rendered in the browser, no external assets. All measurements use 1600x900.
const Headway=(()=>{
const W=1600,H=900,CW=296,CH=325,centre=147,pole=32
function layer(w=W,h=H){const a=document.createElement('canvas');a.width=w;a.height=h;return a}
const yAt=x=>342-.186*x+188*x/W*(1-x/W)
const tip=t=>{let x=Math.round(158+12.84*t);return [x,Math.round(yAt(x))]}
const slope=x=>Math.atan(-.186+188/W*(1-2*x/W))
function tools(a,seed=24){
 const c=a.getContext('2d',{willReadFrequently:true}),P=Math.PI,S=Math.sin,K=Math.cos
 c.lineJoin='round';c.lineCap='round'
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const r=(l=0,h=1)=>l+(h-l)*random(),pick=v=>v[Math.floor(r(0,v.length))]
 const el=(x,y,w,h,ink,b=0)=>{c.beginPath();c.ellipse(x,y,Math.abs(w),Math.abs(h),b,0,P*2);c.fillStyle=ink;c.fill()}
 function path(p){
   if(p instanceof Path2D)return p
   if(typeof p==='string')return new Path2D(p)
   const d=new Path2D();d.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)d.lineTo(p[i],p[i+1]);return d
 }
 function line(d,ink,width=1){c.strokeStyle=ink;c.lineWidth=width;c.stroke(path(d))}
 function shape(d,ink,border='',sw=1){
   d=path(d);c.fillStyle=ink;c.fill(d);if(border)line(d,border,sw)
 }
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function grad(stops,x=0,y=0,X=0,Y=900){
   let g=c.createLinearGradient(x,y,X,Y)
   stops.forEach((v,i)=>Array.isArray(v)?g.addColorStop(...v):g.addColorStop(i/(stops.length-1),v))
   return g
 }
 function scoped(fn){c.save();fn();c.restore()}
 function clip(p,fn){scoped(()=>{c.clip(path(p));fn()})}
 function grain(strength=11,white=0,col=0){
   const img=c.getImageData(0,0,a.width,a.height),v=img.data
   for(let k=0;k<v.length;k+=4){
      if(!v[k+3])continue
      const g=(r()+r()+r()-1.5)*strength+white
      v[k]+=g;v[k+1]+=g*(1-col*.4);v[k+2]+=g*(1-col)
   }
   c.putImageData(img,0,0)
 }
 function tear(points,n=4,jitter=12){
   if(n===0)return points
   let out=points.slice(0,2)
   for(let i=2;i<points.length;i+=2){
      let x=points[i-2],y=points[i-1],X=points[i],Y=points[i+1],k=r(.32,.68)
      let d=Math.min(.26,jitter/(Math.hypot(X-x,Y-y)||1))*r(-1,1)
      out.push(x+(X-x)*k-d*(Y-y),y+(Y-y)*k+d*(X-x),X,Y)
   }
   return tear(out,n-1,jitter*.55)
 }
 function fir(x,y,h,b,shadow='',tilt=0){
    c.save();c.translate(x,y);c.rotate(tilt);c.scale(h/100,h/100)
    rect(-1, -73,2,76,b)
    let wide=r(.73,1.32)
    for(let s of [-1,1]){
      let d=[0,-102]
      for(let k=1;k<=9;k++){
        let w=wide*s*k*(1.55+r(-.46,.38)),t=-100+k*10
        d.push(.37*w,t-9,w,t,.51*w,t-1)
      }
      d.push(0,-6);shape(d,s===1&&shadow?shadow:b)
    }
    c.restore()
 }
 function band(points,col,trees=0){
   let p=points
   shape([...p,1700,980,-40,980],col)
   if(!trees)return
   for(let i=2;i<p.length;i+=2){
     let x=p[i-2],y=p[i-1],X=p[i],Y=p[i+1]
     for(let j=x;j<X;j+=r(trees*.035,trees*.17)){
       let yy=y+(Y-y)*(j-x)/(X-x)
       fir(j,yy+2,r(trees*.18,trees),col)
     }
   }
 }
 function snow(k,col='#fff8e7cc',max=2){
    for(let i=0;i<k;i++){let s=r(.25,max);el(r(0,W),r(0,H),s,s,col)}
 }
 function arc(cx,cy,rx,ry,x,y,col,w=1){
    let d=new Path2D();d.ellipse(cx,cy,rx,ry,0,x,y);line(d,col,w)
 }
 function hatches(d,gap,speed,ink,sw=1,wobble=0){
    clip(d,()=>{
      let L=H*speed
      for(let j=-Math.abs(L)-90;j<W+Math.abs(L)+90;j+=gap){
         if(wobble)line('M'+j+' -8q'+(L*.23+r(-wobble,wobble))+' 200 '+(L*.48)+' 450t'+(L*.48)+' 480',ink,sw)
         else line([j,-5,j+L,H+5],ink,sw)
      }
    })
 }
 return {a,c,P,S,K,r,pick,path,line,shape,rect,grad,clip,grain,tear,fir,band,snow,el,arc,hatches,scoped}
}
const peak=[-60,456,39,339,85,361,170,267,248,311,327,251,409,116,451,157,535,52,596,169,675,204,710,176,736,191,763,165,849,303,874,277,915,324,983,276,1062,424,1200,506,1680,527]
const valley=[-50,389,84,428,161,487,241,505,372,559,428,575,618,634,758,641,926,579,1095,465,1248,449,1320,371,1423,334,1510,237,1630,151]
const tramP=['#c42b17','#f94c21','#712111','#122a35','#f9eac7','#96bed0','#324c54','#d2b886']
const light=['#307e92','#69a6b3','#11465b','#06283f','#f9e9c5','#fff3d7','#2a6676','#b7d3cf']
function wire(t,ink,sw=3){
 const {line}=t
 for(let i=0;i<2;i++){let d=i*10,w=sw*(i?.47:1);line('M0 '+(342+d)+'Q800 '+(342-.186*800+94+d)+' 1600 '+(342-.186*1600+d),ink,w)}
}
function car(key,variant=0){
 const t=tools(layer(CW,CH),700+key)
 let {a,c,r,el,rect,arc,shape,line,grad,clip,grain}=t
 let p=[
 tramP,
 ['#a33828','#db5635','#612824','#222d24','#f5e6c4','#efe8ce','#50716c','#b59a5a'],
 ['#8e301d','#c64b32','#521d17','#1a212a','#eebe65','#ffe6a0','#986034','#e2c47d'],
 ['#161a18','#161a18','#efd8a9','#151716','#f5e2bb','#f6e6c3','#171816','#e64724'],
 ['#bf1e32','#ed4554','#772d68','#403052','#ffdc92','#b2ebeb','#687db7','#fdb451'],
 ['#ce3724','#ef6236','#9d3521','#292329','#dac79e','#9aaca3','#35403f','#f6b551'],
 ['#dfd1af','#f4e7cd','#a19b7f','#251d1c','#f7efdb','#daccb3','#343128','#795839'],
 ['#ece9ce','#f9fff4','#91bccc','#d3e8d8','#0c3161','#1e507d','#467a93','#174374'],
 ['#c83150','#fa6359','#71243c','#221f36','#efaf90','#ffd57e','#d96b49','#eda45c'],
 ['#18232c','#25313b','#16161b','#111e24','#ed4320','#f5ebd5','#934636','#ededc8']
 ][key]
 let [red,hot,cold,ink,rim,glass,shade,gold]=p
 c.translate(centre,pole)
 // Pantograph and safety bar. Wheel assembly below is rotated along the cable.
 line([-6,9,12,52,12,88,29,99],ink,12)
 line([-4,11,13,51,13,77],gold,3.5)
 line([-17,92,12,66,59,92],ink,5)
 line([-55,98,-44,86,57,86,73,100],ink,5)
 rect(-23,74,42,14,ink);rect(-16,76,32,4,rim)
 let profile=[-107,110,13,91,93,109,108,121,121,218,103,253,84,260,-28,281,-96,251,-120,215,-119,133,-107,110]
 if(key===5)profile=[-120,107,24,90,110,121,99,264,-32,271,-115,248,-120,107]
 if(key===9)profile=[-116,104,37,94,107,117,118,234,98,256,-22,269,-110,247,-116,104]
 shape(profile,red,ink,key===6?3:4)
 clip(profile,()=>{
   shape([-120,99,-51,111,-26,283,-126,260],cold)
   shape([-52,109,14,83,137,118,116,239,92,254,-32,273],hot)
   shape([-26,278,-30,206,118,179,124,244],red)
   shape([-126,172,-54,209,-26,277,-122,246],red)
   line([-120,211,-40,234,120,202],rim,8)
   line([-118,217,-40,240,120,208],ink,2.1)
   line([-36,249,101,225],cold,2)
   line([-36,259,94,236],cold,2)
   line([-104,243,-37,272,102,248],ink,3.5)
   // Lower windscreen blocks, reflections and a pair of riders.
   let pane=[-43,137,91,112,107,190,-33,216,-43,137]
   let side=[-106,130,-57,138,-46,211,-107,194,-106,130]
   shape(side,shade,ink,6)
   shape(pane,glass,ink,7)
   clip(pane,()=>{
      shape([-31,186,24,141,67,158,85,120,126,129,120,223,-44,219],shade)
      shape([-38,208,-6,186,64,194,115,156,114,201,-34,232],ink)
      for(let [x,y] of [[4,163],[64,153]]){
         el(x,y,9,11,ink)
         line([x-10,y-4,x+9,y-6],ink,5.6)
         el(x,y+31,16,21,ink)
         el(x-4,y-5,3,3,rim)
      }
      let q=key===3||key===7?rim:'#fffce170'
      shape([12,119,51,119,-20,217,-38,208],q)
      line([60,115,-12,225],q,5)
      line([93,128,42,202],q,6)
   })
   line([26,127,39,203],ink,5.5);line([-82,135,-77,204],ink,4.6)
   line([-45,130,-28,233],rim,2.2)
   line([94,105,109,203],rim,2.7)
   line([-107,199,-57,215],gold,2)
   el(37,220,9,9,gold);el(37,220,6,6,cold);el(37,220,3,3,rim)
   for(let x=-89;x<-49;x+=8)line([x,222+(x+92)*.27,x+2,237+(x+92)*.26],cold,3.3)
   if(key===3||key===6||key===7){
     for(let x=-122;x<107;x+=key===3?9:3.5)line([x,240-x*.16,x+9,264-x*.16],key===3?rim:ink,r(.45,1.68))
   }
   if(key===2)for(let k=0;k<3;k++)line([-40,223+k*3,32,235+k*3,114,198+k*3],gold,1)
 })
 shape([-118,120,-88,94,30,83,106,105,-52,135,-118,120],ink)
 shape([-113,115,-84,95,22,86,94,103,-51,127],rim)
 shape([-110,114,-80,104,46,97,94,103,-53,121],gold)
 line([-52,133,107,105],ink,4)
 line([-94,251,-30,281,86,261],ink,7)
 if(key===4){
    clip(profile,()=>{for(let i=0;i<1290;i++){c.globalAlpha=r(.12,.38);el(r(-113,120),r(96,279),r(.9,3.6),r(.8,4),[hot,rim,shade,cold,red][i%5],r(0,6))}})
 }
 if(key===1)for(let i=0;i<7;i++)line([-103+r(-2,2),115+r(-2,2),29,86+r(-3,4)],'#f7f1df99',r(.3,1.4))
 c.resetTransform()
 if(key!==8)grain(key===6?13:8)
 if(key===8){
   // Sample one central texel per block. The carriage remains free to move in screen pixels.
   let b=c.getImageData(0,0,CW,CH),v=b.data,src=v.slice()
   const pal=p.map(h=>[1,3,5].map(j=>parseInt(h.slice(j,j+2),16)))
   for(let y=0;y<CH;y+=5)for(let x=0;x<CW;x+=5){
      let k=4*((y+2)*CW+x+2);if(x+2>=CW||y+2>=CH)continue
      let d=1e12,rgb
      for(let z of pal){
       let diff=z.reduce((acc,a,j)=>acc+(a-src[k+j])**2,0)
       if(diff<d){d=diff;rgb=z}
      }
      for(let u=y;u<Math.min(y+5,CH);u++)for(let w=x;w<Math.min(x+5,CW);w++)v.set([...rgb,src[k+3]>120?255:0],4*(u*CW+w))
   }
   c.putImageData(b,0,0)
 }
 return a
}
function pulley(t,key,x,y){
 let ink=['#142936','#243633','#eac475','#171611','#46355d','#332529','#2f271e','#d6e9d7','#1a1a33','#151e22'][key]
 let hi=['#f5deac','#e4ddbc','#1d2734','#fff3cc','#e6ba9c','#d3c3a4','#f1e3c6','#133d6d','#efa87f','#f1efd5'][key]
 const {c,line,el,rect}=t
 c.save();c.translate(x,y);c.rotate(slope(x))
 line([-51,3,51,3],ink,9)
 line([-41,2,-27,15,33,15,43,2],ink,6)
 rect(-13,0,25,21,ink)
 for(let i of [-43,-25,24,42]){el(i,-4,9,9,ink);el(i,-4,5,5,hi);el(i,-4,2.7,2.7,ink)}
 c.restore()
}

// 01 / 雪线. Low winter sun and a white ridge in three planes.
function alpine(t,point=false){
 const {c,P,S,K,r,line,shape,rect,grad,clip,grain,tear,fir,band,snow,el,arc,hatches,scoped}=t
 rect(0,0,W,H,grad(point?['#708ac4','#9cd2df','#ffebc2']:['#367e99','#8fc6c2','#f5e1ad'],0,0,0,555))
 el(1216,246,178,178,'#ffe7a1')
 clip('M1038 246a178 178 0 1 0 356 0a178 178 0 1 0 -356 0Z',()=>{
    for(let k=0;k<21;k++)rect(990,232+11*k,418,1+k*.32,'#f9b468')
 })
 function bank(x,y,L,col){
   c.save();c.translate(x,y);c.scale(L,L)
   shape('M0 0Q149 -5 191 -12Q230 -17 284 -16Q301 -41 352 -29Q385 -68 450 -69Q530 -99 588 -45Q623 -58 695 -25Q757 -30 773 -10L968 -3Q375 1 0 0Z',col)
   c.restore()
 }
 bank(-160,197,.56,'#f7efd5')
 bank(962,240,.83,'#f5eac1')
 bank(583,267,.51,'#fff3d0dd')
 bank(33,127,.34,'#f9f1d3')
 for(let [x,y,w] of [[89,217,240],[1322,249,391],[1296,255,169],[1031,200,337],[874,275,262]])el(x,y,w,1.4,'#f5ebc2')
 // Distant sunlit slopes.
 let d=tear([-20,256,264,176,483,257,719,297,957,393,1121,298,1166,336,1252,289,1276,322,1370,256,1418,281,1632,155],4,21)
 band(d,'#81adb0')
 for(let i=2;i<d.length;i+=4){
    let [x,y]=d.slice(i,i+2);shape([x,y,d[i-2],d[i-1],x-r(1,29),y+r(18,66),x-2,y+12],point?'#e3ecde':'#f4e2bb')
 }
 let mountain=[...tear(peak,3,17),1670,850,-20,740]
 shape(mountain,point?'#d9e0ec':'#fff2d7')
 clip(mountain,()=>{
    // A continuous shadow shape does more than isolated random facets.
    shape([535,43,584,178,598,274,688,421,632,351,693,527,598,451,505,319,563,437,419,362,274,328,196,365,-39,378,6,765,1326,765,901,99],point?'#7984bc':'#275374')
    for(let [x,y,w,h] of [[535,51,183,270],[410,116,134,182],[762,166,166,202],[170,266,89,104],[977,276,144,121]]){
       let edges=tear([x,y,x+w*.12,y+h*.43,x+w*.43,y+h*.95,x+w*.76,y+h,x+w*.7,y+h*.75,x+w*1.32,y+h*1.1,x+w*.75,y+h*.12],4,15)
       shape(edges,point?'#8796cc':'#427198')
       shape(tear([x,y,x-w*.32,y+h*.74,x-w*.13,y+h*.59,x-w*.22,y+h*.86,x+w*.16,y+h*.49],4,6),point?'#99aec8':'#93bec3')
       for(let j=0;j<29;j++){
          let an=r(-.45,.93),Y=y+h*r(.16,1.29),X=x+(Y-y)*an,l=r(.05,.34)*h
          let color=an>.1?(j%2?'#184468':'#a5cdd1'):(j%3?'#f7f3e0':'#7ca7b8')
          let pw=r(.9,9)
          shape([X,Y,X+3+pw,Y+l*.21,X+an*l,Y+l,X+an*l*.62-pw,Y+l*.51],color)
       }
    }
    shape([20,456,292,387,249,430,399,394,470,437,567,501,676,492,800,359,751,471,962,368,1100,700,30,660],'#6694a8')
    for(let i=0;i<90;i++){
      let x=r(0,980),y=398+S(x/80)*45+r(-55,127)
      shape([x,y,x-40,y+9,x-r(34,178),y+r(37,91),x+8,y+12],i%4?'#bbd1cc':'#e3e5d3')
    }
 })
 band(tear([567,586,813,518,925,483,1097,457,1280,374,1336,346,1406,331,1498,261,1640,222],3,12),'#436e88',22)
 band(tear([-45,355,70,374,213,421,302,496,485,539,658,588,871,591,1650,646],3,20),'#2d5873',21)
 band(tear([0,615,482,628,619,598,716,607,862,551,1052,561,1119,509,1238,496,1385,422,1463,437,1640,365],3,15),'#78a7a6',18)
 // Water and an arcaded bridge reaching across the valley.
 rect(0,603,1600,297,grad(['#dae3ce','#95b9b6','#5c8792'],0,603,0,900))
 for(let i=0;i<820;i++){
    let x=r(0,W),y=r(607,861),col=i%3===0?'#f7e6bb70':i%2?'#265c761d':'#faf0d954'
    el(x,y,r(1,60),r(.5,2),col)
 }
 band([1040,612,1158,591,1240,580,1400,510,1599,427,1660,352],'#427981',15)
 shape([1108,610,1548,505,1376,631,1012,638,925,620],'#f7ecda')
 for(let j=0;j<26;j++){
    let x=r(1086,1470),y=1105-x*.417+r(-8,32)
    fir(x,y,r(24,58),'#254f63')
 }
 for(let i=0;i<12;i++){
   let x=458+51*i,y=590-3.4*i
   shape('M'+x+' '+y+' l52 -3 v111h-6v-72a20 20 0 0 0 -40 0v72h-6Z','#c26d47')
   rect(x,y,5,111,'#874d3c')
   rect(x-6,y+92,16,15,'#7a4838')
   for(let j=0;j<33;j++)el(x+r(-13,12),y+108+r(-2,41),r(1,13),.65,'#9957384a')
 }
 line([416,590,1094,545],'#302e35',4)
 line([416,593,1094,548],'#fff4df',3.6)
 // The secondary train is small enough to read as a string of windows.
 for(let i=0;i<5;i++){
    let x=719+i*40,y=557-i*2.6
    rect(x,y,38,11,'#a63225');rect(x,y,38,2,'#fff4dd')
    for(let j=2;j<36;j+=6)rect(x+j,y+3,4,4,'#ffdaa3')
 }
 for(let i=0;i<10;i++)el(903-13*i,540-3*i,3+i*2.7,2+i*.7,'#fffdebb0')
 band(tear([-35,554,109,567,224,610,269,674,411,716,572,752,703,783,841,865,940,929,1646,967],3,23),'#eee6d7')
 band(tear([545,1069,742,875,995,746,1256,670,1466,543,1650,484],4,13),'#20425a',54)
 for(let j=0;j<95;j++){
    let x=r(700,1650),y=1232-.423*x+r(-24,56),w=r(18,134)
    shape([x,y,x-w,y+43,x-21,y+24,x+12,y+40,x+51,y-5],j%3?'#a6c0bc':'#f9e5bf')
 }
 // Abutments continue away from the viaduct and disappear into pines.
 for(let i=0;i<2;i++){
   let bank0=i?[903,717,972,654,1011,552,1106,539,1141,504,1281,481,1440,520,1652,440]:[-10,473,234,523,362,559,475,587,532,636,579,701,624,786]
   let land=tear(bank0,3,12)
   shape([...land,i?1700:406,876,i?1117:-61,830],'#345f6c')
   for(let j=0;j<90;j++){
     let x=i?r(1103,1556):r(45,410),y=i?568-(x-1084)*.145:532+x*.174
     fir(x,y+r(-12,44),r(17,77),'#224254')
   }
   let edge=i?[1023,548,1091,543,1117,534,1260,517,1120,565,1101,588,1070,580,1010,608]:[236,548,408,583,462,583,491,593,507,631,454,612,424,613,406,599]
   shape(tear(edge,2,7),'#ede2c7')
 }
 // Chalet village
 for(let j=0;j<24;j++){
   let x=r(258,784),y=616+x*.234+r(0,44),s=r(.5,1.25)
   scoped(()=>{
     c.translate(x,y);c.scale(s,s)
     shape([0,5,15,-9,33,2,33,23,0,23],'#b35533')
     shape([30,3,60,3,60,23,30,23],'#653738')
     shape([-4,6,16,-11,49,-12,64,5,31,8,14,-8],'#f9f2e9','#213e52',2)
     rect(6,7,7,9,'#ffdb8a');rect(17,8,7,15,'#364753')
     rect(40,9,12,7,'#f4bf66')
   })
 }
 band(tear([-35,572,132,645,319,723,568,823,968,904,1690,610],4,14),'#142f44',58)
 for(let i=0;i<94;i++){
    let x=r(0,W),y=908-Math.max(0,Math.abs(x-799)-402)*.55+r(-38,91),h=r(46,157)
    if(x<168||x>1376)h+=r(49,140)
    fir(x,y,h,'#0e2b40','#193d51')
 }
 fir(41,998,551,'#11293d','#1d4153');fir(1508,878,397,'#13293c','#1a394f')
 fir(1585,908,485,'#0c2438')
 if(!point){
   snow(1975,'#ffeedd66',1.8)
   wire(t,'#172b36',3.4);grain(11,0,.15)
 }
}
// 05 / 彩屑. Take colour from paint underneath the hand-laid dabs.
function division(t){
 alpine(t,true)
 let {c,k,r,pick,el,rect,S,K,grain}=t
 let b=c.getImageData(0,0,W,H).data
 for(let i=0;i<108000;i++){
    let x=Math.floor(r(0,W)),y=Math.floor(r(0,H)),o=4*(y*W+x)
    let q=pick([[77,-18,-41],[-55,21,32],[14,7,78],[55,28,-30],[79,48,30],[-19,8,-6],[-39,-36,35]])
    let d=r(.33,1.18),size=i<12000?1.65:i>78000?.6:1
    let a=y<274?-.19+K(x*.005)*.27:y>606&&y<694?.13:S(x*.013-4)*.76-.72
    let R=b[o]*1.05+q[0]*d,G=b[o+1]*.93+q[1]*d,B=b[o+2]*.97+q[2]*d
    el(x,y,r(1.5,5.5)*size,r(1.22,3.5)*size,'rgb('+R+' '+G+' '+B+')',a+r(-.4,.4))
 }
 wire(t,'#473455',3.4)
 grain(14)
}

// 02 / 溪山. Discontinuous ink marks, soft islands below bare peaks.
function inkRidge(t){
 let {c,line,shape,r,rect,el,grad,tear,band,grain,clip,fir,pick,P,K,S}=t
 const paper='#f2ecd7',ink='#243836',mineral='#348880'
 rect(0,0,W,H,grad(['#ede4cb','#f9f5e6','#eae2ca']))
 el(310,175,76,76,'#d06040')
 for(let g=0;g<185;g++){
   el(r(0,1600),r(138,560),r(16,155),r(.3,5.6),pick(['#ede2c659','#fbf1da3c','#96aa9536']))
 }
 function rock(x,y,w,h,side,far=0){
   c.save();c.translate(x,y);c.scale(side*w/220,h/320)
   let p=tear([-195,34,-135,-23,-122,-98,-111,-147,-72,-166,-61,-258,-49,-267,-14,-309,-9,-319,28,-315,64,-309,68,-244,81,-195,92,-120,144,-55,201,30],4,9)
   let region=[...p,183,135,-205,140]
   shape(region,grad(far?['#879f984d','#a7b7a633','#f7f3e300']:['#347969eb','#9aa78295','#ede8d2a0','#f9f4e200'],0,-320,18,73))
   clip(region,()=>{
     for(let j=0;j<(far?58:209);j++){
       let X=r(-155,128),Y=r(-307,5),l=r(8,152),k=r(-10,46),s=X<-15?-1:1
       let pts=tear([X,Y,X+s*k*.18,Y+l*.36,X-s*6,Y+l*.55,X+s*k*.84,Y+l],3,5)
       let color=far?'#2a534322':X>0?pick(['#16505754','#12493971','#23645444']):pick(['#2e46386e','#59988b99','#fff5d988'])
       line(pts,color,r(.6,4))
       if(j%6===0)shape([...pts,X+6,Y+l*.63],color)
     }
     for(let j=0;j<324;j++){
       el(r(-125,145),r(-320,-5),r(.5,8),r(.4,3.3),far?'#4565551a':pick(['#102d33a3','#46533470','#c3aa5b7d']),r(-.6,.9))
     }
     shape(tear([9,-341,17,-255,-2,-203,33,-135,19,-86,44,37,166,-60,125,-277],4,15),far?'#5f73651d':'#203d4a48')
   })
   clip(region,()=>{
     rect(-270,-90,580,274,grad(['#f5f1dd00','#f5f1ddef','#f5f1dd'],0,-90,0,19))
   })
   let begin=p.findIndex((v,i)=>i%2&&v<-60),end=p.length-1;while(end>begin&&p[end]>-61)end-=2
   line(p.slice(begin-1,end+1),far?'#37665b48':'#2b4137a6',far?1:r(.75,2.6))
   if(!far)for(let k=1;k<p.length/2;k+=2){
      let x=p[2*k],y=p[2*k+1]
      if(y<-49){
        for(let l=0;l<6;l++)el(x+r(-12,13),y+r(-6,4),r(.5,5),r(.5,2.65),pick([ink,'#44765e','#395c43']))
        if(k%5===0)fir(x,y+4,r(9,29),ink)
      }
   }
   c.restore()
 }
 function veil(y,a){
   rect(0,y,1600,130,grad(['#f8f3e400',a,'#f8f3e4a1'],0,y,0,y+130))
   for(let i=0;i<70;i++)el(r(0,1600),y+r(22,128),r(32,321),r(.6,5),'#f8f4e262')
 }
 for(let i=0;i<20;i++)rock(r(-80,1610),r(425,570),r(85,345),r(32,267),i%2?1:-1,1)
 rock(674,380,175,310,1,1);rock(553,400,205,306,-1,1)
 veil(322,'#f8f3e4ee')
 rock(386,552,86,238,1);rock(583,513,210,464,-1);rock(822,554,140,326,1);rock(684,529,106,301,1)
 rock(225,583,133,253,-1);rock(-38,489,209,349,1)
 rock(1390,516,216,352,1);rock(1250,523,99,214,-1)
 veil(439,'#f7f4e3e6')
 rock(92,655,345,228,1);rock(1586,662,202,446,1)
 rock(1110,623,116,105,1);rock(1198,603,86,174,-1)
 veil(573,'#fbf4e3c5')
 for(let j=0;j<366;j++)el(r(0,W),r(618,H),r(12,216),r(.26,2),pick(['#498e8d2b','#e4c67a4e','#52816f3c']))
 // A landing and one pale sail give scale to the foreground.
 let bankPts=tear([584,682,863,656,1009,644,1094,595,1214,629,1402,529,1643,372],4,11)
 shape([...bankPts,1665,774,1525,705,1210,659,1050,677,757,688],grad(['#2c4c3f','#7e8260','#a6aa75'],1183,573,1186,677),ink,1.6)
 for(let i=0;i<102;i++){let x=r(953,1534),y=640-Math.max(0,(x-1170))*.46+r(-12,22);fir(x,y,r(13,89),pick([ink,'#426453','#88763e']))}
 function temple(x,y,h){
   rect(x-26,y-h,52,h,'#964626')
   for(let i=0;i<3;i++){
     let a=y-h+i*h/3,w=35+i*6
     rect(x-w*.65,a,w*1.3,h/3,'#cb6c3b')
     for(let j=0;j<6;j++)rect(x-w*.59+j*.193*w,a+2,w*.14,h/4.7,'#f2cb85')
     shape([x-w,a-6,x-w*.65,a-8,x,a-22,x+w*.64,a-8,x+w,a-7,x+w*.76,a,x-w*.82,a],ink)
     line([x-w,a-7,x,a-22,x+w,a-7],'#ddbd77',2)
   }
   line([x,y-h-32,x,y-h-18],ink,2)
 }
 temple(1123,623,62)
 shape([540,748,606,748,660,740,642,751,557,757],ink)
 line([605,745,599,637],ink,2)
 shape('M599 647Q579 683 556 730L604 721Z','#f8f3da','#594b3a',1.4)
 shape([609,706,641,725,610,728],'#c14729')
 for(let j=0;j<7;j++){let x=r(755,984),y=r(162,223);line([x-8,y-2,x,y+3,x+11,y-4],ink,r(.9,2))}
 // Crooked pines
 function pine(x,y,theta,l,a){
    let X=x+l*K(theta),Y=y+l*S(theta)
    let d=tear([x,y,X,Y],3,12)
    line(d,ink,l*.08);line(d,'#795a38a0',l*.036)
    if(a){
      pine(X,Y,theta+r(-.65,.37),l*.75,a-1)
      pine(X,Y,theta+r(.45,1.3),l*.65,a-1)
    }else for(let k=0;k<96;k++){
       let u=X+r(-43,37),v=Y+r(-13,10)
       el(u,v,r(1.5,12),r(.9,3.6),pick([ink,'#145044','#39715e','#192f32']),r(-1,.6))
    }
 }
 rock(0,975,391,298,-1)
 pine(64,891,-1.23,202,4);pine(244,936,-1.78,110,3)
 pine(1577,898,-2.42,169,4)
 wire(t,'#293a33e7',2.4);grain(12,1,.18)
}
// 03 / 夜班. A stepped station with fluted columns. Emphasis by gold rhythm.
function deco(t){
 const {c,P,S,K,r,line,shape,rect,grad,clip,grain,band,snow,el,arc,hatches,scoped}=t
 let night='#131d32',brass='#d4a354',gold='#f1cd7f',glow='#ffe9aa',ink='#101927'
 rect(0,0,W,H,grad([night,'#25415a','#b47d41'],0,0,0,804))
 let x=576,y=278
 for(let i=0;i<53;i++){
   let a=i*P/26.5,b=a+.027
   shape([x,y,x+K(a)*1500,y+S(a)*1500,x+K(b)*1500,y+S(b)*1500],'#cea94a1f')
 }
 for(let i=0;i<409;i++){
   let x=r(0,W),y=r(0,500),s=r(.35,2)
   el(x,y,s,s,gold)
   if(i%21===0)shape([x,y-10,x+1,y-1,x+6,y,x+1,y+1,x,y+10,x-1,y+1,x-6,y,x-1,y-1],glow)
 }
 for(let j=0;j<6;j++)arc(x,y,200+j*j*6,200+j*j*6,0,2*P,brass,j%2?1:2)
 el(x,y,190,190,grad([gold,glow,'#dd9e33'],x,94,x,468))
 c.lineCap='butt'
 for(let [X,Y,w] of [[104,203,166],[257,183,184],[1043,325,175],[1441,142,170],[914,76,77]]){
    for(let j=0;j<4;j++)line([X-w+j*j*4,Y-j*5,X,Y-j*5,X+31,Y-31-j*5,X+w,Y-31-j*5],brass,1.4)
 }
 for(let i=0;i<4;i++){
    let p=i===0?[0,349,158,216,304,341,459,263,711,399,911,234,1170,327,1275,157,1489,343,1616,156]:
      i===1?[0,217,145,391,241,321,419,452,631,195,881,437,1051,336,1212,459,1521,249,1622,317]:
      i===2?[0,323,119,462,234,365,482,520,783,438,945,567,1209,371,1351,424,1620,312]:
      [0,371,114,507,207,431,461,621,770,537,934,647,1176,559,1382,629,1616,370]
    shape([...p,W,904,0,904],['#4e656e','#2d495b','#263a48','#132a37'][i],gold,2)
    for(let j=2;j<p.length;j+=2){
       let X=p[j],Y=p[j+1],A=p[j-2],B=p[j-1]
       if(Y>B)continue
       shape([A,B,X,Y,X-(X-A)*.72,Y+(B-Y)*1.64],'#d4a35454')
       for(let k=0;k<5;k++)line([A,B+k*5,X-(X-A)*.022*k,Y+k*8],gold,k===1?2.6:.85)
    }
 }
 // A station and the receding lights of its platform.
 function tower(x,y,w,h){
   let u=w*.5,base=y-h
   rect(x-u,y-h,w,h,ink)
   for(let j=0;j<3;j++){
     rect(x-u+j*w*.12,base-13*j,w-j*w*.24,74,ink)
     rect(x-u+j*w*.12,base-13*j,w-j*w*.24,3,brass)
   }
   line([x,base-19,x,base-h*.42],gold,2)
   el(x,base-h*.20,3,7,brass)
   for(let j=-4;j<=4;j++){
      let X=x+w*j*.1
      line([X,y,X,base-15+Math.abs(j)*8],brass,2)
      for(let n=0;n<17;n++){
        let Y=base+n*12+32
        if(Y>y-7)break
        if(r()<.66)rect(X+2,Y,Math.max(w*.053,2),7,pickInk(n))
      }
   }
 }
 const pickInk=n=>n%3?gold:'#9e7742'
 for(let i=0;i<36;i++){
    let x=i*47
    tower(x,762,r(28,106),88+K(x*.008)*72+r(12,178))
 }
 tower(313,808,119,394);tower(218,830,56,323);tower(1397,815,143,368)
 for(let i=0;i<83;i++){
    let x=r(18,W-9),y=730+.00012*(x-806)**2
    rect(x,y,4,35,gold);el(x,y,3.5,4,glow)
 }
 // Repeating arch, continued across corners.
 for(let j=0;j<11;j++){
   let x=j*160
   shape('M'+(x-80)+' 933V717H'+(x+80)+'V933Z',ink)
   for(let k=0;k<6;k++){
     let w=75-k*7
     arc(x,818,w,77-k*6,-P,0,gold,k%2===0?2.5:1)
     for(let s of [-1,1])line([x+s*w,817,x+s*w,930],gold,k%2===0?2:1)
   }
   el(x,784,4,4,glow)
   arc(x,847,31,52,0,P*2,brass,1.5)
   line([x,806,x-22,846,x,890,x+22,846,x,806],gold,2)
 }
 function stalk(x,y,h){
   let l=h*.14
   shape([x,y-h,x+l,y-42,x,y,x-l,y-42],ink,brass,2)
   for(let i=0;i<9;i++){
     let H=y-42-i*h*.08,w=l*(.97-i*.08)
     line([x-w,H,x,H-h*.19,x+w,H],gold,1.6)
   }
   line([x,y,x,y-h],brass,2.6)
 }
 for(let [x,h] of [[35,530],[129,316],[187,197],[1305,221],[1410,353],[1514,459],[1594,595]])stalk(x,920,h)
 for(let [k,w] of [[19,2],[26,1]]){
   c.strokeStyle=brass;c.lineWidth=w;c.strokeRect(k,k,W-2*k,H-2*k)
 }
 wire(t,ink,4);line('M0 342Q800 287.2 1600 44.4',gold,1.1)
 grain(9)
}
// 04 / 逆风. Subtractive cuts. No gray midtone in the relief design.
function gouge(t){
 const {c,P,S,K,r,line,shape,rect,grad,clip,grain,pick,fir,band,snow,el,arc,tear}=t
 let dark='#181918',paper='#f8e6c3',red='#bf321d'
 rect(0,0,W,H,paper)
 let sunx=837,suny=336
 el(sunx,suny,289,289,red)
 for(let j=0;j<91;j++){
   let a=j/91*2*P,d=r(284,356),b=r(1506,1616),u=r(.001,.056)
   let polar=(a,d)=>[sunx+K(a)*d,suny+S(a)*d]
   shape(tear([...polar(a,d),...polar(a+u*.4,b),...polar(a+u,b),...polar(a+u*.25,d+26)],3,10),red)
 }
 // A powerful black ridge into which the sky cuts back.
 let ridge=[-100,75,317,424,256,252,361,332,408,212,492,233,564,91,619,231,677,330,761,234,938,546,1038,384,1165,471,1201,334,1316,442,1357,321,1474,237,1564,81,1647,164]
 let mass=[...tear(ridge,3,17),1674,907,-29,976]
 shape(mass,dark)
 function dash(x,y,w,h,col,dx,slant=.32){
   shape([x,y,x+dx*h*.3-w,y+h*slant,x+dx*h,y+h,x+dx*h*.4+w,y+h*.42],col)
 }
 clip(mass,()=>{
    for(let [x,y,dx,h,w] of [[536,90,-.47,462,83],[529,121,.21,324,74],[774,218,-.45,253,25],[1459,247,-.44,267,110],[300,263,.77,127,97],[15,123,.44,287,119],[1077,385,-.7,127,56],[434,207,-.89,213,103],[1575,115,-.39,232,99]]){
      for(let j=0;j<118;j++){
         let D=r(0,h*.834)
         let X=x+dx*D+r(-w,w)*D/h,Y=y+D,l=r(38,h-D)
         dash(X,Y,j%3===0?r(.4,2.4):r(2,8),l,paper,dx+r(-.27,.17))
      }
    }
    for(let j=0;j<540;j++){
       let x=r(-134,1505),y=557+136*S(x/552)+r(-42,104)
       dash(x,y,r(1,4.2),r(9,66),j%9===0?red:paper,-3.15)
    }
    for(let j=0;j<650;j++){
       let x=r(2,1616),y=r(166,487)
       dash(x,y,r(.3,2),r(3,9),paper,-2.5)
    }
 })
 shape(tear([0,552,307,733,647,738,995,699,1325,548,1685,468,1665,603,1157,703,1309,900,0,943],4,27),paper)
 shape(tear([0,615,311,764,756,797,1255,672,1088,793,505,951,0,930],4,8),red)
 function trunk(x,y,h,slant){
    c.save();c.translate(x,y);c.rotate(slant);c.scale(h/100,h/100)
    shape([-6,0,1,-105,4,-97,5,1],dark)
    for(let i=0;i<17;i++){
        let j=r(3,14)*(.25+i/17),b=-100+5*i
        shape(tear([3,b,3-j,b+11,-5-j*2,b+19,-1-j,b+19,0,b+14,6+j,b+16,5+j,b+15,2+j*.7,b+12],2,1.8),dark)
    }
    for(let j=0;j<19;j++){
       let x=r(-6,2),b=r(-65,5)
       dash(x,b,r(.05,.5),-r(6,19),paper,-.17)
    }
    c.restore()
 }
 for(let i=0;i<128;i++){
    let x=r(-31,1632),y=865-152*K(x/231)
    trunk(x,y+69,r(30,177),-.42)
 }
 for(let i=0;i<9;i++){
    let x=i%2?r(7,371):r(1346,1690)
    trunk(x,1004,r(350,720),.28)
 }
 shape(tear([-20,838,330,758,599,881,762,877,1521,684,1602,810,1695,920,-67,991],3,12),dark)
 for(let i=0;i<1091;i++){
   let x=r(-70,1650),y=r(0,909)
   dash(x,y,r(.25,1.5),r(5,28),i%4?'#f8e6c3cb':'#261e16c9',-2)
 }
 // A secondary handrail, cut to allow the black wire to cross a dark slope.
 wire(t,paper,9);wire(t,dark,3.4);grain(14,0,.24)
}
// 06 / 拼山. A map, a ticket and a drawing in mismatched projections.
function shreds(t){
 let {c,el,rect,grad,shape,hatches,r,clip,line,scoped,tear,grain,arc,P,K,S,pick}=t
 let paper='#eddbb9',ink='#2b2522',red='#bc4631',copper='#b67942',green='#66867c',dark='#274147'
 rect(0,0,W,H,paper)
 function piece(points,col,f=null){
    let p=tear([...points,points[0],points[1]],5,7)
    shape(p,'#5e3926aa','#46332c',5)
    scoped(()=>{
      c.translate(-4,-7);shape(p,col,'#ffecd2',4)
      if(f)clip(p,f)
    })
 }
 function map(){
   for(let j=0;j<29;j++){
      let pts=[]
      for(let i=0;i<=168;i++){
        let a=i*.0374,d=130+j*14.7+K(a*5)*53+S(a*8+j*.086)*21+S(a*14)*11
        pts.push(552+1.425*d*K(a),368+d*.781*S(a))
      }
      line(pts,j%5?'#614a3580':'#61331a',j%5?1:1.85)
   }
 }
 map()
 piece([-36,42,227,-28,598,475,-41,492],red,()=>map())
 piece([751,-54,1628,9,1610,342,806,274],green,()=>{
   for(let x=0;x<28;x++)line([x*71,0,x*71-46,907],'#20363256',2)
   for(let y=0;y<27;y++)line([-36,y*35,1636,y*39],'#f4ddb080',1.1)
 })
 el(1171,142,126,126,'#e28237')
 clip('M1045 142a126 126 0 1 0 252 0a126 126 0 1 0 -252 0Z',()=>{
   for(let i=0;i<34;i++)line([1002,55+i*6,1422,-30+i*6],paper,1.4)
 })
 piece([212,435,545,41,671,88,982,591,307,742],dark,()=>{
    for(let j=0;j<59;j++){
       let x=r(361,674)
       line([x,15,x-267,778],green,r(.6,6))
    }
 })
 piece([551,27,698,157,751,392,605,273],paper,()=>hatches([0,0,1700,0,1700,910,0,910],6,-.36,'#864b29',1.35))
 piece([446,151,488,76,566,142,504,291],red)
 piece([174,548,308,176,511,535,411,864],copper,()=>map())
 piece([-27,215,139,294,341,692,17,836],ink)
 piece([737,167,1292,432,1097,828,707,619],red,()=>{
   rect(848,288,434,159,'#db5834')
   for(let k=0;k<62;k++)line([760,665,868+k*17,226],'#8c1e24',1.8)
 })
 piece([1167,458,1588,78,1670,480,1459,826],paper,()=>map())
 piece([1309,436,1494,219,1427,676,1198,720],green,()=>{
     for(let j=0;j<88;j++)line([1248+j*5,255,1105+j*5,716],ink,2.4)
 })
 // Broken bridge, top and side views spliced into the same horizon.
 piece([112,585,1392,484,1319,727,448,778],paper)
 for(let j=0;j<14;j++){
    let x=123+j*82,y=588-j*5
    shape('M'+x+' '+y+'h82v143h-11v-83a30 31 0 0 0 -60 0v83h-11Z',j%3===1?'#433526':red)
    el(x+40,y+11,4,4,ink)
 }
 piece([-39,622,547,745,1119,904,0,955],green,()=>map())
 piece([462,766,1652,617,1634,914,697,943],ink,()=>{
   for(let j=0;j<10;j++)line([24,961+j*10,1600,697+j*15],paper,r(.9,2.3))
 })
 // Perforation and a real measured scale printed onto the torn ticket.
 scoped(()=>{
   c.translate(1197,689);c.rotate(-.328)
   rect(-90,-77,414,151,'#e7ac53');rect(19,-62,273,12,ink)
   for(let j=0;j<20;j++){rect(18+j*14,2,2,j%5?21:37,ink);el(-57+j*19,65,3.6,3.6,ink)}
   for(let j=0;j<7;j++)el(-80,j*22-70,5,5,ink)
   c.font='bold 45px Consolas,monospace';c.fillStyle=ink;c.fillText('16',-57,18)
   c.font='bold 27px Consolas,monospace';c.fillText('0    5   10   15',12,-10)
 })
 wire(t,paper,8);wire(t,ink,4)
 grain(22,0,.4)
}
// 07 / 峡谷测绘. Etched cross sections sweep around the rocks.
function engraved(t){
 const {c,P,K,S,r,line,shape,rect,hatches,clip,grain,tear,band,el,pick,arc}=t
 const paper='#f1e7cd',ink='#3e3324',tone='#756544',half='#67573fc7'
 rect(0,0,W,H,paper)
 for(let k=0;k<12;k++){
   let x=r(-290,1572),y=r(12,326),s=r(163,411)
   let cloud=tear([x,y, x+s*.21,y-22,x+s*.26,y-13,x+s*.42,y-35,x+s*.62,y-36,x+s,y+18,x+.42*s,y+12],4,4)
   shape(cloud,paper,half,.8);clip(cloud,()=>{for(let k=-18;k<12;k++){let v=y+k*3.3;line([x-30,v,x+s+10,v-6],half,.85)}})
 }
 for(let k=0;k<4;k++){
   let low=[-30,676]
   for(let x=-10;x<=1650;x+=15){
      low.push(x,344+k*70+56*S(.011*x+k)+22*S(.044*x+k)+r(-10,13))
   }
   low.push(1610,1000,0,1000)
   shape(low,paper,half,.96)
   hatches(low,4.4,.61-k*.41,ink,.54+k*.17,13)
 }
 function slope(x,y,w,h,k){
    let mass=tear([x,y+h,x+w*.18,y+h*.77,x+w*.27,y+h*.39,x+w*.39,y+h*.22,x+w*.48,y+h*.07,x+w*.58,y,x+w*.69,y+h*.33,x+w*.73,y+h*.49,x+w*.9,y+h*.59,x+w,y+h],4,21)
    shape(mass,paper,ink,1.7)
    let d=tear([x+w*.36,y+h*.91,x+w*.52,y+h*.63,x+w*.41,y+h*.43,x+w*.57,y+h*.20,x+w*.58,y-2,x+w*.96,y+h*.31,x+w*1.12,y+h*1.2],4,19)
    clip(mass,()=>{
      hatches(mass,k+4.6,-.42,tone,.69,13)
      hatches(d,3.2,.33,ink,1.34,19)
      hatches(d,5,-.16,ink,1.13,13)
      c.lineCap='round'
      for(let j=0;j<170;j++){
         let u=j/166,L=x+u*w,M=y+r(-50,190),A=r(.75,6)
         let points=[L,M]
         for(let n=1;n<27;n++){
           let Y=M+n*h/25,X=L+21*S(Y*.023+L*.003)-24*S(Y*.014-L*.001)+r(-3.6,3.2)
           points.push(X,Y)
         }
         if(j%4<=1)line(points,paper,A)
         line(points,ink,r(.65,1.46))
      }
      for(let i=0;i<99;i++){
        let X=r(x,x+w),Y=r(y+h*.13,y+h),d=r(6,41)
        shape(tear([X,Y,X+d,Y+3,X+d*1.3,Y-12,X+.7*d,Y+8,X,Y+13],2,5),paper,ink,1.2)
      }
    })
 }
 slope(192,159,485,410,6);slope(299,54,546,568,6)
 slope(547,269,423,324,6);slope(-296,173,717,461,2);slope(1143,147,595,474,7)
 rect(0,610,W,290,paper)
 for(let j=0;j<1703;j++){
    let x=r(0,W),y=r(606,900)
    el(x,y,r(1,105),r(.21,1.22),half)
 }
 let left=tear([-58,275,154,415,201,477,312,502,372,593,540,660,727,717,23,849,-20,897],3,14)
 let right=tear([1665,215,1332,415,1155,478,1113,524,1064,529,1070,616,1031,645,919,669,1353,749,1612,929],4,14)
 for(let d of [left,right]){
   shape(d,paper,ink,3)
   hatches(d,3.2,-.7,ink,1.63);hatches(d,4.2,.53,ink,1.2)
 }
 // Three arched spans, radial voussoirs.
 for(let j=0;j<3;j++){
    let x=517+218*j,y=544-9*K(j*P)
    shape('M'+(x-117)+' 529h234v172h-26v-60a91 90 0 0 0 -182 0v60h-26Z',paper,ink,2)
    for(let k=0;k<4;k++)arc(x,641,91+k*5,90+k*4,-P,0,ink,1.5)
    for(let i=0;i<40;i++){
       let a=P*i/39
       line([x+91*K(a),641-90*S(a),x+106*K(a),641-102*S(a)],half,1.2)
    }
    rect(x-113,634,19,66,ink)
    rect(x-94,646,3,48,ink)
    rect(x-117,687,28,7,ink)
    for(let n=0;n<8;n++)line([x-91,702+n*3,x-133,701+n*3],ink,1)
 }
 for(let i=0;i<7;i++)line([339,513+i*3,1170,513+i*3],ink,i%2?1:2)
 for(let i=0;i<155;i++)line([333+5.4*i,495,333+5.4*i,512],ink,1.5)
 line([338,497,1171,497],ink,4)
 for(let i=0;i<84;i++){
    let x=i%2?r(-65,399):r(1332,1644),y=(i%2?678:.0)+ (i%2?x*.163:745)+(i%2?0:(x-1350)*.25)+r(-12,15)
    t.fir(x,y,r(96,224),ink)
 }
 for(let x of [10,1346,657,203,911]){
    let d=tear([x-387,930,x,740+r(-63,124),x+461,921],3,19)
    shape(d,paper,ink,3)
    hatches(d,4.9,.47,ink,2.7,36);hatches(d,3.9,-.22,ink,1.4,14)
 }
 wire(t,paper,8);wire(t,ink,3.54);grain(12,.8,.1)
}

// 08 / 山中植物志. A botanical contact print. Veins and tiny leaflets cast light silhouettes.
function blue(t){
 const {c,P,S,K,r,line,shape,rect,grad,clip,grain,el,arc,tear,pick,scoped}=t
 let paper='#e5eed8',navy='#103b70',wet='#247797',glass='#76b9c3'
 rect(0,0,1600,900,grad(['#0d2b58','#174778','#126197','#0e3257'],0,0,420,917))
 for(let j=0;j<28;j++){
   let x=r(-140,1520),y=r(0,860),s=r(32,176)
   let g=c.createRadialGradient(x,y,0,x,y,s)
   g.addColorStop(0,j%2?'#125bbb35':'#c9efc027');g.addColorStop(1,'#123b7700')
   rect(x-s,y-s,s*2,s*2,g)
 }
 function frond(x,y,L,slope,ink,flip){
    c.save();c.translate(x,y);c.rotate(slope);c.scale(flip*L/400,L/400)
    const base=k=>[110*k*k,-392*k]
    for(let j=1;j<=45;j++){let u=j/45;line([...base((j-1)/45),...base(u)],ink,5-u*4.55)}
    for(let j=3;j<=34;j++){
       let f=j/34,[X,Y]=base(f)
       for(let e of [-1,1]){
         let l=101*(1-f*f)*(.65+.53*S(f*P))+10
         scoped(()=>{
           c.translate(X,Y);c.rotate(.46*f-e*(.45+.47*f));c.scale(e,1)
           line([0,0,l,0],ink,1.19)
           for(let k=1;k<=16;k++){
             let a=k/16,w=(12-5*f)*(1-a*a)*(.62+.45*S(a*P))
             for(let d of [-1,1]){
               let h=l*a
               let b=tear([h,0,h+3,d*w*.7,h+9,d*w,h+5,0],1,1.3)
               shape(b,ink)
             }
           }
           shape([l*.91,0,l+6,-2,l+10,0,l+6,2],ink)
         })
       }
    }
    c.restore()
 }
 function bush(x,y,l,a,d,col){
    let X=x+l*S(a),Y=y-l*K(a)
    line(tear([x,y,X,Y],2,1.6),col,d*.6+.35)
    if(d){
      bush(X,Y,l*.74,a+r(-.5,-.12),d-1,col);bush(X,Y,l*.79,a+r(.05,.71),d-1,col)
    }else{
       for(let i=0;i<7;i++){
          let b=i/7*P*2
          el(X+4*K(b),Y+4*S(b),r(2,7),r(2,4),col,b)
       }
    }
 }
 function lance(x,y,l,a,col){
    c.save();c.translate(x,y);c.rotate(a)
    let d=tear([0,0,-l*.056,-l*.23,-l*.047,-l*.68,0,-l,l*.08,-l*.61,l*.042,-l*.31,0,0],3,1.54)
    shape(d,col)
    clip(d,()=>{
      line([0,0,3,-l*.44,0,-l],'#184477aa',1.23)
      for(let n=0;n<22;n++)for(let s of [-1,1]){
          let y=-n*l/25
          line([3,y,s*l*.13,y-l*.17],'#396a8e9c',1.1)
      }
    })
    c.restore()
 }
 // Contours assigned by paper masks. Their edges register with the pressed plants.
 const m=tear(peak,4,12)
 shape([...m,W,872,0,840],'#6ec3cfb5',paper,1)
 for(let j=0;j<24;j++)line(m.map((v,i)=>i%2?v+11*j:v+2*j),'#d6efde73',.9)
 shape([...tear(valley,3,18),W,950,0,923],navy,glass,3)
 for(let i=0;i<100;i++)line([r(0,1460),r(0,740),r(0,1599),r(21,891)],'#d5f3ea14',.53)
 for(let j=0;j<23;j++){
    let X=r(0,1660),Y=r(746,1193)
    bush(X,Y,r(38,143),r(-.69,.77),5,j%2?'#9be6ed88':'#3986abbb')
 }
 for(let j=0;j<11;j++)frond(r(-50,1600),r(906,1068),r(320,530),r(-.92,.96),j%2?'#99cecfad':'#79c0c999',j%2?-1:1)
 for(let i=0;i<34;i++){
   let x=r(1260,1631)
   lance(x,r(885,910),r(290,692),r(-.91,.56),pick([glass,'#b5d3ca','#f4f7e1af']))
 }
 frond(-70,958,821,.12,paper,1);frond(-160,944,768,.84,paper,1)
 frond(970,1022,508,-.52,paper,-1)
 frond(1277,1063,699,.37,'#def6e1',1)
 bush(1601,98,163,-2.56,5,'#cedfc7d1')
 for(let j=0;j<11;j++){
   let x=550+r(-200,323)
   bush(x,1011,r(57,104),r(-.51,.35),4,paper)
 }
 wire(t,paper,3.1);t.snow(4264,'#f6efcf50',1.4)
 grain(16,0,.3)
}
// 09 / 末班. No smoothing, limited palette, stair-step highlights.
function pixel(t){
 const {c,r,pick,P,S,K}=t
 const u=5,b=tools(layer(320,180),978)
 const sky=['#171a38','#242957','#313469','#454283','#624986','#815896','#99548d','#bf6387','#e88183','#ed9b79','#ffbf79','#f9dba5']
 let hi='#fdefcc',blue='#343260',dark='#241f3f',warm='#e37960',lamp='#ffd992'
 const put=(x,y,col,w=1,h=1)=>b.rect(Math.round(x),Math.round(y),Math.round(w),Math.round(h),col)
 for(let y=0;y<180;y++)for(let x=0;x<320;x++){
   let l=12*Math.min(.99,y/113)+.08*S(x*.05)+((x+y)%2===0?.08:-.08)
   put(x,y,sky[Math.max(0,Math.min(11,Math.floor(l)))])
 }
 for(let j=0;j<496;j++){
   let x=r(1,318),y=r(4,88)
   put(x,y,pick([hi,sky[4],sky[7]]))
   if(j%31===0){put(x-1,y,hi,3);put(x,y-1,hi,1,3)}
 }
 for(let j=0;j<44;j++){
   let y=r(22,107)
   put(r(0,320),y,sky[Math.min(11,Math.floor(y/9)+1)],r(9,81),r(.51,2))
 }
 for(let x=-25;x<=25;x++)for(let y=-25;y<=25;y++){
   if(x*x+y*y<580&&((x-11)**2+(y+6)**2>421))put(x+239,y+36,hi)
 }
 // Radial snow needles are stepped into the low resolution drawing.
 function hill(pts,shade,snow){
    for(let j=2;j<pts.length;j+=2){
       let x=pts[j-2],y=pts[j-1],X=pts[j],Y=pts[j+1]
       for(let i=x;i<X;i++){
          let h=y+(Y-y)*(i-x)/(X-x)+S(i*2)*1.35
          put(i,h,shade,1,181-h)
          if(snow){
             let w=(Y-y>0?3:10)*(S(i*.34)*.24+.77)
             put(i,h,snow,1,r(2,w+1))
             if(i%6===0)for(let k=0;k<13;k++)put(i-k,h+4+k,sky[5],1,r(1,5))
          }
       }
    }
 }
 hill([-1,69,28,39,42,51,77,24,89,36,106,16,138,48,149,43,193,76,237,62,252,74,314,31,331,42],sky[3],sky[8])
 hill([-1,79,46,53,82,87,102,71,130,89,172,103,192,94,239,81,282,58,332,47],sky[2],null)
 for(let j=0;j<137;j++){
    let x=Math.floor(r(0,320)),y=117,h=Math.floor(r(5,23)),w=Math.floor(r(3,17))
    put(x,117-h,dark,w,h)
    for(let n=0;n<h-2;n+=3)for(let i=1;i<w-1;i+=3)if(r()<.51)put(x+i,y-h+2+n,pick([hi,warm,lamp]))
 }
 put(0,117,sky[3],321,64)
 for(let j=0;j<1051;j++){
    let y=r(117,148)
    put(r(0,320),y,pick([sky[5],sky[6],sky[8],blue,dark]),r(2,14))
 }
 for(let i=0;i<8;i++){
    let x=i*43
    put(x,112,dark,6,26)
    put(x+2,112,sky[9],1,26)
    for(let j=0;j<43;j++){let h=22-Math.sqrt(Math.max(0,440-(j-21)**2));put(x+j,108,dark,1,3+h)}
 }
 put(0,107,lamp,321)
 for(let j=0;j<12;j++){
    let x=100+j*6
    put(x,101,dark,6,6);put(x+1,102,lamp,4,2);put(x,100,sky[10],5)
 }
 hill([-1,111,69,130,115,149,171,169,254,130,283,102,322,87],dark,null)
 for(let j=0;j<137;j++){
    let x=r(0,319),y=185-Math.abs(x-150)*.4,h=r(9,32)
    if(x<35||x>296)h+=r(12,45)
    for(let n=0;n<h;n++){
       let w=Math.floor(n*.26*(.6+.4*S(n*.69)))
       put(x-w,y-h+n,'#18192f',w*2+1)
       if(n%7===0)put(x-w,y-h+n,'#444775',w+1)
    }
 }
 for(let k=0;k<321;k++){
    let y=yAt(k*u)/u
    put(k,y,dark);put(k,y+2,dark)
 }
 c.imageSmoothingEnabled=false;c.drawImage(b.a,0,0,W,H)
}
// 10 / 牵引. A diagonal transport poster, the wheel as a sight.
function poster(t){
 let {c,r,shape,line,rect,el,arc,P,K,S,clip,scoped,hatches,grain}=t
 const paper='#eee7cd',ink='#192832',red='#db4127',blue='#759994'
 rect(0,0,W,H,paper)
 let cx=524,cy=457
 el(cx,cy,379,379,red)
 for(let i=0;i<21;i++){
   let a=i*P*2/21
   line([cx,cy,cx+378*K(a),cy+378*S(a)],'#e5a163',1.7)
 }
 el(cx,cy,290,290,paper)
 arc(cx,cy,276,276,0,2*P,ink,4)
 for(let i=0;i<90;i++){
   let a=i*P*2/90,w=i%5===0?242:266
   line([cx+w*K(a),cy+w*S(a),cx+276*K(a),cy+276*S(a)],ink,i%5===0?3:1.8)
 }
 // Wide diagonals frame an ascent. Large number doubles as a route identifier.
 shape([0,777,1226,-45,1415,-36,0,885],ink)
 shape([0,848,1433,0,1461,0,0,879],blue)
 el(cx,cy,176,176,ink)
 el(cx,cy,147,147,paper)
 el(cx,cy,121,121,red)
 scoped(()=>{
   c.translate(cx,cy);c.rotate(-.54);c.fillStyle=paper;c.font='900 151px Arial, sans-serif';c.textAlign='center';c.fillText('16',0,54)
 })
 shape([1085,907,1631,254,1703,840,1600,938],red)
 let cut=[111,942,1474,541,1571,650,1544,680,1026,947]
 shape(cut,blue)
 hatches(cut,12,.76,ink,4.5)
 shape([0,900,344,629,287,758,677,518,497,706,956,602,863,741,1462,389,1046,806,1604,619,1604,909],ink)
 for(let i=0;i<3;i++){
    let shift=i*49
    shape([528+shift,815,1106+shift,679,1066+shift,720,1422+shift,574,1044+shift,750,1084+shift,707],paper)
 }
 shape([-14,336,134,523,61,501,154,659,-7,558],red)
 for(let i=0;i<3;i++){rect(72,68+i*24,119-i*23,16,ink)}
 for(let j=0;j<2;j++)arc(1512,756,128+j*21,128+j*21,0,P*2,red,4)
 wire(t,paper,11);wire(t,ink,4)
 grain(17,0,.25)
}
const painters=[alpine,inkRidge,deco,gouge,division,shreds,engraved,blue,pixel,poster]
const LUT=Float64Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4)
const Y=(im,i)=>.2126*LUT[im[i]]+.7152*LUT[im[i+1]]+.0722*LUT[im[i+2]]
function grade(bg,cab){
 // Compare the opaque, inward, four-pixel border of the carriage (no hanger)
 // with exactly the area of the plate that it will cover.
 let surface=bg.getContext('2d').getImageData(0,0,W,H).data
 let art=cab.getContext('2d').getImageData(0,0,CW,CH).data
 let ring=[]
 for(let y=81+pole;y<CH-4;y++)for(let x=4;x<CW-4;x++){
    let i=4*(y*CW+x)
    if(art[i+3]<254||[16,-16,CW*16,-CW*16].every(k=>art[i+k+3]>=128))continue
    ring.push([x-centre,y-pole,Y(art,i)])
 }
 let series=[]
 for(let n=0;n<=100;n++){
    let [x,y]=tip(n)
    let total=0,close=0
    for(let j=0;j<ring.length;j++){
       let [u,v,L]=ring[j],error=Math.abs(L-Y(surface,4*(x+u+(y+v)*W)))
       if(!Number.isFinite(error))throw Error('bad sample')
       total+=error
       if(error<.05)close++
    }
    series.push([total/ring.length,close])
 }
 const weakest=series.reduce((i,v,j)=>v[0]<series[i][0]?j:i,0)
 const strongest=series.reduce((i,v,j)=>v[0]>series[i][0]?j:i,0)
 return {n:ring.length,series,weakest,strongest,ring}
}
function gray(a){
 const c=a.getContext('2d',{willReadFrequently:true}),im=c.getImageData(0,0,a.width,a.height),b=im.data
 for(let i=0;i<b.length;i+=4){
    let y=Y(b,i);b[i]=b[i+1]=b[i+2]=255*(y<=.0031308?12.92*y:1.055*y**(1/2.4)-.055)
 }
 c.putImageData(im,0,0)
 return a
}
function create(key){
 let bg=tools(layer(),1846+key)
 painters[key](bg)
 let cabin=car(key),stats=grade(bg.a,cabin)
 return {key,bg:bg.a,cabin,stats}
}
function border(base,style){
 if(style===0)return base
 const cabin=layer(CW,CH),c=cabin.getContext("2d",{willReadFrequently:true})
 c.drawImage(base.cabin,0,0)
 let im=c.getImageData(0,0,CW,CH),b=im.data
 for(let [x,y] of base.stats.ring){
    let i=4*(x+centre+(y+pole)*CW)
    b[i]=style===1?255:19;b[i+1]=style===1?241:34;b[i+2]=style===1?195:48
 }
 c.putImageData(im,0,0)
 return {...base,cabin,stats:grade(base.bg,cabin)}
}
function compose(dst,frame,n,inspect=false,mono=false){
 const {bg,cabin,key,stats}=frame
 const [x,y]=tip(n)
 if(dst.width!==W||dst.height!==H){dst.width=W;dst.height=H}
 const t=tools(dst),c=t.c
 c.drawImage(bg,0,0);c.drawImage(cabin,x-centre,y-pole)
 pulley(t,key,x,y)
 if(mono)gray(dst)
 if(inspect){
   let s=bg.getContext("2d").getImageData(0,0,W,H).data
   for(let [u,v,l] of stats.ring){
     let d=Math.abs(Y(s,4*(x+u+(y+v)*W))-l)
     if(d<.05)t.rect(x+u-2,y+v-2,4,4,'#ff0a61')
   }
 }
 return [x,y]
}
return {W,H,car,tip,tools,grade,border,create,compose,gray,layer}
})()
