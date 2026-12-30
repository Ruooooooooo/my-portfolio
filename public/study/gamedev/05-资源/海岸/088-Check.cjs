const {Sea,inverse2}=require('./088-Ocean.js'),assert=require('node:assert/strict');
for(const n of [8,16,64]){
 const s=new Sea(n);
 s.freq(2.34,2.33);
 let err=0;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   let a=j*n+i,b=(n-j)%n*n+(n-i)%n;
   let k=Math.max(Math.abs(s.r[a]-s.r[b]),Math.abs(s.i[a]+s.i[b]));err=Math.max(k,err)
 }
 assert(err<1e-10);
 let direct=0;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   let t=2*Math.PI*(i*3+j*5)/n;direct+=s.r[j*n+i]*Math.cos(t)-s.i[j*n+i]*Math.sin(t);
 }
 direct/=n*n;
 s.frame(3,2.34,2.33);
 assert(Math.abs(direct-s.h[5*n+3])<1e-10);assert(s.imagError<1e-10);
 console.log(n,'FFT check',err,s.imagError,direct,s.rms);
}
let sea=new Sea();sea.frame(2,0);assert(sea.fold<1);
for(let j=0;j<480;j++)sea.advance(1.8);
sea.frame(4,0);assert(sea.rms<.1&&sea.rms>0);
console.log('pool',sea.rms,sea.poolAge);
assert.throws(()=>sea.advance(10,.25));
sea.spectrum(0,45);sea.frame(3,2);assert(sea.maximum===0);
sea.spectrum(10,10);sea.frame(3,2);assert(sea.maximum>0);
console.log('wave and stability checks passed')
