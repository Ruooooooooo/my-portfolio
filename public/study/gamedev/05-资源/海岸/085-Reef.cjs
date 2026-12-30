// node 085-Reef.cjs
const {Mesh,norm,seed,sat,ss,noise}=require('./mesh.cjs');
const rng=seed(116);
const reef=new Mesh();
const sub=(p,q)=>p.map((v,k)=>v-q[k]),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
function rock(x,y,z,w,h,d,turn,k,n=60){
   function pos(u,v){
     let a=u*Math.PI*2,vv=.996*(v-.5)*Math.PI;
     vv=Math.max(-Math.PI/2,Math.min(Math.PI/2,vv));
     let p=[Math.cos(a)*Math.cos(vv),Math.sin(vv),Math.sin(a)*Math.cos(vv)];
     let [X,Y,Z]=p.map(t=>Math.sign(t)*Math.pow(Math.abs(t),.58));
     let f=noise(X*2.85+Z*1.13+k,Y*2.68+Z*2.19+k);
     let s=.84+.25*f+.059*noise((X+Z)*8.4,Y*12+33+k);
     X=(X*s-.19*Y)*w; Z=(Z*s+.07*Y)*d;
     return [x+X*Math.cos(turn)+Z*Math.sin(turn),y+h*Y*s,z-X*Math.sin(turn)+Z*Math.cos(turn)];
   }
   const head=reef.data.length/12;
   reef.grid(n,n/2,(u,v)=>{
     let e=1/n,p=pos(u,v),r=pos(u+e,v),l=pos(u-e,v),b=pos(u,v-2*e),t=pos(u,v+2*e);
     let N=norm(cross(sub(t,b),sub(r,l)));
     let div=[r,l,b,t].reduce((s,q)=>s+dot(sub(q,p),N),0)/Math.max(.03,w*.12);
     return [p,[u,v],N,[sat(div),sat(-div),noise(p[0]*.7,p[2]*.7),1]];
   });
   for(let side of [0,1]){
     let base=head+side*(n+1)*n/2;
     let pole=reef.add(pos(0,side?1.1:-.1),[.5,side],[0,side*2-1,0],[0,0,0,1]);
     for(let j=0;j<n;j++)reef.idx.push(pole,base+j+side,base+j+1-side);
   }
}
rock(-.58,1.19,.37,1.36,1.58,1.24,.096,4,112);
rock(1.28,.73,.36,1.14,1.04,1.07,-.34,8,96);
rock(-1.74,.49,-.19,.74,.66,.82,-.6,7);
rock(.36,.37,-.61,.86,.64,.82,-.24,13);
for(let i=0;i<36;i++){
 let a=rng()*Math.PI*2,r=1.24+rng()*1.54,t=.11+rng()*.36;
 rock(Math.cos(a)*r*1.18,t*.28,Math.sin(a)*r,t*1.36,t,t,rng()*4,40+i,20);
}
reef.grid(72,72,(u,v)=>[[(u-.5)*17,-.06,(v-.5)*17],[u,v],[0,1,0],[0,0,0,0]]);
reef.save('085-Reef');
