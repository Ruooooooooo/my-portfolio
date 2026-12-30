// Encode a computed RGBA field into a new PNG, with row 0 of the field at the bottom.
const fs=require('node:fs'),z=require('node:zlib');
function crc(b){
 let k=0xffffffff;
 for(let c of b){k^=c;for(let i=0;i<8;i++)k=k&1?0xedb88320^(k>>>1):k>>>1}
 return (k^0xffffffff)>>>0;
}
function be(i){const b=Buffer.alloc(4);b.writeUInt32BE(i);return b}
function chunk(s,b){const q=Buffer.concat([Buffer.from(s),b]);return Buffer.concat([be(b.length),q,be(crc(q))])}
function write(file,w,h,at){
 const header=Buffer.concat([be(w),be(h),Buffer.from([8,6,0,0,0])]);
 const b=Buffer.alloc((4*w+1)*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let c=at(x,y);
  if(c.length!==4||!c.every(v=>v>=0&&v<=255&&Number.isInteger(v)))throw Error('Bad pixel');
  b.set(c,1+x*4+(h-1-y)*(4*w+1));
 }
 fs.writeFileSync(file,Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),chunk('IDAT',z.deflateSync(b)),chunk('IEND',Buffer.alloc(0))]));
}
module.exports=write;
