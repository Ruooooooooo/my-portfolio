// Deterministic orthographic, opaque, pixel-centre triangle coverage. No post effects.
function unpack135(raw){
 let buf=new DataView(raw.buffer,raw.byteOffset,raw.byteLength)
 if(raw.length%48!==0)throw Error('invalid .bin')
 let meshes=[[],[],[]]
 for(let p=0;p<raw.length;p+=16){
   let x=buf.getInt16(p,true)/5000,y=buf.getInt16(p+2,true)/5000,z=buf.getInt16(p+4,true)/5000
   let nx=buf.getInt8(p+6)/127,ny=buf.getInt8(p+7)/127,nz=buf.getInt8(p+8)/127
   let l=.54+.52*Math.max(0,(-.32*nx-.62*ny+.84*nz)/1.092)+.22*Math.max(0,nx)
   let rgb=[9,10,11].map(k=>Math.min(255,Math.max(0,raw[p+k]*l+raw[p+14]*51)))
   meshes[raw[p+12]].push(x,y,z,...rgb)
 }
 return meshes.map(v=>new Float64Array(v))
}
function paint135(mesh,az,ppm,el=22){
 const n=Math.round(5*ppm),rgba=new Uint8ClampedArray(n*n*4),depth=new Float64Array(n*n).fill(-Infinity)
 const a=az*Math.PI/180,b=el*Math.PI/180,c=Math.cos(a),s=Math.sin(a),h=Math.sin(b),q=Math.cos(b)
 const p=new Float64Array(9)
 for(let f=0;f<mesh.length;f+=18){
   for(let i=0;i<3;i++){
    let j=f+i*6,x=mesh[j],y=mesh[j+1],z=mesh[j+2]-1.54,t=s*x-c*y
    p[i*3]=(x*c+y*s)*ppm+n/2
    p[i*3+1]=(-h*t+q*z)*(-ppm)+n/2
    p[i*3+2]=q*t+h*z
   }
   let x=p[0],y=p[1],ax=p[3]-x,ay=p[4]-y,bx=p[6]-x,by=p[7]-y,d=ax*by-ay*bx
   if(Math.abs(d)<1e-9)continue
   let endX=Math.min(n-1,Math.floor(Math.max(x,p[3],p[6])-.5)),endY=Math.min(n-1,Math.floor(Math.max(y,p[4],p[7])-.5))
   let minX=Math.max(0,Math.ceil(Math.min(x,p[3],p[6])-.5)),minY=Math.max(0,Math.ceil(Math.min(y,p[4],p[7])-.5))
   for(let row=minY;row<=endY;row++)for(let col=minX;col<=endX;col++){
     let j=col+row*n,dx=col+.5-x,dy=row+.5-y,t=(dx*by-dy*bx)/d,u=(ax*dy-ay*dx)/d,v=1-t-u
     if(t< -1e-8||u< -1e-8||v< -1e-8)continue
     let z=p[2]*v+p[5]*t+p[8]*u
     if(z<=depth[j])continue
     depth[j]=z
     for(let k=0;k<3;k++)rgba[4*j+k]=mesh[f+3+k]*v+mesh[f+9+k]*t+mesh[f+15+k]*u
     rgba[4*j+3]=255
   }
 }
 return {n,rgba}
}
function compare135(ref,test){
 if(ref.n!==test.n)throw Error('size')
 let A=ref.rgba,B=test.rgba,U=0,X=0,rgb=0,rgba=new Uint8ClampedArray(A.length)
 for(let i=0;i<A.length;i+=4){
   if(A[i+3]||B[i+3]){
    U++
    if(A[i+3]!==B[i+3]){
      X++;rgba[i]=253;rgba[i+1]=63;rgba[i+2]=67
    }else{
      let e=(Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2]))/3
      rgb+=e;rgba[i]=e*2.3;rgba[i+1]=e*3.4;rgba[i+2]=e*4.7
    }
   }
   rgba[i+3]=255
 }
 return {n:ref.n,rgba,union:U,coverage:X,lostOrAdded:X/Math.max(1,U),insideMAE:rgb/Math.max(1,U-X)}
}
if(typeof module!=='undefined'){
 module.exports={unpack135,paint135,compare135}
 if(require.main===module){
   const fs=require('node:fs'),path=require('node:path'),model=unpack135(fs.readFileSync(path.join(__dirname,'lods.bin')))
   let results=[]
   for(let ppm of [12,30,68])for(let az of [0,32,65,90,140,180,226,315]){
     let ref=paint135(model[0],az,ppm)
     for(let k=0;k<3;k++){
       let {union,coverage,lostOrAdded,insideMAE}=compare135(ref,paint135(model[k],az,ppm))
       if(k===0&&(coverage!==0||insideMAE!==0))throw Error('A to A')
       results.push({ppm,az,lod:k,union,coverage,lostOrAdded,insideMAE})
     }
   }
   console.table(results.filter(r=>r.az===32))
   for(let k=1;k<=2;k++)console.log(k,'worst contour',results.filter(r=>r.lod===k).sort((a,b)=>b.lostOrAdded-a.lostOrAdded)[0])
   if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(results,null,2),{flag:'wx'})
 }
}
