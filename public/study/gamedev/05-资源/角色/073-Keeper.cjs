// A small original harbour keeper bust. Node 18+; no packages.
// Run node 073-Keeper.cjs. All distances here use one local design unit.
// 12 float32: position, UV, normal, (part / 64, detail, side, 1). Indices are uint32.
const fs=require("node:fs"), path=require("node:path"), assert=require("node:assert");
const {sin,cos,sqrt,pow,hypot,abs,max,min,PI,exp}=Math,tau=2*PI,base=__dirname;
const add=(a,b)=>a.map((x,j)=>x+b[j]),mul=(a,k)=>a.map(x=>x*k),sub=(a,b)=>add(a,mul(b,-1)),
  mix=(a,b,t)=>add(mul(a,1-t),mul(b,t)),unit=a=>mul(a,1/max(1e-10,hypot(...a))),
  cross=([a,b,c],[u,v,w])=>[b*w-c*v,c*u-a*w,a*v-b*u],sat=x=>max(0,min(1,x)),
  smooth=x=>sat(x)**2*(3-2*sat(x)),bell=(x,y,u,v)=>exp(-((x/u)**2+(y/v)**2)),
  bez=(v,t)=>v.length===1?v[0]:bez(v.slice(1).map((q,j)=>mix(v[j],q,t)),t);
const verts=[],ids=[],parts=new Map();
function patch(id,cols,rows,evalP,sign=1,detail=0,side=0){
  const start=verts.length/12,eps=.0001;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=i/cols,v=j/rows,pos=evalP(u,v);
    const a=sub(evalP(u+eps,v),evalP(u-eps,v));
    const b=sub(evalP(u,v+eps),evalP(u,v-eps));
    let N=mul(unit(cross(a,b)),sign);
    if(hypot(...N)<.5)N=[0,1,0];
    verts.push(...pos,u,v,...N,id/64,detail,side,1);
    if(j*i){
      let p=start+j*(cols+1)+i,q=p-cols-1;
      ids.push(...(sign===1?[q-1,q,p,q-1,p,p-1]:[q-1,p,q,q-1,p-1,p]));
      parts.set(id,(parts.get(id)||0)+2);
    }
  }
}
function orb(id,[x,y,z],[rx,ry,rz],ang=0,detail=0,cols=32,rows=18){
  patch(id,cols,rows,(u,v)=>{
    let a=(u-.5)*tau,b=(v-.5)*(PI-.001),X=rx*cos(b)*sin(a),Y=ry*sin(b);
    return [x+X*cos(ang)-Y*sin(ang),y+X*sin(ang)+Y*cos(ang),z+rz*cos(b)*cos(a)];
  },1,detail);
}
function sweep(id,fn,w,d,guide=[0,0,1],r=24,m=9,detail=0){
  patch(id,m,r,(u,v)=>{
    let e=.0001,T=unit(sub(fn(v+e),fn(v-e))),U=unit(cross(T,guide)),B=unit(cross(U,T));
    return add(fn(v),add(mul(U,w(v)*sin(tau*u)),mul(B,d(v)*cos(tau*u))));
  },1,detail);
}
function line(id,fn,th=.008,guide=[0,0,1],r=24){
  let width=typeof th==='number'?()=>th:th;sweep(id,fn,width,width,guide,r,7);
}
function ring(id,p,rx,ry,w,dir=[0,0,1]){
  line(id,t=>add(p,[rx*cos(t*tau),ry*sin(t*tau),0]),w,dir,42)
}
function lathe(id,fn,cols=64,rows=15,tag=0){
  patch(id,cols,rows,(u,v)=>{
    let a=(u-.5)*tau,[w,y,d,z=0,x=0]=fn(a,v);
    return [x+w*sin(a),y,z+d*cos(a)];
  },1,tag);
}
// Face cross sections and displacement for the nose, brow, eye sockets, chin and mouth.
function headSection(y){
  let h=(y-.38)/.80,no=sqrt(max(1e-7,1-h*h)),jaw=smooth((y+.42)/.71);
  return [.606*no*(.71+.29*jaw),.62*no*(.74+.26*jaw),-.018+.285*(1-jaw)];
}
function face(x,y){
  let [w,d,z]=headSection(y),a=abs(x),p=a-.242;
  const r=sqrt(max(0,1-(x/w)**2));
  const flatter=.048*bell(a-.34,y-.27,.155,.29);
  let shape=flatter+.032*bell(a-.26,y-.065,.15,.125)
    -.031*bell(p,y-.344,.145,.088)+.019*bell(p,y-.49,.16,.055)
    +.082*bell(x,y-.231,.067,.21)+.104*bell(x,y-.099,.068,.070)
    +.024*bell(a-.052,y-.071,.051,.03)+.044*bell(x,y+.108,.137,.068)
    +.018*bell(x,y+.285,.081,.06);
  return z+d*r+shape*smooth(r*2.5);
}
patch(1,120,90,(u,v)=>{
  let angle=(u-.5)*tau,y=.38+.79999*sin((v-.5)*(PI-.01)),[w,d,z]=headSection(y),x=w*sin(angle);
  return [x,y,cos(angle)>=0?face(x,y):z+d*cos(angle)];
});
lathe(2,(a,v)=>[.225+.062*(v-.55)**2,-.85+.95*v,.222,.005]);
for(let s of [-1,1]){
  orb(2,[.565*s,.198,.018],[.104,.175,.078],-.23*s);
  orb(3,[.581*s,.204,.087],[.064,.113,.019],-.23*s);
  let lid=(u,v)=>{
    const r=2*u-1,x=s*(.24+.157*r),shape=pow(max(.000001,1-r*r),.73);
    let y=.333+.018*r+shape*(.162*v-.071);
    return [x,y,face(x,y)+.009+.052*shape*4*v*(1-v)];
  };
  patch(4,44,16,lid,s,0,(s+1)/2);
  for(let top of [0,1])line(5,u=>lid(.002+u*.996,top),t=>top?.003+.011*smooth(t*2)+.005*sin(t*PI):.0014+.003*t,[0,0,1],36);
  let corner=lid(.998,.97);
  line(5,t=>add(corner,[.06*t*s,.041*t-.014*sin(t*PI),-.026*t]),t=>.013*(1-t)+.0003);
  line(5,t=>{
    const x=(.094+.317*t)*s,y=.511+.048*sin(t*PI*.91)-.008*t;
    return [x,y,face(x,y)+.014];
  },t=>.003+.017*sat(1-t)**.65+.005*sin(PI*t));
  line(3,t=>{
    let p=lid(.11+.81*t,1);p[1]+=.043+.009*sin(t*PI);p[2]=face(p[0],p[1])+.008;return p;
  },t=>.001+.003*sin(PI*t));
  line(3,t=>{let x=s*(.034+.036*t),y=.053+.008*sin(t*PI);return [x,y,face(x,y)+.008]},t=>.0008+.004*sin(PI*t));
  // Two dangling brass earrings with sea glass.
  orb(6,[.618*s,.075,.227],[.038,.038,.026]);ring(6,[.623*s,-.011,.227],.046,.073,.009);
  orb(7,[.623*s,-.115,.227],[.03,.062,.023]);
}
// Smile and lower lip catchlight.
for(let j of [0,1,2])line(j===0?8:j===1?9:10,t=>{
  let u=2*t-1,x=u*[.122,.109,.04][j],y=-.116+.022*u*u+.005*u;
  if(j===1)y-=.014;if(j===2)y-=.031;
  return [x,y,face(x,y)+(j===1?.003:.014)];
},t=>.0004+sin(t*PI)*[.0055,.013,.003][j]);
// Hair volume. The cap exposes the forehead. Layers are separate tapered locks.
patch(11,92,40,(u,v)=>{
  let a=(u-.5)*tau,q=cos(a),limit=-.29+1.04*smooth((q-.23)/.64);
  let b0=Math.asin((limit-.405)/.862),b=b0+v*(PI/2-.003-b0);
  return [.674*sin(a)*cos(b),.405+.862*sin(b),-.054+.722*cos(a)*cos(b)];
},1,.27);
orb(11,[.47,.819,-.472],[.395,.381,.399],.31,.77);
orb(11,[.707,.607,-.357],[.225,.253,.188],.4,.57);
function lock(points,w,ratio,tag=0){
  const path=t=>bez(points,t),width=t=>.002+w*(.32+.9*pow(max(.001,sin(PI*t)),.68))*(1-.99*pow(t,3));
  sweep(12,path,width,t=>ratio*width(t),[0,0,1],33,16,tag);
}
for(const s of [-1,1]){
  for(let k=0;k<4;k++){
    let z=.072-.145*k,offset=k/4;
    lock([[s*.27,1.13,-.18],[s*(.73+.05*offset),.93,z],[s*(.62+.14*offset),.14,z+.04],[s*(.787-.29*offset),-.18-.17*offset,z],[s*(.55+.3*offset),-.39-.21*sin(k*1.9),z-.11]],.118,.87,.17*k);
  }
  lock([[s*.32,1.06,.24],[s*.69,.85,.28],[s*.48,.296,.38],[s*.55,.013,.32],[s*.48,-.21,.29]],.082,.66,.32);
  lock([[s*.53,.795,.23],[s*.51,.494,.349],[s*.519,.24,.348],[s*.46,.141,.389]],.031,.78,.74);
}
lock([[.132,1.211,.137],[.31,1.004,.564],[.29,.747,.602],[.442,.54,.488],[.525,.393,.325]],.147,.66,.38);
lock([[.077,1.233,.13],[.146,.996,.614],[.034,.783,.673],[-.173,.682,.621],[-.32,.414,.607]],.129,.57,.075);
lock([[.255,1.183,.158],[.127,1.093,.561],[-.217,.846,.706],[-.353,.69,.519],[-.501,.21,.392]],.131,.57,.56);
lock([[-.013,1.224,.107],[-.279,1.094,.526],[-.575,.83,.489],[-.538,.372,.365]],.128,.65,.86);
lock([[.26,1.15,.2],[.042,.864,.714],[.197,.786,.624],[.103,.585,.613]],.058,.68,.46);
lock([[.172,1.184,.19],[.456,1.031,.44],[.496,.639,.437],[.65,.46,.31]],.092,.6,.47);
// A small brass sextant with concentric rings, star and a needle.
let cx=.552,cy=.713,cz=.451;
ring(6,[cx,cy,cz],.119,.119,.012);ring(6,[cx,cy,cz],.078,.078,.005);
orb(7,[cx,cy,cz],[.049,.049,.034]);
for(let j=0;j<4;j++){let a=j*PI/2+.5;orb(6,[cx+.094*cos(a),cy+.094*sin(a),cz+.018],[.08,.016,.015],a)}
line(6,t=>[.423+.394*t,.58+.24*t,.464-.32*t*t],.012);
// Coat, collar, sailor scarf and emblems. Negative y goes below the framing.
orb(13,[0,-1.033,.003],[.964,.393,.355],0,.32,58,28);
lathe(13,(a,v)=>{
  let f=smooth((v-.33)/.69);
  return [1.02-.72*f,-1.62+1.04*v,.445-.166*f,.016+.014*sin(4*a)];
},92,29);
for(let s of [-1,1]){
  orb(13,[s*.806,-1.189,-.009],[.278,.50,.33],s*.35);
  orb(14,[s*.839,-.925,.045],[.253,.122,.312],s*-.35);
  orb(6,[s*.87,-.905,.302],[.053,.046,.02]);
  patch(14,16,26,(u,v)=>{
    let x=s*(.07+.31*v+(.37-.22*v)*u+.047*sin(PI*v)),y=-1.399+.794*v+.09*u-.23*u*v;
    let z=.496-.162*v*v-.08*u*u-.083*u*v;
    return [x,y,z];
  },s);
  line(6,t=>[s*(.07+.31*t+.047*sin(PI*t)),-1.399+.794*t,.502-.162*t*t],.012)
  for(let j of [0,1])orb(6,[s*(.51+.022*j),-1.069-j*.196,.418],[.046,.046,.023]);
}
lathe(15,(a,v)=>[.426-.105*v+.014*sin(3*a),-.821+.356*v-.063*cos(a*2+v*2)+.054*sin(a),.394-.099*v,.084],88,17);
for(let z of [0,1])line(z?6:15,t=>{let a=t*tau,v=.23+.62*z;return [(.441-.105*v+.014*sin(3*a))*sin(a),-.821+.356*v-.063*cos(a*2+v*2)+.054*sin(a),(.407-.099*v)*cos(a)+.084]},z?.009:.028,[0,1,0],84);
orb(15,[-.283,-.765,.403],[.203,.135,.118],-.5);
patch(15,12,24,(u,v)=>[-.297-.422*v+.157*(u-.5)+.034*sin(6*v),-.774-.63*v-.113*(u-.5)-.059*sin(2.6*v),.521+.074*sin(PI*v)+.014*cos(u*tau)],-1);
ring(6,[-.258,-.766,.532],.104,.104,.015);orb(7,[-.258,-.766,.532],[.081,.081,.037]);
line(6,t=>[.437+.413*t,-.872-.164*sin(PI*t)-.041*t,.46-.146*t],.009);
for (const x of [.445,.85])orb(6,[x,-.87-(x-.44)*.1,.464-.35*(x-.44)],[.028,.028,.017]);
for(let edge of [-1,1])line(6,t=>[-.297-.422*t+.067*edge+.034*sin(6*t),-.774-.63*t-.048*edge-.059*sin(2.6*t),.536+.074*sin(PI*t)],.004);
for (let s of [-1,1])line(14,t=>[s*(.85-.65*t),-.905+.194*t-.03*sin(PI*t),.04-.19*t],.081);
const bytes=Buffer.alloc(8+verts.length*4+ids.length*4);
bytes.writeUInt32LE(verts.length/12,0);bytes.writeUInt32LE(ids.length,4);
verts.forEach((v,k)=>{assert(Number.isFinite(v),`vertex component ${k}`);bytes.writeFloatLE(v,8+4*k)});
ids.forEach((v,k)=>{assert(v>=0&&v<verts.length/12);bytes.writeUInt32LE(v,8+4*verts.length+4*k)});
const dest=path.join(base,'Keeper.bytes');
fs.writeFileSync(dest,bytes);
console.log("Keeper",verts.length/12,"vertices",ids.length/3,"triangles",bytes.length,"bytes");
if(process.argv.includes('--obj')){
  const p=['# Original stylised harbour keeper; one unit = 0.16 m'];
  for(let k=0;k<verts.length;k+=12){
    p.push('v '+verts.slice(k,k+3).map(t=>(.16*t).toFixed(6)).join(' '));
    p.push('vt '+verts.slice(k+3,k+5).map(t=>t.toFixed(6)).join(' '));
    p.push('vn '+verts.slice(k+5,k+8).map(t=>t.toFixed(6)).join(' '));
  }
  let prev=-1;
  for(let k=0;k<ids.length;k+=3){
    const group=Math.round(verts[12*ids[k]+8]*64);
    if(group!==prev)p.push('g part_'+group);
    prev=group;
    p.push("f "+ids.slice(k,k+3).map(i=>[i+1,i+1,i+1].join("/")).join(" "));
  }
  fs.writeFileSync(path.join(base,'Keeper.obj'),p.join('\n'));
}
