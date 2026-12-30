// node 092-Volume.cjs. Creates a 64^3 periodic scalar volume in an 8 x 8 atlas.
// Each slice has a 1-pixel wrap guard on every edge, so the final image is 528 square.
const write=require('./png.cjs'),path=require('node:path'),{seed,sat,mix}=require('./mesh.cjs');
let rng=seed(8192),n=64,pad=66;
function hash(x,y,z){
 let k=Math.imul(x,92837111)^Math.imul(y,689287499)^Math.imul(z,283923481);
 k=Math.imul(k^(k>>>16),0x7feb352d);k=Math.imul(k^(k>>>15),0x846ca68b);return ((k^(k>>>16))>>>0)/4294967296;
}
function smooth(t){return t*t*t*(t*(t*6-15)+10)}
function noise(x,y,z,f){
 let a=x*f,b=y*f,c=z*f,X=Math.floor(a),Y=Math.floor(b),Z=Math.floor(c);
 let tx=smooth(a-X),ty=smooth(b-Y),tz=smooth(c-Z);
 function row(y,z){return mix(hash(X%f,y%f,z%f),hash((X+1)%f,y%f,z%f),tx)}
 function plane(z){return mix(row(Y,z),row(Y+1,z),ty)}
 return mix(plane(Z),plane(Z+1),tz);
}
const offsets=Array.from({length:8**3},()=>[rng(),rng(),rng()]);
function billow(x,y,z){
 let xx=8*x,yy=8*y,zz=8*z,X=Math.floor(xx),Y=Math.floor(yy),Z=Math.floor(zz),nearest=9;
 for(let c=Z-1;c<=Z+1;c++)for(let b=Y-1;b<=Y+1;b++)for(let a=X-1;a<=X+1;a++){
   let d=offsets[(a&7)+8*(b&7)+64*(c&7)];
   nearest=Math.min(nearest,(a+.12+.76*d[0]-xx)**2+(b+.12+.76*d[1]-yy)**2+(c+.12+.76*d[2]-zz)**2);
 }
 return sat(1.1-Math.sqrt(nearest));
}
const pack=x=>Math.round(255*sat(x));
function sample(i,j,k){
 const x=i/n,y=j/n,z=k/n;
 let f=noise(x,y,z,4),a=noise(x,y,z,8),b=noise(x,y,z,16),c=noise(x,y,z,32);
 return [pack(.63*f+.25*a+.12*b),pack(billow(x,y,z)),pack(.56*b+.44*c),255]
}
write(path.resolve(__dirname,'092-Volume.png'),528,528,(i,j)=>sample((i%pad+63)%64,(j%pad+63)%64,Math.floor(i/pad)+8*Math.floor(j/pad)));
console.log('64 cubed, 66 per tile, 8x8 slices, 528x528 written');
