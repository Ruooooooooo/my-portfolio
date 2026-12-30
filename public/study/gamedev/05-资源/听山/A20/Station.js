/* Listening Post — all shapes and colors are original geometry for this exercise.
   World convention x right, y up, z along the lake. One unit is one metre. */
(function(root){
'use strict'
function build(){
 let seed=192091
 const rand=()=>{seed=Math.imul(1664525,seed)+1013904223>>>0;return seed/4294967296}
 const mix=(lo,hi,t)=>lo+(hi-lo)*t
 const range=(lo,hi)=>mix(lo,hi,rand())
 const choose=list=>list[Math.floor(rand()*list.length)]
 const pi=Math.PI,tau=pi*2,cos=Math.cos,sin=Math.sin
 const plus=(a,b)=>a.map((v,j)=>v+b[j])
 const scale=(a,k)=>a.map(v=>v*k)
 const sub=(a,b)=>a.map((v,j)=>v-b[j])
 const dot=(a,b)=>a.reduce((x,y,i)=>x+y*b[i],0)
 const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
 const norm=a=>scale(a,1/Math.max(1e-8,Math.hypot(...a)))
 const convert=n=>n<=.04045?n/12.92:Math.pow((n+.055)/1.055,2.4)
 const pal={}
 function color(lit){if(typeof lit!=='string')return lit;return pal[lit]||(pal[lit]=lit.match(/../g).map(t=>convert(parseInt(t,16)/255)))}
 let verts=[],pieces={}
 const up=[0,1,0],east=[1,0,0],sun=norm([-.68,.41,.52])
 const label=name=>{pieces[name]=verts.length/18}
 function tri(a,b,d,clr){const [r,g,b0]=color(clr);verts.push(...a,r,g,b0,...b,r,g,b0,...d,r,g,b0)}
 function quad(a,b,k,d,clr){tri(a,b,k,clr);tri(a,k,d,clr)}
 function box(x,y,z,w,h,l,clr,shade=.68){
   let tone=color(clr),xs=scale(east,w/2),zs=[0,0,l/2]
   let feet=[sub(sub([x,y,z],xs),zs),sub(plus([x,y,z],xs),zs),plus(plus([x,y,z],xs),zs),plus(sub([x,y,z],xs),zs)]
   let head=feet.map(p=>plus(p,[0,h,0]))
   for(let i=0;i<4;i++){
      let j=(i+1)%4
      quad(feet[i],feet[j],head[j],head[i],scale(tone,[shade,.47,.73,1.06][i]))
   }
   quad(...head,scale(tone,1.2))
   if(y>1.5)quad(...feet,scale(tone,.31))
 }
 function wire(a,b,r,clr,detail=4,second=r,spin=0){
   let n=norm(sub(b,a)),u=norm(cross(Math.abs(n[1])>.94?east:up,n)),v=cross(n,u),last0,last1
   for(let i=0;i<=detail;i++){
     let ang=i*tau/detail+spin,dir=plus(scale(u,cos(ang)),scale(v,sin(ang)))
     let p=plus(a,scale(dir,r)),q=plus(b,scale(dir,second))
     if(i>0){
       let k=.68+.42*dot(sun,dir)
       if(second>0)quad(last0,last1,q,p,scale(color(clr),k))
       else tri(last0,b,p,scale(color(clr),k))
     }
     last0=p;last1=q
   }
 }
 function cable(a,b,sag,r,tone){
   let last=a
   for(let i=1;i<=14;i++){
     let t=i/14,p=plus(scale(a,1-t),scale(b,t))
     p[1]-=sag*4*t*(1-t)
     wire(last,p,r,tone,3);last=p
   }
 }
 function pine(x,y,z,h,tone,d=1){
   let p=[x,y,z],high=[x+range(-.033,.033)*h,y+h,z]
   wire(p,high,h*.021,'27343a',3,.001)
   const count=d===0?2:d===1?4:7
   for(let j=0;j<count;j++){
     let f=j/count,base=.17+.68*f,w=(1-.74*f)*h*range(.13,.218)
     let pos=plus(p,scale(sub(high,p),base)),peak=plus(p,scale(sub(high,p),Math.min(1,base+(count===2?.59:count===4?.335:.245))))
     let sides=d===0?4:d===1?6:11
     let tint=scale(color(tone),range(.77,1.15)*(.84+.49*f))
     let rot=j*2.22+x
     let pts=Array.from({length:sides},(_,k)=>{
        let angle=tau*k/sides+rot,radius=w*range(.72,1.2)
        return plus(pos,[cos(angle)*radius,h*range(-.08,.036),sin(angle)*radius])
     })
     for(let k=0;k<sides;k++){
        let q=pts[k],r=pts[(k+1)%sides],s=cos(rot+(k+.5)*tau/sides+2.65)
        let col=scale(tint,.68+.5*Math.max(0,s))
        tri(q,r,peak,col)
        if(d===2){
          let tip=plus(q,[.29*(q[0]-x),-.071*h,.29*(q[2]-z)])
          tri(tip,r,plus(scale(peak,.35),scale(q,.65)),scale(col,.84))
        }
     }
   }
 }
 function grit(i,j){
   let q=sin(i*14.6527+j*77.9253)*6165.2413
   return q-Math.floor(q)
 }
 function soft(x,k){
   let u=Math.floor(x),s=x-u
   return mix(grit(u,k),grit(u+1,k),s*s*(3-2*s))-.5
 }
 function ridge(z0,mean,amp,key,clr,snow){
   let prev
   let base=color(clr)
   for(let i=-163;i<=163;i++){
     let x=z0*1.65*i/163,y=mean+amp*(soft(i*.021,key)+.62*soft(.09*i,key)+.21*soft(i*.31,key)+.053*soft(i*1.8,key))
     let tip=[x,y,z0*(1+soft(i*.035,key+11)*.1)]
     let foot=[x*.87,-2,z0*.89]
     let track=[x*.98,y*(.70+.22*grit(i,key)),z0*.938]
     if(prev){
        let k=y>prev.tip[1]?1.19:.80
        quad(prev.foot,prev.track,track,foot,scale(base,mix(.66,1,grit(i,key))))
        quad(prev.track,prev.tip,tip,track,snow&&y>mean*1.12&&grit(i,key)<.84?scale(color('fff1cf'),k):scale(base,k))
     }
     prev={tip,track,foot}
   }
 }
 label('peaks')
 ridge(340,63,125,9,'4c657c',true)
 ridge(253,49,67,16,'374e69',true)
 ridge(210,40,51,2,'264565',false)
 ridge(178,26,39,38,'14374a',false)
 function headland(x,y,z,r,depth,tone,high=0){
    const point=[x,y,z],edge=[]
    let base=color(tone)
    for(let i=0;i<28;i++){
     let a=i*tau/28,w=range(.92,1.04)
     const p=plus(point,[cos(a)*r*w,range(-.7,.2)+high*sin(3*a),sin(a)*depth*w])
     let foot=plus([x,-2,z],[cos(a)*r*(w+.06),0,sin(a)*depth*(w+.09)])
     edge.push([p,foot])
    }
    for(let i=0;i<edge.length;i++){
      let [a,b]=edge[i],[p,q]=edge[(i+1)%edge.length]
      quad(a,b,q,p,scale(base,range(.52,1)))
      tri(point,p,a,scale(color('48634d'),range(.56,1.16)))
    }
 }
 label('forest')
 for(let [x,z,y,rx,rz,bh] of [[-83,141,8,70,32,10],[77,157,11,94,25,17],[-66,89,4.4,49,29,12],[78,78,7,48,36,14],[-42,52,6,18,19,20],[39,37,2.7,22,14,12],[-29,18,3.5,17,12,10],[30,12,3.3,16,15,7]]){
    headland(x,y,z,rx,rz,'3c4b48',1.8)
    let count=z>120?340:z>60?133:62
    for(let i=0;i<count;i++){
        let a=i*2.4,d=rand()**.46,u=x+rx*.95*d*cos(a),v=z+rz*.94*d*sin(a)
        let trees=['112f37','1d3731','143741','182d34','234631','2b4232']
        let h=range(6,bh+5)*(1.15-.29*d)
        pine(u,y-1.72,v,h,choose(trees),z>100?0:v<50?2:1)
    }
 }
 label('peninsula')
 headland(4,4,115,38,25,'333e45')
 headland(17,3,104,21,15,'413d3e')
 for(let i=0;i<105;i++){
    let x=range(-29,38),z=range(109,129)
    if(x>-9&&x<26&&z<125)continue
    pine(x,2.8,z,range(6,17),choose(['193e36','102f34','1c3940']),1)
 }
 // Concrete retaining wall and signal plates. The red square at P=(0,12,100) is a known surface sample.
 label('station')
 const white='ffe8b9',brick='eb542c',blue='154050',slate='213440',rust='b63524'
 box(6,.3,101,45,4.8,11,'746860');box(6,5,101,45.5,.7,11.5,'b2a98c')
 for(let i=-15;i<=27;i+=2.25){
    box(i,.04,95.1,.42,5.4,.74,'39434a')
    if(i%2)wire([i,1.4,94.69],[i,2.3,94.69],.09,'deb864')
 }
 function building(x,y,z,w,h,d,front,roof,mark=0){
    box(x,y,z,w,h,d,front)
    box(x,y+h,z,w+.55,.48,d+.55,roof)
    box(x,y+.6,z,w+.16,.5,d+.16,roof)
    for(let j=0;j<Math.floor(h/3.5);j++){
      for(let i=-Math.floor((w/2-1.2)/2.4);i<=Math.floor((w/2-1.2)/2.4);i++){
         if(mark&&i===0)continue
         let px=x+i*2.4,py=y+j*3.5+1.24,pz=z-d/2-.08
         box(px,py,pz,1.58,1.8,.15,slate)
         box(px,py+.16,pz-.105,1.26,1.3,.11,rand()<.29?'ffb750':'296579')
         box(px,py+1.98,pz-.03,1.94,.21,.53,roof)
      }
    }
 }
 building(-12,5.65,105,8,5,10,'ce623d',slate)
 building(0,5.65,106.15,15,9.5,12,white,blue,1)
 building(17,5.65,108,17,6.8,13,'fbbe6b',brick)
 building(27,4,115,8,5.2,12,white,slate)
 quad([-1,11,100],[1,11,100],[1,13,100],[-1,13,100],'ed441f')
 // Move the facade behind the test patch to avoid coincident surfaces.
 box(0,8.92,99.82,1.96,.22,.8,slate)
 for(let i=-16;i<=26;i+=1.15)wire([i,5.7,95.38],[i,6.8,95.38],.05,blue)
 wire([-16,6.8,95.38],[27,6.8,95.38],.075,blue)
 box(0,15.65,106,9,1.15,8,slate)
 for(let k=-1;k<=1;k+=2)box(2.7*k,16,106,.65,4,2,brick)

 label('radio')
 function telescope(center,radius){
   // Parabolic dish f=0.82R; thin structure and feed supports.
   const n=norm([-.55,.64,-.53]),u=norm(cross(n,up)),v=cross(n,u)
   function polar(frac,ang){
      let r=radius*frac
      return plus(center,plus(scale(n,r*r/(3.28*radius)),plus(scale(u,r*cos(ang)),scale(v,r*sin(ang)))))
   }
   let feed=plus(center,scale(n,radius*.82))
   for(let k=0;k<32;k++){
      const angle=k*tau/32,other=(k+1)*tau/32
      for(let j=1;j<=7;j++){
        let a=polar((j-1)/7,angle),b=polar((j-1)/7,other),d=polar(j/7,other),e=polar(j/7,angle)
        let t=dot(norm(cross(sub(e,a),sub(d,e))),sun)
        let val=scale(color(k%2===0?'fff2d0':'f4e9d1'),Math.max(.29,.70+t*.36))
        quad(a,b,d,e,val)
        if(k%2===0)wire(a,e,radius*.007,k%8?'d79973':rust,4)
      }
      wire(polar(1,angle),polar(1,other),radius*.018,k%8<3?brick:'ffecc6',5)
      if(k%8===1)wire(polar(.91,angle),feed,radius*.011,slate)
      if(k%4===0){
        wire(polar(.98,angle),plus(center,[0,-radius*.42,0]),radius*.016,slate)
      }
   }
   wire(feed,plus(feed,scale(n,radius*.13)),.052*radius,rust,8,.035*radius)
   box(feed[0],feed[1],feed[2],.06*radius,.19*radius,.06*radius,brick)
 }
 box(0,18.8,106,6,2.5,3.25,brick)
 telescope([0,23,106],11)
 box(17,12.4,108,2.74,3,2.62,slate)
 telescope([17,17,108],5)
 function tower(x,y,z,h){
    let levels=9,sides=3
    function node(n,j){
       let r=2.7*(1-Math.min(1,n/levels))+.27
       return [x+cos(tau*j/3)*r,y+n*h/levels,z+sin(tau*j/3)*r]
    }
    for(let i=0;i<levels;i++){
       let clr=i%2===0?brick:white
       for(let j=0;j<sides;j++){
          wire(node(i,j),node(i+1,j),.18,clr,5)
          wire(node(i,j),node(i,j+1),.125,clr,4)
          wire(node(i,j),node(i+1,j+1),.105,clr)
          wire(node(i,j+1),node(i+1,j),.08,clr)
       }
    }
    for(let i of [2,5,7]){
       const w=3.2-i*.25
       box(x,y+i*h/levels,z,w*2,.24,w*2,slate)
       for(let k of [-1,1]){
         wire([x+w*k,y+i*h/levels,z],[x+w*k,y+i*h/levels+1.9,z],.12,brick)
         box(x+w*k,y+i*h/levels+1.3,z,.47,1.8,.53,white)
       }
    }
    wire([x,y+h,z],[x,y+h+4,z],.134,rust)
    box(x,y+h+3.65,z,.53,.67,.55,'ff9d53')
    return [x,y+h+1,z]
 }
 let peak=tower(26,5.6,101,32)
 cable(peak,[12,9,128],2,.060,slate)
 cable(peak,[47,7,136],3,.054,slate)
 function pole(x,z,h){
   let v=slate
   wire([x,-.2,z],[x,h,z],.33,v,7,.24)
   box(x,h-1,z,5,.37,.42,slate)
   for(let dx of [-2,-1,1,2]){
      box(x+dx,h-.9,z,.24,.63,.23,slate)
      box(x+dx,h-.5,z,.36,.33,.36,white)
   }
 }
 const poles=[[-25,93,16],[-28,67,17],[-25,42,18],[-16,19,17]]
 label('wires')
 for(let [i,[x,z,h]] of poles.entries()){
     pole(x,z,h)
     let [lx,lz,lh]=poles[i-1]||[-12,106,13]
     for(let dx of [-1.9,1.8])cable([x+dx,h-.1,z],[lx+dx,lh-.1,lz],2,.043,'253033')
 }
 function buoy(x,z,h){
    wire([x,-.3,z],[x,.63*h,z],h*.49,rust,10,h*.34)
    wire([x,.62*h,z],[x,1.67*h,z],h*.068,white)
    box(x,1.61*h,z,h*.62,h*.58,h*.49,brick)
 }
 for(let k=0;k<6;k++)buoy(4+sin(k*1.716)*7,29+k*12,range(.59,1.07))
 // Weather mast and wooden vessel.
 label('boat')
 function vessel(x,z,f){
   const pt=(dx,dy,dz=0)=>[x+f*dx,f*dy,z+f*dz]
   const hull=(a,b,depth,trim)=>{
     for(let t of [-1,1]){
        for(let j=0;j<8;j++){
          let segment=i=>{let v=i/4-1;return [v*6,(1-.78*Math.pow(Math.abs(v),4))*t*1.69]}
          let [u,v]=segment(j),[p,q]=segment(j+1)
          quad(pt(u,a+u*u*.018,v*depth),pt(p,a+p*p*.018,q*depth),pt(p,b+p*p*.018,q),pt(u,b+u*u*.018,v),trim)
        }
     }
   }
   hull(-.63,1,.85,'163748');hull(1,1.27,1,brick);hull(1.27,1.39,1,white)
   box(x,1*f,z,8*f,.35*f,2.8*f,'81412c')
   box(x+f,1.28*f,z,4.64*f,1.78*f,2.72*f,white)
   box(x+f,2.9*f,z,5.42*f,.32*f,3.1*f,brick)
   for(let i=-1;i<=2;i++)box(x+(i+.57)*f,1.9*f,z-1.37*f,.72*f,.7*f,.16*f,slate)
   wire(pt(-2,1),pt(-2,6.45),f*.089,slate)
   tri(pt(-2,6.4),pt(-4,5.92),pt(-2,5.4),brick)
   wire(pt(-1,3),pt(-2,5.5),f*.045,blue)
 }
 vessel(-10.6,72,1.08);vessel(18.5,87,.65)
 for(let i=0;i<23;i++){
    let x=range(-50,-8),y=range(22,34),z=range(83,125),h=range(.36,.96)
    let p=[x,y,z]
    for(let t of [-1,1]){let e=plus(p,[t*h,.26*h,.04]);tri(p,plus(p,[t*h*.4,h*range(.18,.59),.23]),e,slate);tri(p,e,plus(p,[0,-.12,.37]),slate)}
 }
 label('rocks')
 function rock(x,z,h,rad,zrad,col){
    const top=[x,h,z]
    let ring=Array.from({length:7},(_,i)=>{
       let a=i*tau/7;return [x+cos(a)*rad,h*range(.45,.87),z+sin(a)*zrad]
    })
    for(let i=0;i<7;i++){
        let a=ring[i],b=ring[(i+1)%7]
        tri(a,b,top,scale(color(col),range(.75,1.37)))
        quad(a,b,[b[0],-.9,b[2]],[a[0],-.9,a[2]],scale(color(col),range(.27,.51)))
    }
 }
 for(let i=0;i<151;i++){
    let t=rand()>.5?1:-1
    rock(range(21.5,51)*t,range(11,92),range(.34,3.1),range(.5,3.5),range(.75,2.63),choose(['334c4b','547066','1d403b']))
 }
 function reeds(x,z,k){
   for(let j=0;j<k;j++){
     let y=range(-.6,.04),u=x+range(-3,3),v=z+range(-1.5,1.5)
     let a=[u,y,v],b=[u+.15,range(.6,1.7),v]
     let top=plus(b,[range(-.51,.6),range(.25,.95),.25])
     tri(a,b,plus(b,[.1,0,.1]),'3e5945');tri(plus(b,[-.045,.01,0]),top,plus(b,[.095,0,0]),choose(['ffc473','cc8c42','ebe4a1']))
   }
 }
 for(let i of [22,37,55,71])reeds(choose([-1,1])*(i>64?21:14),i,74)
 label('details')
 // Road down to the water, a narrow landing and a windsock.
 for(let i=0;i<16;i++)box(-10+i*.64,.21,93.1,.648,5.38-i*.284,3.2,'34424a')
 box(-2,.91,90.94,14,.21,1.6,'b27f59')
 for(let x=-8;x<=5;x+=1.48)box(x,-.05,90.23,.22,1.63,.27,slate)
 for(let x of [-9,-6,-3,0,3,6])box(x,1.08,91.6,.21,1.19,.24,white)
 box(-2.5,2.22,91.6,13.15,.08,.126,brick)
 wire([-13,10,104],[-13,17.6,104],.13,slate,5)
 for(let j=0;j<6;j++){
   let pt=i=>[-13-i*.72,17.1-.041*i*i,104-.24*i]
   let ra=i=>.58-.058*i
   wire(pt(j),pt(j+1),ra(j),j%2?white:brick,10,ra(j+1))
 }
 for(let i=0;i<9;i++){
   let x=9.5+i*1.75
   wire([x,9.6,101.37],[x,11.14,101.37],.022,slate)
   box(x,9.76,101.33,1.1,.96,.084,i%3?blue:white)
 }
 box(0,5.59,99.84,2.67,3.44,.9,blue)
 box(0,5.65,99.31,.08,3.28,.04,white)
 for(let x of [-.62,.62]){
    box(x,7.38,99.32,.96,1.28,.084,'ffc372')
 }
 for(let i=0;i<5;i++){
    wire([-1.68,8.91+i*.046,99.17+i*.2],[1.68,8.91+i*.046,99.17+i*.2],.08,brick)
 }
 label('end')
 return {vertices:new Float32Array(verts),pieces}
}
root.ListenPost={build,colorSignal:'ed441f',point:[0,12,100]}
})(typeof module==='object'?module.exports:window)
