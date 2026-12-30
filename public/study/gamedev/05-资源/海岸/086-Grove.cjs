// A deterministic tree with separate branch fans, grass roots and one plane.
const {Mesh,norm,seed,hash}=require('./mesh.cjs');
let g=new Mesh(),rand=seed(17411),pi=Math.PI;
let add=(a,b,s=1)=>a.map((v,i)=>v+s*b[i]),cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
function branch(A,B,r,t){
 const ax=norm(add(B,A,-1)),u=norm(cross(ax,[0,0,1])),v=norm(cross(u,ax));
 g.grid(11,4,(s,h)=>{
   let dn=add(u.map(k=>k*Math.cos(s*pi*2)),v,Math.sin(s*pi*2));
   let p=add(add(A,add(B,A,-1),h),dn,r+(t-r)*h);
   return [p,[s,h],dn,[...A,.2]];
 });
}
function frond(P,d,w,h,hub,grass=false){
 const right=[Math.cos(d),0,Math.sin(d)],lean=[-right[2],0,right[0]];
 const angle=grass?rand()*.61:(rand()-.37)*2.12,offset=rand()*.43-.215;
 const up=norm(add(add([0,Math.cos(angle),0],lean,Math.sin(angle)),right,offset));
 const N=norm(cross(up,right));
 g.grid(1,grass?4:2,(u,v)=>{
   let p=add(add(add(P,up,h*v),right,(u-.5)*w),lean,h*v*v*(grass?.25:.19));
   return [p,[u,v],N,[...hub,grass?.52:.96]];
 });
}
let root=[-.46,-.08,.4],elbow=[-.33,1.43,.41],tip=[-.03,2.35,.53];
branch(root,elbow,.224,.159);branch(elbow,tip,.16,.068);
function bough(A,H,r){
  let end=add(A,add(H,A,-1),.79);branch(A,end,r*.114,r*.06);
  for(let i=0;i<7;i++){
    let a=rand()*2*pi,v=[Math.sin(a),rand()*.9-.234,Math.cos(a)];
    branch(end,add(H,v,r*.42),r*.042,r*.016);
  }
  for(let j=0;j<146;j++){
    let az=2*pi*rand(),t=rand()*2-1,d=Math.sqrt(1-t*t),L=r*Math.cbrt(rand());
    let off=[d*Math.cos(az),t*.64,d*Math.sin(az)];
    let p=add(H,off,L);p[1]-=r*.18;
    frond(p,az+rand()*pi,r*(.38+.31*rand()),r*(.36+.41*rand()),H);
  }
}
for(let i=0;i<6;i++){
 let theta=i*2.4,r=.84+rand()*.32;
 bough(i===5?tip:elbow,[Math.cos(theta)*1.07-.17,1.86+i*.185,Math.sin(theta)*.97+.48],r);
}
bough(tip,[-.18,3.05,.42],1.13);
for(let j=0;j<1120;j++){
 let x=(rand()-.5)*8,z=(rand()-.5)*6+.52;
 let d=Math.abs(x-.89-.5*Math.sin(1.6*z));
 if(d<.45&&rand()>.01)continue;
 let f=Math.min(1,Math.max(.19,(d-.3)*1.72))*(.6+.74*rand());
 for(let k=0;k<3;k++){
   let az=rand()*pi*2,p=[x+.055*Math.sin(az),-.02,z+.055*Math.cos(az)];
   frond(p,az,f*(.096+.17*rand()),f*(.22+.32*rand()),p,true);
 }
}
g.grid(1,1,(u,v)=>[[(u-.5)*18,-.03,(v-.5)*16],[u,v],[0,1,0],[0,0,0,0]]);
g.save('086-Grove');
