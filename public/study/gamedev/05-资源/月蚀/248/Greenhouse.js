const GlassInk=(()=>{
 const {target,pow,letter,hand,prizes,cost,tag,odds}=Glasshouse,pi=Math.PI,T=2*pi
 const ink='#173d37',bay='#286661',leaf='#589577',mint='#98c5a1',foam='#c9dcbe',white='#fff5ce',dawn='#f4df99',yellow='#ffc746',rust='#c64824',coal='#153732'
 function brush(c){
   function fill(f,s,w){
     if(f){c.fillStyle=f;c.fill()}
     if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
   }
   function dot(x,y,r,f,s,w=1){c.beginPath();c.arc(x,y,r,0,T);fill(f,s,w)}
   function arc(x,y,r,a,b,col=ink,w=1){c.beginPath();c.arc(x,y,r,a,b);fill(null,col,w)}
   function el(x,y,a,b,angle,f,s,w=1){c.beginPath();c.ellipse(x,y,a,b,angle,0,T);fill(f,s,w)}
   function box(x,y,w,h,f,s,width=1){c.beginPath();c.rect(x,y,w,h);fill(f,s,width)}
   function poly(p,f,s,width=1,close=true){
     c.beginPath()
     for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
     if(close)c.closePath()
     fill(f,s,width)
   }
   function line(p,col=ink,w=2){poly(p,null,col,w,false)}
   function path(d,f,s,w=1){
     let p=new Path2D(d)
     if(f){c.fillStyle=f;c.fill(p)}
     if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
   }
   function text(t,x,y,size=23,f=ink,align='center',weight=600,max=1160){
      c.font=weight+' '+size+'px "Microsoft YaHei UI","PingFang SC",sans-serif'
      c.textAlign=align;c.textBaseline='middle';c.fillStyle=f;c.fillText(t,x,y,max)
   }
   function tagText(t,x,y,size=20,col=ink,bg=white){
     c.font='600 '+size+'px "Microsoft YaHei UI","PingFang SC",sans-serif'
     let w=c.measureText(t).width
     box(x-w/2-10,y-size*.8,w+20,size*1.6,bg,col,1.4)
     text(t,x,y,size,col)
   }
   function fade(y,h,a,b){let gr=c.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,a);gr.addColorStop(1,b);return gr}
   let seed=5238
   const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647}
   return {dot,arc,el,box,poly,line,path,text,tagText,fade,rand}
 }
 function stamp(c,x,y,k,fn,a=0){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);fn();c.restore()}
 function flower(c,x,y,k,bloom=true){
    let {path,el,line,dot,box}=brush(c)
    stamp(c,x,y,k,()=>{
       line([0,0,0,-60,7,-94,0,-125],ink,5)
       for(let d of [1,-1]){
         c.save();c.scale(d,1)
         if(d<0)c.translate(-6,26)
         path('M 0 -53 Q 24 -90 67 -85 Q 52 -43 0 -53',leaf,ink,2)
         line([2,-54,42,-74,64,-84],ink)
         for(let j=0;j<4;j++)line([7+j*11,-57-j*5,15+j*11,-73-j*3],ink,1.2)
         path('M 0 -97 Q 15 -123 38 -109 Q 26 -90 0 -97',bay,ink,2)
         c.restore()
       }
       if(bloom){
         for(let i=0;i<16;i++){
          let a=T*i/16
          el(Math.sin(a)*31,-146+Math.cos(a)*31,13,30,-a,i%2?dawn:white,ink,1.3)
         }
         dot(0,-146,26,rust,ink,2);dot(0,-146,17,yellow,ink,1.8)
         for(let j=0;j<11;j++)dot(12*Math.cos(j*2.4),-146+12*Math.sin(j*2.4),2,rust)
       }else{
         path('M 0 -107 C -28 -106 -38 -143 -7 -176 Q 41 -161 22 -126 Z',yellow,ink,2.4)
         path('M -8 -175 Q 13 -134 -20 -119 Q 36 -144 -8 -175',rust,ink,1.8)
         path('M -37 -140 Q -17 -109 20 -117 Q 0 -78 -37 -140',leaf,ink,2)
       }
       path('M -44 -18 L -35 28 L 32 28 L 45 -18 Z',rust,ink,2)
       box(-51,-23,102,14,dawn,ink,2);line([-37,10,36,10],ink,1.8)
       for(let x=-23;x<35;x+=12)line([x,-9,x+1,28],ink,1)
    })
 }
 function person(c,x,y,k,cap=true,face=1){
    let {dot,box,el,line,path}=brush(c)
    stamp(c,x,y,k,()=>{
       c.scale(face,1)
       path('M -16 -68 L 14 -68 L 19 -14 L 30 -4 L 8 -4 L -2 -46 L -16 -4 L -32 -4 L -22 -18 Z',ink)
       path('M -12 -111 Q 5 -118 17 -102 L 26 -54 L -26 -54 Q -23 -91 -12 -111',cap?rust:dawn,ink,2.5)
       path('M -16 -110 Q -5 -99 7 -100 L -1 -82 L 10 -60 L -19 -60 Z',bay,ink,1.6)
       path('M -4 -102 L 14 -82 L 35 -91 L 41 -85 L 14 -69 Q 0 -68 -12 -88 Z',cap?dawn:bay,ink,2.3)
       dot(38,-90,6,white,ink,2)
       dot(1,-127,15,dawn,ink,2)
       dot(10,-128,1.6,ink)
       path('M -17 -121 Q -22 -145 5 -146 L 19 -134 Q 3 -139 -3 -129 L -6 -111 Z',ink)
       if(cap){el(-2,-141,21,10,-.1,white,ink,2);el(13,-136,18,3,0,rust,ink,2)}
       else dot(-20,-135,10,ink)
    })
 }
 function frond(c,x,y,k,a,col=bay){
    let {line,path}=brush(c)
    stamp(c,x,y,k,()=>{
       line([0,0,0,-92],col,3)
       for(let d of [-1,1]){
          c.save();c.scale(d,1);c.translate(0,d*4)
          for(let j=0;j<5;j++){
             let z=1-j*.11
             stamp(c,0,-j*16,z,()=>{
               path('M 0 -1 Q 13 -32 42 -37 Q 39 -15 0 -1',col)
               line([1,-3,26,-26],mint,1.1)
             })
          }
          c.restore()
       }
    },a)
 }
 function plate(c,h){
    const {box,poly,path,dot,line,arc,el,text,tagText,fade,rand}=brush(c)
    box(0,0,1200,480,fade(0,438,'#75ad9d','#ffe5a8'))
    dot(841,150,76,dawn);dot(841,150,63,white)
    for(let i=0;i<16;i++){
       let x=rand()*1210,y=rand()*270,w=30+rand()*80
       el(x,y,w,6,0,'#fdf0c752')
       line([x-w*1.5,y+5,x+w*.73,y+5],'#e5f0bd77',2)
    }
    for(let j=0;j<2;j++){
       let ps=[-10,420]
       for(let x=-10;x<1240;x+=14)ps.push(x,255+j*65+Math.sin(x*.013+j)*28+Math.sin(x*.061)*9+rand()*18)
       poly([...ps,1230,420],j?'#81afa0':'#a7c4a6')
    }
    for(let j=0;j<24;j++){
        let x=rand()*1200,y=300+rand()*74
        poly([x-30,y+45,x,y-78,x+30,y+45],leaf)
        line([x,y-80,x,y+56],bay,1.4)
    }
    for(let j=0;j<4;j++){
       let x=125+j*310
       box(x-100,286,200,117,'#6c9f834f',bay,2)
       arc(x,286,100,pi,T,bay,3)
       for(let d of [-62,0,62])line([x+d,286-Math.sqrt(10000-d*d),x+d,396],bay,1.7)
    }
    for(let i=0;i<=10;i++){
       let x=120*i,y=28+(x-600)**2*.00032
       line([x,y,x,480],'#23565299',5)
       line([x+4,y,x+4,480],'#f2e5b3bb',2)
       line([x+7,y,x+7,y+32],ink,2)
       dot(x+7,y+31,4,ink)
    }
    for(let y of [0,17,124]){
       let p=[]
       for(let x=0;x<=1200;x+=12)p.push(x,30+y+(x-600)**2*.00032)
       line(p,ink,y===124?3:6)
       line(p.map((v,i)=>v+(i%2?3.5:0)),dawn,1.2)
    }
    for(let x of [52,1148]){
        box(x-9,0,20,423,ink);box(x-3,0,4,423,leaf)
        for(let y of [122,251,340]){box(x-20,y,40,18,bay,ink);dot(x-10,y+9,3,dawn)}
    }
    box(0,389,1200,91,ink)
    for(let t of [392,402,448,468])line([0,t,1200,t],leaf,1.5)
    for(let i=0;i<60;i++)line([i*20,394,i*20-12,402],mint,1)
    for(let i=0;i<18;i++)frond(c,i<9?120*rand():1080+120*rand(),404,.6+1.2*rand(),rand()-.5,i%2?ink:bay)
    if(h.m===6||h.m===4||h.m===7||h.m===5)box(0,0,1200,480,h.m===6?'#103633dc':'#10363354')
    if(h.m===0){
       box(412,166,376,223,'#528a78',ink,6)
       arc(600,166,188,pi,T,ink,6)
       box(430,73,340,316,foam,ink,5)
       for(let k=0;k<8;k++)line([433+k*42,73,433+k*42,388],leaf,1.1)
       box(459,100,282,290,ink)
       for(let i=0;i<5;i++)frond(c,487+56*i,382,.8+rand(),rand()-.5,leaf)
       flower(c,600,350,1.15,h.bloom)
       for(let d of [-1,1]){
          let x=600+(d<0?-142:0)+(h.opened?d*146:0)
          box(x,100,142,289,'#91bbaa6b',ink,6)
          for(let j of [172,281])line([x,j,x+142,j],ink,4)
          let m=x+(d<0?129:13)
          box(m-5,204,10,48,yellow,ink,2)
          if(h.seal)box(m-12,217,24,17,rust,ink)
          else path('M '+m+' 220 l 19 4 l -5 37 l -8 -14 Z',rust,ink,2)
       }
       box(528,46,144,35,ink);text('第  八  温  室',600,64,18,white)
       person(c,281,393,1.28,h.c===1,1)
       person(c,936,393,1.19,false,-1)
       line([934,62,934,134],ink,2)
       dot(934,140,18,h.fixed||!h.c?yellow:ink,ink,2)
       poly([895,138,973,138,950,123,913,123],bay,ink,3)
       if(h.fixed||!h.c)poly([896,141,974,141,1030,327,836,327],'#ffec9640')
       box(826,325,71,22,dawn,ink,2);line([834,347,834,389,890,389,890,347],ink,7)
       path('M 818 323 l 62 0 l 20 10 l -65 0 Z',white,ink,2)
       if(h.paid)line([834,327,853,329,860,325],rust,2)
       if(h.key){dot(334,276,9,null,yellow,4);line([334,284,333,309,347,309],yellow,4)}
       tagText(h.c?'值班电工':'持证园丁',253,163,22)
       tagText('岑姨',949,195,21)
       text((h.opened?'门已开':'门上锁')+'　 /　'+(h.seal?'封条完好':'封条破损')+'　 /　'+(h.key?'钥匙在手':h.paid?'已经登记':'没带钥匙'),600,435,25,white)
    }
    if(h.m===1){
       let X=x=>100+x
       box(0,0,1200,389,'#122e3766')
       for(let x of [235,765]){
         let on=(h.peek||h.scanned)&&x===target(h)
         line([X(x),58,X(x),201],ink,6)
         box(X(x)-62,179,124,104,bay,ink,4)
         for(let j of [-47,47])dot(X(x)+j,193,4,white)
         dot(X(x),232,44,ink,mint,2)
         dot(X(x),232,35,on?yellow:'#82b995',white,1.3)
         if(on)dot(X(x),232,27,white)
         text(x,X(x),232,20,ink)
         line([X(x-35),298,X(x+35),298],white,3)
         for(let a of [-35,35])line([X(x+a),289,X(x+a),305],white,2)
       }
       if(!h.peek){
          box(0,112,1200,215,'#143b37d9')
          for(let j=0;j<13;j++)line([0,115+17*j,1200,115+17*j],'#286359',1)
          text(h.scanned?'读到信号　'+target(h):'隔着帘，看不见信号',600,157,25,white)
          for(let x of [235,765]){
             let on=h.scanned&&x===target(h)
             dot(X(x),232,35,null,on?yellow:mint,2)
             text(x,X(x),232,20,on?yellow:mint)
          }
       }
       let x=X(h.x)
       for(let s of [-1,1]){
         line([x+10*s,232,x+50*s,232],white,5)
         line([x,232+10*s,x,232+50*s],white,5)
       }
       dot(x,232,6,rust,white,2);arc(x,232,53,0,T,white,1.4)
       line([100,345,1100,345],white,2)
       for(let j=0;j<=20;j++){
          line([100+j*50,344,100+j*50,351+j%2*6],white,2)
          if(!(j%2))text(j*50,100+j*50,371,17,white)
       }
       poly([x,344,x-9,328,x+9,328],yellow)
       for(let j=0;j<9;j++)box(327+62*j,420,51,19,j<h.t?rust:leaf)
       for(let j=0;j<6;j++)box(327+62*j,444,51,8,j<h.seen?yellow:bay)
       text('总计 '+h.t+' / 9',207,433,23,white)
       text('曝光 '+h.seen+' / 6',995,433,23,white)
       tagText('准星 '+h.x,x,79,21)
    }


    if(h.m===2){
       for(let j=0;j<4;j++){
          let x=219+j*254
          box(x-118,361,236,32,bay,ink,2);box(x-118,352,236,13,dawn,ink,2)
          for(let i=0;i<11;i++)line([x-97+19*i,365,x-107+19*i,391],ink)
          if(h.plant===j){
             stamp(c,x,349,1,()=>{
               box(-66,-116,132,118,ink)
               box(-34,-160,16,77,leaf,ink,3)
               poly([-98,-119,62,-148,96,-110,-67,-79],bay,ink,4)
               for(let i=0;i<5;i++)line([-89+i*31,-114-i*6,-61+i*31,-84-i*6],mint,2)
               dot(0,-44,27,yellow)
               path('M 3 -66 L -17 -39 L -4 -39 L -8 -21 L 14 -48 L 0 -48 Z',ink)
             })
          }else if(j===h.bed){flower(c,x,322,.95,true)}
          else{
             for(let s of [-1,0,1])frond(c,x+48*s,354,.65+rand()*.55,s*.3,leaf)
          }
          if(h.spring===j){
             for(let d of [-1,0,1]){
                path('M '+(x+d*52)+' 361 q 16 -12 0 -29 q -18 -13 2 -31',null,white,5)
             }
             el(x,359,80,8,0,'#599796',white,2)
          }
          let name=j===h.plant?'电站':j===h.bed?'苗圃':h.spring===j?'热泉':'空地'
          tagText(letter(j)+'　'+name,x,144,22,j===h.spring?rust:ink)
          text('发电 '+pow[j]+(h.spring===j?'　育苗 +3':''),x,435,23,white)
       }
    }
    if(h.m===3){
       box(0,301,1200,89,bay,ink,1)
       for(let j=0;j<2;j++){
          let x=j?988:130
          box(x-30,120,60,269,ink)
          box(x-46,164,92,80,leaf,ink,4)
          dot(x,200,23,j?rust:yellow,ink,3)
          poly([x-68,128,x+68,128,x,66],j?rust:bay,ink,3)
       }
       line([175,338,942,338],ink,10);line([175,338,942,338],dawn,5)
       line([275,338,425,176,626,176,810,338],ink,10);line([275,338,425,176,626,176,810,338],white,4)
       for(let j=0;j<2;j++)if(j<h.lantern){
          let x=h.atGate?842-80*j:600-82*j
          dot(x,326,29,yellow,ink,2);dot(x+6,317,10,white)
          for(let s of [-1,1])el(x+18*s,313,19,10,s*.9,foam,ink,2)
          dot(x+22,331,8,ink)
       }
       let x=h.atGate?906:h.dew?512:h.push?706:277,y=!h.atGate&&h.dew?180:338
       person(c,x,y,.78)
       if(h.dew)dot(x+35,y-74,13,'#6bd8ee',ink,2)
       if(!h.dew)path('M 564 111 Q 608 163 565 166 Q 526 168 564 111','#6bd8ee',ink,2)
       person(c,1078,388,.8,false,-1)
       tagText('你',x-38,y-92,20)
       tagText(h.c?'队友送虫':'队友带露',1050,231,21)
       text('第 '+h.t+' 秒',145,433,23,white)
       for(let i=0;i<12;i++)box(285+i*51,427,41,12,i<h.t?yellow:bay)
       text('第 12 秒开门',1026,433,23,white)
    }
    if(h.m===4){
       for(let i=0;i<4;i++){
          let x=238+i*242,[name,p,add]=hand[i],visible=h.hand.includes(i),later=h.turn===1&&i===3
          box(x-96,78,192,272,visible?white:ink,ink,4)
          if(visible){
            box(x-89,85,178,258,null,ink,1.5)
            dot(x,209,66,[foam,'#eea754','#80b49b',foam][i],ink,1.6)
            if(i===2){line([x,144,x,176],ink,3);dot(x,203,37,yellow,ink,3);dot(x,203,23,white);box(x-23,165,46,15,ink)}
            if(i===0){for(let a=0;a<3;a++){let u=x-31+a*31,v=a===1?184:224;dot(u,v,16,yellow,ink,2);el(u-7,v-12,10,6,.48,white,ink)}}
            if(i===1){
               for(let k=0;k<20;k++){let a=k*T/20;line([x+34*Math.cos(a),209+34*Math.sin(a),x+60*Math.cos(a),209+60*Math.sin(a)],ink,2)}
               dot(x,209,27,white,ink,3)
            }
            if(i===3){
              box(x-34,170,68,76,white,ink,3)
              line([x,170,x,245],ink,3);line([x-34,205,x+34,205],ink,3)
            }
            text(name,x,117,27)
            text(p+' 电　'+(i===1?'翻倍':'＋'+add*(h.boost?2:1)),x,312,23,rust)
          }else{
            for(let y=128;y<=306;y+=36)line([x-74,y,x+74,y-31],bay,1.5)
            tagText(later?'次轮抽到':name+' 已用',x,210,22)
          }
       }
       text('第 '+h.turn+' 轮　余电 '+h.energy,236,434,25,white)
       text('日照 '+h.sun+' / 10',603,434,27,yellow)
       text(h.boost?'聚光待用':h.c&&h.turn===1?'日落前需 4':'无霜',977,434,24,white)
    }
    if(h.m===5){
       for(let i=0;i<3;i++){
          let x=201+398*i
          box(x-99,160,198,207,bay,ink,3);box(x-91,208,182,151,leaf,ink,3)
          box(x-50,253,105,106,ink)
          for(let j=0;j<h.cap[i];j++)dot(x+(j-(h.cap[i]-1)/2)*34,184,10,yellow,ink,1.6)
          if(!i)flower(c,x,165,.55,true)
          if(i===1)for(let j=-1;j<=1;j++){let u=x+j*44;box(u-13,110,26,49,dawn,ink,3);dot(u,100,16,yellow,ink,2)}
          if(i===2)poly([x-102,160,x-54,96,x+54,96,x+102,160],rust,ink,3)
          box(x-88,313,176,46,dawn,ink,1)
          text(tag(i)+'　'+h.cap[i],x,336,24)
          if(i<2){
             box(x+98,300,202,33,ink)
             for(let j=0;j<6;j++)dot(x+114+j*34,316,10,mint)
             for(let j=0;j<h.stock[i];j++){
                let u=x+122+31*(j%6),y=289-22*Math.floor(j/6)
                if(i)box(u-11,y-11,23,21,dawn,ink,2)
                else el(u,y,13,8,-.45,yellow,ink,2)
             }
             tagText('等候 '+h.stock[i],x+199,191,22)
          }
       }
       text('第 '+h.tick+' 拍',189,434,24,white)
       for(let i=0;i<5;i++)dot(500+50*i,434,12,i<h.tick?yellow:leaf)
       text('已交 '+h.sent+' / 6',990,434,25,white)
    }
    if(h.m===6){
       for(let i=0;i<3;i++){
          let x=230+i*370,active=i===h.depth,mask=i>h.depth,cloud=i<h.depth
          if(i<2)line([x+100,236,x+275,236],mint,4)
          dot(x,230,127,active?foam:ink,active?white:leaf,3)
          if(mask)text('？',x,236,55,mint)
          else if(cloud){
             let t=h.moves[i]
             text(['休息','菌丛','防菌罩'][t],x,218,31,white)
             text('走过',x,265,21,mint)
          }else{
             for(let k=0;k<3;k++){
                let u=x-44+45*k,y=k%2?209:232
                box(u-5,y-16,11,56,dawn,ink,2)
                path('M '+(u-28)+' '+y+' c -4 -55 56 -55 56 0 Z',rust,ink,2)
                dot(u-6,y-21,4,white)
             }
             text('菌丛 −'+cost(h,1)+' 血',x,302,22)
          }
          text('第 '+(i+1)+' 层',x,61,24,white)
       }
       text('生命 '+Math.max(0,h.hp)+' / 5',230,434,24,white)
       text('花粉 '+h.pollen+' / 5',600,434,24,yellow)
       text(h.shield?'防菌罩已戴':'未带防具',970,434,24,white)
    }
    if(h.m===7){
       let n=h.bag.length
       for(let i=0;i<n;i++){
          let x=600+(i-(n-1)/2)*196
          line([x,0,x,128],ink,3)
          dot(x,221,83,i>3?dawn:white,ink,4)
          dot(x,221,74,null,bay,1.5)
          box(x-26,115,52,27,leaf,ink,3)
          text(h.bag[i],x,220,64)
          text('第 '+(i+1)+' 张',x,267,17,leaf)
       }
       let r=odds(h.bag)
       text('抽两张过线　'+r.passed+' / '+r.all+' 对',600,435,27,white)
       tagText(h.done?'本次　'+h.draw.join(' + '):'合计至少 7　·　同分也算两张不同的牌',600,347,22)
    }
    for(let j=0;j<3800;j++){
        c.fillStyle=rand()>.54?'#efe8c618':'#3c523612'
        c.fillRect(rand()*1200,rand()*480,1.5+rand()*1.5,1.5)
    }
 }
 function draw(canvas,h){
    let ctx=canvas.getContext('2d')
    ctx.setTransform(canvas.width/1200,0,0,canvas.height/480,0,0);plate(ctx,h)
 }
 return {brush,stamp,flower,frond,person,draw}
})()
