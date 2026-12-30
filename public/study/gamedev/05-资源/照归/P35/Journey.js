const Journey=(()=>{
 const H=ReturnLight,R=LightRun,K=Kite,{ease,add,project}=K
 const swings=(b,k,f)=>{
    let a=[],{c,s}=b,z=H.flip(c,s,k),r=H.cast(c,z)
    for(let i=0;i<c.nodes.length;i++){
       let x=H.bit(s,i)*2-1,y=H.bit(z,i)*2-1
       a.push((x+(y-x)*ease(f,0,1))*Math.PI/4)
    }
    let next={...b,s:z,r},mask=0
    for(let i of r.hits){
       mask|=1<<i
       if(H.group(c,i)===k)break
    }
    return {angles:a,turn:k,rayMask:mask,power:0,score:b.score-Number(b.bonus)}
 }
 function exit(p){
    return {out:ease(p,.05,1),sink:ease(p,0,.168),sail:ease(p,.17,.858)}
 }
 const cuts=[
   {start:0,at:[5.267],depart:7,span:3.5},
   {start:10.5,at:[12.97,14.24,15.74],depart:17.26,span:3.24},
   {start:20.5,at:[23.64,24.83,26.14,27.29,28.51,29.86],depart:32,span:4.1}
 ]
 const solved=H.bays.map(c=>H.table(c).plus.path),duration=39
 function shot(t){
    let i=t<cuts[1].start?0:t<cuts[2].start?1:2
    let {start,at,depart,span}=cuts[i],v=H.blank()
    v.pages=solved.slice(0,i).concat([[]])
    let selected=-1,swing=null
    let open=ease(t,start+(i?.01:2.621),start+(i?1.336:4.36)),opt={open,...exit((t-depart)/span)}
    for(let [j,k] of solved[i].entries()){
       let since=t-at[j]
       if(since>=0){
          if(since<.32)swing=swings(H.summary(v),k,since/.32)
          v=H.act(v,k)
       }
       if(since>=-.51&&since<.48)selected=k
    }
    let fade=i!==0?1-ease(t,start,start+.4):1-ease(t,0,.34)
    fade+=ease(t,i===2?37.839:depart+span-.396,i===2?duration:depart+span)
    let b=H.summary(v)
    return {b,t,fade,selected,opt:{...opt,...swing}}
 }
 function seal(c,x,y,size,letters='归渡'){
    c.save();c.translate(x,y);c.rotate(-.04)
    c.fillStyle='#b03920';c.fillRect(-size*.509,-size*1.01,size*1.018,size*2.02)
    c.strokeStyle='#ffcd86';c.lineWidth=1.2;c.strokeRect(-size*.42,-size*.92,.84*size,1.84*size)
    c.font='bold '+size*.739+'px KaiTi,serif'
    c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffe5bf'
    c.fillText(letters[0],0,-size*.4);c.fillText(letters[1],0,size*.4);c.restore()
 }
 function mark(c,p,r,co='#fff1bc',k=1){
    c.save()
    c.lineWidth=3.112*k;c.strokeStyle=co
    c.shadowColor='#09212d';c.shadowBlur=4*k
    for(let j=0;j<4;j++){
       c.beginPath();c.arc(p[0],p[1],r,j*Math.PI*.5+.262,j*Math.PI*.5+1.308);c.stroke()
    }
    c.restore()
 }
 function matte(c,x,y,u,v,f=.69){
    let g=c.createLinearGradient(x,y,u,v)
    g.addColorStop(0,'rgba(6,23,28,'+f+')');g.addColorStop(1,'rgba(7,23,28,0)')
    c.fillStyle=g;c.fillRect(Math.min(x,u),Math.min(y,v),Math.abs(u-x)||1280,Math.abs(v-y)||720)
 }
 function overlay(c,shot,g){
    let {b,t,fade,selected,opt}=shot
    c.save()
    c.scale(c.canvas.width/1280,c.canvas.height/720)
    if(t<2.88){
       c.save();c.globalAlpha=1-ease(t,2.3,2.88)
       matte(c,1280,0,694,0,.821)
       c.textAlign='left';c.fillStyle='#ffebaf'
       c.font='600 129px KaiTi,serif';c.fillText('照归',878,340)
       seal(c,1153,293,33,'三湾')
       c.font='24px SimSun,serif';c.fillText('借 一 盏 灯 ， 护 一 程 船',888,438);c.restore()
    }
    if(opt.open===1&&opt.out<.01){
       let n=['一　苇口','二　双汊','三　回澜'][b.index]
       let line=b.r.reach?'船灯照过了红羽镜。':['拨镜，让灯光转弯。','铜杆两头的镜子一同转。','这次，光从背面回来。'][b.index]
       matte(c,0,0,0,99);matte(c,0,720,0,602)
       c.fillStyle='#fff0c3';c.font='600 27px SimSun,serif';c.fillText(n,34,52)
       c.font='25px KaiTi,serif';c.textAlign='center';c.fillText(line,640,681)
       if(selected>=0)for(let i of H.pivot(b.c,selected)){
         let [x,y,d]=project(g.C,add(H.point(b.c,i),[0,1,0]),16/9)
         mark(c,[x*1280,y*720],.96*g.C.q*360/d,'#ffdf8c')
       }
    }
    if(t>35.66){
       c.save();c.globalAlpha=ease(t,35.66,36.38);matte(c,0,0,576,0,.83)
       c.fillStyle='#ffdfa1';c.font='600 67px KaiTi,serif';c.fillText('三鹭同归',114,346)
       c.font='23px SimSun,serif';c.fillText('三湾灯火，十次拨镜。',126,418);c.restore()
    }
    if(fade>0){c.fillStyle='rgba(11,27,32,'+fade+')';c.fillRect(0,0,1280,720)}
    c.restore()
 }
 return {swings,exit,cuts,solved,duration,shot,seal,mark,matte,overlay}
})()
