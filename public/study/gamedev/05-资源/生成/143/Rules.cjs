// N2. Original 2D educational implementation. x,y in lattice units. Period is an integer cell count.
const N2=(()=>{
const mix=(a,b,t)=>a+(b-a)*t,clamp=t=>Math.min(1,Math.max(0,t)),fade=t=>t*t*t*(t*(t*6-15)+10)
function smooth(a,b,t){let u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
function hash(x,y,s,period=0){
 if(period){x=(x%period+period)%period;y=(y%period+period)%period}
 let v=Math.imul(x,0x9e3779b1)^Math.imul(y,0x85ebca6b)^Math.imul(s+71,0x27d4eb2d)
 v=Math.imul(v^(v>>>16),0x45d9f3b);v=Math.imul(v^(v>>>15),0x119de1f3)
 return (v^(v>>>16))>>>0
}
const uniform=(i,j,s,p=0)=>hash(i,j,s,p)/4294967296,dirs=Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)])
function grad(i,j,dx,dy,s,p){
 let d=dirs[hash(i,j,s,p)&15];return d[0]*dx+d[1]*dy
}
function perlin(x,y,s=1,p=0){
 let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=fade(a),v=fade(b)
 return 1.45*mix(mix(grad(i,j,a,b,s,p),grad(i+1,j,a-1,b,s,p),u),
                 mix(grad(i,j+1,a,b-1,s,p),grad(i+1,j+1,a-1,b-1,s,p),u),v)
}
function simplex(x,y,s=1){
 let F=(Math.sqrt(3)-1)/2,G=(3-Math.sqrt(3))/6,k=(x+y)*F,i=Math.floor(x+k),j=Math.floor(y+k)
 let u=x-i+(i+j)*G,v=y-j+(i+j)*G
 function part(dx,dy){
   let a=u-dx+(dx+dy)*G,b=v-dy+(dx+dy)*G,t=.5-a*a-b*b
   if(t<=0)return 0
   return t**4*grad(i+dx,j+dy,a,b,s,0)
 }
 return 92*(part(0,0)+(u>v?part(1,0):part(0,1))+part(1,1))
}
function cell(x,y,s=1,p=0,R=2){
 let X=Math.floor(x),Y=Math.floor(y),a=Infinity,b=Infinity,id=0
 for(let j=Y-R;j<=Y+R;j++)for(let i=X-R;i<=X+R;i++){
   let u=i+.15+.7*uniform(i,j,s,p)-x,v=j+.15+.7*uniform(i,j,s+101,p)-y
   let d=u*u+v*v
   if(d<a){b=a;a=d;id=uniform(i,j,s+317,p)}
   else if(d<b)b=d
 }
 return [Math.sqrt(a),Math.sqrt(b),id]
}
function fbm(x,y,s=1,count=5,g=.48,p=0,foot=0){
 let f=1,amp=1,sum=0,norm=0
 for(let k=0;k<count;k++){
    let w=1-smooth(.23,.5,foot*f)
    if(w>0)sum+=amp*w*perlin(x*f,y*f,s+29*k,p*f)
    norm+=amp;amp*=g;f*=2
 }
 return sum/norm
}
function coast(x,y,o={}){
 let {seed=9,oct=5,gain=.52,warp=.48,foot=0,tide=.57}=o
 let dx=fbm(x*3,y*3,seed+73,3,.55,3,foot*3),dy=fbm(x*3,y*3,seed+49,3,.55,3,foot*3)
 let X=x+warp*dx/5,Y=y+warp*dy/5
 let [a,b,id]=cell(X*8,Y*8,seed,8)
 let rock=fbm(X*8,Y*8,seed,oct,gain,8,foot*8),crack=b-a
 let lip=smooth(.02,.16,crack),cleft=1-smooth(.01,.045,crack)
 let rough=.18+.3*id+.20*lip+.13*rock-.12*cleft
 let shore=fbm(x*3,1.7+1.6*y,seed+15,4,.5,3,foot*3)
 let land=tide-y+.33*shore+.048*rock+.11*(rough-.47)
 return {dx,dy,a,b,id,rock,crack,lip,cleft,rough,land}
}
function color(x,y,o={},mode=5){
 let s=o.seed??9,g=v=>{let a=Math.round(255*clamp(v));return [a,a,a]}
 if(mode===0)return g(.5+.6*perlin(x*8,y*8,s,8))
 if(mode===1)return g(.5+.55*simplex(x*6,y*6,s))
 if(mode===2){let [a,b]=cell(x*8,y*8,s,8);return g(1-1.8*(b-a))}
 if(mode===3)return g(.5+.8*fbm(x*8,y*8,s,o.oct??5,o.gain??.52,8,(o.foot??0)*8))
 let {rock,id,crack,lip,rough,land}=coast(x,y,o)
 if(mode===4)return g(rough)
 let rgb=(p,q,t)=>p.map((c,i)=>mix(c,q[i],clamp(t)))
 let beach=rgb([59,57,54],[227,179,114],rough*1.45-.18)
 let dry=smooth(.02,.13,land)
 let stone=rgb([44,76,75],beach,.21+.79*dry)
 stone=rgb(stone,[245,219,153],.27*smooth(.09,.16,crack)*(1-smooth(.16,.21,crack))*dry)
 stone=rgb(stone,[51,77,52],.72*smooth(.1,.26,land)*smooth(.39,.69,id+.4*rock))
 let water=rgb([25,62,86],[88,191,175],smooth(-.48,.06,land))
 let wave=Math.sin(land*75+rock*3+perlin(x*18,y*7,s,18)*2)
 let foam=(1-smooth(.008,.024,Math.abs(land)))+.38*smooth(.68,.99,wave)*smooth(-.29,-.06,land)*(1-smooth(-.01,0,land))
 let pix=rgb(water,stone,smooth(-.012,.012,land))
 return rgb(pix,[251,246,211],foam).map(c=>Math.round(c))
}
return {mix,clamp,smooth,fade,hash,uniform,perlin,simplex,cell,fbm,coast,color}
})()
if(typeof module==='object')module.exports=N2
