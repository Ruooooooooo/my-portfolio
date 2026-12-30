// 绘制和搜索互不调用。底画只在航图改变时更新。
function Woodblock(){
 const W=1600,H=800,PI=Math.PI
 let r=1234
 function rand(){r=(Math.imul(r,1664525)+1013904223)>>>0;return r/4294967296}
 const sheet=()=>{let c=document.createElement('canvas');c.width=W;c.height=H;return c}
 const center=k=>[(k%16)*100+50,(k>>4)*100+50]
 function dot(c,x,y,rx,ry,ink,a=0){
   c.beginPath();c.ellipse(x,y,rx,ry,a,0,2*PI);c.fillStyle=ink;c.fill()
 }
 function line(c,d,ink,w=1){
   c.strokeStyle=ink;c.lineWidth=w;c.stroke(new Path2D(d))
 }
 function wash(c,d,ink){c.fillStyle=ink;c.fill(new Path2D(d))}
 function glow(c,x,y,s,a,b){
   let g=c.createRadialGradient(x,y,0,x,y,s)
   g.addColorStop(0,a);g.addColorStop(1,b)
   c.fillStyle=g;c.fillRect(x-s,y-s,s*2,s*2)
 }
 function ring(c,x,y,s,ink,w=1){
   c.strokeStyle=ink;c.lineWidth=w;c.beginPath();c.arc(x,y,s,0,PI*2);c.stroke()
 }
 function pin(c,d,x,y,s=1){
   c.save();c.translate(x,y);c.scale(s,s);d(c);c.restore()
 }
 function watermask(t){
    let shape=new Path2D()
    let wet=(x,y)=>x>=0&&y>=0&&x<16&&y<8?t.cost[y*16+x]!==0:false
    for(let y=0;y<8;y++)for(let x=0;x<16;x++)if(wet(x,y)){
       let l=x*100,t=y*100,r=l+100,b=t+100
       let w=wet(x-1,y),e=wet(x+1,y),n=wet(x,y-1),s=wet(x,y+1)
       shape.roundRect(l-(w?1:0),t-(n?1:0),100+(w?1:0)+(e?1:0),100+(n?1:0)+(s?1:0),
        [!w&&!n?44:0,!n&&!e?44:0,!s&&!e?44:0,!s&&!w?44:0])
    }
    for(let y=0;y<8;y++)for(let x=0;x<16;x++)if(!wet(x,y)){
      for(let dx of [-1,1])for(let dy of [-1,1])if(wet(x+dx,y)&&wet(x,y+dy)&&wet(x+dx,y+dy)){
        let px=x*100+(dx>0?100:0),py=y*100+(dy>0?100:0)
        let f=dx*dy===1
        shape.moveTo(px+dx,py+dy)
        if(f){
          shape.lineTo(px-36*dx,py+dy)
          shape.quadraticCurveTo(px+dx,py+dy,px+dx,py-36*dy)
        }else{
          shape.lineTo(px+dx,py-36*dy)
          shape.quadraticCurveTo(px+dx,py+dy,px-36*dx,py+dy)
        }
        shape.closePath()
      }
    }
    return shape
 }
 function stem(c,x,y,s,m){
   c.save();c.translate(x,y);c.scale(s*m,Math.min(s,(y-8)/120))
   const base='#668f90',main='#153b53'
   let d='M0 0 Q-8 -13 -6 -26 Q-6 -37 -17 -41 Q-28 -49 -16 -61 Q-8 -68 -11 -82 Q-10 -92 -2 -98 Q-10 -84 -6 -79 Q2 -68 -11 -55 Q-15 -51 -1 -44 Q8 -41 6 -24 Q8 -4 16 0Z'
   wash(c,d,base);line(c,d,'#a9b797',1)
   line(c,'M7 0 Q-1 -15 2 -25 Q4 -38 -7 -42 Q-25 -53 -9 -62 Q-3 -65 -7 -80',main,2)
   for(let [x,y,X,Y] of [[0,-19,43,-56],[-3,-30,-44,-45],[-12,-53,-41,-70],[-7,-65,18,-84],[4,-20,22,-39],[-9,-81,-16,-95],[-44,-45,-63,-43]]){
     for(let [i,w] of [[base,3],[main,1]]){
       line(c,'M'+x+' '+y+'Q'+(x+X*.52)+' '+(y-3)+' '+X+' '+Y,i,w)
     }
   }
   for(let [x,y,a] of [[-48,-48,25],[35,-58,25],[-36,-75,20],[15,-88,24],[-6,-103,19],[4,-110,10]]){
     dot(c,x,y,a*1.24,a*.53,main)
     for(let q=0;q<35;q++){
       let dx=(rand()-.5)*a*2,dy=(-Math.sqrt(a*a-dx*dx)*.32+rand()*9)
       dot(c,x+dx,y+dy,rand()*7+2,2+rand()*5,'#25606a',-.16)
     }
     for(let q=0;q<62;q++){
       let dx=(rand()-.5)*a*2,dy=(-Math.sqrt(a*a-dx*dx)*.36+rand()*8)-3
       dot(c,x+dx,y+dy,rand()*5+1.5,.75+rand()*1.35,rand()>.27?'#62938a':'#a9bc95',rand()-.8)
     }
   }
   c.restore()
 }
 function ridge(c,k,large=false){
   let [x,y]=center(k)
   c.save();c.translate(x,y+33)
   let s=large?1:.47+rand()*.32
   c.scale(s,s)
   for(let i=-1;i<=1;i++) {
     c.save();c.translate(25*i,rand()*9);c.scale(1,.6+rand()*.6)
     const d='M-36 2 C-27 -16 -13 -32 -9 -49 Q0 -69 16 -31 L35 1Z'
     wash(c,d,'#16354e');line(c,d,'#416177',1.35)
     for(let j=0;j<5;j++)line(c,'M'+(-27+j*6)+' -2 Q'+(-6+j*3)+' -23 '+(-3+j)+' '+(-53+j*3),'#254966',1.5)
     wash(c,'M-14 -36L-8 -50Q-1 -60 4 -51L12 -36L-1 -45L-9 -39L-8 -45Z','#688893');c.restore()
   }
   c.restore()
 }
 function herons(c,x,y,s=1){
   c.save();c.translate(x,y);c.scale(s,s)
   wash(c,'M-33 -19Q-10 -15 0 -1Q6 -8 25 -10Q7 -4 1 5Q-16 -10 -33 -19Z','#bcd9cc')
   line(c,'M-10 6L0 2L6 2L10 -1L16 -1','#e8e5bf',1.6)
   c.restore()
 }
 function terrain(t){
   r=230137
   const paper=sheet(),c=paper.getContext('2d'),mask=watermask(t)
   c.fillStyle='#0c1e34';c.fillRect(0,0,W,H)
   // Distant islands are printed underneath the water shape.
   for(let k=0;k<128;k++)if(!t.cost[k]){
      const [x,y]=center(k)
      let side=1
      while((k%16)+side<16&&!t.cost[k+side])side++
      let open=(k<16||!t.cost[k-16])
      if(side>=2&&open&&rand()<.4)ridge(c,k,true)
      if(rand()<.32)ridge(c,k)
      if(side>=2&&open&&rand()<.49){let sz=rand()*.47+.67,dir=rand()>.5?1:-1; if(![8,51,74].includes(k))stem(c,x+15,y+42,sz,dir)}
      for(let j=0;j<24;j++){
        let h=rand()*64-27
        dot(c,x+rand()*100-50,y+h,rand()*21,rand()*1.4,'#426f8438')
      }
      if(side>1&&rand()<.32){
        let a=rand()*50;herons(c,x+a,y-5,.55);herons(c,x+a+29,y+3,.39)
      }
   }
   // Repeated strokes on the union of wet tiles make one continuous bank.
   for(let [w,ink] of [[33,'#0b1e31'],[29,'#37516a'],[26,'#102639'],[17,'#42627a'],[14,'#102639'],[6,'#9cb3a1']]){
      c.lineWidth=w;c.strokeStyle=ink;c.stroke(mask)
   }
   c.save();c.clip(mask)
   let bg=c.createLinearGradient(0,0,W,H)
   bg.addColorStop(0,'#27485d');bg.addColorStop(.36,'#31708a');bg.addColorStop(.72,'#21546b');bg.addColorStop(1,'#224359')
   c.fillStyle=bg;c.fillRect(0,0,W,H)
   for(let i=0;i<60;i++){
      let x=rand()*W,y=rand()*H
      glow(c,x,y,rand()*168+88,rand()>.52?'#6bc3b927':'#06193755','#123e5100')
   }
   let [px,py]=center(t.end)
   glow(c,px,py,307,'#f6e6a299','#abc59800')
   for(let i=0;i<6500;i++){
     let x=rand()*W,y=rand()*H,d=rand()**2*25+1
     dot(c,x,y,d,rand()*1.8+.38,rand()>.43?'#b5d7cd20':'#11294436')
   }
   for(let k=0;k<128;k++)if(t.cost[k]){
      const [x,y]=center(k)
      for(let j=0;j<5;j++){
        let xx=x+rand()*96-48,yy=y+rand()*92-46
        let d='M'+xx+' '+yy+'q4 -4 9 0q-7 -2 -9 0'
        line(c,d,'#b6dfda58',1.25)
      }
      if(rand()<.21){
        c.save();c.translate(x+(rand()>.5?31:-30),y+(rand()>.5?31:-30));c.scale(1,.35)
        for(let i of [10,14,20,28])ring(c,0,0,i,'#94d8d680',1.6)
        c.restore()
      }
   }
   for(let j=0;j<115;j++){
      const f=rand(),u=(rand()-.5)*(56+f*135)
      dot(c,px+u,py+f*223,rand()*13+2,rand()*2+.4,'#fce7ae65')
   }
   c.restore()
   for(let j=0;j<31000;j++){
      c.fillStyle=rand()<.5?'#fff3d510':'#0002121c'
      c.fillRect(rand()*W,rand()*H,rand()*2.1+.3,rand()*2+.6)
   }
   return paper
 }
 function boat(c){
    c.save();c.translate(0,6)
    glow(c,-21,-5,95,'#ffe49677','#ffc75300')
    dot(c,-1,12,44,11,'#09243baa')
    for(let i=0;i<6;i++)dot(c,Math.sin(34*i)*11,17+i*3,Math.cos(32*i)*10+15,1.2,i%2?'#e29652':'#b6ddcd')
    wash(c,'M-40 -2 L-23 1L18 1Q34 0 46 -10Q36 9 25 11L-22 11Q-34 9 -40 -2','#061d2b')
    line(c,'M-41 -3Q20 9 46 -10M-31 6Q19 16 36 5','#f4ddae',2.5)
    line(c,'M-11 -48L-11 6M-11 -1L-34 14','#ffdf95',2.5)
    wash(c,'M-10 -46Q28 -28 26 -9Q9 -4 -4 -6Q1 -20 -10 -46','#ffeeb9')
    wash(c,'M-10 -46Q-11 -19 -18 -9L-7 -8Q-1 -18 -10 -46','#ed8d44')
    line(c,'M-1 -39Q13 -18 10 -6M-24 4L-24 -18','#eaa466',1.75)
    glow(c,-24,-12,18,'#ffcb5fee','#ff9f2200');dot(c,-24,-12,5,7,'#ff6c41');dot(c,-24,-12,3.3,4.8,'#fff0a3')
    c.restore()
 }
 function dock(c){
    glow(c,0,-4,113,'#ffe9a988','#fff2c100')
    dot(c,0,-10,36,36,'#ffeeae')
    ring(c,0,-10,39,'#fbeeac99',1.5)
    wash(c,'M-41 16L-29 10L-17 10L-16 -6L-23 -6L-9 -11L-3 -17L0 -24L3 -17L9 -11L24 -6L16 -6L16 11L30 10L42 15L15 19L-12 18Z','#193446')
    wash(c,'M-10 11L-10 -5L-5 -5L-5 11ZM-3 -5L4 -5L4 11L-3 11ZM6 -5L10 -5L10 11L6 11Z','#ffc360')
    line(c,'M-32 -11Q0 5 32 -11M-27 11L-17 11M18 11L34 11M0 -24L0 -30','#112739',2.7)
    for(let i=0;i<6;i++)dot(c,Math.sin(i*12)*8,22+i*3,(5-i)*4+4,1.2,'#fff4b990')
 }
 function weeds(c){
    glow(c,0,0,50,'#f0b2758e','#fd844b00')
    for(let i=0;i<8;i++){
      c.save();c.rotate(i*PI/4)
      wash(c,'M0 15Q-17 18 -7 34L0 42L6 34Q17 22 0 15','#ed8b6f')
      line(c,'M0 15Q-17 18 -7 34L0 42L6 34Q17 22 0 15','#ffdda2',1.3)
      c.restore()
    }
    dot(c,0,0,22,22,'#822f26')
    ring(c,0,0,21,'#ffc887',2)
    c.fillStyle='#fff6cf';c.font='bold 32px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText('6',0,1)
 }
 function trail(c,path,ghost){
   if(!path.length)return
   c.save()
   let p=new Path2D();p.moveTo(...center(path[0]))
   for(let k of path.slice(1))p.lineTo(...center(k))
   c.lineJoin='round';c.lineCap='round'
   if(ghost){c.setLineDash([6,15]);c.strokeStyle='#cceaea9c';c.lineWidth=4.5;c.stroke(p)}
   else{
     c.lineWidth=14;c.strokeStyle='#1c344570';c.stroke(p)
     c.lineWidth=9;c.strokeStyle='#eab35295';c.stroke(p)
     c.lineWidth=5;c.strokeStyle='#ffedb7';c.stroke(p)
     for(let k of path){
       let [x,y]=center(k);glow(c,x,y,27,'#ffca557a','#ffb63200')
       dot(c,x,y,9,9,'#ffb14b');dot(c,x,y,6,6,'#fff7d8')
     }
   }
   c.restore()
 }
 function hull(c,x,y){c.strokeStyle='#fff2bb';c.lineWidth=3.5;c.strokeRect(x-45,y-45,90,90)}
 function draw(c,t,base,frame,path,ghost,opts){
    c.drawImage(base,0,0)
    c.textAlign='center';c.textBaseline='middle'
    let grid=opts.edit||opts.labels,flow=opts.flow
    if(grid){
       c.lineWidth=1.5;c.strokeStyle='#e6fcff42'
       for(let i=1;i<16;i++)c.strokeRect(i*100,0,0,H)
       for(let i=1;i<8;i++)c.strokeRect(0,i*100,W,0)
    }
    if(opts.search){
       for(let u of frame.visits){
          let [x,y]=center(u)
          dot(c,x,y,33,33,'#071a338f')
       }
       for(let v of frame.work)if(v.g===frame.g[v.k]){
          let [x,y]=center(v.k)
          ring(c,x,y,29,'#ffba7b',3.3)
       }
    }
    if(flow){
       for(let k=0;k<128;k++)if(frame.parent[k]>=0&&k!==t.start&&!path.includes(k)){
          let [x,y]=center(k),[ax,ay]=center(frame.parent[k])
          c.save();c.translate(x,y-(t.cost[k]===6?33:0));c.rotate(Math.atan2(ay-y,ax-x));if(t.cost[k]===6)c.scale(.66,.66)
          line(c,'M-17 0L16 0M2 -13L16 0L2 13','#c5efea',4.2);c.restore()
       }
    }
    if(ghost)trail(c,ghost,true)
    trail(c,path,false)
    for(let k=0;k<128;k++)if(t.cost[k]===6){
       let [x,y]=center(k)
       if(k===t.start||k===t.end)pin(c,weeds,x+31,y+24,.49)
       else pin(c,weeds,x,y+(flow?6:0),flow?.68:1)
    }
    pin(c,dock,...center(t.end))
    if(t.start!==t.end)pin(c,boat,...center(t.start))
    else {let [x,y]=center(t.start);pin(c,boat,x-20,y+23,.65)}
    if(opts.labels||opts.search||opts.flow){
       c.font='bold 26px Consolas,monospace'
       for(let k=0;k<128;k++)if(t.cost[k]){
          let [x,y]=center(k),v=frame.g[k]
          if(opts.labels||Number.isFinite(v)){
             let label=opts.labels?k:v
             let a=x-20,b=y+31
             c.lineWidth=5;c.strokeStyle='#15354c';c.strokeText(label,a,b)
             c.fillStyle=opts.labels?'#e4f6ee':'#ffedb5';c.fillText(label,a,b)
          }
       }
    }
    if(opts.hot>=0)hull(c,...center(opts.hot))
    if(opts.search&&frame.item){
       let [x,y]=center(frame.item.k)
       ring(c,x,y,45,frame.skip?'#ff906c':'#fffad6',4.5)
    }
 }
 return {terrain,draw,center}
}
if(typeof module!=='undefined')module.exports=Woodblock
