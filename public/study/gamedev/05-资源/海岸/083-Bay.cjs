// Run node 083-Bay.cjs to rebuild all three meshes beside this script.
const {Mesh,norm,mix,ss,noise}=require('./mesh.cjs');
function height(x,z){
  const hill=(a,b,r,t)=>Math.exp(-(((x-a)/r)**2+((z-b)/t)**2));
  const f=.58*noise(.098*x+8,.098*z)+.26*noise(.22*x-4,.22*z)+.11*noise(.53*x,.53*z-3)+.05*noise(1.115*x,1.115*z);
  const coast=(z+4+.23*x+4*Math.sin(.25*x)+7*(f-.5))*.25;
  const a=16*hill(-20,16,13,16)+12.8*hill(18,26,14,11)+8*hill(1,25,10,12)+6.8*hill(27,-3,6.4,12)+5.9*hill(-29,-11,8,7);
  const h=1.9*ss(-4,2,coast)-1.7+Math.min(3.4,coast*.43)+a*(.7+.78*f)+(f-.5)*3.3;
  const cliffs=h+1.52*ss(.6,1.34,h)+2.9*ss(3.5,4.2,h)+1.7*ss(7.1,7.8,h);
  return cliffs+.075*Math.sin(6*x+3*z)*ss(1,4,h);
}
function path(x,z){return 4.4+5*Math.sin(.27*z)+.126*z}
function mask(x,z){return (1-ss(1.02,1.95,Math.abs(x-path(x,z))))*ss(-7,-2,z)*(1-ss(16,27,z))}
function normal(x,z,e=.5){return norm([height(x-e,z)-height(x+e,z),2*e,height(x,z-e)-height(x,z+e)])}
function make(n){
  new Mesh().grid(n,n,(u,v)=>{
    let x=96*u-48,z=96*v-48,H=height(x,z),N=normal(x,z,96/n);
    return [[x,H,z],[u,v],N,[mask(x,z),ss(-1,.5,H)*(1-ss(.6,2.6,H)),noise(x*.19,z*.19),1]];
  }).save('083-Bay'+n);
}
if(require.main===module)for(let n of [48,96,192])make(n);
module.exports={height,path,mask,normal};
