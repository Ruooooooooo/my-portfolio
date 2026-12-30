function compareBeacon(pixels,binary,w,h){
 const n=w*h
 if(pixels.length!==4*n||binary.length!==4*n)throw Error('同尺寸 RGBA')
 let label=new Uint8Array(n),front=[]
 let total=0,high=0,center=0,dark=0
 const luma=i=>.2126*pixels[4*i]+.7152*pixels[4*i+1]+.0722*pixels[4*i+2]
 for(let i=0;i<n;i++){
  let y=luma(i);total+=y;if(y<38)dark++
  if(binary[4*i]>226){
   label[i]=1;front.push(i);center+=y
   if(pixels[4*i]>=254||pixels[4*i+1]>=254||pixels[4*i+2]>=254)high++
  }
 }
 let size=front.length
 if(size===0)return {area:0,mean:total/n,dark:dark/n}
 let ring=0,count=0
 for(let step=1;step<=9;step++){
  let next=[]
  const add=k=>{
   if(label[k])return
   label[k]=2;next.push(k)
   if(step>=3){ring+=luma(k);count++}
  }
  for(let i of front){
   let lo=Math.max(-1,-Math.floor(i/w)),hi=Math.min(1,h-1-Math.floor(i/w)),x=i%w
   for(let dy=lo;dy<=hi;dy++){
    if(x>0)add(i+dy*w-1)
    add(i+dy*w)
    if(x<w-1)add(i+dy*w+1)
   }
  }
  front=next
 }
 return {area:size,mean:total/n,dark:dark/n,nearClip:high/size,lamp:center/size,ringPixels:count,ring:count?ring/count:null,diff:count?center/size-ring/count:null}
}
if(typeof module!=='undefined')module.exports=compareBeacon
