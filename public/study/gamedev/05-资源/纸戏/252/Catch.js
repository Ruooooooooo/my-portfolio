const CatchPaper=(()=>{
 const A=TidePrint,E=PaperDesk,cut=A.bb
 const hit=new Map()
 function contains(z,t,x,y){
    const [u,v]=E.unrotate(z,x,y),[x0,y0,w,h]=cut[z.kind]
    if(u<x0||u>=x0+w||v<y0||v>=y0+h)return false
    let key=z.kind+':'+t
    if(!hit.has(key)){
       if(hit.size>=20)hit.delete(hit.keys().next().value)
       let box=document.createElement('canvas');box.width=w;box.height=h
       let c=box.getContext('2d',{willReadFrequently:true})
       c.translate(-x0,-y0);A.piece(c,z.kind,t)
       hit.set(key,c.getImageData(0,0,w,h).data)
    }
    let b=hit.get(key)
    return b[(Math.floor(u-x0)+w*Math.floor(v-y0))*4+3]>48
 }
 function pick(s,t,x,y){
    if(x<0||x>E.W||y<0||y>E.H)return []
    return s.parts.filter(p=>contains(E.S.pose(p,t),t,x,y)).map(p=>p.id).reverse()
 }
 function corners(z){
   let [x,y,w,h]=cut[z.kind],a=z.r*Math.PI/180,k=z.s/100
   return [[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x+w*.5,y]].map(([u,v])=>[z.x+k*(u*Math.cos(a)-v*Math.sin(a)),z.y+k*(u*Math.sin(a)+v*Math.cos(a))])
 }
 return {contains,pick,corners}
})()
