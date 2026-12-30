const Rehearsal=(()=>{
 const Art=GlassPrint,C=CueBook,W=1440,H=822
 const backs=new Map()
 function palm(c,x,y,s,side,kind,ax,ay,bend){
    const {save,at,box,path,ln,hatch,el,poly}=Art.draw(c)
    let cloth={D:'#394f52',Y:'#39496a',G:'#366168',P:'#aa6e38'}[kind],dark={D:'#26373d',Y:'#252e43',G:'#254344',P:'#733c29'}[kind]
    let wx=x-side*87*s,wy=y-10*s,dx=wx-ax,dy=wy-ay
    let elbowY=667+(s-1)*50
    const inFront=Math.min(310*s,Math.max(96*s,Math.abs(dx)*.64+68*s))
    let ex=wx-side*inFront,ey=elbowY+Math.min(20,Math.max(0,v01(Math.abs(dx)-180)*12))
    function v01(t){return Math.max(0,Math.min(1,t/220))}
    ex=ax+Math.min(205*s,Math.max(-114*s,(ex-ax)*side))*side
    el((ex+wx)*.5,Math.max(ey,wy)+40*s,Math.abs(ex-wx)*.5+63*s,16*s,'#22181c7d')
    function bone(u,v,h,j,r,w,upper){
      let a=Math.atan2(j-v,h-u),length=Math.hypot(j-v,h-u)
      at(u,v,a*180/Math.PI,1,()=>{
         let q='M0 '+(-r)+' Q'+length*.56+' '+(-r-4)+' '+length+' '+(-w)+' Q'+(length+2*w)+' 0 '+length+' '+w+' L0 '+r+' Q'+(-r*1.6)+' 0 0 '+(-r)
         path(q,cloth,'#222c30',3)
         poly([3,r*.88,length,w*.95,length*.76,w*.25,length*.5,w*.6,length*.32,2],dark)
         path('M0 '+(-r+3)+' Q'+length*.5+' '+(-r+1)+' '+length*.82+' '+(-w-2),null,'#da97589c',3)
         ln(length*.5,0,length*.77,-w*.46,dark,3)
         ln(length*.42,0,length*.78,-w*.32,dark,2)
      })
    }
    bone(ax,ay,ex,ey,50*s,44*s,true)
    bone(ex,ey,wx,wy,46*s,27*s,false)
    save(x,y,0,s*side,s,()=>{
      el(-36,21,70,13,'#22181c5e')
      path('M-90 -31 L-84 23 -111 25 -115 -34Z',cloth,'#17252a',3.2)
      path('M-92 -25L-51 -37Q-23 -40 -9 -27L6 -15Q14 -5 9 -2L22 8Q29 14 20 19L12 17Q18 25 8 26L0 24Q4 33 -6 31L-28 16Q-30 23 -27 31Q-35 45 -50 25 L-68 18 -85 20Z','#e2a070','#522f2b',3)
      path('M-76 -23 Q-42 -44 -16 -25 L1 -11 -30 -20 -61 -13Z','#ffbf81')
      path('M-63 9 L-47 17 -33 31 -43 6Z M-22 17L-45 -1 -22 4 4 24Z M-66 18L-85 20 -85 4Z','#ad6045')
      path('M12 17L-17 -6M0 24L-22 5M9 -2L-8 -15',null,'#813e32',2.2)
      for(let i=0;i<4;i++)ln(-82+i*5,12,-78+i*5,4,'#a5583d',1.6)
    })
 }
 function backdrop(scene){
   if(!backs.has(scene)){
     let b=Art.board(W,H),c=b.getContext('2d')
     Art.workshop(c,{night:true,lit:true,sign:false})
     let {box,grad}=Art.draw(c)
     box(0,0,W,H,grad(0,0,0,H,'#0e1f2b24','#11222f92'))
     backs.set(scene,b)
   }
   return backs.get(scene)
 }
 function frame(canvas,pose,silent=false){
    let c=canvas.getContext('2d')
    c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
    const {el,at,ln,box,poly,grad,lum,save,text}=Art.draw(c)
    const {scene,b,x,ms,line,waiting,progress}=pose
    c.drawImage(backdrop(scene),0,0)
    const actors=scene?[['G',411,270,1.37,1],['P',1059,294,1.31,-1]]:[['D',283,233,1.14,1],['Y',1171,303,1.08,-1],['G',717,276,1.18,1]]
    const target=actors.find(a=>a[0]===b.who)[1]
    for(let [who,u,v,k,dir] of actors){
       let act=who===b.who,eyes=act?[0,-1,1,0][b.eye]:Math.sign(target-u),flip=who==='D'||who==='P'
       let blink=act&&b.eye===3?.9:silent?0:Math.max(0,1-Math.abs(((ms+u*10)%4050)-2100)/90)
       let talk=!silent&&act&&line&&ms+180<b.end&&(ms-b.start)%285<145
       let tilt=act?(b.eye===3?6:b.eye===0?0:-dir*3):dir*2
       let breath=silent?0:1.7*Math.sin(ms*.002+u)
       Art.worker(c,who,u,v+breath,k,{look:eyes*(flip?-1:1),smile:act?[.16,.85,0,-.55][b.feel]:.16,tilt:tilt+(talk?1:0),flip,talk,worry:act&&b.feel===2,blink})
    }
    box(0,658,W,H-658,grad(0,658,0,H,'#b27642','#7a462e','#673927'),'#352b26',6)
    ln(0,664,W,664,'#e39b53',4)
    let m=73,r=()=>{m=m*48271%2147483647;return m/2147483647}
    for(let i=0;i<173;i++){
       let x=r()*W,y=665+r()*158
       ln(x,y,x+r()*133,y+r()*5,'#4d2c2886',1+r()*2.6)
    }
    at(scene?1202:210,725,scene?6:-8,1,()=>{
       box(-145,-41,312,102,'#371d1eae')
       box(-145,-49,307,99,'#e4c289','#3f2921',3)
       text('一寸照相馆',6,-10,36,'#773125','center')
       ln(-106,18,110,18,'#8c3927',2)
    })
    let hands=scene?[['G',327,730,1,223,575,1],['P',1183,726,-1,1246,581,-1]]:[['D',312,723,1,118,509,1],['G',582,736,1,527,562,1],['Y',1220,737,-1,1313,562,-1]]
    for(let [who,u,v,side,ax,ay,bend] of hands){
       let edge=scene?b.hand===2&&who==='G'||b.hand===1&&who==='P':who==='Y'&&b.hand===1
       let to=x-(who==='G'?1:-1)*146
       let f=edge&&b.old!==b.hand?Math.min(1,progress*12,(1-progress)*1.67):0
       palm(c,u+(to-u)*f,v-34*f,scene?1.1:1.02,side,who,ax,ay,bend)
    }
    el(x,749,154,34,'#201820a8')
    Art.reflex(c,x,673,1.03)
    lum(140,195,559,'#dda24d',.14)
    Art.finish(c,W,H)
 }
 return {palm,frame}
})()
