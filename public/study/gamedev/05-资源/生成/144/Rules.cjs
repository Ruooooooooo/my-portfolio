const Scatter=(()=>{
const W=32,H=20
function rng(s){let state=s|0;return ()=>{state=state+0x6d2b79f5|0;let a=state;a=Math.imul(a^(a>>>15),a|1);a^=a+Math.imul(a^(a>>>7),a|61);return ((a^(a>>>14))>>>0)/4294967296}}
function road(x,y){
 let a=x-18,b=y-13,dx=14,dy=-7,k=Math.min(1,Math.max(0,(a*dx+b*dy)/(dx*dx+dy*dy)))
 return Math.hypot(a-dx*k,b-dy*k)
}
function gap(x,y){
 let edge=Math.min(x,y,W-x,H-y),boat=Math.abs(x-16)-2
 let hut=Math.hypot(Math.max(4.4-x,0,x-10.4),Math.max(7.2-y,0,y-12.4))
 return Math.min(edge,boat,hut,road(x,y)-.85)
}
function density(x,y){return .05+.95*(.5+.5*Math.cos(x*.54-y*.21))**2}
function run({mode='disk',seed=31,r=1.4,k=22,radius=.4,useMask=false,restart=true,limit=148}={}){
 if(!(r>=.5&&r<=5&&radius>=0&&radius<=1.2&&k>=1&&k<=100&&limit<=3000))throw Error('range')
 let R=rng(seed),list=[],active=[],grid=new Map(),cell=r/Math.SQRT2,nx=Math.ceil(W/cell),stats={outside:0,weight:0,close:0,proposals:0,checks:0,starters:0}
 function accept(x,y,avoid){
  stats.proposals++
  if(gap(x,y)<radius){stats.outside++;return false}
  if(useMask&&R()>density(x,y)){stats.weight++;return false}
  let u=Math.floor(x/cell),v=Math.floor(y/cell)
  if(avoid){
   for(let b=Math.max(0,v-2);b<=v+2;b++)for(let a=Math.max(0,u-2);a<=Math.min(nx-1,u+2);a++){
    let old=grid.get(a+b*nx)
    if(old===undefined)continue
    let [X,Y]=list[old];stats.checks++
    if((x-X)**2+(y-Y)**2<r*r){stats.close++;return false}
   }
   grid.set(u+v*nx,list.length);active.push(list.length)
  }
  list.push([x,y]);return true
 }
 if(mode==='disk'){
  function start(){for(let m=0;m<256;m++)if(accept(R()*W,R()*H,true)){stats.starters++;return true}return false}
  for(let valid=start();valid;valid=restart&&start()){
   while(active.length){
    let i=Math.floor(R()*active.length),p=list[active[i]],made=false
    for(let j=0;j<k;j++){
     let radius=r*Math.sqrt(1+3*R()),a=R()*2*Math.PI
     if(accept(p[0]+radius*Math.cos(a),p[1]+radius*Math.sin(a),true)){made=true;break}
    }
    if(!made){active[i]=active[active.length-1];active.pop()}
   }
  }
 }else if(mode==='random'){
    for(let i=0;i<limit*20&&list.length<limit;i++)accept(W*R(),H*R(),false)
 }else{
    for(let i=0;i<W/r;i++)for(let j=0;j<H/r;j++){
     let x=(i+(mode==='jitter'?R():.5))*r,y=(j+(mode==='jitter'?R():.5))*r
     accept(x,y,false)
    }
 }
 return {list,stats}
}
function measure(points,r,physical=.4){
 let min=Infinity,pair=null,close=0,overlap=0,bad=0,left=0
 for(let i=0;i<points.length;i++){
    let [x,y]=points[i]
    if(gap(x,y)<physical-1e-8)bad++
    if(x<16)left++
    for(let j=0;j<i;j++){
      let d=Math.hypot(x-points[j][0],y-points[j][1])
      if(d<min){min=d;pair=[i,j]}
      if(d<r-1e-8)close++
      if(d<2*physical-1e-8)overlap++
    }
 }
 return {count:points.length,left,right:points.length-left,min:Number.isFinite(min)?min:null,pair,close,overlap,bad}
}
return {W,H,rng,gap,road,density,run,measure}
})()
if(typeof module==='object')module.exports=Scatter
