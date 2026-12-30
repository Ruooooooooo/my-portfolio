// node 089-Caustic.cjs. White indicates more arrivals than a flat interface.
const {Sea}=require('./088-Ocean.js'),png=require('./png.cjs'),path=require('node:path');
const n=256,m=768,w=24,sea=new Sea(n,w),tile=(x,n)=>(x%n+n)%n;
function trace(gain,bottom,name){
 sea.frame(2,.51,3,.74,gain);
 const area=new Float64Array(n*n);
 function add(x,y,s){
   let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;
   for(let k=0;k<2;k++)for(let j=0;j<2;j++)area[tile(a+k,n)+n*tile(b+j,n)]+=s*(k?u:1-u)*(j?v:1-v);
 }
 for(let j=0;j<m;j++)for(let i=0;i<m;i++){
   let x=(i+.5)*n/m,y=(j+.5)*n/m,a=x|0,b=y|0,u=x-a,v=y-b;
   function at(arr){let c=0;for(let s=0;s<2;s++)for(let t=0;t<2;t++)c+=arr[(a+s)%n+n*((b+t)%n)]*(s?u:1-u)*(t?v:1-v);return c}
   let nx=at(sea.nx),ny=at(sea.ny),nz=at(sea.nz);
   let norm=Math.hypot(nx,ny,nz);nx/=norm;ny/=norm;nz/=norm;
   let eta=1/1.333,f=eta*ny-Math.sqrt(Math.max(0,1-eta*eta*(1-ny*ny)));
   let t=(bottom+at(sea.h))/(eta-f*ny);
   // Vertical lighting. The emitter follows the displaced horizontal footprint.
   // The Jacobian weight estimates the fraction of the horizontal beam intercepted.
   const diff=(field,ax,az)=>(field[tile(a+ax,n)+n*tile(b+az,n)]-field[tile(a-ax,n)+n*tile(b-az,n)])/(2*sea.dx);
   let J=(1+diff(sea.ox,1,0))*(1+diff(sea.oz,0,1))-diff(sea.ox,0,1)*diff(sea.oz,1,0);
   if(J<=0)throw Error('overturned surface');
   add(x+(at(sea.ox)+t*f*nx)/sea.dx,y+(at(sea.oz)+t*f*nz)/sea.dx,J*n*n/(m*m));
 }
 let sum=0,max=0,min=Infinity;
 for(let f of area){sum+=f;min=Math.min(min,f);max=Math.max(max,f)}
 console.log(name,'mean',sum/(n*n),'min',min,'max',max);
 if(Math.abs(sum/n/n-1)>.001)throw Error('energy accounting');
 png(path.join(__dirname,name+'.png'),n,n,(x,y)=>{
   let f=area[x+n*y],g=Math.round(255*f/(f+1));
   return [g,g,g,255];
 });
}
trace(0,4,"089-Flat");trace(1,2,"089-Near");trace(1,6,"089-Deep");trace(1,10,"089-Rays");
