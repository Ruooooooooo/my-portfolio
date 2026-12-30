const DarkRoom=(()=>{
 const F=GlassPrint,S=SearchRoll,{W,H,w,reach}=S,ink='#142129',paper='#eed8ac',red='#ac3d2d'
 let archive=[],backdrop=new Map(),closeups=new Map()
 const seed=k=>()=>{k=k*48271%2147483647;return k/2147483647}
 function glass(c,x,y,r,blank){
   const {at,el,dot,path,ln,box,lum,grad,save}=F.draw(c)
   at(x,y,0,r/238,()=>{
     let g=c.createRadialGradient(-67,-72,8,0,0,255)
     g.addColorStop(0,'#8d9885');g.addColorStop(.44,'#586e65');g.addColorStop(.75,'#364f50');g.addColorStop(.98,'#0d1e27')
     dot(0,0,236,g,'#142729',6)
     c.save();c.beginPath();c.arc(0,0,225,0,Math.PI*2);c.clip()
     path('M-281 -80Q-160 -203 -28 -179 L-41 11 Q-158 22 -232 75Z','#ccab73')
     path('M-257 73 Q-110 -4 256 72 L260 293 -266 293Z','#61452e')
     for(let i=0;i<5;i++){let v=69+i*34;ln(v,-144,v,24,'#1e292e',13);ln(v,-145,v,15,'#bda86f',4)}
     if(!blank){
        save(0,0,0,-1,1,()=>{
          F.worker(c,'G',0,-84,.86,{smile:.3})
          F.reflex(c,0,-47,.63)
          path('M36 -75L38 -70 43 -72 46 -66 54 -71 55 -77Z','#c89e68')
          for(let j of [-1,1])save(0,0,0,j,1,()=>{
            path('M108 124 Q186 62 93 -25 L71 -8 Q113 36 83 83Z','#305859',ink,4)
            path('M74 -6 L92 -20 79 -53 65 -64 49 -64Q38 -61 47 -48 L61 -44 45 -32 63 -20Z','#d28a60',ink,3)
          })
        })
     }else{
        box(-220,-222,440,444,grad(0,-217,0,216,'#9f9b7d','#f9e6bb','#ecd4a0','#bab281'))
        lum(-27,-46,269,'#ffe6b0',.77)
     }
     el(66,-64,46,123,'#fffbd421',null,0,26)
     c.restore()
     path('M-207 -7Q-201 -165 -55 -206 M82 195 Q189 139 207 68',null,'#f5e6c380',11)
     path('M-183 -96 Q-157 -154 -111 -165',null,'#fff9c9',20)
     el(144,-121,17,39,'#ffffe1c9',null,1,-35)
     el(-65,-189,15,10,'#ffefbc')
     dot(0,0,226,null,'#efdcaa70',5)
   })
 }
 function photo(blank){
   if(archive[+blank])return archive[+blank]
   const b=F.board(),c=b.getContext('2d'),{at,el,box,path,poly,ln,grad,lum}=F.draw(c)
   F.workshop(c,{sign:false})
   F.worker(c,'D',388,313,1.23,{flip:true,smile:.31})
   F.worker(c,'Y',1029,357,1.15,{tilt:-5,smile:.62})
   box(0,699,1440,215,grad(0,700,0,919,'#c79058','#86532e'),ink,5)
   el(750,806,248,41,'#2b2224b3')
   box(627,721,186,95,'#1b2729',ink,4,12)
   for(let i=0;i<4;i++)ln(639,764+i*13,802,759+i*13,'#90794a',4)
   glass(c,720,587,187,blank)
   F.bulb(c,1207,768,.94,true,90);F.bulb(c,214,775,.84,false,-65)
   F.finish(c,1440,900,true)
   archive[+blank]=b
   return b
 }
 function scarf(c,x,y,k){
   const {at,el,box,ln,grad,path,hatch}=F.draw(c)
   at(x,y,0,k,()=>{
     path('M-32 -257 Q-101 -130 -76 -59 Q-32 53 -94 230 L-16 253Q31 104 19 33 Q-10 -149 25 -226Z','#8e3424',ink,4)
     let cloth='M-28 -241Q-5 -282 37 -231Q57 -180 39 -125 Q28 -81 66 29Q80 71 61 123Q50 167 98 235L21 268Q-29 194 -19 127Q-12 75 -24 11Q-51 -104 -28 -241Z'
     path(cloth,grad(-30,0,80,18,'#bf4123','#df5531','#91301e'),ink,4)
     hatch(cloth,'#67282154',5,.2,1.3)
     path('M-18 -236Q-53 -40 17 62L3 -12 10 -153 31 -228 M8 249Q-3 125 33 103 L21 178 29 209Z','#7b2c22')
     path('M23 -230 Q40 -190 25 -130 Q10 -66 50 21 M22 114 Q-23 179 50 251',null,'#ed7741',7)
     for(let j=0;j<3;j++)ln(27+j*12,214-j*5,42+j*12,242-j*5,'#fff0c0',7)
     for(let j=0;j<16;j++){
       ln(19+j*5,268-j*2,24+j*5,279-j*2,'#a53a25',3)
       ln(-94+j*5,230+j*1.5,-98+j*5,241+j*1.5,'#902e20',3)
     }
   })
 }
 function clockFace(c,x,y,k,t=0){
   let {at,el,dot,ln,grad}=F.draw(c)
   at(x,y,0,k,()=>{
     dot(8,10,122,'#111613a6');dot(0,0,122,'#643925',ink,4);dot(0,0,111,'#d7bd83','#d19854',4)
     dot(0,0,100,'#e8d0a2',ink,5)
     for(let i=0;i<60;i++)at(0,0,i*6,1,()=>ln(0,-89,0,i%5?-84:-71,ink,i%5?1.7:5))
     at(0,0,-61.5,1,()=>ln(0,18,0,-56,ink,9))
     at(0,0,-18,1,()=>ln(0,15,0,-79,ink,5))
     at(0,0,Math.floor(t/1000)*6,1,()=>ln(0,21,0,-84,red,2.5))
     dot(0,0,8,red,ink,2);el(-32,-45,59,34,'#fffacd37',null,1,-34)
   })
 }
 function card(c,i,x,y,angle,size,blank){
   const {at,box,el,poly,grad,path}=F.draw(c)
   at(x,y,angle,size,()=>{
      if(i===1){
         box(-94,-148,212,340,'#31171682')
         box(-113,-170,217,340,'#bf4532',ink,3)
         box(-93,-144,177,253,paper)
         c.drawImage(F.film(0),709,131,520,626,-86,-136,164,238)
         path('M-114 145L-45 159 -17 120 9 123 12 85 106 113 106 171 -113 172Z','#b89b6b')
      }else{
         box(-180,-108,385,268,'#311c1982')
         box(-194,-129,388,258,'#efcf9c',ink,3)
         c.drawImage(i===3?photo(blank):F.film(0),-183,-117,366,229)
         poly([-194,-129,-153,-129,-194,-86],'#fffbd6')
      }
   })
 }
 function camera(c,x,y,s){
   const {at,path,ln,el}=F.draw(c)
   at(x,y,0,s,()=>{
     el(12,72,166,26,'#32231f8a')
     path('M-110 -22Q-212 -27 -195 51 T-4 117Q176 167 123 36',null,'#3e2824',17)
     path('M-109 -20Q-212 -25 -195 51 T-4 117Q176 167 123 36',null,'#ab6b41',3)
     F.reflex(c,0,0,1)
     path('M57 -44L60 -37 68 -39 73 -29 85 -37 88 -48Z','#b4884a')
   })
 }


 function room(mask){
   if(backdrop.has(mask))return backdrop.get(mask)
   const b=F.board(W,H),c=b.getContext('2d'),{at,el,box,path,poly,ln,grad,lum,dot,save,hatch}=F.draw(c),r=seed(3391)
   box(0,0,W,H,grad(0,0,0,H,'#132932','#345657','#243f42','#162932'))
   box(0,27,W,35,'#1e2d2e',ink,3);ln(0,53,W,53,'#c19051',4)
   c.save()
   c.beginPath();c.rect(0,0,700,689);c.clip();at(-18,-6,0,1.23,()=>F.workshop(c,{night:true,lit:false,sign:false}));c.restore()
   box(84,610,655,34,'#3f3126',ink,4)
   for(let i=0;i<6;i++){
      let x=550+r()*156,y=35+i*93
      path('M'+x+' '+y+'q60 56 43 104',null,'#ffae5f2c',2)
   }
   path('M0 50Q251 202 523 190T1020 0M663 0Q685 285 703 381L712 552',null,'#162122',8)
   box(636,31,325,614,grad(655,217,932,260,'#63503e','#253332'),ink,4)
   for(let j=0;j<27;j++){
      let y=76+j*18
      ln(653,y,935,y-3,'#1a292c',5)
      ln(651,y-5,931,y-8,'#ae875948',2)
   }
   card(c,0,395,309,-7,1.05,mask)
   for(let x of [304,486]){box(x-7,143,17,63,'#e2ac60',ink,3);ln(x-8,175,x+9,175,ink,6)}
   card(c,1,781,330,4,1.07,mask);dot(778,165,8,'#912e1d',ink,3)
   for(let i=0;i<60;i++){
      let x=820+r()*1710
      ln(x,58,x+10+r()*160,73+r()*468,'#32414256',2)
   }
   let left=1004
   box(left,30,790,506,'#273032',ink,9)
   for(let i=0;i<4;i++){
      let y=83+i*113
      box(left+13,y-33,761,108,'#162325',ink,5)
      for(let j=0;j<9;j++){
         let x=1051+j*84
         box(x-27,y+41,57,27,'#413c30',ink,3)
         if((i*17+j)%7){F.bulb(c,x,y+14,.494,(j*7+i*3)%5===0||j===5&&i===1)}
         else el(x,y+44,24,8,'#1b2528','#947049',4)
         ln(x-17,y+62,x+15,y+62,'#b48149',3)
      }
   }
   box(976,504,814,54,'#3f3429',ink,4)
   for(let i=0;i<17;i++){let x=1005+i*47;dot(x,531,10,i%3?'#282928':'#a14524',ink,3);ln(x-3,524,x+3,537,'#d2a260',2)}
   for(let x of [1080,1878,2147]){
      path('M'+x+' -11q34 107 124 51 q72 -28 185 1',null,'#151f23',8)
      path('M'+x+' -11q-18 61 91 173 Q'+(x+154)+' 198 '+(x+30)+' 487',null,'#2f231e',6)
   }
   box(1820,428,182,141,'#4e5c52',ink,5)
   box(1831,447,161,93,'#654732',ink,4)
   for(let i=0;i<3;i++){let x=1866+i*46;box(x-17,462,28,63,'#1b2826','#936d3d',3,4);box(x-14,497-i*13,22,19,'#a43f25',ink,3)}
   for(let j=0;j<3;j++){
     let x=2059+j*316
     box(x,32,310,604,grad(x,20,x+281,616,j===1?'#315257':'#263a3e','#525a4a','#234042'),ink,5)
     box(x+17,57,274,553,null,'#131d20',3)
     ln(x+12,44,x+291,44,'#957950',4);ln(x+12,44,x+12,564,'#a37e51',3)
     for(let k=0;k<5;k++)box(x+62,89+k*19,185,11,'#212a29',ink,2,5)
     box(x+232,287,23,89,'#745c3c',ink,4,8)
     for(let k=0;k<28;k++){
        let a=x+21+r()*259,v=102+r()*494
        ln(a,v,a+r()*18-7,v+r()*59,'#d2bb8155',1.6)
     }
   }
   ln(2509,132,2887,132,'#172327',23);ln(2512,127,2885,127,'#d3a466',4)
   for(let x of [2579,2740,2853]){
     ln(x,151,x,95,ink,12);dot(x,100,12,'#b8904c',ink,4)
   }
   scarf(c,2740,391,1.16)
   for(let j=0;j<36;j++){
      let x=8+j*84
      box(x,721,82,235,'#27322f','#102025',4)
   }
   for(let j=0;j<8;j++){
      let x=18+j*374
      box(x,798,362,164,'#704733',ink,4)
      box(x+12,812,336,121,'#493727',ink,3)
      box(x+112,843,130,31,'#947245',ink,3,3)
      el(x+177,870,43,13,'#1e2322')
      for(let i of [-1,1])dot(x+177+i*56,857,5,ink)
   }
   box(0,562,W,267,grad(0,558,0,830,'#58432d','#956440','#795035','#4b3227'),ink,6)
   ln(0,790,W,790,'#43291e',7);ln(0,800,W,800,'#c28a54',4)
   for(let j=0;j<650;j++){
      let x=r()*W,y=562+r()*244
      ln(x,y,x+r()*108,y+(r()-.5)*3,'#23191a64',1+2*r())
   }
   for(let i=0;i<3;i++)F.gloves(c,317+i*228,702,.93,[ink,'#aa3b25','#384c5f'][i],[-6,9,4][i])
   for(let x of [109,909,1980,2584,2810]){
      F.bulb(c,x,683,.81,false,x===909?38:75)
      el(x+11,756,60,10,'#1a161838')
   }
   at(1007,569,-6,1,()=>{
      el(0,38,55,22,'#231c1a69')
      path('M36 -50Q105 -44 84 4 Q70 22 41 20',null,'#d5c490',15)
      box(-49,-67,104,112,'#cfbc85',ink,3,13)
      el(3,-64,51,19,'#634429','#1b2828',6)
      path('M-20 -6 Q0 -30 25 -4 L17 14 -10 12Z','#a33d27')
   })
   box(1143,742,114,20,'#26383b',ink,4,7)
   path('M1189 742 L1116 442 Q1102 415 1134 398 L1373 203',null,'#302922',29)
   path('M1189 742 L1116 442 Q1102 415 1134 398 L1373 203',null,'#af773f',10)
   dot(1118,422,21,'#785332',ink,4)
   path('M1266 238L1355 162Q1499 154 1540 203L1632 302Z','#34605e',ink,4)
   ln(1278,235,1622,304,'#162526',11)
   el(1451,273,176,35,'#dea459',ink,5,11)
   el(1451,269,89,26,'#fbe19c',null,0,11)
   path('M1287 257 L1104 788 1862 786 1601 312Z',grad(1373,261,1536,801,'#f8bc5e89','#ffcf6535'))
   card(c,3,1495,660,-7,1.28,mask)
   camera(c,2301,660,1.29)
   for(let j=0;j<1500;j++){
     let x=r()*W,y=r()*H
     dot(x,y,r()*2,'#ffe8ad32')
   }
   lum(1450,289,282,'#ffbc55',.45)
   lum(1450,643,349,'#e6b25e',.29)
   lum(132,413,339,'#d99958',.25)
   backdrop.set(mask,b);return b
 }


 function close(i,detail,mask){
   let key=[i,detail,mask].join('-')
   if(closeups.has(key)&&i!==4)return closeups.get(key)
   const b=F.board(w,H),c=b.getContext('2d')
   const {at,el,box,path,poly,ln,grad,lum,dot,save,hatch}=F.draw(c)
   box(0,0,w,H,grad(0,0,w,1064,'#6d4731','#94643e','#573529'))
   let r=seed(45726)
   for(let i=0;i<365;i++){
      let x=r()*w,y=r()*H
      ln(x,y,x+100*r(),y-3,'#251d1a63',1.7*r())
   }
   if(i===0||i===3){
      let source=i?photo(mask):F.film(0)
      if(detail&&i===0)c.drawImage(source,771,364,563,341,0,0,w,H)
      else if(detail){
         const q=F.board(),cq=q.getContext('2d')
         cq.drawImage(source,0,0)
         c.drawImage(q,435,389,570,346,0,0,w,H)
         glass(c,w/2,(587-389)*H/346,187*w/570,mask)
      }else{
         at(796,477,i===3?-2:1,1,()=>{
            box(-685,-416,1404,895,'#39281eb3')
            box(-704,-444,1404,888,paper)
            c.drawImage(source,-678,-420,1344,840)
         })
      }
   }else if(i===1){
      if(detail)c.drawImage(F.film(0),730,418,487,295,0,0,w,H)
      else card(c,1,790,476,-3,2.65,mask)
   }else if(i===2){
      if(!detail)for(let j=0;j<3;j++)F.gloves(c,322+465*j,550,2.15,[ink,red,'#395575'][j],[-7,2,11][j])
      else{
        F.gloves(c,795,576,4.65,red,2)
        at(738,447,9,1,()=>{
           box(-65,-47,109,126,'#b68e69','#8f6d4b',3,15)
           for(let j=0;j<7;j++){ln(-59,-45+17*j,-76,-39+17*j,'#694532',3);ln(38,-39+17*j,53,-44+17*j,'#694532',3)}
        })
      }
   }else if(i===5){
      camera(c,detail?432:825,detail?664:446,detail?6.12:3.39)
   }else if(i===6){
      if(detail)scarf(c,621,-732,5.08)
      else scarf(c,786,475,1.62)
   }
   if(i!==4)closeups.set(key,b)
   return b
 }
 function render(canvas,s,mask=0,opt={}){
    let c=canvas.getContext('2d')
    c.setTransform(canvas.width/w,0,0,canvas.height/H,0,0)
    let {box,el,ln,path,lum,grad,dot,save,at}=F.draw(c),pan=opt.scroll??reach[s.room],time=opt.time??0
    if(s.focus<0){
       c.drawImage(room(mask),-pan,0)
       clockFace(c,1916-pan,274,.99,time)
       if(s.dim){
          let g=c.createRadialGradient(1453-pan,570,121,1453-pan,570,721)
          g.addColorStop(0,'#2d251008');g.addColorStop(.43,'#19203260');g.addColorStop(1,'#06192bd4')
          box(0,0,w,H,g)
          lum(1447-pan,306,326,'#f6b450',.55)
       }
       if(opt.pulse){
          lum(2297-pan,668,120,'#f2bb62',.81)
          for(let k=0;k<3;k++)el(2297-pan,668,210+k*19,138+k*19,null,'#f5d998',2)
       }
    }else{
       c.drawImage(close(s.focus,s.depth===2,mask),0,0)
       if(s.focus===4)clockFace(c,792,592,s.depth===1?2.7:4.7,time)
       if(s.dim)box(0,0,w,H,'#0f1b2842')
    }
    F.finish(c,w,H,1)
    if(s.focus<0&&opt.hints){
      for(let [i,item] of S.items.entries()){
        if(!S.visible(i,s.room))continue
        let [name,x,y,a,b]=item
        el(x-pan,y,a-8,b-6,null,'#ffeca6',3)
        el(x-pan,y,a-3,b-1,null,'#17211b',2)
      }
    }
 }
 return {glass,photo,scarf,clockFace,card,camera,room,close,render}
})()
