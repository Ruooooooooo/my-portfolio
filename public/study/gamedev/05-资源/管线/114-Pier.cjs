// 114. Software model of the depth/stencil decision. Not an Unreal Engine capture.
function Pier114(model,n=256){
 const {min,max,round,abs,sin,cos,floor}=Math,geo=model.render(model.model(32),{side:n,cut:32}),N=n*n
 const at=(x,y)=>min(n-1,max(0,y))*n+max(0,min(n-1,x)),ids=[5,9]
 const src=new Uint8ClampedArray(N*3),lamp=new Float32Array(N)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let v=(n-1-y)*n+x,j=y*n+x
    if(geo.idx[v]!==-1){
       lamp[j]=415-133*geo.z[v]
       let rgb=geo.pixel(x,n-1-y)
       for(let i=0;i<3;i++)src[j*3+i]=rgb[i]
    }
 }
 function frame(o={}){
    let {tag=5,bias=1,kind=2,axis=138,z=215,extra=false,shift=0}=o
    const field=new Float32Array(N*4),color=new Uint8ClampedArray(N*4),board=new Uint8Array(N),mask=new Uint8Array(N),test=new Uint8Array(N)
    let paint=(k,r,g,b)=>{color[4*k]=r;color[4*k+1]=g;color[4*k+2]=b;color[4*k+3]=255}
    for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++,k++){
       let f=1+.046*cos(x*.31+y*.11)+.076*sin(x*.83),X=x*256/n,Y=y*256/n
       let s=890,c=2000,t=0
       let wave=((x+y*.14)%28<2)?.75:1
       paint(k,22*f*wave,46*f*wave,54*f*wave)
       if(lamp[k]){
          t=5;c=s=lamp[k]
          paint(k,src[k*3],src[k*3+1],src[k*3+2])
       }
       // A second tagged prop partly overlaps the same screen pixels.
       if((X-179)**2+(Y-191)**2<18**2){
          if(302<c){t=9;c=302}
          if(302<s){
             s=302;paint(k,27,134,128)
             if((X-179)**2+(Y-191)**2>14**2||abs(Y-191)<2)paint(k,222,171,81)
          }
       }
       let v=Y-axis+.143*(X-128)
       if(abs(v)<23&&X<225){
          if(extra&&z<c){c=z;t=9}
          if(z<s){
             board[k]=1;s=z
             let q=1+.102*sin(.86*v+1.16*cos(X*.06))+.039*sin(X*.75)
             if(v< -19)q=1.52
             if(v>15&&v<17||v>21)q=.42
             paint(k,87*q,51*q,36*q)
             if((X-203)**2+(v-1)**2<3**2)paint(k,206,142,62)
          }
       }
       field[4*k]=s;field[4*k+1]=c;field[4*k+2]=t;field[4*k+3]=1
    }
    let drawn=0,onBoard=0,miss=0,leaked=0
    for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++,k++){
       let s=field[4*k],visible=false,ideal=false,mid=false,right=false
       for(let [u,v] of [[0,0],[-1,0],[1,0],[0,-1],[0,1]]){
          let j=4*at(x+u,y+v),m=4*at(x+u+shift,y+v),d=field[m+1],id=field[m+2],ok=id===tag
          let pass=ok&&(kind===0||d<=field[j]+bias&&(kind===1||d<=s+bias))
          let expected=field[j+2]===tag&&field[j+1]<=field[j]+1&&field[j+1]<=s+1
          if(!u&&!v){mid=pass;right=expected}
          else{visible ||= pass;ideal ||= expected}
       }
       let show=visible&&!mid,gold=ideal&&!right
       if(show){drawn++;onBoard+=board[k]}
       if(show&&!gold)leaked++
       if(!show&&gold)miss++
       mask[k]=show;test[k]=gold
    }
    return {field,color,mask,board,test,stats:{drawn,onBoard,miss,leaked}}
 }
 function picture(a,view=0){
    let col=new Uint8ClampedArray(a.color)
    for(let k=0;k<N;k++)for(let j=0;j<3;j++){
       let c=col[4*k+j]
       if(!view&&a.mask[k])c=[255,219,93][j]
       if(view===2)c=255*min(1,a.field[k*4]/900)
       if(view===3)c=255*min(1,a.field[k*4+1]/900)
       if(view===4)c=a.field[k*4+2]===5?[249,174,59][j]:a.field[k*4+2]===9?[51,185,188][j]:16
       if(view===5)c=a.mask[k]?255:8
       if(view===6)c=a.mask[k]&&!a.test[k]?[255,74,20][j]:!a.mask[k]&&a.test[k]?[27,194,226][j]:16
       col[k*4+j]=c
    }
    return col
 }
 return {n,frame,picture}
}
if(typeof module!=='undefined')module.exports=Pier114
