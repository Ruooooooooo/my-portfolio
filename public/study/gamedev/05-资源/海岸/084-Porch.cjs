// Run node 084-Porch.cjs; all dimensions in metres.
const {Mesh,ss,hash}=require('./mesh.cjs');
let wall=new Mesh();
function cube(x,y,z,w,h,d,band,group,wet=1,alongY=false){
 const len=[w,h,d],p=[x,y,z],id=(band+.5)/8;
 for(let k=0;k<3;k++)for(let s of [-1,1]){
    let a=(k+1)%3,b=(k+2)%3,ids=[];
    if((alongY&&b===1)||(!alongY&&a===1))[a,b]=[b,a];
    let hand=(a===(k+1)%3?1:-1)*s;
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
        const q=p.slice(),n=[0,0,0];
        n[k]=s;q[k]+=s*len[k]*.5;
        q[a]+=(i-.5)*len[a]*hand;q[b]+=(j-.5)*len[b];
        ids.push(wall.add(q,[len[a]*i/2,j],n,[id,hash(group,3),wet*(1-ss(.03,1.45,q[1])),1]));
    }
    wall.quad(...ids)
 }
}
for(let j=0;j<5;j++){
 const x=(j-2)*2.4;
 const block=(u,y,z,w,h,d,id,t=false)=>cube(x+u,y,z,w,h,d,id,j,1,t);
 block(0,1.46,.15,2.4,2.92,.3,2);
 block(0,.34,-.032,2.4,.68,.1,3);block(0,.695,-.09,2.4,.087,.154,4);
 block(-1.2,1.48,-.1,.156,2.96,.245,0,true);
 block(0,2.68,-.12,2.4,.256,.16,1);block(0,2.47,-.15,2.4,.079,.093,4);
 block(0,2.886,-.151,2.4,.144,.4,0);
 // Blue glass, brass mullions and paired shutters
 block(0,1.622,-.038,1.276,1.266,.097,5);
 for(let h of [.998,2.22])block(0,h,-.129,1.47,.094,.214,0);
 for(let u of [-.608,.608])block(u,1.614,-.112,.082,1.13,.14,0,true);
 for(let u of [-.288,0,.288])block(u,1.614,-.098,.025,1.14,.052,4,true);
 for(let h of [1.406,1.893])block(0,h,-.099,1.19,.031,.053,4);
 for(let a of [-1,1]){
    block(.84*a,1.61,-.066,.318,1.05,.111,7,true);
    for(let k=0;k<6;k++)block(.84*a,1.22+.159*k,-.132,.278,.07,.043,7);
 }
 for(let r=0;r<4;r++)block(0,2.977+.104*r,-.444+.26*r,2.4,.146,.32,6);
 for(let k=0;k<4;k++)block(0,-.075,-.38-.754*k,2.392,.15,.742,3);
}
cube(6,1.48,-.1,.156,2.96,.245,0,6,1,true);
wall.save('084-Porch');
