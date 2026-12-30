// One interior distance function, reused for the printed tiles and the map.
// x,y are in one square, from 0 to 1. Positive = wet. Read corners clockwise.
function Glaze(){
 const cache=new Map(),size=128,pad=4,step=size+2*pad
 function field(n,x,y){
   const east=x>=.5,south=y>=.5
   const X=east?1-x:x,Y=south?1-y:y
   const a=n&(east?2:8),b=n&(south?4:1)
   const c=n&(east?(south?32:16):(south?64:128))
   let d=.5
   if(a&&b){if(!c)d=Math.hypot(X,Y)}
   else if(a)d=Y
   else if(b)d=X
   else {
     const r=.42
     d=r-Math.hypot(Math.max(0,r-X),Math.max(0,r-Y))
   }
   return d
 }
 function colour(d){
   if(d<.039)return 0
   if(d<.064)return 1
   if(d<.093)return 2
   if(d<.113)return 3
   if(d<.16)return 4
   if(d<.18)return 2
   if(d<.224)return 5
   return 6
 }
 const inks=[[0,0,0],[19,51,105],[252,245,216],[14,54,114],[99,166,186],[42,104,150],[19,73,130]]
 function one(n){
   if(cache.has(n))return cache.get(n)
   const c=document.createElement('canvas');c.width=c.height=size
   const g=c.getContext('2d',{willReadFrequently:true}),bytes=g.createImageData(size,size)
   for(let j=0,k=0;j<size;j++)for(let i=0;i<size;i++,k+=4){
      let r=0,t=0,b=0,a=0
      for(let y of [.125,.375,.625,.875])for(let x of [.125,.375,.625,.875]){
        let c=colour(field(n,(i+x)/size,(j+y)/size))
        if(c){r+=inks[c][0];t+=inks[c][1];b+=inks[c][2];a++}
      }
      if(a){bytes.data[k]=r/a;bytes.data[k+1]=t/a;bytes.data[k+2]=b/a;bytes.data[k+3]=255*a/16}
   }
   g.putImageData(bytes,0,0);cache.set(n,c);return c
 }
 function makeAtlas(list,cols){
   let c=document.createElement('canvas');c.width=cols*step;c.height=Math.ceil(list.length/cols)*step
   let g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false
   let pieces=[]
   list.forEach((tile,k)=>{
     let x=step*(k%cols)+pad,y=step*Math.floor(k/cols)+pad,source=one(tile)
     // Extrude each edge and corner into four padding pixels.
     let cuts=[[0,1,-pad,pad],[0,size,0,size],[size-1,1,size,pad]]
     for(let [a,b,i,j] of cuts)for(let [d,e,r,s] of cuts)g.drawImage(source,a,d,b,e,x+i,y+r,j,s)
     pieces.push({tile,x,y,w:size,h:size})
   })
   return {c,data:{width:c.width,height:c.height,origin:'top-left',unit:'pixels',pad,tiles:pieces}}
 }
 function key(api){
   let valid=new Set(),basis=new Set(),pairs=[]
   for(let i=0;i<256;i++){
      let packed=api.classify(i)
      let n=(packed>>8)&255,b=(packed>>16)&255,t=packed>>24
      valid.add(n);basis.add(b)
      pairs.push({raw:i,edge:n,base:b,turns:t})
   }
   let sorted=s=>[...s].sort((a,b)=>a-b)
   return {valid:sorted(valid),basis:sorted(basis),pairs}
 }
 return {field,one,makeAtlas,key,size,pad}
}
