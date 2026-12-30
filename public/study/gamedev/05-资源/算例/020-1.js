// 可运行。只输出非零的双边幅度。所有序列视为首尾相连。
function spectrum(row){
  const N=row.length, out=[];
  for(let k=0;k<N;k++){
    let real=0,imag=0;
    row.forEach((v,j)=>{
      const t=2*Math.PI*k*j/N;
      real+=v*Math.cos(t); imag-=v*Math.sin(t);
    });
    const amp=Math.hypot(real,imag)/N;
    if(amp>1e-8) out.push([k,+amp.toFixed(4)]);
  }
  return out;
}
const src=(n,f)=>Array.from({length:n},(_,i)=>.5+.5*Math.cos(2*Math.PI*f*i/n));
for(const n of [8,16]) console.log("样本",n,spectrum(src(n,6)));
const line=[1,0,1,0,1,0,1,0];
const blur=line.map((v,i)=>(line[(i+7)%8]+2*v+line[(i+1)%8])/4);
const down=row=>row.filter((v,i)=>!(i%2));
console.log("直接减半",down(line),"先滤再减",down(blur));
console.assert(src(8,2).every((v,i)=>Math.abs(v-src(8,6)[i])<1e-9));
