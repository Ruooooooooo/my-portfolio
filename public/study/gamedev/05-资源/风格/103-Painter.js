// A small multiscale painter. The orientation image encodes cos(2a),sin(2a), confidence.
// PNG rows point down while the shader uses positive y up. Angles are negated here.
function painter103(source,field,config={}){
const {seed=18,level=3,turn=0,useField=1,body=.81,pattern=1,thin=1,view=0,scale=1}=config
const W=source.width,H=source.height,{min,max,round,floor,cos,sin,atan2,PI,hypot,abs,sqrt}=Math
const clip=(x,a,b)=>min(b,max(a,x)),unit=x=>clip(x,0,1)
const array=c=>c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data
let input=array(source),angles=array(field),key=seed
function rand(){key=(Math.imul(key,1664525)+1013904223)>>>0;return key/4294967296}
function canvas(){let c=document.createElement('canvas');c.width=W;c.height=H;return c}
let out=canvas(),g=out.getContext('2d',{willReadFrequently:true})
function at(x,y){return (clip(round(y),0,H-1)*W+clip(round(x),0,W-1))*4}
const color=(q,i)=>[q[i],q[i+1],q[i+2]]
function err(a,b){return abs(a[0]-b[0])*.26+abs(a[1]-b[1])*.63+abs(a[2]-b[2])*.11}
function orient(x,y,previous){
 let i=at(x,y),a=-.5*atan2(angles[i+1]-127.5,angles[i]-127.5)
 let k=(angles[i+2]/255)*useField
 let base=.12+.47*sin(x/W*8.22+y/H*12.24)+.29*cos(y*9/H-x*6/W)
 if(config.fallback===1)base=0
 if(config.fallback===2)base=1.5*sin(x*3.75+y*4.49)
 let X=cos(2*a)*k+cos(2*base)*(1-k),Y=sin(2*a)*k+sin(2*base)*(1-k)
 a=hypot(X,Y)<.0001?base:.5*atan2(Y,X)
 a+=turn*PI/2
 if(previous!=null&&cos(a-previous)<0)a+=PI
 return a
}
function softened(r){
 let c=canvas(),b=c.getContext('2d',{willReadFrequently:true});b.drawImage(source,0,0)
 // Browser Gaussian blur is used only for stroke colour selection.
 b.filter='blur('+r+'px)';b.drawImage(source,0,0);b.filter='none'
 return array(c)
}
function begin(){
 g.fillStyle='#c7b995';g.fillRect(0,0,W,H)
}
let strokes=[],logs=[]
function generate(pos,ref,r,layer){
 let [x,y]=pos,i=at(x,y),rgb=color(ref,i)
 let da=orient(x,y,null),len=round(2+rand()*3)
 let w=r*(.56+.65*rand()),jitter=(rand()-.5)*.103
 const build=dir=>{
   let pts=[],u=x,v=y,t=da+(dir<0?PI:0)
   for(let s=0;s<len;s++){
     let angle=orient(u,v,t)+jitter
     let nx=u+.81*w*cos(angle),ny=v+.81*w*sin(angle)
     if(nx<0||nx>=W||ny<0||ny>=H)break
     let p=at(nx,ny)
     if(s>0&&err(rgb,color(ref,p))>20+r*2.13)break
     if(cos(angle-t)<.5&&s>0)break
     pts.push([nx,ny]);u=nx;v=ny;t=angle
   }
   return pts
 }
 let first=build(-1).reverse(),last=build(1)
 let pts=first.concat([[x,y]],last)
 if(pts.length<2)return
 let value=1+(rand()-.5)*.185*body,hue=(rand()-.5)*22*body
 let paint=rgb.map((v,k)=>clip(round((v+(1-k)*hue)*value),0,255))
 let item={layer,pts,w,paint,seed:key}
 drawStroke(item);strokes.push(item)
}
function drawStroke({pts,w,paint,seed}){
 let value=seed|0
 function rnd(){value=(Math.imul(value,22695477)+1)>>>0;return value/4294967296}
 let keys=pts.map(([x,y],i)=>{
    let a=pts[max(0,i-1)],b=pts[min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],d=max(.001,hypot(dx,dy))
    let m=.46+.54*sqrt(max(0,sin(PI*i/(pts.length-1))))
    return [x,y,-dy/d*m*w*.64,dx/d*m*w*.64]
 })
 const point=(q,t)=>[q[0]+q[2]*t,q[1]+q[3]*t]
 function css(p,alpha){return 'rgba('+p.map(c=>clip(round(c),0,255)).join(',')+','+unit(alpha)+')'}
 let outline=keys.map(q=>point(q,-1)).concat([...keys].reverse().map(q=>point(q,1)))
 g.fillStyle=css(paint,.86);g.beginPath();g.moveTo(...outline[0]);for(let p of outline.slice(1))g.lineTo(...p);g.closePath();g.fill()
 g.lineCap='round';g.lineJoin='round'
 let hairs=round(max(1,w*.53)*pattern)
 for(let h=0;h<hairs;h++){
    let t=rnd()*2-1
    let power=body*((rnd()-.46)*69-29*t)
    g.strokeStyle=css(paint.map(v=>v+power),.22+.44*rnd());g.lineWidth=.41+min(2.34,w*.107)*rnd()
    g.beginPath()
    for(let j=0;j<keys.length;j++){
       let p=point(keys[j],t+(rnd()-.5)*.071)
       if(j===0)g.moveTo(...p);else g.lineTo(...p)
    }
    g.stroke()
 }
}
function metric(){
 const q=array(out);let sum=0
 for(let i=0;i<input.length;i+=4)sum+=err(color(input,i),color(q,i))
 return sum/(W*H)
}
begin()
if(view===1){
 g.drawImage(source,0,0);g.fillStyle='#14171592';g.fillRect(0,0,W,H)
 for(let j=9;j<H;j+=12)for(let i=9;i<W;i+=12){
   let a=orient(i,j),k=angles[at(i,j)+2]/255,r=3.94
   g.strokeStyle=k>.42?'#f7da86':'#c1dee0';g.lineWidth=.91+1.05*k
   g.beginPath();g.moveTo(i-r*cos(a),j-r*sin(a));g.lineTo(i+r*cos(a),j+r*sin(a));g.stroke()
 }
}else{
 const radii=[W*.036,W*.015,W*.0065,W*.0029].map(x=>max(1.42,x*scale))
 for(let l=0;l<level;l++){
   let r=radii[l],s=max(1.6,r*(l===0?.63:.72)),ref=softened(.36*r),prev=array(out),todo=[]
   let before=strokes.length
   for(let y=0;y<H;y+=s)for(let x=0;x<W;x+=s){
     let u=x+s*(.18+.64*rand()),v=y+s*(.18+.64*rand()),i=at(u,v)
     let diff=err(color(ref,i),color(prev,i))
     let k=angles[i+2]/255
     if(l&&diff<(10.4-1.72*l)*thin&&k<.52)continue
     todo.push([clip(u,0,W-1),clip(v,0,H-1)])
   }
   for(let i=todo.length-1;i>0;i--){let j=floor(rand()*(i+1));[todo[i],todo[j]]=[todo[j],todo[i]]}
   for(let v of todo)generate(v,ref,r,l)
   logs.push({layer:l+1,width:r,marks:strokes.length-before,error:metric()})
 }
}
function replay(list){
 begin();for(let it of list)drawStroke(it)
 return out
}
return {out,logs,strokes,replay}
}
if(typeof module!=='undefined')module.exports=painter103
