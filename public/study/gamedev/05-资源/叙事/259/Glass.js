const GlassPrint=(()=>{
 const ink='#222b30',deep='#15212a',navy='#1f363c',clay='#873f33',red='#aa3a26',sand='#efc080',paper='#ffe9b7'
 const W=1440,H=900,tau=Math.PI*2,d=Math.PI/180
 const seed=k=>()=>{k=k*48271%2147483647;return k/2147483647}
 const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x))
 function board(w=W,h=H){let b=document.createElement('canvas');b.width=w;b.height=h;return b}
 function draw(c){
    c.lineCap='round';c.lineJoin='round'
    const save=(x,y,r,s,t,fn)=>{c.save();c.translate(x,y);c.rotate(r*d);c.scale(s,t);fn();c.restore()}
    const at=(x,y,r,s,fn)=>save(x,y,r,s,s,fn)
    const paint=(p,f,m,w=1.8)=>{if(f){c.fillStyle=f;c.fill(p)}if(m){c.lineWidth=w;c.strokeStyle=m;c.stroke(p)}}
    const path=(q,...a)=>paint(new Path2D(q),...a)
    const el=(x,y,w,h,f,m,u,r=0)=>{let p=new Path2D();p.ellipse(x,y,w,h,r*d,0,tau);paint(p,f,m,u)}
    const dot=(x,y,w,...a)=>el(x,y,w,w,...a)
    const box=(x,y,w,h,f,m,u,r=0)=>{let p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,f,m,u)}
    const stroke=(a,f=ink,w=2)=>{let p=new Path2D();p.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)p.lineTo(a[i],a[i+1]);paint(p,null,f,w)}
    const ln=(x,y,u,v,f,w)=>stroke([x,y,u,v],f,w)
    const poly=(a,f,m,w)=>{let p=new Path2D();p.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)p.lineTo(a[i],a[i+1]);p.closePath();paint(p,f,m,w)}
    const text=(s,x,y,n,f=ink,align='left',font='"SimSun",serif',weight=600,max=1450)=>{
       c.fillStyle=f;c.textAlign=align;c.textBaseline='middle'
       c.font=weight+' '+n+'px '+font;c.fillText(s,x,y,max)
    }
    const masked=(shape,fn)=>{c.save();c.clip(new Path2D(shape));fn();c.restore()}
    const lum=(x,y,r,f,a=.6)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+'00');c.save();c.globalCompositeOperation='screen';c.globalAlpha*=a;box(x-r,y-r,r*2,r*2,g);c.restore()}
    const grad=(x,y,u,v,...a)=>{let g=c.createLinearGradient(x,y,u,v);a.forEach((t,i)=>g.addColorStop(i/(a.length-1),t));return g}
    const hatch=(shape,col,step=7,k=.45,w=1.1,b=[-320,-420,335,600])=>{
        masked(shape,()=>{
          let [x,y,u,v]=b
          let q=new Path2D()
          for(let a=x-Math.abs(k)*(v-y);a<u+Math.abs(k)*(v-y);a+=step){q.moveTo(a,y);q.lineTo(a+k*(v-y),v)}
          paint(q,null,col,w)
        })
    }
    return {c,save,at,paint,path,el,dot,box,stroke,ln,poly,text,masked,lum,grad,hatch}
 }
 let noise
 function fiber(){
   if(!noise){
     let r=seed(9637),b=board(467,377),c=b.getContext('2d'),img=c.createImageData(b.width,b.height)
     for(let i=0;i<img.data.length;i+=4){
       let k=r()>.57?255:13
       img.data.set([k,k,k,Math.floor(8+r()*39)],i)
     }
     c.putImageData(img,0,0)
     let {ln}=draw(c)
     for(let i=0;i<235;i++){
        let x=r()*467,y=r()*377,f=i%3===1?'#fff1c052':'#0c2a3036'
        ln(x,y,x+8*(r()-.5),y+4*r(),f,r()*1.2)
     }
     noise=b
   }
   return noise
 }
 function finish(c,w=W,h=H,old=0){
    let {box,ln,dot}=draw(c)
    c.save()
    let g=c.createRadialGradient(w*.5,h*.46,Math.min(w,h)*.17,w*.5,h*.46,w*.65)
    g.addColorStop(0,'#24151d00');g.addColorStop(1,old?'#24151da0':'#12141d79')
    box(0,0,w,h,g)
    c.globalCompositeOperation='overlay';box(0,0,w,h,c.createPattern(fiber(),'repeat'))
    c.globalCompositeOperation='source-over';c.globalAlpha=.53;box(0,0,w,h,c.createPattern(fiber(),'repeat'))
    if(old){
       let r=seed(13631)
       c.globalAlpha=.5
       for(let i=0;i<850;i++){
          let x=r()*w,y=r()*h
          dot(x,y,.25+r()*1.6,'#f9e9ce')
          if(i%43===0)ln(x,y,x-1,y+20+r()*70,'#fff1d38d',r()*2)
       }
    }
    c.restore()
 }


 function worker(c,who,x,y,s,opt={}){
   const G=who==='G',D=who==='D',Y=who==='Y',P=who==='P'
   const {el,dot,ln,at,save,path,poly,masked,stroke,hatch,box,text,grad,lum}=draw(c)
   const winter=opt.early,smile=opt.smile??.35,look=opt.look??0,blink=opt.blink??0
   const rim=opt.rim||'#f4bc69',skin=D?'#c6875e':G?'#e2a070':'#edb088',highlight=D?'#e9a76e':'#ffc28b',sh=D?'#89473b':'#ae5c46',rust='#812e28'
   const cloth=G?'#31646b':D?'#3d5559':Y?'#395071':'#b6763c'
   const fold=G?'#25474b':D?'#253942':Y?'#232f46':'#783c2e'
   const high=G?'#61928d':D?'#657a76':Y?'#617c93':'#d9a459'
   const coal=D&&!winter?'#394042':'#202933',dark='#151f27'
   const tilt=opt.tilt??(D?-4:Y?4:1)
   save(x,y,0,s*(opt.flip?-1:1),s,()=>{
      if(Y||P){
        path(Y?'M-86 -32Q-172 -92 -180 -6 Q-149 5 -159 78 Q-201 147 -132 155 L-107 135Q-138 121 -127 73 T-86 -32':'M-106 -63Q-155 10 -137 147Q-58 218 113 118Q151 78 96 -48Z',coal,deep,3)
        if(Y)path('M-156 -18 Q-132 30 -152 76 Q-176 137 -130 142',null,'#51595b',4)
      }
      if(G&&!winter){el(-84,-39,58,67,coal,deep,4,-12);path('M-126 -61Q-82 -88 -55 -34 M-127 -40 Q-88 -64 -64 -24 M-124 -13Q-84 -39 -72 -28',null,'#56605d',3)}
      let top=D?'M-226 631 L-227 292 Q-228 232 -184 204 L-86 162 -72 129 H72 L92 162 198 205 Q231 214 237 289 L252 631 Z':'M-207 631 L-208 311 Q-218 238 -169 215 L-83 170 -63 134 H65 L84 171 176 215 Q207 232 208 282 L216 631 Z'
      path(top,cloth,deep,4)
      masked(top,()=>{
        path('M-257 304 Q-183 245 -83 196 L-9 304 3 294 -55 148 H-163Z M42 179 L107 256 86 338 199 273 162 431 195 624 228 701 302 135 59 90Z M-175 250 Q-128 381 -132 523 L-167 588 -186 633 -175 372 Z',fold)
        path('M-226 268 Q-140 179 -74 172L-93 200 Q-159 207 -182 263 L-199 481 -240 578Z M74 211 L170 215 119 222 89 239Z M-129 309 L-109 495 -85 456 Z',high)
        path('M-224 449 Q-185 429 -173 262 M-169 268 Q-144 423 -171 633 M170 242 Q133 377 158 600 M172 319 L209 376 M-193 344 L-229 395 M-177 452 L-214 517',null,navy,3.5)
        hatch('M-132 164 L-67 176 35 339 77 205 133 222 48 353 65 464 -2 323 -159 213Z M-165 257L-111 415 -146 611 -218 636 Z',deep+'9a',6,-.22,1.8)
        path('M-229 314Q-231 252 -174 214L-79 167',null,rim,8)
        path('M-206 512 Q-209 333 -196 271',null,rim,4)
      })
      path('M-46 45 L-54 154 -79 176 Q-32 228 25 214 L75 171 57 151 50 44Z',skin,deep,3)
      path('M-50 64 L-58 150 -20 192 54 129 50 62 Z',sh)
      hatch('M-53 99L44 108 -18 180 -52 154Z',rust,6,-.6,1.4)
      path('M-67 159L-10 198 12 199 66 155 41 252 -1 288 -36 245Z',P?'#f5dbc4':D?'#9c9b80':'#e0cb96',deep,3)
      path('M-20 251 L20 267 19 679 -19 679Z',fold,deep,2.3)
      ln(-10,272,-9,618,high,2.8)
      for(let j=0;j<4;j++){let y=307+89*j;dot(3,y,9,deep);dot(1,y-2,5,'#bec0a0');dot(1,y,2,fold)}
      path('M-65 133 L-103 181 -93 259 -46 230 -3 291Z M58 136L105 183 91 263 55 232 -1 293Z',high,deep,4)
      path('M-65 146L-88 180 -47 225 -5 275 Z M79 165 L56 220 8 272 57 151Z',fold)
      path('M-97 247 L-97 186 -69 147 M63 147L97 185 89 249',null,rim,2.5)
      if(P){
        path('M-138 182 L-106 162 37 645 -3 668Z','#512e25',ink,4)
        ln(-115,178,10,607,'#a4724a',5)
      }else{
        path('M46 310 L142 299 139 415 98 437 49 427Z',cloth,deep,3)
        path('M43 300L141 290 143 329 97 351 43 339Z',high,deep,3)
        dot(95,328,6,deep)
        if(Y){ln(110,286,115,255,paper,9);ln(120,266,121,280,rust,5)}
        at(89,280,-6,1,()=>{box(-43,-16,87,30,'#d8c795',deep,2,1);save(0,0,0,opt.flip?-1:1,1,()=>text('春  晖',0,1,20,clay,'center'))})
      }
      if(G){
        path('M-61 128Q2 173 66 134L59 175 8 202 68 240 56 285 10 240 5 216 -36 267 -62 232 -19 196 -69 166Z','#c9472a',rust,3)
        path('M-50 142 Q-26 166 19 168 Q-2 184 -12 178Z M8 204L45 230 55 256 20 225Z','#f28150')
        path('M-43 183L-11 197 49 168 9 204 -37 253 -42 237 -14 207Z M37 214L30 227 51 250Z',rust)
        for(let j=0;j<3;j++)ln(34+7*j,236+6*j,27+7*j,247+6*j,'#fff4cf',4.5)
        path('M-17 192 Q-18 178 -6 179 L14 190 Q22 208 1 215 L-21 207Z','#d45833',rust,2)
      }
      at(0,7,tilt,D?1.05:1,()=>{
        for(let side of [-1,1])save(0,0,0,side,1,()=>{
           el(91,14,19,32,skin,ink,3,8)
           path('M89 11Q99 -12 103 4L96 25 87 32Z',sh)
           if(G||Y)dot(100,39,G?5:3,'#eaba65',rust,1.5)
        })
        const head=D?'M-90 -91Q-41 -145 54 -116 Q102 -95 96 -29 L87 55 61 102Q23 133 -19 119 L-64 99 -93 56 -101 -34Z':G?'M-98 -83 Q-18 -177 82 -93 L92 -28 82 43 Q73 83 35 110 Q10 126 -11 117 Q-56 98 -84 54 L-95 8Z':'M-96 -77 Q-18 -159 80 -102 L94 -40 85 40 Q63 98 13 119 Q2 124 -9 118 Q-54 93 -78 61 L-96 13Z'
        path(head,skin,ink,4)
        masked(head,()=>{
          path('M-122 -94L-5 -119 20 -61 0 -29 -12 6 -21 38 4 52 -22 68 -42 77 -64 61 -126 66Z',highlight)
          path('M-118 -61 L-15 -109 66 -82 68 -34 57 5 72 23 55 57 37 86 0 119 -52 100 -12 150 114 130 115 -116 18 -154 -127 -128Z',sh)
          path('M77 12L102 -49 83 63 22 112Q66 74 75 44Z M-73 34 L-20 18 -40 6 -76 15Z M1 -16 L19 23 11 35 -3 27Z',D?'#b77555':'#da8556')
          hatch('M47 9L86 4 91 57 45 109 6 115 36 90Z M-97 -68L39 -103 92 -81 68 -49 42 -73 -21 -62 -82 -24Z','#7131318a',5,-.45,1.2)
          path('M-84 -26Q-92 61 -50 84',null,rim,5)
          if(!D){el(-52,28,22,9,'#ce664b80',null,0,-8);el(53,25,20,9,'#c25a4b80',null,0,11)}
        })
        for(let side of [-1,1])save(4,0,0,side,1,()=>{
          let a=opt.worry?5:0
          path('M17 '+(-30-a)+'Q36 -45 69 -35L73 -30Q43 -35 26 '+(-23-a)+'L17 '+(-24-a)+'Z',coal,coal,D?4:1.5)
          let z=(D?8:10)-smile*3
          save(44,-4+smile*2,side*-3,1,Math.max(.09,1-blink),()=>{
             path('M-22 1 Q-5 '+(-z*1.6)+' 20 -3 Q6 '+(z*1.55)+' -22 1Z','#f5d4a1')
             el(-1+side*look*6,-.4,6.6,z*.9,deep)
             dot(-3+side*look*6,-2,1.9,paper)
          })
          path('M21 -1Q42 '+(-18+blink*16+smile*5)+' 65 -7 L71 -9',null,dark,D?4.2:3.3)
          if((D||G)&&!winter){
             path('M24 7Q46 13 59 5M63 0L74 4M62 5L71 11M43 35L54 51',null,sh,2.2)
             if(D)path('M21 -16L49 -23 61 -20M28 17L52 12M28 48L46 75',null,sh,2)
          }
        })
        path('M5 -17Q1 5 -5 22L-13 27 0 35 13 31 16 26',null,sh,2.6)
        ln(-10,28,-1,32,clay,3);ln(7,32,11,29,clay,2.8)
        ln(-5,18,-8,24,paper,3)
        let k=opt.talk?7:0,y0=59-(smile-.2)*12
        if(!D)path('M-29 '+y0+' Q-11 52 -3 54 Q6 53 34 '+y0+' Q3 '+(84+k)+' -29 '+y0+'Z',G?'#ad4839':'#bd563f')
        path('M-30 '+y0+' Q4 '+(64+k)+' 33 '+(y0-2),null,'#572932',3.1)
        if(k)path('M-23 '+(y0+2)+'Q5 60 26 '+y0+'Q0 83 -23 '+(y0+2)+'Z','#68342f')
        if(D){
          path('M-44 59 Q-25 41 -2 43 L1 49 7 42 Q25 42 43 60L20 54 -7 54Z',coal)
          for(let j=0;j<13;j++)ln(-27+j*4,87+5*Math.cos(j),-29+j*4,92+4*Math.cos(j),clay,1.7)
        }
        path('M-10 76Q6 79 17 73',null,sh,2.1)
        if(Y||D){
          for(let i of [-1,1])save(3,0,0,i,1,()=>{
            if(Y)el(43,1,32,29,'#e4cb9721',deep,4.3)
            else path('M9 -15 Q30 -24 80 -19 L72 14 Q70 30 30 23 Q16 22 11 -3Z','#ffe9b41c',deep,4.2)
            ln(76,-11,94,-9,deep,4)
            ln(24,-12,41,-18,'#fff5d579',3)
          })
          path('M-7 -10Q4 -15 13 -10',null,deep,4.2)
        }
        let hair=D?'M-102 -9 Q-125 -78 -105 -112 L-94 -105 Q-71 -161 -10 -150 Q31 -165 75 -133 L92 -135 Q121 -101 96 -3 L80 -50 64 -95Q38 -117 9 -95 Q-18 -87 -63 -104L-83 -77 -90 -4Z':
        G&&winter?'M-102 68 Q-145 49 -126 -54Q-119 -148 -33 -154 Q26 -172 76 -133Q131 -109 109 -4L93 29 82 -49 Q50 -56 30 -98 Q-9 -55 -66 -63 Q-102 -13 -102 68Z':G?'M-98 10Q-142 -66 -95 -124Q-56 -168 6 -148Q33 -166 76 -131Q127 -98 96 1 L85 -26Q81 -77 30 -109 Q-20 -62 -68 -65 Q-82 -27 -98 10Z':
        Y?'M-97 9 Q-141 -88 -98 -116 Q-58 -167 12 -149 Q64 -152 96 -112 Q125 -68 91 17 Q94 -38 76 -53 L58 -37 55 -77Q21 -42 -28 -57L-4 -78Q-50 -50 -80 -54Z':
        'M-95 39 Q-141 2 -124 -80 Q-87 -164 -21 -151 Q58 -173 99 -105 Q119 -66 104 14L84 64 81 -43Q63 -47 37 -83 L42 -49Q-3 -55 -25 -95 Q-33 -64 -78 -50Z'
        path(hair,coal,deep,4)
        masked(hair,()=>{
           path('M-136 -64Q-39 -182 87 -111 L51 -138Q2 -169 -34 -143Q-105 -152 -134 -92Z',D&&!winter?'#647070':'#485051')
           for(let j=0;j<7;j++)path('M'+(-126+j*4)+' '+(-75+j*10)+'Q'+(-72+j*4)+' '+(-147+j*13)+' 30 '+(-146+j*4),null,j%3?'#63706d':'#141e22',1.8)
           if((G||D)&&!winter)path('M-116 -84Q-91 -129 -39 -146 M-103 -57Q-88 -86 -60 -95 M68 -117Q103 -100 110 -56 M102 -58L95 -12',null,'#bbb799',3.3)
        })
        path('M-107 -79Q-94 -135 -28 -148',null,rim,4)
        if(Y){ln(-89,-92,-62,-66,'#eeab48',6);ln(-87,-84,-74,-71,rust,2)}
        if(D){
          path('M-119 -93 L-104 -145 Q-22 -195 69 -161 L111 -130 105 -92Z',cloth,navy,4)
          path('M-118 -101Q-27 -133 110 -99 L84 -82 Q-7 -102 -142 -76Z',fold,deep,3)
          ln(-130,-80,-78,-89,rim,3);ln(0,-171,19,-112,high,2)
          dot(16,-138,14,sand,clay,3);save(16,-137,0,opt.flip?-1:1,1,()=>text('光',0,0,15,clay,'center'))
        }
      })
      if(opt.bulb)bulb(c,-92,416,1.2,true)
   })
 }


 function bulb(c,x,y,s=1,on=false,angle=0){
   const {at,path,el,ln,lum,box,grad}=draw(c)
   at(x,y,angle,s,()=>{
     const glass='M-21 54 C-20 22 -53 17 -53 -23 A53 53 0 0 1 53 -23 C53 17 20 22 21 54Z'
     if(on)lum(0,-17,220,'#ff9f49',.59)
     path(glass,grad(-51,-30,42,4,...(on?['#ffce66','#ffefae','#ffdc84','#ffb741']:['#fff0d661','#e7ead535','#86bbbf38','#fee3ba64'])),on?'#fff9d5':'#dfc691',3.5)
     path('M-39 -21Q-38 -53 -11 -62',null,'#fff4cc',7)
     ln(40,-19,35,-1,'#fff5cc',3)
     path('M-13 59L-6 19 6 19 13 59',null,'#534e3b',4.3)
     path('M-5 42L-25 -15 M6 42 L26 -15',null,clay,2.8)
     path('M-25 -14 L-19 -21 -14 -12 -9 -20 -3 -12 4 -20 10 -12 15 -19 21 -11 26 -15',null,on?'#fffef0':'#453738',on?5:2)
     if(on)lum(0,-16,38,'#fff9c4',1)
     box(-23,50,46,37,grad(-23,0,23,0,ink,'#baae87','#544940'),deep,3,8)
     for(let i=0;i<4;i++)ln(-22,59+i*8,22,54+i*8,deep,3)
     el(0,89,12,5,deep)
   })
 }
 function reflex(c,x,y,s=1){
    const {at,el,dot,ln,box,path,grad}=draw(c)
    at(x,y,0,s,()=>{
      let chrome=grad(0,-108,0,-45,'#d9c9a5','#7a7f71','#b9ae92')
      path('M-126 -63L-47 -66 -29 -99 23 -99 48 -61 126 -66 126 70 -126 70Z',chrome,ink,5)
      box(-124,-44,248,95,'#262f33',deep,4,6)
      box(-110,-82,44,19,'#938568',deep,3,5)
      box(62,-78,37,16,chrome,deep,3,4)
      box(-105,-29,43,69,'#3c4544',deep,2,4)
      box(-32,-78,60,24,'#222d32',deep,2,4)
      for(let [k,col] of [[64,deep],[59,'#9c9b82'],[55,ink],[43,'#695c4c'],[39,deep],[30,'#24464b'],[23,'#142026']])dot(0,4,k,col)
      el(-13,-13,11,6,'#b4e3da9b',null,0,-41);dot(14,21,4,'#cfdfbe')
      ln(-111,-41,-64,-41,'#f3e4bd',3)
      path('M-122 -47 Q-187 39 -110 113 Q-59 136 -52 75',null,'#5f3731',10)
    })
 }
 function workshop(c,opt={}){
    const {el,box,path,save,dot,poly,ln,text,grad,at,hatch,lum}=draw(c)
    const rng=seed(175),old=opt.early,off=opt.off,lit=opt.lit??!off,sign=opt.sign??true
    let night=opt.night
    box(0,0,W,H,grad(0,0,W,156,night?'#304545':'#6a8780','#315057','#2c3e41','#534b3b'))
    box(0,0,W,96,'#25343b');box(0,71,W,10,'#8f7a5d')
    for(let i=0;i<2;i++){
       let y=516+i*25
       box(0,y,W,i?360:20,i?'#28484b':'#586658')
       ln(0,y,W,y,deep,3)
    }
    box(36,55,510,496,'#192f38')
    box(47,66,488,461,grad(80,56,130,502,...(night?['#274755','#47636c','#bc8251']:['#618f91','#e6c688','#f9df95'])))
    if(!night)dot(169,245,68,'#ffdda0')
    for(let j=0;j<3;j++)for(let i=0;i<10;i++){
       let x=48+i*48,y=316+rng()*54+45*j
       let col=['#b4946c','#6b7666','#425b59'][j]
       if(j===0&&i%4===1){
          let h=rng()*105+75
          poly([x,y+10,x+4,y-h,x+21,y-h,x+25,y+10],col)
          for(let k=0;k<3;k++)box(x+3,y-h+7+k*31,20,7,'#6e574d')
       }
       poly([x,y,x+47,y-24,x+50,y-21,x+50,527,x,527],col)
       for(let k=0;k<3;k++)box(x+4+k*14,y+8,9,17,night&&k===1?'#deab63':'#223d4249')
    }
    for(let i=0;i<5;i++){let x=47+i*121;box(x,60,i===2?18:8,470,'#243b3b');ln(x+6,60,x+6,529,'#9c9872',2)}
    for(let k of [117,304,478]){box(43,k,488,13,'#263939');ln(45,k,521,k,'#cda674',3)}
    for(let i=0;i<160;i++){
       let x=48+rng()*485,y=70+rng()*401
       ln(x,y,x-3,y+10+rng()*39,'#f2e0bc29',1.1)
    }
    path('M0 65L553 59 1110 743 668 868 0 472Z',grad(0,235,914,724,night?'#90cfce0d':'#ffdc9327','#fadf8200'))
    box(567,29,787,500,'#243739',deep,5)
    box(580,56,761,456,'#434436','#997b4c',3)
    for(let y of [85,255,435]){
      box(602,y,711,46,'#1b3030')
      ln(601,y+41,1305,y+41,'#a88754',4)
      for(let i=0;i<9;i++){
        let x=643+i*78
        box(x-9,y-6,18,11,'#121a22','#8b805f',2)
        if(!off||i%3!==2)bulb(c,x,y-28,.402,lit&&((i+Math.ceil(y/13))%4!==2))
        box(x-20,y+15,40,16,'#9a8863')
        ln(x-14,y+22,x+13,y+22,ink,2)
      }
    }
    for(let j=0;j<3;j++){
       let y=144+172*j
       box(600,y,720,90,'#2b3633',deep,3)
       for(let i=0;i<41;i++)box(609+i*17,y+7,8,40,'#0f1d24')
       ln(606,y+65,1304,y+65,'#9d875f',3)
       ln(606,y+75,1282,y+75,'#786949',4)
    }
    if(sign){
       let t=old?'春 晖 灯 泡 厂':'春 晖   ·   试 灯 班'
       box(652,150,598,78,'#812f26','#602722',3)
       box(660,156,582,65,null,'#daae6d',2)
       text(t,951,192,52,'#eec98d','center')
    }
    path('M1293 -47 Q1357 60 1330 199 Q1306 351 1349 454 L1455 541 M1399 -53L1390 287 Q1384 307 1338 276 L1312 275',null,'#17252a',11)
    path('M1418 74 Q1334 198 1392 337 L1428 563 M823 0Q838 109 1090 1',null,'#624f38',9)
    box(1354,156,45,73,'#b5a580',deep,4);box(1364,177,26,38,red,ink,4)
    box(0,611,W,65,'#7d5739',deep,7)
    for(let j=0;j<65;j++){
       let start=rng()*W,y=615+rng()*57
       ln(start,y,start+rng()*54,y+(rng()-.5)*5,'#38292491',1+rng()*2)
    }
    for(let i=0;i<12;i++){
       let x=119*i+7
       box(x,679,115,212,'#33413c',ink,4)
       box(x+10,692,94,70,'#69523c',ink,4)
       box(x+49,712,28,10,'#c6a173',deep,4)
    }
    if(!night)lum(189,218,374,'#e5b465',.42)
 }


 function gloves(c,x,y,s,col=clay,angle=0){
   const {save,at,box,path,el,ln,hatch}=draw(c)
   at(x,y,angle,s,()=>{
      for(let j of [-1,1])save(j*54,0,-j*8,j,1,()=>{
        el(-2,-18,60,95,'#1e191c72',null,0,7)
        const cloth='M-43 25 C-59 6 -93 -16 -86 -39 Q-79 -55 -64 -41 L-49 -29 L-45 -104 Q-39 -120 -27 -105 L-25 -67 -19 -120 Q-15 -132 -2 -123 L3 -71 8 -113 Q23 -125 27 -107 L24 -55 34 -86 Q46 -93 48 -78 L50 -23 Q56 18 37 30 L33 64 -40 61 Z'
        path(cloth,'#dcc59b',ink,3)
        path('M-32 20 L-27 -49 -10 1 -5 -69 9 -24 39 -44 43 6 34 26 Z M-77 -20 L-57 -31 -56 -8Z','#bda378')
        hatch(cloth,'#5f493851',6,.15,1.5,[-100,-150,100,70])
        box(-42,33,79,31,col,ink,3,3)
        ln(-39,47,34,49,'#f7d785',2)
      })
   })
 }
 function still(c,mode,opt={}){
   const {box,text,ln,poly,grad,el,at,stroke,path,lum}=draw(c)
   let night=!!opt.night
   workshop(c,{night,off:mode==='end',sign:true,lit:mode!=='end'})
   if(mode==='all'){
     worker(c,'D',347,377,.95,{flip:true,smile:.53})
     worker(c,'G',716,408,.98,{smile:.72,tilt:2})
     worker(c,'Y',1072,438,.95,{tilt:-4,smile:.78})
   }else if(mode==='pair'){
     worker(c,'D',477,339,1.04,{flip:true,smile:.44})
     worker(c,'Y',942,403,1.03,{smile:.48})
   }else if(mode==='things'){
     poly([-200,993,1620,993,1360,444,88,444],'#915938',ink,6)
     for(let j=0;j<84;j++){
        let yy=463+Math.abs(Math.sin(j*17.33))*459
        ln(Math.sin(j)*325+711,yy,Math.sin(j*7)*666+689,yy+3,'#43271c7f',1+(j%5))
     }
     for(let i=0;i<3;i++)gloves(c,316+400*i,698,1.59,[navy,red,'#30405a'][i],[-7,3,8][i])
     bulb(c,550,502,.84,true,28);bulb(c,924,510,.8,false,51)
   }else if(mode==='end'){
     reflex(c,521,553,.76)
     box(1024,535,215,75,'#986945',ink,3)
     box(1041,550,82,47,'#d5bb82',ink,2)
     text('08',1084,574,36,ink,'center','Georgia')
   }
 }
 const memo=new Map()
 function film(i){
    if(memo.has(i))return memo.get(i)
    const b=board(),c=b.getContext('2d',{willReadFrequently:true})
    const {el,box,path,save,dot,poly,ln,text,grad,at,hatch,lum}=draw(c)
    if(i===0){
       workshop(c,{early:true})
       worker(c,'D',464,353,1.04,{early:true,flip:true,tilt:-5,smile:.36})
       worker(c,'G',968,395,1.04,{early:true,smile:.95,tilt:-5})
       finish(c,W,H,1)
    }else if(i===1){
       box(0,0,W,H,'#c2462c')
       for(let j=0;j<30;j++){
          let t=j*Math.PI/15,u=t+.085
          poly([250,446,250+1500*Math.cos(t),446+1500*Math.sin(t),250+1500*Math.cos(u),446+1500*Math.sin(u)],'#dd663a')
       }
       box(26,25,1388,846,null,'#ffca79',6)
       box(42,41,1356,814,null,'#7a2c23',3)
       box(73,67,628,763,'#efd392',ink,3)
       c.drawImage(film(0),709,131,520,626,86,81,602,732)
       text('春 晖 灯 泡 厂',1047,124,62,'#ffebb5','center')
       ln(747,188,1342,188,'#ffd982',4)
       text('招 工',1047,353,203,'#641f1a','center')
       text('招 工',1036,341,203,'#ffe6a5','center')
       text('试 灯 工　·　装 盒 工',1047,542,50,'#ffe9b4','center')
       box(763,620,553,104,'#ffda90')
       text('厂 东 门　劳 资 科',1047,673,49,'#98291d','center')
       text('一 九 九 八 年  春',1042,796,37,'#fee5a6','center')
       finish(c,W,H,1)
    }else if(i===2){
       still(c,'pair')
       finish(c,W,H,1)
    }else if(i===3){
       workshop(c,{night:true})
       let r=seed(4567)
       poly([-157,1201,1475,954,1355,416,59,416],'#935f40',ink,3)
       for(let j=0;j<214;j++){
          let x=r()*W,y=r()*490+417
          ln(x,y,x+60+r()*200,y+(r()-.5)*4,'#3c291e5e',1+r()*2)
       }
       at(677,610,6,1,()=>{
          box(-538,-283,805,548,'#391e1c74')
          box(-550,-310,805,548,'#d5a457',ink,3)
          box(-527,-284,757,498,null,'#984931',3)
          ln(-526,-197,230,-197,'#984931',4)
          text('春晖灯泡厂　 /　试灯班交接',-488,-239,41,clay)
          for(let i=0;i<3;i++){
             let y=-123+i*87
             ln(-492,y+39,191,y+39,'#995539',2)
             text(['戴长青','何桂枝','郑　燕'][i],-467,y,42,navy,'left','KaiTi,SimSun,serif')
             text(['清点灯泡','归还相机','收齐相纸'][i],-98,y,36,navy)
          }
          text('2005.11.08　末班',-459,162,36,clay)
        })
        reflex(c,1140,515,1.68)
        at(1040,781,-11,1,()=>{
          box(-194,-87,413,173,'#e8d19d',ink,3)
          text('余  1  格',10,-8,53,red,'center')
        })
        finish(c)
    }else{
       still(c,['all','pair','things','end'][i-4]||'end',{night:true})
       finish(c,W,H,1)
    }
    memo.set(i,b)
    return b
 }
 function print(canvas,i,zoom=0,frame=false){
    const c=canvas.getContext('2d')
    c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
    const {box,ln,draw,path,poly,el}=GlassPrint.draw(c)
    let img=film(i)
    const crop=[[803,467,462,289],[183,422,514,321],[258,129,925,578],[160,271,840,525]][i]||[0,0,W,H]
    if(zoom===1)c.drawImage(img,...crop,0,0,W,H)
    else c.drawImage(img,0,0,W,H)
    if(frame&&i===0&&zoom===0){
       c.beginPath();c.rect(0,0,W,H);c.rect(709,131,520,626);c.fillStyle='#152226ad';c.fill('evenodd')
       box(709,131,520,626,null,'#ffe990',4)
       for(let x of [709,1229])for(let y of [131,757]){
          ln(x,y,x+(x===709?-32:32),y,'#ffefc4',5);ln(x,y,x,y+(y===131?-32:32),'#ffefc4',5)
       }
    }
 }
 function note(canvas,i){
    let c=canvas.getContext('2d');c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
    const {box,text,ln,at,el,stroke}=draw(c)
    box(0,0,W,H,'#edd8ac')
    for(let j=0;j<5;j++)ln(112,281+j*109,1320,281+j*109,'#775d3c68',2)
    text(['工作照　 /　相纸背面','招工牌　 /　旧纸签','一寸照相馆　 /　取件联','交接单　 /　背面'][i],112,112,44,clay)
    let rows=[
      ['91 年，试灯间。','戴长青、何桂枝。','厂外请来的师傅照。','围巾线头又开了。'],
      ['98 年春　补印二十张。','沿用七年前的工作照。','请将左边那位男同志裁去。'],
      ['二〇〇一年十一月。','画面　戴长青、郑燕。','掌镜　何桂枝。','同底加洗三张。'],
      ['十点拆灯架。','展柜收整幅，不裁人。','露脸或留名，先问过本人。','相纸可续洗。']
    ][i]
    rows.forEach((t,j)=>text(t,147,235+j*109,61,navy,'left','KaiTi,SimSun,serif',500))
    at(1132,683,-9,1,()=>{el(0,0,148,75,null,'#a33b2c',5);el(0,0,139,65,null,'#a33b2c',2);text('春晖厂',0,4,56,red,'center')})
    finish(c,W,H,1)
 }

return {board,W,H,draw,finish,worker,workshop,reflex,bulb,film,print,note,still,gloves}})()
