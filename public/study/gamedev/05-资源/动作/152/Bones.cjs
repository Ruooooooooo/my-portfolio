const Bones=(()=>{
 function mul(A,B){return A.map(row=>row.map((_,c)=>row.reduce((sum,v,k)=>sum+v*B[k][c],0)))}
 function inv(A){
  let B=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,1]]
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
     B[i][j]=A[j][i];B[i][3]-=A[j][i]*A[j][3]
  }
  return B
 }
 const id=[[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]]
 function at(src,frame,k){
   const b=src.rest[k],parent=b.parent,m=src.frames[frame].bones
   const R=b.bind,P=m[k],B=parent?src.rest[parent].bind:id,Q=parent?m[parent]:id
   let L0=mul(inv(B),R),local=mul(inv(Q),P),change=mul(inv(L0),local),fit=mul(mul(Q,L0),change)
   let diff=Math.hypot(...fit.flat().map((v,i)=>v-P.flat()[i]))
   return {R,P,L0,local,change,fit,diff,parent}
 }
 return {mul,inv,at}
})()
if(typeof module==='object')module.exports=Bones
