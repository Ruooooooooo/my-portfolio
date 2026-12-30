// 108. A layered harbour in LINEAR light. No external images.
// The time argument is measured in nominal frames. Velocity = current pixel minus previous.
function Night108(time=0,power=1,samples=1){
 const {sin,cos,floor,ceil,min,max,hypot,abs,exp,sqrt,PI}=Math
 const W=480*samples,H=270*samples,N=W*H
 const rgb=new Float32Array(3*N),z=new Float32Array(N),dx=new Float32Array(N)
 const frac=x=>x-floor(x),sat=x=>min(1,max(x)),mix=(a,b,t)=>a+(b-a)*t
 const hash=(x,y=0)=>frac(sin(x*12.3267+y*78.12)*43758.67)
 const mul=(c,t)=>c.map(v=>v*t),ink=[.002,.005,.009],deep=[.008,.021,.033]
 const ochre=[.81,.219,.047],warm=[3.5,1.31,.32],cold=[.083,.347,.405]
 const flame=mul([10.4,4.14,.883],power),lamp=mul([6.22,1.34,.15],power)
 let depth=1000,motion=0
 function write(i,c,a=1){
    rgb[3*i]=mix(rgb[3*i],c[0],a);rgb[3*i+1]=mix(rgb[3*i+1],c[1],a);rgb[3*i+2]=mix(rgb[3*i+2],c[2],a)
    if(a>.5){z[i]=depth;dx[i]=motion*samples}
 }
 function rect(x,y,w,h,c,a=1){
    let u=max(0,ceil(x*samples-.5)),v=max(0,ceil(y*samples-.5)),r=min(W,ceil((x+w)*samples-.5)),t=min(H,ceil((y+h)*samples-.5))
    for(let j=v;j<t;j++)for(let i=u;i<r;i++)write(j*W+i,c,a)
 }
 function disk(x,y,r,c,a=1){
    for(let j=max(0,floor((y-r)*samples));j<min(H,ceil((y+r)*samples));j++){
       let d=(j+.5)/samples-y,b=sqrt(max(0,r*r-d*d))
       rect(x-b,(j+.5)/samples,2*b,1/samples,c,a)
    }
 }
 function line(x,y,u,v,w,c,a=1){
    let ax=u-x,ay=v-y,k=1/max(.00001,ax*ax+ay*ay)
    for(let h=max(0,floor((min(y,v)-w)*samples));h<min(H,ceil((max(y,v)+w)*samples));h++)
    for(let j=max(0,floor((min(x,u)-w)*samples));j<min(W,ceil((max(x,u)+w)*samples));j++){
      let r=(j+.5)/samples-x,s=(h+.5)/samples-y,t=sat((r*ax+s*ay)*k)
      if((r-t*ax)**2+(s-t*ay)**2<w*w*.25)write(h*W+j,c,a)
    }
 }
 function poly(c,...p){
    let pts=p.filter((_,i)=>i%2===1)
    for(let j=max(0,floor(min(...pts)*samples));j<min(H,ceil(max(...pts)*samples));j++){
       let xs=[],y=(j+.5)/samples
       for(let i=0;i<p.length;i+=2){
          let k=(i+2)%p.length
          if((p[i+1]>y)!==(p[k+1]>y))xs.push(p[i]+(p[k]-p[i])*(y-p[i+1])/(p[k+1]-p[i+1]))
       }
       xs.sort((a,b)=>a-b)
       for(let k=1;k<xs.length;k+=2)rect(xs[k-1],y,xs[k]-xs[k-1],1/samples,c)
    }
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let u=(x+.5)/samples,v=(y+.5)/samples,f=sat(v/152),d=hypot(u-274,v-66)
    let cloud=.039*sin(.049*u+v*.15)+.021*sin(.018*u+.53*v)
    let t=(f+cloud+exp(-d*.014)*.49)**2
    write(W*y+x,[.004+.062*t,.012+.174*t,.034+.206*t])
 }
 disk(274,66,18,[.745,.907,.863])
 for(let i=0;i<115;i++)rect(480*hash(i,2),hash(i,18)*85,.9,.9,[.6,.84,1],.24+.74*hash(i))
 for(let i=0;i<19;i++)rect(211+hash(i)*54,55+hash(i,89)*19,hash(i,2)*54,hash(i,1)*2.4,[.055,.116,.17],.22)
 for(let n=0;n<2;n++){
    depth=141-47*n
    for(let x=0;x<480;x++){
       let v=105+n*17+13*cos(x*.037+n)+6*sin(x*.093)+2*cos(x*.23+n*2)-hash(x)*3
       rect(x,v,1,154-v,n?[.013,.052,.074]:[.031,.105,.138])
    }
 }
 depth=65
 for(let i=0;i<53;i++){
   let x=i*9.4-4,v=122+18*hash(i,6),t=hash(i,16)
   rect(x,v,11,154-v,mul(deep,1+t))
   poly(deep,x-1,v,x+4.9,v-5*hash(i),x+12,v)
   for(let j=0;j<3;j++)if(hash(i,j)>.21)rect(x+1+j*3.2,v+4,1.5,2.75,hash(i,j+33)>.42?mul(warm,hash(i,j)) :cold)
 }
 function pier(x,top,w){
   rect(x-w*.5,top,w,154-top,[.008,.018,.024]);rect(x-.34*w,top,.13*w,154-top,[.081,.11,.118])
   rect(x-w*.72,top-3,w*1.44,4,ink);rect(x-w*.5,top-15,w,12,deep)
   rect(x-w*.43,top-14,w*.86,9,lamp)
   for(let i=-2;i<=2;i++)rect(x+i*w*.19-.48,top-14,.95,9,ink)
   poly(ink,x-w*.65,top-15,x,top-23,x+w*.65,top-15)
   line(x,top-34,x,top-22,1.35,deep)
   for(let j=0;j<3;j++)rect(x-.14*w,top+7+12*j,.17*w,4,j===2?warm:ink)
 }
 depth=46;pier(362,85,24)
 for(let x=314;x<481;x+=3)rect(x,140,3,15,deep)
 rect(0,152,480,4,ink)
 for(let j=156*samples;j<H;j++){
   depth=15*60/(j/samples-155+8)
   for(let i=0;i<W;i++){
     let u=i/samples,v=j/samples,d=v-155
     let h=hash(floor(u*.142),floor(v*.9))
     let a=.04+.34*h,f=.068+hash(floor(u*.1),floor(v*1.6))*.21
     let X=floor(min(W-1,max(0,i+samples*(h-.5)*(9+d*.42)))),Y=floor((154-d*.69-3.2*h)*samples)
     let k=3*(Y*W+X)
     let b=.82+.18*cos(v*2.69+u*.34)
     let m=abs(u-362+17*sin(.93*v+u*.19))
     let t=(m<8+.12*d&&h>.32)?max(0,(1-d/113)*f*1.42):0
     write(j*W+i,[.005+rgb[k]*a+t,.022*b+rgb[k+1]*a+.256*t,.033*b+rgb[k+2]*a+.049*t])
   }
 }
 // A ferry. A small warm beacon is the main emitter.
 const o=2.9*time
 motion=2.9;depth=12
 poly([.012,.045,.057],o+156,180,o+345,180,o+318,199,o+173,199)
 poly([.108,.031,.017],o+162,186,o+336,186,o+331,190,o+165,190)
 rect(o+181,141,138,36,[.104,.137,.122]);rect(o+177,138,146,5,ink)
 rect(o+186,146,130,24,deep)
 for(let j=0;j<9;j++){
    let x=o+189+14*j
    rect(x,148,11.6,18,j===6?flame:mul(warm,.16+.41*hash(j,55)))
    rect(x,151,12,1,deep)
    if(j===4||j===6||j===0){disk(x+7,157,2.6,ink);disk(x+6,165,5.2,ink)}
 }
 rect(o+159,176,184,4,deep)
 rect(o+252,116,53,22,deep);rect(o+248,113,64,4,ink)
 for(let j=0;j<4;j++)rect(o+255+12*j,119,9,11,j===2?[.27,1.2,1.1]:cold)
 rect(o+214,120,16,18,ink);rect(o+214,123,16,4,ochre)
 line(o+271,97,o+271,113,2,ink)
 disk(o+271,96,2.25,[8.2,.28,.07])
 line(o+241,140,o+270,99,.79,ink);line(o+270,99,o+325,172,.85,ink)
 for(let j=0;j<14;j++){
    let x=o+163+13*j
    rect(x,168,.87,10,ink);line(x,168,x+13,168,.93,ink)
 }
 rect(o+317,161,5,5,[.022,3.22,.963])
 // Terminal: overhanging roof, numbered platform sign and near rail.
 depth=2.8;motion=0
 poly(ink,0,0,259,0,0,103)
 line(0,105,254,1,7,deep);line(0,100,254,-4,2,[.226,.084,.021])
 for(let j=0;j<4;j++){let x=18+55*j;line(x,0,x+21,81-j*22,3,[.016,.031,.034])}
 rect(0,78,28,192,ink);rect(24,86,4,182,[.126,.07,.034])
 rect(44,63,3,47,ink);rect(115,40,3,72,ink)
 rect(31,94,101,47,ink);rect(34,97,95,41,[.014,.075,.078])
 rect(37,100,89,35,deep)
 let c=warm
 for(let [x,num] of [[43,0],[67,3]])for(let [k,p] of [[0,[0,0,17,3]],[1,[14,0,3,14]],[2,[14,12,3,14]],[3,[0,23,17,3]],[4,[0,12,3,14]],[5,[0,0,3,14]],[6,[0,11,17,3]]]){
    if(num===3?(k===4||k===5):k===6)continue
    rect(x+p[0],105+p[1],p[2],p[3],c)
 }
 line(95,118,119,118,3,c);line(109,109,119,118,3,c);line(109,127,119,118,3,c)
 poly(ink,0,207,112,207,212,270,0,270)
 for(let j=0;j<6;j++)line(2,214+j*10,115+j*15,214+j*10,2,[.032,.042,.041])
 for(let x of [45,133,381,448]){rect(x,196,11,74,ink);rect(x-2,194,15,5,deep);rect(x,196,10,2,ochre)}
 line(0,212,141,206,5,ink);line(388,206,480,210,5,ink)
 return {W,H,rgb,z,dx}
}
if(typeof module!=='undefined')module.exports=Night108
