const TidePrint=(()=>{
 const S=PullShow,W=1080,H=624
 const ink='#102f46',blue='#175389',teal='#1b8197',cream='#ffedba',red='#d33429',gold='#efa424',sky='#85d9df',paper='#fff6d7',wine='#902737',peach='#f47942'
 const colors=[
  ['#63bec8','#b6e3d9','#fff4be','#154472','#398aa3','#80c4c2','#eee5b1','#ec582f','#ffde8d','#276369','#f8f2cb'],
  ['#736898','#f7aa78','#ffcf83','#37395e','#a7505c','#ea7c5b','#ffdc93','#fff4bc','#ffe493','#553e5c','#fbe6b8'],
  ['#132c54','#2563a0','#9dcacc','#111f41','#165181','#467ea7','#ffcf7f','#ffe6a8','#fff9c0','#1b3e67','#85accd']
 ]
 const tau=Math.PI*2,d=Math.PI/180
 const rnd=seed=>()=>{seed=seed*16807%2147483647;return seed/2147483647}
 function tool(c){
  c.lineJoin='round';c.lineCap='round'
  const paint=(p,f,s,w=2)=>{if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}}
  const path=(str,f,s,w=2)=>paint(new Path2D(str),f,s,w)
  const oval=(x,y,a,b,f,s,w,ang=0)=>{let p=new Path2D;p.ellipse(x,y,a,b,ang,0,tau);paint(p,f,s,w)}
  const disk=(x,y,r,...a)=>oval(x,y,r,r,...a)
  const rect=(x,y,a,b,f,s,k=0)=>{let p=new Path2D;p.roundRect(x,y,a,b,k);paint(p,f,s)}
  const line=(x,y,X,Y,s,w=2)=>path('M'+x+' '+y+'L'+X+' '+Y,null,s,w)
  const save=(x,y,r,sx,sy,fn)=>{c.save();c.translate(x,y);c.rotate(d*r);c.scale(sx,sy);fn();c.restore()}
  const clip=(shape,fn)=>{c.save();c.clip(new Path2D(shape));fn();c.restore()}
  const hatch=(x,y,w,h,l,col,gap=7,wid=1.5)=>{for(let i=x;i<=x+w;i+=gap)line(i,y,i+l,y+h,col,wid)}
  const star=(x,y,r,col)=>{save(x,y,0,r/10,r/10,()=>path('M-10 0Q-1 -1 0 -14Q1 -1 10 0Q1 1 0 14Q-1 1 -10 0Z',col))}
  const screw=(x,y,r=6)=>{disk(x,y,r,'#c77526',ink,1.5);disk(x-1,y-1,r*.7,cream);line(x-r*.54,y+r*.54,x+r*.54,y-r*.54,ink,1.6)}
  return {path,oval,disk,rect,line,save,clip,hatch,star,screw}
 }
 function make(w,h){let v=document.createElement('canvas');v.width=w;v.height=h;return v}
 const bb=[[-247,-146,553,264],[-220,-158,466,245],[-251,-133,516,235],[-113,-96,201,180],[-120,-76,247,152],[-97,-95,177,179],[-141,-86,282,180],[-71,-98,142,203],[-106,-109,212,213]]


 function harbor(c,idx){
    let {path,oval,disk,line,save,clip,hatch,rect,star}=tool(c)
    let [deep,middle,bottom,dark,water,fog,lit,sun,fan,pier,sail]=colors[idx],night=idx===2
    let r=rnd(7136+idx)
    const gradient=c.createLinearGradient(0,0,0,535)
    gradient.addColorStop(0,deep);gradient.addColorStop(.7,middle);gradient.addColorStop(1,bottom)
    rect(0,0,W,H,gradient)
    let sx=idx===1?252:822,sy=idx===1?271:154,sr=idx===0?83:idx===1?123:68
    if(!night){
       save(sx,sy,0,1,1,()=>{c.globalAlpha=.14
        for(let i=0;i<44;i++)save(0,0,i*360/44,1,1,()=>path('M67 -1 L1280 -11 L1280 60 L67 1Z',fan))})
    }else{
       for(let j=0;j<265;j++){let x=r()*1080,y=10+r()*394;if(j%14)disk(x,y,1.4*r()+.15,fan);else star(x,y,3+r()*3,fan)}
    }
    disk(sx,sy,sr,sun)
    if(night)disk(sx+27,sy-19,sr-11,'#1b4373')
    if(idx===0){disk(sx,sy,sr+5,null,sun,1.2);disk(sx,sy,sr+12,null,sun,2)}
    function cloud(x,y,s){
      save(x,y,0,s,s,()=>{
        let contour='M-164 10 Q-150 -13 -112 -9 C-105 -50 -62 -45 -49 -32 C-53 -97 38 -111 55 -51 C92 -60 118 -35 110 -19 Q145 -17 164 8 Z'
        path(contour,sail)
        clip(contour,()=>{path('M-175 -14 Q-84 -19 98 -6 L190 -19 L172 19 H-180Z',middle);hatch(-160,-31,370,54,26,sail,6,2)})
        line(-187,11,119,11,sail,4);line(-82,21,184,21,sail,2.8);line(107,30,222,30,sail,2)
      })
    }
    cloud(72,183,1.24);cloud(296,121,.45);cloud(967,249,.88)
    cloud(130,304,.47);cloud(705,362,.4);cloud(1077,105,.48)
    for(let [x,y,s] of [[234,214,.7],[292,241,.5],[248,262,.39],[920,340,.75],[974,310,.36],[661,108,.32]]){
       save(x,y,0,s,s,()=>{path('M-41 -5 Q-19 -10 -2 8 Q13 -8 38 -11 Q11 -1 -1 18 Q-18 1 -41 -5',night?lit:pier)})
    }
    for(let h=0;h<3;h++){
       let p='M-20 570 '
       for(let x=-20;x<=1110;x+=25){
          let y=398+h*39+24*Math.sin(x*.02+h*1.2)-r()*20-23*Math.cos(x*.009+h)
          p+=' L'+x+' '+y
       }
       path(p+'L1130 580Z',[fog,water,dark][h])
    }
    rect(0,485,W,139,water)
    for(let j=0;j<260;j++){
       let x=r()*1080,y=487+r()*131
       line(x,y,x+6+r()*48,y,Math.abs(x-sx)<64+r()*100?lit:j%2?fog:dark,1+r()*3)
    }
    function light(x,y,s){
       save(x,y,0,s,s,()=>{
         let tower='M-43 0 L-25 -145 H25 L43 0Z'
         path(tower,sail,pier,3)
         clip(tower,()=>{for(let k=0;k<3;k++)path('M -60 '+(-41-52*k)+' l120 -17 v31 l-120 17Z',night?'#a64245':red)
           rect(9,-150,40,168,pier+'75');hatch(8,-164,95,189,15,pier,5,1.1)})
         rect(-5,-43,12,42,pier);rect(-5,-112,9,16,pier)
         rect(-37,-154,74,12,pier)
         for(let j=-36;j<=36;j+=12)line(j,-154,j,-171,pier,2.2)
         line(-38,-171,38,-171,pier,2.4)
         rect(-21,-194,42,39,night?gold:lit,pier)
         for(let j=-20;j<=20;j+=13)line(j,-194,j,-155,pier,2.8)
         path('M-30 -192 L0 -220 30 -192Z',red,pier,3);disk(0,-221,4,pier)
         line(0,-224,0,-260,pier,2.8);path('M0 -258 Q27 -263 51 -247 L0 -238Z',red)
         if(night){path('M-18 -174 L-265 -206 L-267 -147Z','#ffebae38');disk(-5,-178,8,lit)}
       })
    }
    light(963,474,.94)
    for(let k=0;k<2;k++){
       let sign=k===0?1:-1
       save(k===0?0:1080,475,0,sign,1,()=>{
         for(let j=0;j<9;j++){
            let x=j*19,y=-(r()*58+3+(j<3?37:0)),h=-y+25
            rect(x,y,35,h,night?pier:sail)
            path('M'+(x-4)+' '+y+'l20 -15 24 15Z',pier)
            rect(x+5,y+3,6,8,lit)
         }
         path('M-20 -4 L120 -9 L211 5 L244 36 L-20 56Z',dark)
         path('M-13 0 L106 0 L204 12',null,fog,4)
       })
    }
    for(let [x,y,s] of [[197,506,.78],[838,505,.48],[756,501,.32]]){
       save(x,y,0,s,s,()=>{
         line(0,0,0,-121,pier,3)
         path('M-5 -112 L-66 -17 L-5 -17Z',lit)
         path('M5 -85 L65 -16 L5 -16Z',idx===0?peach:lit)
         path('M-70 -11 L68 -11 L36 11 H-48Z',pier)
         path('M-2 -121 L21 -117 L-2 -110Z',red)
       })
    }
    for(let i=0;i<68;i++){
       let x=r()*1100,y=512+r()*32
       line(x,y,x+r()*25,y,lit,1.2)
    }
 }
 function sea(c,t,idx,up){
    let {path,oval,disk,line,save,clip,hatch,rect,star}=tool(c),[,middle,,dark,water,fog,lit]=colors[idx]
    for(let k=0;k<2;k++){
       let off=Math.sin(t*3.6+k)*17,high=k*36+(up?561:519)
       let f=k?dark:water
       for(let j=-2;j<21;j++){
          let x=j*66+off-23*k,y=high+6*Math.sin(j*1.4)
          save(x,y,0,1,1,()=>{
            path('M-8 24 Q29 -18 51 4 Q26 1 40 13 Q69 33 98 1 L98 110 L-8 110Z',f)
            path('M-8 24 Q29 -18 51 4 Q26 1 40 13 Q60 30 92 5',null,k?fog:lit,k?2.3:4.5)
            path('M15 23 Q27 12 34 22 Q60 43 82 25',null,k?water:fog,3)
            path('M29 31 Q40 44 64 43',null,fog,1.5)
          })
       }
    }
 }


 function piece(c,kind,t=0){
   const {path,oval,disk,line,save,clip,hatch,star,rect,screw}=tool(c),wiggle=Math.sin(t*Math.PI*2),lift=Math.sin(t*Math.PI)
   function eye(x,y,r=11){
     disk(x,y,r,paper,ink,2.4);disk(x-1,y-1,r*.67,ink)
     disk(x-r*.32,y-r*.36,r*.21,paper)
   }
   if(kind===0){
      save(140,-6,wiggle*5,1,1,()=>{
        path('M-39 -11 Q36 -6 12 -60 Q-25 -52 -45 -116 Q-7 -88 29 -106 Q60 -109 55 -62 Q80 -116 108 -102 Q129 -98 140 -106 Q125 -55 76 -48 C81 40 25 89 -61 85Z',blue,ink,5)
        path('M -38 -108 Q 15 -86 42 -72 M65 -59 Q94 -92 130 -96 M 47 -68 Q65 29 -29 59',null,teal,6)
        path('M-14 -91 Q2 -71 28 -67 M83 -64 Q112 -80 117 -89',null,cream,2)
      })
      let body='M-224 -21 C-211 -92 -115 -93 -17 -66 Q83 -34 138 -11 Q179 6 189 -13 C180 68 91 94 -9 101 C-145 109 -253 66 -224 -21Z'
      path(body,blue,ink,5)
      clip(body,()=>{
        path('M-230 -9 Q-179 -92 -40 -61 Q44 -41 175 7 Q124 -60 3 -73 L-229 -99Z',teal)
        path('M-233 5 C-142 20 -115 41 -15 39 Q111 41 221 -23 L164 118 L-227 123Z',cream,ink,3)
        for(let i=0;i<31;i++){
           let x=-218+i*13,y=4+32*Math.sin(Math.PI*i/31)
           path('M'+x+' '+y+'q26 56 68 84',null,'#7a6655',2)
        }
        path('M-224 25 Q-146 73 -43 63 C43 60 140 12 200 10 L195 -3 C100 20 30 51 -40 40 Q-194 16 -224 4Z',paper)
        path('M-222 5 Q-147 49 -47 24',null,ink,4)
        line(-50,18,-41,32,ink,4.5)
        for(let k=0;k<22;k++){
           let x=-172+k*13,y=-45+Math.sin(k*.42)*7+(k>8?(k-8)*3:0)
           if(k<4||k>10){oval(x,y,k%3?3.3:5,2.6,sky);if(k%2)oval(x+6,y+12,4,2.4,sky)}
        }
        star(42,-15,7,cream);star(78,-7,4,cream)
      })
      path(body,null,ink,5)
      eye(-98,-18,16)
      path('M-120 -46 Q-99 -55 -80 -42',null,ink,5)
      oval(-128,0,15,6,peach)
      oval(-55,-72,22,5,ink)
      path('M-221 -12 Q-196 -28 -158 -26',null,sky,4)
      save(12,25,wiggle*18,1,1,()=>{
         path('M-18 6 Q-18 -30 17 -13 C49 1 59 33 103 38 C61 78 -19 46 -18 6Z',teal,ink,4)
         path('M12 14 Q44 42 87 42 M12 27 Q37 49 67 49',null,cream,2);screw(0,1)
      })
   }else if(kind===1){
      path('M70 -82 L86 -158 L129 -154 L119 -62Z',red,ink,4)
      path('M78 -142 L127 -138 L125 -113 L76 -116Z',cream,ink,2.3)
      line(82,-160,134,-154,ink,8)
      rect(-123,-79,256,92,cream,ink,8)
      rect(-125,-83,258,20,red,ink,4)
      for(let j=-100;j<116;j+=42){disk(j,-35,16,gold,ink,3);disk(j,-35,11,blue,ink,2);line(j-6,-40,j,-44,paper,3)}
      path('M-211 -27 L-109 -10 L225 -9 Q197 42 164 62 H-139 Q-176 40 -211 -27Z',red,ink,5)
      path('M-179 22 L203 19 L183 42 L-164 45Z',ink)
      line(-199,-16,-111,0,cream,6);line(-108,0,216,0,cream,6)
      for(let x of [-99,133]){disk(x,12,29,paper,ink,3);disk(x,12,16,ink);save(x,12,0,1,1,()=>{for(let i=0;i<4;i++)save(0,0,i*90,1,1,()=>path('M-6 -16 L-9 -27 L9 -27 L6 -16Z',red))})}
      line(-164,-13,-164,-135,ink,4)
      path('M-163 -133 Q-193 -147 -217 -134 L-210 -119 L-220 -105 Q-193 -111 -163 -105Z',red,ink,3)
      star(-188,-121,9,paper)
      screw(11,27,8)
   }else if(kind===2){
      path('M-100 3 L-26 -36 L106 -115 L152 -101 L72 -7Z',gold,ink,4)
      path('M-114 -49 Q-44 -105 34 -20Z',sky,ink,4)
      path('M-191 -41 Q-152 -78 39 -34 L169 -13 L201 -93 L245 -87 L223 20 Q189 36 49 29 Q-93 53 -187 1Z',gold,ink,5)
      path('M-179 -31 L222 -1 L223 11 L-182 -8Z',red)
      path('M192 -67 L237 -61 L229 -35 L184 -40Z',red)
      path('M-43 -7 L61 -4 L157 68 L102 74 L-42 21Z',peach,ink,4)
      path('M63 30 L107 67 M90 24 L137 61',null,cream,6)
      oval(-184,-14,24,39,red,ink,5)
      save(-213,-13,Math.cos(t*7)*5,1,.12+.88*Math.abs(Math.cos(t*12*Math.PI)),()=>{
        oval(0,0,10,99,cream,ink,4)
        rect(-5,-85,10,16,red);rect(-5,68,10,16,red)
      })
      disk(-217,-14,15,ink)
      for(let j=-129;j<=8;j+=37){disk(j,-23,13,cream,ink,2.5);disk(j,-23,9,blue)}
      disk(158,2,17,red,ink,2);star(158,2,12,paper);screw(-12,13)
   }else if(kind===3){
      save(-23,45,-lift*16,1,1,()=>{
        path('M-5 0 C-112 32 -60 -60 -89 -45 C-113 25 -73 54 -8 26Z',gold,ink,4)
        line(-88,-32,-77,-35,wine,6);line(-91,-16,-80,-18,wine,6);line(-90,1,-79,-3,wine,6)
      })
      path('M-37 -18 Q-70 60 -46 68 Q-27 75 1 65 Q39 76 55 51 L30 -20Z',gold,ink,4)
      path('M-23 4 Q-48 72 0 63 Q32 65 25 12Z',paper)
      for(let z of [-26,16]){
        oval(z,60,18,10,paper,ink,3)
        line(z,58,z+2,67,ink,1.6);line(z-7,58,z-5,67,ink,1.6)
      }
      path('M-30 1 Q11 -9 43 2 L36 38 L-5 25 L-45 29Z',red,ink,3)
      path('M-41 10 L-22 21 L34 13',null,cream,4)
      save(0,-34,wiggle*6,1,1,()=>{
        let head='M-60 2 L-54 -51 Q-50 -65 -18 -34 Q-6 -37 19 -35 L46 -55 Q55 -57 54 -39 L65 4 Q74 50 1 50 Q-67 49 -60 2Z'
        path(head,gold,ink,4.5)
        path('M-50 -46 L-27 -29 L-48 -19Z M26 -28 L46 -45 L45 -16Z',peach)
        path('M-55 4 Q-38 16 -17 9 Q-5 0 3 3 Q23 15 57 2 Q63 42 1 45 Q-52 43 -55 4Z',cream)
        for(let i of [-1,0,1])path('M'+(i*14-6)+' -32 q6 '+(i?21:30)+' 12 0Z',wine)
        for(let j of [-1,1]){
           eye(24*j,-1,10)
           oval(41*j,12,11,4,peach)
           for(let m=0;m<3;m++)line(j*36,17+m*4,j*(75-m*3),9+m*12,ink,2)
        }
        path('M-7 9 Q0 4 9 9 L0 17Z',wine,ink,1.6)
        path('M-14 19 Q-6 28 0 17 Q8 27 16 17',null,ink,2.6)
      })
      save(33,27,wiggle*24,1,1,()=>{
          path('M-9 0 Q24 -52 36 -40 Q61 -28 13 12Z',gold,ink,3);oval(33,-29,14,15,paper,ink,3)
          screw(0,0)
      })
      oval(-32,37,14,20,paper,ink,3,.31)
   }else if(kind===4){
      save(70,0,wiggle*19,1,1,()=>path('M-9 -8 L41 -56 L37 -8 L51 44 Q-14 32 -9 -8Z',peach,ink,4))
      path('M-40 -29 Q-9 -73 33 -67 L48 -22 L35 36 L27 61 L-39 29Z',gold,ink,4)
      let fish='M-110 -1 Q-34 -80 84 -3 Q5 79 -110 12 L-99 5Z'
      path(fish,red,ink,4)
      clip(fish,()=>{
         path('M-121 16 Q-48 10 -36 16 Q6 44 93 -5 L83 83 L-139 58Z',cream)
         for(let j=-2;j<=1;j++)for(let i=0;i<7;i++)path('M'+(-24+i*16+j%2*8)+' '+(j*16)+'q18 8 0 16',null,cream,2)
      })
      path('M-50 -32 Q-22 -6 -48 26',null,ink,3.6)
      eye(-73,-6,13);path('M-34 4 Q3 6 10 27 Q-31 30 -34 4Z',peach,ink,3)
      screw(-27,9,4)
   }else if(kind===5){
      for(let i of [-1,1])oval(24*i,69,24,11,peach,ink,3)
      path('M-51 -42 Q-52 -95 12 -86 Q72 -82 62 -16 L75 32 Q89 72 0 69 Q-76 65 -51 -42Z',ink,ink)
      path('M-47 -10 Q-55 -67 -4 -64 C36 -69 39 -29 22 -6 Q50 58 -13 60 Q-64 52 -47 -10Z',paper)
      path('M-49 -53 Q-85 -55 -94 -6 L-43 -13Z',peach,ink,3)
      path('M-42 -55 Q-61 -40 -60 -13 L-43 -13Z',gold)
      line(-85,-16,-45,-25,ink,2.6)
      eye(-18,-34,11);path('M-37 0 L-45 27 L-1 0 L-18 29Z',red,ink,2.3)
      save(32,13,wiggle*29,1,1,()=>{path('M-9 -8 Q23 -13 42 44 Q5 50 -9 -8Z',blue,ink,4);screw(1,1)})
   }else if(kind===6){
      path('M0 -80 L0 57 C0 95 33 88 34 64',null,ink,8);path('M0 -77 L0 57 Q0 84 20 80',null,gold,3)
      disk(0,-76,7,red,ink,3)
      let cap='M-134 15 C-112 -100 107 -101 134 15 Q101 0 68 24 Q32 4 0 27 Q-32 5 -68 24 Q-104 5 -134 15 Z'
      path(cap,red,ink,4)
      clip(cap,()=>{
        for(let j of [-1,1])save(0,0,0,j,1,()=>{path('M0 -69 Q44 -59 68 24 Q31 4 0 27Z',paper,ink,2.8);path('M0 -69 Q92 -47 112 28 L160 28 L141 -92Z',paper,ink,2)})
        path('M-140 -4 Q-103 -16 -69 8 Q-29 -11 0 11 Q33 -9 68 8 Q101 -14 139 -6',null,gold,4)
      })
      for(let x of [-134,-68,0,68,134])disk(x,27-.00064*x*x,5,peach,ink,2)
   }else if(kind===7){
      path('M0 18 Q37 47 0 92',null,ink,3)
      path('M-12 31 L0 14 L12 31Z',red,ink,3)
      oval(0,-34,51,59,red,ink,4)
      path('M0 -91 Q-58 -64 -4 24 Q35 -28 0 -91Z',paper)
      oval(-32,-61,9,19,cream,null,1,.49)
      path('M-27 10 L30 40 L2 32 L-25 51 L-14 20Z',gold,ink,2);screw(0,24)
   }else{
      line(0,-10,0,97,ink,8);line(0,0,0,95,gold,3)
      save(0,-7,t*282,1,1,()=>{
        for(let i=0;i<5;i++)save(0,0,i*72,1,1,()=>{
           path('M0 0 Q-66 -24 -51 -71 L18 -74 Z',[red,cream,gold,teal,peach][i],ink,3)
           path('M0 0 Q2 -48 -51 -71 L18 -74Z',paper,ink,2)
        })
        screw(0,0,10)
      })
   }
 }


 const baseMap=new Map()
 const tileMap=new Map()
 let grain
 function bed(sky){
    if(!baseMap.has(sky)){
        let canvas=make(W*1.5,H*1.5),b=canvas.getContext('2d');b.scale(1.5,1.5)
        harbor(b,sky);sea(b,0,sky,false)
        baseMap.set(sky,canvas)
    }
    return baseMap.get(sky)
 }
 function dust(){
   if(!grain){
     const n=384,r=rnd(1812)
     grain=make(n,n)
     let g=grain.getContext('2d'),im=g.createImageData(n,n)
     for(let i=0;i<im.data.length;i+=4){
        let light=r()>.51,bright=r()
        im.data.set(light?[255,247,205,bright*42]:[31,25,16,bright*34],i)
     }
     g.putImageData(im,0,0)
     for(let i=0;i<380;i++){
        let x=r()*n,y=r()*n
        g.fillStyle=i%3?'#fffcce39':'#0f203127';g.fillRect(x,y,r()*4+1,r()*1+.9)
     }
   }
   return grain
 }
 function cutout(c,p,t,shadow=true){
    c.save()
    c.translate(p.x,p.y);c.rotate(p.r*d);c.scale(p.s/100,p.s/100)
    if(shadow){
      let [x,y,w,h]=bb[p.kind],key=p.kind,scale=2
      if(!tileMap.has(key))tileMap.set(key,make(w*scale,h*scale))
      let v=tileMap.get(key),g=v.getContext('2d')
      g.setTransform(scale,0,0,scale,-x*scale,-y*scale);g.clearRect(x,y,w,h)
      piece(g,key,t)
      const u=c.getTransform().a,z=c.getTransform().b,k=Math.sqrt(u*u+z*z)
      c.shadowOffsetX=4*k;c.shadowOffsetY=6*k;c.shadowColor='#1124354d';c.shadowBlur=2*k
      c.drawImage(v,x,y,w,h)
    }else piece(c,p.kind,t)
    c.restore()
 }
 function spray(c,p,amount){
   let {path,star,line,save,oval,clip,hatch}=tool(c)
   if(amount<.01)return
   save(p.x,p.y,p.r,p.s/100,p.s/100,()=>{
     let r=rnd(p.kind+34)
     let x=[-55,-24,-52][p.kind],y=[-75,-82,-58][p.kind]
     if(p.kind===0){
       save(x,y,0,1,amount,()=>{
          path('M-9 3 Q-3 -126 -52 -149 Q0 -126 13 -148 Q3 -50 12 3Z',paper,teal,3)
          path('M-4 1 Q-9 -127 -26 -128 M5 -10 L0 -90',null,teal,3)
          for(let side of [-1,1])save(0,0,0,side,1,()=>{
            for(let j=0;j<4;j++){
               let a=33+26*j,b=-94-18*j
               path('M 2 -6 Q '+(a/2)+' '+(b-60)+' '+a+' '+(b+59),null,paper,6-j)
            }
            for(let j=0;j<30;j++)oval(27+r()*124,-12-r()*142,1+r()*4,3+r()*6,j%4?paper:blue,null,0,.2+r()*.4)
          })
       })
     }else{
        let a=amount*98
        line(x,y,x,y-a,ink,17);line(x,y,x,y-a,gold,11)
        for(let j=0;j<a;j+=13)line(x-5,y-j,x+5,y-j-3,ink,3)
        line(x-34,y-a,x+34,y-a,ink,11);line(x-29,y-a-2,x+29,y-a-2,peach,5)
     }
   })
 }
 function postcard(canvas,stage,t=0,opt={}){
    let c=canvas.getContext('2d')
    c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
    let scene=opt.sun??stage.sun
    c.drawImage(bed(scene),0,0,W,H)
    let poses=[]
    for(let p of stage.parts){
       let f=opt.time?opt.time(p):t,z=S.pose(p,f)
       if(opt.pose)z=opt.pose(z,p,f)
       if(!z)continue
       poses.push(z)
       if(p.kind<=2&&p.dx!==-72)spray(c,z,Math.min(1,f*2))
       cutout(c,z,f)
    }
    sea(c,t,scene,true)
    if(opt.fx)opt.fx(c)
    c.fillStyle=c.createPattern(dust(),'repeat');c.fillRect(0,0,W,H)
    return poses
 }
 function icon(canvas,k){
   let c=canvas.getContext('2d'),[x,y,w,h]=bb[k]
   c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height)
   let a=.89*Math.min(canvas.width/w,canvas.height/h)
   c.translate(canvas.width/2,canvas.height/2);c.scale(a,a);c.translate(-x-w/2,-y-h/2)
   piece(c,k,.08)
 }
 return {W,H,sky,tool,dust,postcard,bed,piece,sea,icon,cutout,spray,bb,rnd}
})()
