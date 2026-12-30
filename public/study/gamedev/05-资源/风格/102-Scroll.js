// 102 — A layered brush study with an empty river. Canvas 2D, no network or images.
// All brush anchors are in a 1200 by 720 design space. A seed belongs to a group.
function scroll102(canvas,options={}){
const {seed=52,dry=.43,mist=.72,hemp=1,boat=true,view=0,water=0}=options
let g=canvas.getContext('2d',{willReadFrequently:true}),S=canvas.width/1200
const {sin,cos,abs,exp,min,max,hypot,PI,pow}=Math,tau=2*PI
let key=seed
function rand(){key=(Math.imul(key,1664525)+1013904223)>>>0;return key/4294967296}
function reset(s){key=seed+1531*s}
const c01=v=>max(0,min(1,v)),lerp=(a,b,t)=>a+(b-a)*t
function hash(i,k){let n=Math.imul(i+seed*313+k*101,2654435769);n=Math.imul(n^(n>>>16),2246822507);return ((n^(n>>>15))>>>0)/4294967296}
function smooth(x,k){let l=Math.floor(x),u=x-l;return lerp(hash(l,k),hash(l+1,k),u*u*(3-2*u))}
function ink(a){return 'rgba(21,32,32,'+c01(a)+')'}
function path(p,fill,stroke,w){
 if(!p.length)return
 g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++)g.lineTo(...p[i])
 if(fill){g.closePath();g.fillStyle=fill;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
}
function dot(x,y,a,b,turn,fill){g.fillStyle=fill;g.beginPath();g.ellipse(x,y,max(a,.01),max(b,.01),turn,0,tau);g.fill()}
// A strand keeps its place across the stroke. Pressure controls width. Dryness loses contact in runs.
function brush(x,y,X,Y,size,opacity,kick=0,curve=0,fray=dry){
 let dx=X-x,dy=Y-y,L=max(.001,hypot(dx,dy)),nx=-dy/L,ny=dx/L
 let fibers=max(2,min(28,Math.ceil(size*1.65))),steps=max(5,Math.ceil(L/4))
 let seed0=Math.floor(rand()*5000)
 for(let s=0;s<fibers;s++){
    let z=(s+.35+rand()*.3)/fibers-.5,phase=rand()*7
    let power=opacity*(.42+.53*rand()),prev=null
    let start=.073*rand(),end=1-.077*rand(),w=max(.39,1.56*size/fibers)
    if(water>.01&&s%3===0)w*=1+water*3.8
    g.beginPath();g.strokeStyle=ink(power);g.lineWidth=w
    for(let j=0;j<=steps;j++){
       let t=lerp(start,end,j/steps),h=sin(PI*t),pressure=.105+pow(max(0,h),.65)*(.91+kick*(.5-t))
       let pos=z*size*pressure+curve*h+.29*sin(t*19+phase)+.43*(smooth(t*11,seed0)-.5)
       let u=x+dx*t+nx*pos,v=y+dy*t+ny*pos
       let bite=smooth(t*6+phase,seed0+s)*.7+hash(s+7,seed0)*.3
       let keep=bite>fray*(.39+.34*t+.46*abs(z))
       if(keep&&prev)g.lineTo(u,v);else g.moveTo(u,v)
       prev=keep
    }
    g.stroke()
 }
}
function mass(x,c,r){let q=abs(x-c)/r;return pow(max(0,1-pow(q,1.47)),1.48)}
function ridge(x,j){
 let z=smooth(x/79,j+1)*.54+smooth(x/29,j+5)*.28+smooth(x/12,j+7)*.13+smooth(x/3,j+17)*.05
 if(j===0)return 364-101*z-108*mass(x,635,197)-80*mass(x,177,227)-52*mass(x,788,100)
 if(j===1)return 412+137*c01((x-532)/174)-88*z-172*mass(x,135,220)-115*mass(x,342,178)-36*mass(x,465,134)
 if(j===2)return 451+104*c01((665-x)/82)-106*z-307*mass(x,1030,231)-186*mass(x,1193,97)-143*mass(x,835,142)-51*mass(x,711,68)
 return 502+140*c01((x-276)/141)-72*z-206*mass(x,56,310)-80*mass(x,266,176)
}
function pine(x,y,len,tilt,alpha){
 const tx=x+tilt,ty=y-len
 brush(x,y,tx,ty,max(1.5,.073*len),alpha,1,.086*len,dry*.62)
 let n=5+Math.round(rand()*3)
 for(let k=0;k<n;k++){
   let t=.41+.59*k/n,sg=k%2===0?1:-1
   let u=x+tilt*t+.06*len*sin(PI*t),v=y-len*t
   let X=u+sg*(.47-.24*t)*len*(.52+rand()*.86),Y=v-len*(-.009+.113*rand())
   brush(u,v,X,Y,.027*len,alpha,.7,sg*len*.047,dry*.65)
   for(let z=0;z<30;z++){
      let q=rand()-.5
      let a=X+q*len*.338,b=Y-(1-abs(q)*1.31)*len*(.008+rand()*.086)
      if(z%5===0)path([[X,Y],[a,b]],null,ink(alpha*.86),.012*len)
      dot(a,b,len*(.019+.042*rand()),len*(.006+.017*rand()),-.27+q*.42,ink(alpha*(.2+rand()*.62)))
   }
 }
}
function slope(j,left,right,bottom,A){
 reset(41+j)
 let edge=[],f=[]
 for(let x=left;x<=right;x+=1.6){let y=min(bottom,ridge(x,j));edge.push([x,y]);f.push([x,bottom+7*(smooth(x*.03,j)-.5)])}
 let shape=edge.concat(f.reverse())
 let tone=g.createLinearGradient(0,bottom-186,0,bottom)
 tone.addColorStop(0,ink(A));tone.addColorStop(.65,ink(A*.69));tone.addColorStop(1,ink(A*(1-.959*mist)))
 path(shape,"rgba(248,244,231,.68)");path(shape,tone)
 g.save();g.clip()
 let scale=j===0?.56:1
 for(let i=0;i<(right-left)*.142;i++){
    let x=lerp(left,right,rand()),y=ridge(x,j)
    if(y>=bottom)continue
    let v=lerp(y,bottom,rand()),sg=x<(j===2?1018:132)?-1:1
    let drift=sg*(11+rand()*38),run=(15+rand()*91)*scale
    let spot=(.27+.73*max(0,(bottom-v)/(bottom-y)))*c01((bottom-v)/42)
    for(let k=0;k<7;k++){
       let t=(rand()-.5)*24,u=x+t,q=v-10+rand()*13
       brush(u,q,u+drift*(.68+.54*rand())+t*.13,q+run*(.46+.86*rand()),
              (.85+1.48*rand())*scale,A*(.39+.504*rand())*spot*hemp,.9,sg*(4+12*rand()),min(1,dry+.175))
    }
    brush(x,v,x+drift,v+run,9+18*rand(),A*.127*hemp*spot,1,4*sg,min(1,dry+.1))
 }
 g.restore()
 for(let x=left;x<right;x+=4+rand()*11){
    let y=ridge(x,j)
    if(y>bottom-9)continue
    let X=min(x+7+15*rand(),right)
    brush(x,y,X,min(bottom,ridge(X,j)),1+rand()*2.8,A*(1.3-.68*mist),.4,rand()*2,dry*.76)
    if(j>0&&rand()<.49){
     for(let k=0;k<6;k++)dot(x+rand()*11-6,y+rand()*8-4,1+rand()*3,1+rand()*3.9,rand(),ink(A*(.4+rand())))
    }
 }
}
function boat102(){
 reset(203)
 for(let k=0;k<18;k++){
    let x=495+rand()*135,y=555+rand()*34
    brush(x,y,x+4+rand()*48,y+.25,1.13+rand()*2.93,.039+.24*rand(),.6,-.28,.58)
 }
 let boat=[[478,522],[491,529],[544,537],[611,537],[648,530],[661,523],[647,539],[615,547],[520,546],[491,539]]
 path(boat,ink(.86));brush(479,522,657,525,3,.97,1,13,.28)
 brush(520,545,637,543,3,.64,1,.6,.31)
 let box=[[560,534],[562,510],[571,501],[594,499],[611,502],[620,513],[625,533]]
 path(box,ink(.24));path(box,null,ink(.75),1.6)
 for(let i=0;i<6;i++)brush(561+i*9,532,570+i*8,503,2.1,.51,.65,-1)
 path([[609,533],[611,512],[616,509],[621,516],[624,533]],ink(.84))
 dot(529,482,4.1,5.2,.26,ink(.91));path([[515,480],[529,475],[540,483],[514,483]],ink(.93))
 brush(529,486,537,507,9,.94,-.21,1,.21);brush(535,503,525,532,5,.95,.73,.7,.14)
 brush(535,504,547,532,5,.87,.52,-2,.29);brush(532,492,515,502,4,.96,1,-3,.16)
 brush(476,564,552,451,2,.79,.5,1,.11)
 dot(548,493,3.5,6,.3,'#a93922');brush(546,486,543,475,1.2,.74,.1,-1,.32)
}
g.setTransform(S,0,0,S,0,0);g.lineCap='round';g.lineJoin='round'
g.fillStyle='#f8f4e7';g.fillRect(0,0,1200,720)
let wash=g.createLinearGradient(0,0,0,720)
wash.addColorStop(0,'#9ea7a21e');wash.addColorStop(.6,'#f8f4e700');wash.addColorStop(1,'#c9ba9e33')
g.fillStyle=wash;g.fillRect(0,0,1200,720)
if(view===4){
 reset(17)
 for(let j=0;j<5;j++){
   brush(112,104+j*124,1084,101+j*124,74,.85,1,11,j*.247)
 }
}else{
 if(view!==2&&view!==3){
   dot(403,163,49,49,0,'#c15335d4')
   slope(0,-4,1205,388,.142)
   slope(1,-4,758,418,.19)
 }
 if(view!==1&&view!==3){
   slope(2,488,1205,465,.314)
   slope(3,-4,535,496,.517)
   reset(313)
   for(let i=0;i<14;i++){let x=105+rand()*174;pine(x,ridge(x,3)+13,21+rand()*42,rand()*20-8,.53)}
   for(let i=0;i<5;i++){let x=646+rand()*441,y=487+rand()*13;brush(x,y,x+84,y,3.5,.3,.52,.6,.7)}
 }
 if(view!==1&&view!==2){
    reset(162)
    for(let i=0;i<58;i++){let x=rand()*1200,y=496+rand()*202
      brush(x,y,x+23+rand()*189,y+rand()*.97,1+rand()*2,.05+.097*rand(),.6,rand()*.73,.57)}
    if(boat)boat102()
    reset(167)
    let shore=[]
    for(let x=745;x<=1204;x+=1.4)shore.push([x,716-(x-745)*.374-22*smooth(x/65,52)-44*mass(x,1055,155)-8*smooth(x/9,51)])
    path(shore.concat([[1204,722],[740,722]]),ink(.754))
    for(let i=0;i<148;i++){let x=752+rand()*478,y=710-(x-745)*.374-44*mass(x,1055,155)
       brush(x,y-8,x-27-rand()*41,y+39,5+rand()*16,.59,1,rand()*3,.66)}
    for(let i=0;i<234;i++){
       let x=839+rand()*402,y=707-(x-745)*.374-26*mass(x,1055,155)+rand()*91
       if(y>718)continue
       brush(x,y,x-28-rand()*71,y+49,1.5+rand()*4.2,.63,1,rand()*6,.43)
       dot(x,y,1.25+rand()*2.4,1.4+rand()*2.4,-.7,ink(.51))
    }
    reset(167)
    pine(1054,548,174,-51,.963);pine(1121,549,150,-26,.907);pine(1193,531,191,13,.85);pine(928,613,68,13,.82)
    for(let i=0;i<27;i++){
       let x=821+i*1.8,y=684+rand()*12
       brush(x,y,x-49+rand()*78,y-33-rand()*74,2.71,.8,.75,rand()*12,.41)}
    for(let j=0;j<6;j++){
       let x=505+j*37+rand()*8,y=256-11*j+rand()*26,len=18-j*1.3
       brush(x-len,y-4,x,y,2.82,.9,-.41,-4,.14);brush(x,y,x+len,y-9,2.21,.94,.63,-4,.14)
    }
 }
}
// The paper is independent of the scene. Multiply all channels by the same fine fibre field.
const im=g.getImageData(0,0,canvas.width,canvas.height),bytes=im.data
reset(8)
for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){
 let i=(x+y*canvas.width)*4
 let grain=(rand()-.5)*9+3*(smooth(x/7+sin(y*.4),y>>1)-.5)
 for(let j=0;j<3;j++)bytes[i+j]=bytes[i+j]+grain
}
g.putImageData(im,0,0)
}
if(typeof module!=='undefined')module.exports=scroll102
