// 秋声  /  2048 × 1024 paper.  All paths are drawn in the flat pose.
function printAutumn(sheet){
 sheet.width=2048;sheet.height=1024
 const c=sheet.getContext("2d",{willReadFrequently:true}),pi=Math.PI,R=1024/1.02
 let seed=732094
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const u=(a,b)=>a+(b-a)*rand()
 function spot(x,y,a,b,ink,r=0){
   c.beginPath();c.ellipse(x,y,a,b,r,0,pi*2);c.fillStyle=ink;c.fill()
 }
 function fill(d,ink,stroke='',sw=1){
   if(typeof d==='string')d=new Path2D(d)
   c.fillStyle=ink;c.fill(d)
   if(stroke){c.strokeStyle=stroke;c.lineWidth=sw;c.stroke(d)}
 }
 function line(d,ink,w=1){
   c.strokeStyle=ink;c.lineWidth=w;c.stroke(typeof d==='string'?new Path2D(d):d)
 }
 const ink='#302a28',ver='#af2818',paper='#f9eecb'
 function gradient(a,b,x,y,X,Y){let g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 c.fillStyle=gradient('#eed9af','#f9efda',0,0,1750,350);c.fillRect(0,0,2048,1024)
 for(let j=0;j<100;j++){
   let x=u(0,2048),y=u(0,1024),r=u(33,320)
   let g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,rand()>.5?'#c397602b':'#fffced40');g.addColorStop(1,'#fff6ee00')
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 // Cloud of gold, sun and a distant ridge.
 spot(1410,300,165,165,gradient('#d64924','#f39b43',1410,136,1420,474))
 for(let j=0;j<1820;j++){
    let a=u(0,2*pi),r=165*Math.sqrt(rand()),x=1410+r*Math.cos(a),y=300+r*Math.sin(a)
    spot(x,y,u(.3,2.5),u(.3,1.2),'#ffe69943',a)
 }
 for(let k=0;k<6;k++){
    const x=945+k*202,y=378+k*19+u(-20,20)
    for(let i=0;i<8;i++){
       let w=u(50,259),X=u(x-210,x+210),Y=u(y-50,y)
       spot(X,Y,w,u(.65,3.75),rand()>.5?'#fff0c2cc':'#cb9d6236')
    }
 }
 for(let k=0;k<4;k++){
    let d=new Path2D()
    d.moveTo(20,980)
    for(let x=0;x<2150;x+=6){
       let p=x/195+5*k
       let y=604+k*65+89*Math.cos(p)+69*Math.cos(p*2)+12*Math.cos(p*7.3)+11*Math.cos(p*16.2)+u(-3,3)
       y-=166*Math.exp(-(((x-1660)/290)**2))
       d.lineTo(x,y)
    }
    d.lineTo(2090,1040);d.closePath()
    fill(d,['#5979762e','#546e7326','#25475240','#243a3d42'][k])
    line(d,'#697b7338',2)
 }
 function flight(x,y,s,r,flip){
   c.save();c.translate(x,y);c.rotate(r);c.scale(flip*s,s)
   // Swept primaries and split tail.
   fill('M-21 -4Q-46 -38 -115 -92Q-51 -79 -19 -55Q7 -32 4 -10L5 0Z','#494441')
   for(let k=0;k<7;k++){
      c.save();c.translate(-19+k*3,-11);c.rotate(.11*k)
      fill('M0 0Q-31 -56 -109 -86Q-43 -66 -12 -7Z',k%2?'#152435':'#2c3f47')
      c.restore()
   }
   fill('M-62 3Q-135 -15 -189 -6Q-127 -6 -81 14Q-134 25 -184 60Q-127 30 -60 27L-29 22Z',ink)
   fill('M-65 7Q-112 6 -139 2Q-93 11 -76 16L-111 31L-53 24Z','#152533')
   fill('M-81 7Q-47 -4 -18 -15C13 -29 19 -42 36 -31Q47 -24 46 -14L59 -14L46 -10C32 15 11 26 -28 25L-68 23Z','#172332')
   fill('M-61 14Q-5 26 16 -9Q26 -2 39 -10C24 13 6 25 -23 25Z','#fff0c8')
   fill('M9 -15Q23 -19 40 -15L36 -9Q29 4 15 0Z',ver)
   fill('M21 -28Q35 -34 44 -23L38 -20L20 -22Z','#b34429')
   spot(31,-20,2.9,2.7,ink);spot(32,-21,1,1,'#fde7ae')
   fill('M-15 -13Q-35 -30 -45 -52Q-58 -80 -62 -121Q-35 -82 -15 -69Q27 -40 24 -21L9 -9L-14 1Z','#1b3142')
   for(let n=0;n<11;n++){
     c.save();c.rotate((n-2)*.085);c.translate(n*1.7-8,-16-n*.4)
     let l=99-2*n+Math.sin(n*.5)*6
     const f='M-1 4 Q-23 -36 -50 -'+l+' Q-28 -69 -1 -28 L8 -5Z'
     fill(f,n%2?'#1a2431':'#233949','#806b50',.64)
     c.restore()
   }
   fill('M-20 -8Q19 24 -53 124Q-48 100 -53 65Q-59 16 -44 -2Z','#162334')
   for(let n=0;n<9;n++){
     c.save();c.rotate(.072*n);c.translate(-32,-4+n*.4)
     let l=127-n*5
     let d='M9 0 Q-10 17 -21 '+l+' Q-6 104 20 43 Q32 17 9 0'
     fill(d,n%2?'#182333':'#193448','#9c8155',.98)
     c.restore()
   }
   for(let k=0;k<4;k++)line('M-22 '+(4+k*7)+'q-6 8 -27 8','#b3aa8f',1.1)
   line('M-57 5Q-42 -8 -23 -10','#708887',2)
   c.restore()
 }
 flight(1250,246,1.12,.055,-1)
 flight(1581,359,.69,.54,-1)
 flight(1045,360,.54,-.37,-1)
 function maple(x,y,s,a){
   c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
   const palette=[['#78291b','#c74524'],['#9b190f','#ed5828'],['#b23015','#e66b21'],['#b33918','#d29928'],['#731e18','#ab2b19']]
   let p=palette[Math.floor(rand()*palette.length)]
   const ink=gradient(p[0],p[1],6,0,-7,-57)
   line('M-1 0Q3 14 -7 31',p[0],1.5)
   let path=new Path2D()
   path.moveTo(-2,1)
   for(let i=-3;i<=3;i++){
       const angle=i*.555
       let l=[21,38,51,67,49,36,21][i+3]*u(.86,1.1)
       let point=(a,r)=>path.lineTo(Math.sin(a)*r,-Math.cos(a)*r)
       for(let [q,r] of [[-.37,.19],[-.31,.48],[-.22,.42],[-.18,.68],[-.1,.6],[0,1],[.13,.59],[.17,.66],[.19,.43],[.28,.55],[.26,.28]])point(angle+q,l*r)
   }
   path.closePath();fill(path,ink,p[0],.9)
   for(let i=-3;i<=3;i++){
     c.save();c.rotate(i*.555)
     let d=[18,30,41,55,40,27,16][i+3]
     line('M0 0Q-1 -14 0 -'+d,'#f8cd7775',1.16)
     for(let j=9;j<d-5;j+=8)line('M0 -'+j+'l-5 -7M0 -'+j+'l4 -6','#72231d4e',.82)
     c.restore()
   }
   c.restore()
 }
 function limb(x,y,a,w,len,gen){
   let X=x,Y=y,d=new Path2D(),j=a
   d.moveTo(x,y)
   for(let k=0;k<6;k++){
     j+=u(-.28,.28);X+=len/6*Math.cos(j);Y+=len/6*Math.sin(j)
     d.lineTo(X,Y)
     if(gen<2&&k%2===0)maple(X+u(-24,24),Y+u(-21,21),u(.4,1.35),j+u(-2.4,2.4))
   }
   line(d,w>7?'#4b342a':'#6c3823',w)
   if(w>6)line(d,'#b0915b',w*.18)
   if(gen>0){
      limb(X,Y,a+u(-.66,.075),w*.68,len*u(.55,.83),gen-1)
      limb(X,Y,a+u(.13,.95),w*.57,len*u(.49,.81),gen-1)
   }else maple(X,Y,u(.68,1.51),j+u(-1.6,1.6))
 }
 limb(28,760,-.45,23,315,4)
 limb(119,681,-.9,13,237,4)
 limb(305,559,-.35,8,232,3)
 limb(2033,773,-2.39,13,176,3)
 for(let i=0;i<28;i++){
    let t=rand(),x=764+u(-30,40)+1100*t,y=328+305*t+Math.sin(t*7)*91+u(-109,52)
    maple(x,y,u(.27,.77),u(-2.7,2.7))
 }
 for(let j=0;j<10900;j++){
    let x=u(0,2048),y=u(0,1024)
    spot(x,y,u(.3,1.4),u(.5,1.7),rand()>.3?'#65412718':'#fffed25a')
 }
 for(let j=0;j<467;j++){
    let x=u(0,2048),y=u(0,1024),s=u(.8,3.1)
    c.save();c.translate(x,y);c.rotate(u(0,pi));c.scale(s,s)
    fill('M-1 -1L1 -.83L1.2 .9L-.8 1Z',rand()>.4?'#d6a74eb2':'#fde79eaa')
    c.restore()
 }
 function stripe(h,ink,w){
    let d=new Path2D()
    d.arc(1024,1024,R*h,-pi,-.001)
    line(d,ink,w)
 }
 stripe(.994,'#643a27',11);stripe(.985,'#bc913f',6)
 stripe(.977,'#914623',1.9);stripe(.961,'#b493465c',2)
 stripe(.524,'#5a2921',10);stripe(.532,'#f4cd73',6)
 stripe(.54,'#9e5f2b',2.6);stripe(.559,'#9e5f2b',1.6)
 for(let j=0;j<245;j++){
   const a=-pi+j*pi/245,x=1024+R*.548*Math.cos(a),y=1024+R*.548*Math.sin(a)
   spot(x,y,2.5,2.5,'#94662e')
 }
 return sheet
}
