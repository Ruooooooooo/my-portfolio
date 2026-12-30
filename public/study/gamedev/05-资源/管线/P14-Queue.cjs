// Orthographic queue model for the P14 scene. No Unity runtime.
function Port14(){
 const {max,min,hypot,sqrt,round}=Math
 const L=hypot(.45,.74,.62),lin=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4
 const srgb=c=>255*(c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055)
 const jade=[.046,.47,.44],ink=[.069,.1,.17],gold=[1,.72,.32],red=[.92,.21,.08]
 function render(options={}){
   let {rev=false,glass=true,write=false,cut=3,mode=0,layer=true}=options
   const w=480,h=270,N=w*h,data=new Uint8ClampedArray(4*N),depth=new Float32Array(N).fill(1e4),col=new Float32Array(3*N),count=new Uint8Array(N)
   for(let i=0;i<N;i++)col.set([lin(.035),lin(.11),lin(.18)],3*i)
   function draw(x,y,z,sx,sy,tint,ball=false,a=1){
      tint=tint.map(lin)
      for(let py=0;py<h;py++)for(let px=0;px<w;px++){
         let u=((px+.5-240)/50-x)/sx,v=((135-py-.5)/50+1.4-y)/sy
         if(Math.abs(u)>.5||Math.abs(v)>.5)continue
         let j=py*w+px,q=4*(u*u+v*v)
         if(ball&&q>1)continue
         let nx=ball?2*u:0,ny=ball?2*v:0,nz=ball?-sqrt(1-q):-1
         let d=7+z+(ball?sx*.5*nz:0)
         if(d>depth[j])continue
         if(a===1||write)depth[j]=d
         count[j]++
         let ndl=(-.45*nx+.74*ny-.62*nz)/L,k=.52+(ndl>=.03?.26:0)+(ndl>=.54?.22:0)
         for(let m=0;m<3;m++){
            let src=mode===0?tint[m]*k:[nx,ny,nz][m]*.5+.5
            col[3*j+m]=col[3*j+m]*(1-a)+src*a
         }
      }
   }
   if(cut>0){
     draw(0,-.2,1,7,.3,jade);draw(-1,2.74,1,3,.24,red)
     for(let i=0;i<2;i++)draw(-2+i*2.08,1.2,1,.2,3,ink)
     draw(2.16,2.43,2,1.41,1.41,gold,true)
     if(layer)draw(-.935,1.77,.9,.9,1.16,gold,true)
   }
   let blue=[-.14,1.15,-.5,2.65,1.8,[.07,.48,.98],false,.5],orange=[.65,1.48,-1.5,2.47,1.66,[1,.33,.06],false,.5]
   if(cut>1&&glass)draw(...(rev?orange:blue))
   if(cut>2&&glass)draw(...(rev?blue:orange))
   for(let j=0;j<N;j++){
      for(let k=0;k<3;k++)data[4*j+k]=srgb(mode===2?min(1,count[j]*.24):col[3*j+k])
      data[4*j+3]=255
   }
   return {data,w,h,depth,count,col}
 }
 return {render}
}
if(typeof module!=='undefined')module.exports=Port14
