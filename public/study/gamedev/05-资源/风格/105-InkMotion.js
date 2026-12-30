// 105 • Directly evaluable layers, exact translation + uniform scale correspondence.
// Canvas origin at the top left, pixel centres at (x+.5,y+.5). No half-texel guessing.
function Motion105(W=320,H=180){
const {cos,sin,abs,min,max,exp,floor,hypot,sqrt,PI}=Math,tau=2*PI,num=W*H
const clamp=(x,a,b)=>min(max(x,a),b),sat=x=>clamp(x,0,1)
const colors=[[0,0,0],[.536,.725,.76],[.945,.844,.599],[.145,.372,.401],[.056,.293,.345],[.771,.156,.076],[.035,.082,.115],[.019,.046,.067],[.912,.733,.385],[.881,.559,.143]]
function frame(n,mag=1){
 const t=n/60,x=18.52*sin(t*1.63)+.93*n
 let z=mag*(1.+.19*cos(1.83*t))
 return {n,z,x,sky:x*.117,land:x*.34,water:x,post:x*1.41,
         boat:67.+2.36*n-.67*x,high:111+2.47*sin(.083*n)}
}
function projection(data,t){
 let {z,boat,high}=data
 if(t===5||t===6||t===8||t===9)return [boat,high,z]
 if(t===7)return [226-data.post,0,1]
 return [-(t===4?data.water:(t===3?data.land:data.sky)),0,1]
}
function coord(s,x,y){
 let u=x+s.sky
 let r=x-s.boat,v=(y-s.high)/s.z,h=r/s.z
 let post=x+s.post-226
 if((abs(post)<7&&y>36)||(abs(post)<10&&y>29&&y<46)
       || (y>126&&y<134)||(abs(post+115)<5&&y>67)||(abs(post-114)<5&&y>48)){
    return 7
 }
 if(v>0&&v<17&&abs(h)<53-v*.86)return 6
 
 if(abs(h)<1.62&&v> -79&&v<2)return 6
 if(v< -6&&v> -76&&h>2&&h<2+(v+76)*.64)return 5
 if(v< -8&&v> -67&&h< -2&&h> -2-(v+67)*.59)return 8
 if(y>99)return 4
 let m=x+s.land
 if(y>83+12*sin(m*.052)+3*sin(.12*m)+2*cos(.27*m))return 3
 if((u-239)**2+(y-46)**2<21*21)return 2
 return 1
}
function hatching(u,k,foot){
 if(foot<.00001)return u-floor(u)<k?1:0
 const a=u-.5*foot,b=u+.5*foot,A=floor(a),B=floor(b)
 return (B*k+min(k,b-B)-A*k-min(k,a-A))/foot
}
function build(n,options={}){
 let {period=3.7,anchor=2,filter=true,mag=1}=options
 const s=frame(n,mag),locals=Array.from({length:10},(_,i)=>projection(s,i))
 const id=new Uint8Array(num),mask=new Float32Array(num),raw=new Float32Array(num*3)
 const base=new Float32Array(num)
 const z=new Float32Array(num)
 for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k++){
    let X=x+.5,Y=y+.5,t=id[k]=coord(s,X,Y),a=locals[t]
    let u=(X-a[0])/a[2],v=(Y-a[1])/a[2],color=colors[t]
    let factor=1,m=0
    if(t===5||t===8){
       let pos=anchor===0?X:(anchor===1?X+s.water:u)
       let step=1/(period*(anchor===2?s.z:1))
       m=hatching(pos/period+.17,.43,filter?step:0)
       factor=1.-.626*m
    }
    if(t===1){factor=.71+.32*Y/100+.09*sin(Y*.31+u*.013)}
    if(t===4){factor=.86+.18*sin(.09*u+floor(Y*.47)*1.37)
       let light=sat(1-abs(u-235)/37)
       if(sin(u*.147+floor(Y*.57)*4.16)>.67-light*.54)color=[.326+.56*light,.499+.26*light,.487+.063*light]
    }
    if(t===3)factor=.88+.14*cos(u*.08)
    if(t===7)factor=.77+.19*cos(u*2.18)
    if(t===6&&v>3&&v<6)color=colors[9]
    mask[k]=m
    z[k]=[99,95,95,55,22,12,12,3,12,12][t]
    for(let c=0;c<3;c++)raw[k*3+c]=color[c]*factor
    let test=hatching(u/period+.17,.43,1/(period*s.z))
    base[k]=test
 }
 return {n,s,locals,id,z,mask,raw,base}
}
function process(scene,last,options={}){
 let {history=.84,mode=3,mag=1}=options
 let out=new Float32Array(num*3),flag=new Uint8Array(num),mx=new Float32Array(num),my=new Float32Array(num)
 let count=0,errors=0,leaks=0,invalid=0,used=0,alias=0,aliasN=0,wrong=0
 let {s,id,raw,z}=scene
 for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k++){
   let t=id[k],a=scene.locals[t],b=last?last.locals[t]:a
   let oldX=((x+.5)-a[0])*b[2]/a[2]+b[0]-.5
   let oldY=((y+.5)-a[1])*b[2]/a[2]+b[1]-.5
   let X=mode===1?x:oldX,Y=mode===1?y:oldY
   mx[k]=x-oldX;my[k]=y-oldY
   let p=floor(X),q=floor(Y),near=p+q*W,u=X-p,v=Y-q
   let within=last&&p>=0&&p+1<W&&q>=0&&q+1<H,valid=!!within
   if(within){
     for(let r of [near,near+1,near+W,near+W+1]){
        if(last.id[r]!==t||abs(last.z[r]-z[k])>.25)valid=false
     }
   }
   if(t===5||t===8){
     alias+=abs(scene.base[k]-scene.mask[k]);aliasN++
   }
   let accept=mode>0&&within&&(mode!==3||valid),h=accept?history:0
   if(!valid)invalid++
   if(accept&&!valid)wrong++
   if(accept)used++
   flag[k]=valid?1:0
   let e=0
   for(let j=0;j<3;j++){
      let col=raw[k*3+j]
      if(accept){
         let g=last.out
         let o=near*3+j
         let sample=(g[o]*(1-u)+g[o+3]*u)*(1-v)+(g[o+3*W]*(1-u)+g[o+3*W+3]*u)*v
         col=col*(1-h)+h*sample
      }
      e+=abs(col-raw[k*3+j])/3
      out[k*3+j]=col
   }
   if(!valid){leaks+=e;count++}
   errors+=e
 }
 return Object.assign(scene,{out,flag,mx,my,stats:{invalid,used,wrong,edgeError:leaks/max(1,count),mean:errors/num,
    sailArea:aliasN,hatchError:alias/max(1,aliasN)}})
}
function render(n,options={},steps=7){
 let last=null
 for(let j=max(0,n-steps);j<=n;j++)last=process(build(j,options),last,options)
 return last
}
function picture(s,view=0){
 let result=new Uint8ClampedArray(num*4)
 for(let k=0;k<num;k++){
    let t=s.id[k]
    for(let j=0;j<3;j++){
       let i=k*3+j,c=s.out[i]
       if(view===1)c=s.raw[i]
       if(view===2)c=Math.pow(sat([.5+s.mx[k]/11,.5+s.my[k]/11,.28][j]),2.2)
       if(view===3)c=s.flag[k]?.048:[.98,.286,.054][j]
       if(view===4)c=s.mask[k]
       if(view===5)c=abs(s.out[i]-s.raw[i])*4
       if(view===6)c=(t===5||t===8)?abs(s.mask[k]-s.base[k]):.009
       result[k*4+j]=round255(c)
    }
    result[k*4+3]=255
 }
 return result
}
function round255(v){return 255*(v<=.0031308?12.92*sat(v):1.055*sat(v)**(1/2.4)-.055)}
return {W,H,frame,build,process,render,picture,hatching,projection,coord}
}
if(typeof module!=='undefined')module.exports=Motion105
