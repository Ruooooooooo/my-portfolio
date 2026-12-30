// Node >= 22.14. Run in a copy, e.g. node 079-Face.cjs ./TestFace
// Generates *new* lab data. An optional second argument is a JSON array of masks.
// Expected masks[k][row][col] = 0 (shadow) or 1 (lit). Row 0 = top. +X = right.
const fs=require("node:fs"),path=require("node:path"),z=require("node:zlib"),assert=require("node:assert/strict");
const out=path.resolve(process.argv[2]||path.join(__dirname,"MadeFace"));
const n=256,levels=[0,30,60,90,120,150,180],N=n*n;
const sat=t=>Math.max(0,Math.min(1,t)),gauss=(u,r)=>Math.exp(-((u/r)**2));
function input(k,i,j){
  let x=1.36*((i+.5)/n-.5),y=1.5*(.5-(j+.5)/n)+.3;
  let border=[-1,-.535,-.316,-.051,.19,.428,1][k];
  let a=Math.sin(Math.PI*k/6);
  let cheek=-.058*gauss(y-.05,.164),orbit=.031*gauss(y-.359,.08);
  let lip=-.023*gauss(y+.127,.051),chin=.092*gauss(y+.325,.11);
  let bridge=-.102*gauss(y-.166,.096),under=.047*gauss(y-.048,.023);
  let edge=border+(cheek+orbit+lip+chin+bridge+under)*a;
  return +(x>=edge);
}
let M=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3],"utf8")).map(m=>m.flat()):
  levels.map((v,k)=>Array.from({length:N},(_,i)=>input(k,i%n,i>>8)));
assert.equal(M.length,levels.length);
for(let k=0;k<M.length;k++){
  assert.equal(M[k].length,N);
  for(let i=0;i<N;i++){
    const v=M[k][i];
    assert(v===0||v===1,"Masks must be binary");
    assert(k===0||v<=M[k-1][i],"Non-monotone pixel at "+[k,i%n,i>>8]);
  }
}
// Squared Euclidean distance via lower envelopes of 1-D parabolas, row then column.
function transformLine(f,spacing){
  const z=new Float64Array(n+1),a=new Int32Array(n),g=new Float64Array(n);
  const step=spacing*spacing;
  let k=0;
  a[0]=0;z[0]=-Infinity;z[1]=Infinity;
  for(let q=1;q<n;q++){
    let s;
    while(true){
      const u=a[k];
      s=(f[q]-f[u]+step*(q*q-u*u))/(2*step*(q-u));
      if(s>z[k])break;
      k--;
    }
    z[++k]=s;a[k]=q;z[k+1]=Infinity;
  }
  k=0;
  for(let q=0;q<n;q++){
    while(z[k+1]<q)k++;
    const d=q-a[k];g[q]=f[a[k]]+step*d*d;
  }
  return g;
}
function distance(m,value){
  const rows=new Float64Array(N),out=new Float64Array(N),tmp=new Float64Array(n);
  for(let j=0;j<n;j++){
    for(let i=0;i<n;i++)tmp[i]=m[j*n+i]===value?0:1e5;
    rows.set(transformLine(tmp,1.36/n),j*n);
  }
  for(let i=0;i<n;i++){
    for(let j=0;j<n;j++)tmp[j]=rows[j*n+i];
    let line=transformLine(tmp,1.5/n);
    for(let j=0;j<n;j++)out[j*n+i]=Math.sqrt(line[j]);
  }
  return out;
}
let fields=M.map((m,k)=>{
  let toLit=distance(m,1),toDark=distance(m,0);
  return Float64Array.from(m,(_,i)=>Math.max(-.29,Math.min(.29,toDark[i]-toLit[i])));
});
let values=new Float64Array(N),changes=0;
for(let i=0;i<N;i++){
  let t=M[0][i]?1:0;
  for(let k=0;k+1<M.length;k++){
    if(!M[k][i]||M[k+1][i])continue;
    let a=fields[k][i],b=fields[k+1][i],w=a/(a-b);
    t=(levels[k]+w*(levels[k+1]-levels[k]))/180;changes++;break;
  }
  values[i]=t;
}
function chunk(type,data){
  let a=Buffer.from(type),b=Buffer.alloc(4),c=Buffer.alloc(4);
  b.writeUInt32BE(data.length);c.writeUInt32BE(z.crc32(Buffer.concat([a,data])));
  return Buffer.concat([b,a,data,c]);
}
function png(name,at){
  const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(n);ihdr.writeUInt32BE(n,4);
  ihdr[8]=8;ihdr[9]=6;
  const raw=Buffer.alloc(n*(4*n+1));
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const c=at(j*n+i);let b=j*(4*n+1)+i*4+1;
    for(let k=0;k<3;k++)raw[b+k]=Math.round(255*sat(Array.isArray(c)?c[k]:c));
    raw[b+3]=255;
  }
  fs.writeFileSync(path.join(out,name+".png"),Buffer.concat([Buffer.from("89504e470d0a1a0a","hex"),
      chunk("IHDR",ihdr),chunk("IDAT",z.deflateSync(raw)),chunk("IEND",Buffer.alloc(0))]));
}
fs.mkdirSync(out,{recursive:true});
png("079-Switch",i=>values[i]);
levels.forEach((v,k)=>png("079-A"+v,i=>M[k][i]));
png("079-Signed90",i=>.5+.5*fields[3][i]/.29);
console.log("Switch",changes,"of",N,"center",values[n*128+128]*180,"degrees");
for(let k=0;k<M.length;k++){
  let errors=0;
  for(let i=0;i<N;i++){
    let quant=Math.round(255*values[i])/255;
    if(+(quant>levels[k]/180)!==M[k][i])errors++;
  }
  console.log(levels[k],"quantized mismatches",errors);
}
