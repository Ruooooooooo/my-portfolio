/* 取海港黄昏以前的阳光。所有画件在离线画布里完成。 */
(function(g){
'use strict'
const W=1440,H=1060,pi=Math.PI,tau=pi*2
const centers=[[196,491],[447,319],[820,270],[1242,389],[1060,594],[610,560],[395,840],[918,851]]
const colors={
 sea:'#147591',foam:'#c5f4de',ink:'#253340',dark:'#123d52',bright:'#fff2cb',window:'#185b75',lemon:'#ffe162'
}
function port(canvas,width=W,height=H){
 let c=canvas.getContext('2d')
 c.setTransform(canvas.width/width,0,0,canvas.height/height,0,0)
 const path=(arr,seal=false)=>{c.beginPath();arr.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(seal)c.closePath()}
 const poly=(color,...points)=>{path(points,true);c.fillStyle=color;c.fill()}
 const stroke=(color,w,...points)=>{path(points);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
 const rect=(clr,x,y,w,h)=>{c.fillStyle=clr;c.fillRect(x,y,w,h)}
 const dot=(clr,x,y,w,h=w,ang=0)=>{c.fillStyle=clr;c.beginPath();c.ellipse(x,y,w,h,ang,0,tau);c.fill()}
 const shape=(d,clr,ln,w=1)=>{let p=new Path2D(d);if(clr){c.fillStyle=clr;c.fill(p)}if(ln){c.strokeStyle=ln;c.lineWidth=w;c.stroke(p)}}
 const at=(x,y,scale,fn,r=0)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(scale,scale);fn();c.restore()}
 const band=(y0,y1,...arr)=>{let d=c.createLinearGradient(0,y0,0,y1);arr.forEach((a,i)=>d.addColorStop(i/(arr.length-1),a));return d}
 const point=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
 return {c,path,poly,stroke,rect,dot,shape,at,band,point}
}
function paint(canvas){
 let {c,path,poly,stroke,rect,dot,shape,at,band,point}=port(canvas)
 let seed=9856
 function r(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 const pick=x=>x[Math.floor(r()*x.length)]
 const {ink,bright,foam,dark,window,lemon}=colors
 const horizon=116
 rect(band(0,128,'#8fd9de','#fff1cc'),0,0,W,145)
 function cloud(x,y,s){
  at(x,y,s,()=>{
    shape('M-185 0Q-178 -9 -128 -8Q-128 -23 -89 -23Q-74 -53 -44 -45Q-41 -90 0 -90Q38 -92 43 -57Q55 -57 68 -42Q95 -45 116 -21Q139 -18 155 -7L190 0Z','#fff7d9')
    shape('M-109 -3Q-63 -9 -42 -18Q-8 -35 17 -25Q40 -42 62 -31L97 -8Z','#ffe4bd')
    for(let k=0;k<14;k++)rect('#fff4cc',r()*270-140,4+r()*9,15+r()*54,2)
  })
 }
 cloud(99,84,.82);cloud(697,58,.56);cloud(1398,83,1.45)
 function island(x,y,scale,tone){
  at(x,y,scale,()=>{
   let ridge=[[-350,0],[-289,-8],[-243,-11],[-177,-45],[-154,-42],[-119,-68],[-54,-57],[-18,-82],[28,-96],[50,-90],[111,-36],[182,-21],[204,-27],[309,0]]
   poly(tone,...ridge)
   for(let i=0;i<38;i++){
    let j=Math.floor(r()*(ridge.length-1)),[x,y]=point(ridge[j],ridge[j+1],r())
    poly('#ffe3b232',[x,y],[x+6,y+6],[x+60,-2],[x+45,-1])
   }
   for(let k=0;k<68;k++){
    let x=r()*302-172,y=r()*11+3
    rect('#fff1c7c0',x,-y,3+r()*9,y)
   }
  })
 }
 island(1010,119,1.17,'#86aac0');island(47,124,.66,'#7597ac')
 rect(band(117,935,'#357f9a','#1197a7','#209597','#087584','#0d5665'),0,horizon,W,H)
 for(let i=0;i<5350;i++){
   let x=r()*W,y=120+Math.pow(r(),1.47)*905,f=Math.pow((y-118)/900,.55)
   let w=r()*(24+f*51)
   poly(pick(['#bae4ccc4','#178999','#19668969','#28a5a89f','#e0f3d947','#8fe8d260']),[x,y],[x+w,y-.4],[x+w*.58,y+2.9*f+.8],[x-8*f,y+1.6*f])
 }
 for(let i=0;i<1120;i++){
    let y=119+r()**2*530,x=1211+(r()+r()+r()-1.5)*(124+y*.45)
    dot('#fff2b896',x,y,1+r()*15,.35+r()*1.6)
 }
 function sail(x,y,k,red=false){
    at(x,y,k,()=>{
     dot('#103c5770',4,9,56,6)
     for(let j=0;j<18;j++){let d=r()*78;rect('#e7ebbb70',r()*37-21-d*.3,11+d,3+r()*d*.5,1+r()*3)}
     shape('M-54 -7Q-22 -4 55 -12L36 5H-33Z','#feeed1')
     poly(ink,[-38,1],[42,-2],[33,7],[-30,8])
     stroke('#60453e',2,[2,-128],[2,-10])
     shape('M-1 -119Q-9 -65 -52 -14L-2 -20Z',red?'#d64c2b':'#ffefc2')
     shape('M6 -100L49 -18L5 -18Q19 -69 6 -100',red?'#ffbc68':'#f2d9ad')
     poly('#fb633b',[2,-126],[31,-121],[2,-115])
    })
 }
 sail(142,246,.84,true);sail(1123,192,.46);sail(1314,243,.88);sail(603,183,.31)
 function gull(x,y,z,rot,k){
    at(x,y,z,()=>{shape('M-55 -9Q-22 -20 -4 -6Q0 -7 5 -2Q26 -16 49 0Q20 -9 5 6L-4 13L-4 5Q-17 -9 -55 -9',k)},rot)
 }
 for(let [x,y,s,a] of [[103,104,.42,.1],[133,70,.34,-.34],[217,95,.23,.24],[665,79,.32,.21],[693,108,.54,-.15],[1031,58,.39,-.29],[1095,76,.24,.22]])gull(x,y,s,a,'#254b5b')
 function house(x,y,w,h,d,front,side,top,lean=0.3,detail=true){
   // Diamond in plan. x,y is the roof centre.
   const A=[x-w/2,y],B=[x+lean*w*.33,y-h/2],C=[x+w/2,y],D=[x-lean*w*.33,y+h/2]
   const bottom=pt=>[pt[0],pt[1]+d]
   poly(side,...[A,D,bottom(D),bottom(A)])
   poly(front,...[D,C,bottom(C),bottom(D)])
   for(let [l,rr,shade] of [[A,D,1],[D,C,0]]){
      let span=rr[0]-l[0],slope=(rr[1]-l[1])/span
      c.save();c.transform(1,slope,0,1,...l)
      rect(shade?'#30486950':'#a4513844',0,0,span,19)
      poly(shade?'#23476940':'#9b473a26',[0,8],[span,22],[span,52],[0,21])
      let stride=Math.max(32,Math.min(85,w/5))
      if(detail)for(let yy=stride*.74;yy<d-stride*.67;yy+=stride*1.35){
       let n=Math.max(1,Math.round(span/stride))
       for(let i=0;i<n;i++){
          let xx=span/n*(i+.5),ww=span/n*.34,hh=ww*1.76
          if(r()<.14)continue
          rect(shade?'#527180':'#d2a17b',xx-ww*.57,yy-3,ww*1.14,hh+4)
          rect(pick([dark,'#214862','#253b50']),xx-ww/2,yy,ww,hh)
          rect(shade?'#648190':'#ffd499',xx-ww*.62,yy+hh+1,ww*1.25,6)
          rect('#142c4e5e',xx-ww*.5,yy+hh+7,ww*1.25,4)
          rect(shade?'#678496':'#ebc598',xx-1,yy+1,2,hh-2)
          if(r()>.5){
            rect(pick(['#188385','#cc492d','#45858c']),xx-ww*.95,yy,ww*.42,hh)
            rect('#20616b',xx+ww*.55,yy,ww*.42,hh)
            for(let k=3;k<hh;k+=4)rect('#0c344754',xx-ww*.95,yy+k,ww*.4,1.4)
          }
          if(r()>.78)rect('#ffe1a9',xx-ww*.5,yy+2,ww*.96,hh*.45)
       }
      }
      for(let i=0;i<w*d/3700;i++)rect(pick(['#bd5b341e','#f7df9838','#28274316']),r()*(span-18),32+r()*Math.max(1,d-46),5+r()*13,2+r()*6)
      c.restore()
   }
   poly(top,A,B,C,D)
   return {A,B,C,D}
 }
 function tiles(x,y,w,h,depth,tone=0){
    let ref=house(x,y,w,h,depth,'#f6cf92','#6d91a3','#cd5431',.41)
    const {A,B,C,D}=ref,H=[x-w*.25,y-h*.35],T=[x+w*.25,y-h*.57]
    const red=['#d24d2e','#e86031','#e9743b','#e86533','#fa8041','#db5227','#d34d27'],blue=['#27717c','#327980','#348a8d','#458899','#366981']
    const side=tone?'#205066':'#a7432b',mid=tone?blue:red
    poly(side,A,H,T,B);poly(side,A,H,D);poly(side,T,C,D);poly(mid[0],H,T,C,D)
    function slab(a,b,d,e,shade=0){
      let n=Math.max(10,Math.floor(w/18)),m=Math.max(6,Math.floor(h/14))
      for(let i=0;i<n;i++){
       let top=point(a,b,i/n),topB=point(a,b,(i+1)/n),bottom=point(d,e,i/n),bottomB=point(d,e,(i+1)/n)
       for(let j=m-1;j>=0;j--){
        let l=point(top,bottom,j/m),o=point(topB,bottomB,j/m),p=point(topB,bottomB,(j+1)/m),q=point(top,bottom,(j+1)/m)
        poly(shade?pick(tone?['#154961','#24497b','#254d6b']:['#9d3324','#b44122','#c54a26','#9b3929']):pick(mid),l,o,p,q)
        stroke(shade?'#67201c55':'#87221273',1.8,l,q,p)
        stroke(tone?'#ffeacd60':'#ffd47695',1.3,l,o)
       }
      }
    }
    slab(H,T,D,C);slab(H,H,A,D,1)
    stroke(side,9,A,D,C);stroke(tone?'#63abb2':'#fda258',5,A,H,T,C);stroke(tone?'#c5e0cd':'#ffc679',4,H,D)
    stroke(tone?'#c0e3d9':'#ffcc83',3,D,C)
    for(let j=0;j<15;j++){
     const a=point(H,T,j/15),b=point(H,T,(j+1)/15)
     stroke(mid[j%mid.length],9,a,b);stroke(tone?'#9ed8cd':'#ffb057',2.5,[a[0],a[1]-4],[b[0]-3,b[1]-4])
    }
 }
 function tree(x,y,h,tint=false){
   at(x,y,h/130,()=>{
    rect(ink,-4,-69,8,71)
    shape('M-2 -8C-25 -9 -17 -68 -1 -132C18 -86 25 -6 -2 -8',tint?'#083949':'#185148')
    shape('M2 -16C8 -35 6 -89 -2 -127C5 -106 28 -36 2 -16',tint?'#155e57':'#469451')
    for(let i=0;i<50;i++){
      let h=r()*100;dot(pick(['#f5d96a32','#14344160','#3687609c']),(r()-.5)*(22-h*.16),-h-18,2,6,-.32)
    }
   })
 }
 function chimney(x,y,z=1){
    at(x,y,z,()=>{
     house(0,-54,51,19,63,'#ffe3a9','#71929e','#7a4f42',.3,false)
     house(0,-63,64,22,12,'#cc5a38','#963627','#f18148',.3,false)
     dot('#622b2c',0,-64,15,5)
    })
 }


 function terrace(i,w,h,fg,bg,roof,lean=.3){
    let [x,y]=centers[i]
    let off=9
    house(x,y+off,w-14,h-11,674,fg,bg,'#b77041',lean)
    let {A,B,C,D}=house(x,y,w,h,18,'#f3b576','#715663',roof,lean,false)
    for(let j=0;j<12;j++){
      let k=j/12
      stroke('#90554442',1.6,point(A,D,k),point(B,C,k))
      stroke('#f9e4a861',2,point(A,B,k),point(D,C,k))
    }
    stroke('#ffefc2',5,A,B,C,D)
    stroke('#c37b57',3,D,A)
    return [A,B,C,D]
 }
 function tower(x,y,s){
   at(x,y,s,()=>{
    dot('#83442e38',-32,6,70,18)
    for(let i=0;i<4;i++){
      let y=-i*42,w1=43-i*2.4,w2=w1-2.4
      poly(i%2===0?'#fff0c9':'#eb512b',[-w1,y],[w1,y],[w2,y-43],[-w2,y-43])
      dot(i%2===0?'#fff0c9':'#eb512b',0,y,w1,11)
      poly(i%2===0?'#77919e':'#a3372a',[-w1,y],[-w2,y-42],[3,y-31],[6,y+11])
      dot(i%2===0?'#77919e':'#a3372a',2,y,4,10)
    }
    rect(dark,16,-128,10,18);rect(dark,16,-49,10,19)
    rect('#285066',-13,-51,25,59)
    shape('M-13 -50Q-2 -75 12 -50Z',dark)
    dot(ink,0,-165,49,15)
    rect(ink,-48,-175,96,9);dot('#394359',0,-176,48,11)
    rect('#ffdc87',-26,-222,52,43)
    for(let i of [-27,-14,8,25])rect(ink,i,-222,4,44)
    dot(ink,0,-219,38,10)
    shape('M-39 -222Q-25 -250 0 -251Q28 -249 38 -222Z','#d04528')
    shape('M-39 -222Q-23 -249 0 -251L-5 -221Z','#902b22')
    stroke(ink,3,[0,-249],[0,-278])
    dot(ink,0,-275,4)
    poly('#f65632',[0,-271],[33,-264],[0,-253])
    for(let i=0;i<16;i++){
       let a=i/15*pi,x=47*Math.cos(a),dy=Math.sin(a)*13
       stroke(ink,2,[x,dy-175],[x,dy-195])
    }
    c.beginPath();c.ellipse(0,-195,48,13,0,0,pi);c.strokeStyle=ink;c.lineWidth=3;c.stroke()
   })
 }
 function orange(x,y,s,oranges=true){
  at(x,y,s,()=>{
    dot('#532d283e',-20,5,70,15)
    poly('#ba482d',[-26,1],[26,1],[38,-47],[-38,-47])
    poly('#762a24',[-26,1],[4,1],[-2,-47],[-38,-47])
    rect('#e06831',-44,-51,88,12)
    stroke('#513f2b',10,[0,-49],[-4,-112],[18,-154])
    stroke('#583a2d',6,[0,-96],[-32,-129])
    for(let j=0;j<43;j++){
      let t=r()*tau,rr=(.14+r()*.85)
      let x=rr*Math.cos(t)*65,y=-155+Math.sin(t)*rr*45
      dot(x<0?pick(['#18443d','#0a5042','#135246']):pick(['#54983d','#427333','#6c9337']),x,y,r()*18+15)
    }
    for(let j=0;j<112;j++){
      let t=r()*tau,x=Math.cos(t)*r()*84,y=-152+Math.sin(t)*r()*66
      dot(pick(['#779e36','#21583d','#266438','#a3bc49','#426f40','#277354']),x,y,r()*9+7,5,r()*pi)
    }
    if(oranges)for(let j=0;j<15;j++){
      let a=(j*2.38),d=(r()*.8+.25)
      let x=Math.cos(a)*65*d,y=-155+Math.sin(a)*51*d
      dot('#bc5220',x-2,y+3,12);dot(j%3?'#ffb114':'#ffd52f',x,y,11)
      dot('#ffe996',x+3,y-4,4)
    }
  })
 }
 function washing(x,y,w,amp,items){
  const pole=(u,v)=>stroke('#5d3832',6,[u,v+106],[u,v-17])
  pole(x,y);pole(x+w,y+amp)
  const sample=t=>[x+w*t,y+t*amp+25*Math.sin(t*pi)]
  stroke('#273742',3,...Array.from({length:80},(_,k)=>sample(k/79)))
  for(let i=0;i<items;i++){
   let [u,v]=sample((i+.4)/items)
   at(u,v,.97,()=>{
    let cloth=pick(['#fff2cb','#ed5736','#186583','#ffdb54'])
    if(i%3===1){
      shape('M-4 0L23 0L23 11L18 11L14 15L33 16L32 31L10 31L0 26Z',cloth)
    }else if(i%3===0){
      shape('M-21 0L-8 2Q-6 9 5 1L17 2L31 17L18 26L13 19L10 46L-26 45L-20 18L-26 20L-35 12Z',cloth)
      shape('M-14 8L-20 38L-8 40Z','#39546e33')
    }else{
      poly(cloth,[-21,0],[16,0],[9,52],[-31,52])
      stroke('#1d4a6766',3,[-29,42],[10,42])
    }
    rect('#744337',-11,-4,4,11)
   },amp/w)
  }
 }
 function awning(x,y,w,rot,col){
   c.save();c.transform(1,rot,0,1,x,y)
   poly('#512e3659',[0,18],[w,0],[w,108],[0,94])
   for(let i=0;i<8;i++){
     let l=i*w/8,h=l+w/8,tone=i%2?col:'#fff0c4'
     poly(tone,[l,0],[h+1,0],[h+18,51],[l+18,51])
     rect(i%2?'#24395835':'#b77e4c2c',l+18,51,w/8,8)
     dot(tone,l+w/16+18,54,w/16,11)
   }
   c.restore()
 }
 // Houses under the high walk, then successive terraces towards the quay.
 for(let i=0;i<13;i++){
    let x=284+i*94,y=380+Math.sin(i*.42)*109+r()*59,w=139+r()*140
    if(x>1100&&x<1260)continue
    tiles(x,y,w,w*.42,594,i%3===0)
    if(i%2===0)tree(x-w*.31,y+10,120+r()*84)
 }
 terrace(1,370,133,'#f4c680','#74939b','#f5cb8f')
 tower(352,310,.99);tree(545,319,131)
 tree(584,312,91,true)
 tiles(820,287,412,161,630,1)
 chimney(944,245,.88)
 // A timber dovecote built on the rear slope.
 at(744,250,.96,()=>{
  rect('#664839',-4,-64,8,65)
  rect('#f9dd97',-39,-110,74,66)
  rect('#a86439',-39,-110,11,66)
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const x=-13+i*28,y=-90+j*28
    dot(ink,x,y,9,10);rect(ink,x-9,y,18,9);rect('#8e4c33',x-11,y+8,23,4)
  }
  poly('#fdb167',[-51,-112],[-5,-144],[47,-106]);stroke('#ae3c24',10,[-52,-106],[-5,-146],[46,-103])
 })
 for(let k=0;k<4;k++)at(738+44*k,254+Math.sin(k*5)*17,.75,()=>{
    dot(bright,0,0,19,10,.1);dot(bright,12,-8,9)
    dot('#765154',14,-10,2);poly('#f27c21',[19,-10],[20,-5],[27,-7])
    dot('#c3d6cd',-5,0,14,5)
 })
 gull(801,136,.46,-.23,'#fffbee')
 gull(841,117,.32,.5,'#fffcda')
 terrace(3,377,154,'#ffe4a8','#53809c','#ffc377',.22)
 at(1267,308,1,()=>{
   stroke(dark,6,[-111,35],[-111,-34],[98,-34],[98,34])
   rect('#173c55',-115,-36,216,47)
   rect('#195878',-115,-37,216,37)
   for(let i=0;i<3;i++)at(-69+61*i,-18,.62,()=>{
    shape('M-39 -15L-21 -4Q1 -24 30 -10L37 0Q23 20 -23 5L-39 17Z','#fff1c9')
    dot('#0d5268',22,-3,3)
   })
 })
 awning(1208,496,191,-.34,'#dc3825')
 tiles(48,650,256,142,524)
 terrace(0,365,164,'#ffdfa0','#96736c','#ffb464')
 chimney(79,496,.86)
 for(let i=8;i>0;i--)dot(i%2?'#cd7c28':'#ffbf48',197,500,33+i*5,16+i*2)
 for(let i=0;i<26;i++){let t=i/26*tau;dot('#f4d267',197+58*Math.cos(t),500+24*Math.sin(t),9,3,t+pi/2)}
 dot('#885023',197,497,45,21);dot('#edac54',202,498,35,16)
 washing(119,686,187,-35,4)
 tiles(597,574,438,186,650)
 chimney(462,564,.79);chimney(516,543,.68)
 awning(573,684,220,-.28,'#128583')
 terrace(4,465,193,'#ffc97f','#798ea6','#f4bb74',.18)
 washing(935,471,223,31,5)
 orange(1182,618,.49,false)
 tiles(1455,598,356,198,580,1)
 tree(1342,662,213);tree(1403,631,301,true)
 tiles(172,821,250,136,327,1)
 tree(201,810,179,true)
 tree(74,895,280)
 terrace(6,438,162,'#ffd694','#5d8895','#ebac7a',.16)
 // Foreground well, pulley and its half shadow.
 at(285,840,1,()=>{
    dot('#7c443938',-32,17,78,19)
    rect('#876059',-47,-48,94,54);dot('#876059',0,6,47,16)
    rect('#d88753',0,-48,47,55);dot('#edb768',0,-47,51,18)
    dot('#263b48',0,-47,38,11)
    for(let x of [-39,39])rect('#563729',x,-126,7,82)
    rect('#3d3b37',-44,-129,95,12);dot('#bb693d',7,-123,15)
    stroke('#392e2b',3,[8,-120],[8,-48])
    poly('#22738a',[-56,-123],[-28,-153],[47,-145],[63,-121]);stroke('#ffeac4',5,[-53,-123],[64,-121])
 })
 tree(676,939,274,true)
 tree(729,904,219)
 terrace(7,484,199,'#fbd49e','#698c93','#ffcb8a',-.11)
 orange(777,850,.73);orange(1036,861,.94);orange(1130,863,.64)
 tiles(1342,943,387,157,283)
 chimney(1332,879,1.14)
 tree(1427,930,298,true)
 tree(1218,1010,284,true)
 washing(950,1064,299,-98,6)
 tiles(196,1090,440,193,221)
 tree(-10,1154,362);tree(582,1164,259,true)
 // Paper flecks, deterministic per pixel.
 let pixels=c.getImageData(0,0,canvas.width,canvas.height)
 for(let i=0;i<pixels.data.length;i+=4){
    let d=((r()+r())-1)*15.8
    pixels.data[i]+=d;pixels.data[i+1]+=d;pixels.data[i+2]+=d
 }
 c.putImageData(pixels,0,0)
}


function kitten(canvas,x,y,dir,carried,time=0,bounce=0,size=1){
 let {at,stroke,c,dot,poly,shape}=port(canvas)
 at(x,y,size,()=>{
   let ink='#18232e',dark='#101928',tail=5*Math.sin(time*3)
   c.scale(dir,1)
   dot('#3e1f234f',0,4,52-bounce*.14,14)
   c.translate(0,-bounce)
   c.lineCap='round'
   shape('M-21 -22C-72 -8 -80 -54 -67 -67Q-60 -81 '+(-50+tail)+' -73',null,dark,14)
   dot(dark,0,-30,42,27,.1)
   for(let [i,z] of [-32,-16,16,29].entries()){
      let stretch=bounce*(i<2?-.24:.19)
      stroke(i%2?ink:dark,13,[z,-31],[z+stretch,i%2?-3:-5])
      dot(i===1||i===3?'#fffadb':dark,z+3+stretch,i%2?-3:-4,10,6)
   }
   dot('#fef8df',32,-38,12,24,.25)
   at(29,-57,1,()=>{
     shape('M-28 -3L-29 -39L-10 -25Q1 -28 13 -24L27 -39L27 -14Q39 4 26 14Q17 25 0 22Q-30 23 -28 -3Z',ink)
     poly('#e28268',[-25,-33],[-23,-20],[-15,-24]);poly('#e28268',[23,-32],[19,-20],[24,-19])
     dot('#fff0ac',-5,-4,7.8,8);dot('#fff0ac',18,-4,7,7.8)
     dot(dark,-2.5,-4,3,6);dot(dark,21,-4,3,5)
     dot('#fff9e2',5,10,10,7);dot('#fff9e2',16,9,9,7)
     dot('#ad6050',11,6,3,2)
     stroke('#fffadf',1.65,[-10,6],[-39,2]);stroke('#fffadf',1.8,[-8,9],[-36,14])
     if(carried)sardine(canvas,0,0,true)
   },.01)
 })
}
function sardine(canvas,x,y,mouth=false){
 let {c,at,poly,dot,stroke,shape,rect}=portLocal(canvas)
 function fish(){
   shape('M-68 -24L-37 -6Q-4 -36 46 -16Q56 -11 66 0Q58 12 34 17Q-11 27 -37 6L-67 25L-60 0Z','#c3f0db','#15344a',4)
   shape('M-35 -5Q-2 -35 46 -14L58 -5Q27 -9 -2 0Z','#247da0')
   poly('#e65634',[-6,-20],[16,-34],[18,-21])
   poly('#ed713e',[-61,-13],[-41,-1],[-60,14],[-55,0])
   dot('#142c40',44,-2,6);dot('#fff',45,-4,2.4)
   stroke('#286275',2,[28,-12],[24,0],[30,11])
   for(let x=-21;x<25;x+=11)stroke('#408295',2.3,[x,0],[x+5,6])
 }
 if(mouth){at(21,23,.56,fish,.16)}
 else at(x,y,1,()=>{
   dot('#40291841',-2,4,70,19)
   at(0,-14,.96,fish,-.16)
   for(let [a,b,f] of [[-24,-62,13],[50,-56,17],[74,-37,8]])poly('#fff6cb',[a-f*.75,b],[a-2,b-3],[a,b-f],[a+3,b-2],[a+f*.74,b],[a+3,b+1],[a,b+f],[a-2,b+2])
 })
 function portLocal(can){
   if(!mouth)return port(can)
   const orig=can.getContext('2d'),transform=orig.getTransform(),px=port(can);orig.setTransform(transform);return px
 }
}
function board(canvas,pair){
 if(!pair)return
 let {c,rect,stroke,dot,at}=port(canvas)
 let [[x,y],[u,v]]=pair.map(i=>centers[i]),len=Math.hypot(x-u,y-v)
 at(x,y,1,()=>{
  const w=len-120
  c.translate(60,0)
  rect('#411e1d69',-11,-8,w,42);rect('#763d27',0,-20,w,45)
  for(let k=0;k<3;k++){
    rect(k===1?'#f0b854':'#ffcf6a',0,k*14-20,w,12)
    for(let j=0;j<7;j++)stroke('#b46d3b',1,[12+w*j/8,k*14-13],[30+w*j/8,k*14-13])
  }
  for(let t of [10,w-21]){
   rect('#995234',t,-24,12,50)
   for(let f of [-14,10])dot('#ffd581',t+6,f,3)
  }
 },Math.atan2(v-y,u-x))
}
g.Harbour={W,H,centers,port,paint,kitten,sardine,board}
})(typeof module==='object'?module.exports:window)
