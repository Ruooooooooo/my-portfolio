// Node.js, no dependencies. File layout matches CoastMesh.cs.
'use strict';
const fs=require('node:fs'),path=require('node:path');
class Mesh{
  constructor(){this.data=[];this.idx=[]}
  add(p,uv,n,c=[1,1,1,1]){
    const v=[...p,...uv,...n,...c];
    if(v.length!==12||!v.every(Number.isFinite))throw Error('Bad vertex');
    return this.data.push(...v)/12-1;
  }
  quad(a,b,c,d){this.idx.push(a,b,c,a,c,d)}
  grid(nx,nz,fn){
    const start=this.data.length/12,w=nx+1;
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      const id=this.add(...fn(i/nx,j/nz,i,j));
      if(i*j)this.quad(id-w-1,id-1,id,id-w);
    }
    if(this.data.length/12-start!==(nz+1)*w)throw Error('unexpected point count');
    return this;
  }
  save(file){
    const v=this.data.length/12,k=this.idx.length;
    if(v>1000000||k<3||k%3||this.idx.some(i=>i<0||i>=v||!Number.isInteger(i)))throw Error('Bad indices');
    const buf=Buffer.alloc(8+v*48+k*4);
    buf.writeUInt32LE(v);buf.writeUInt32LE(k,4);
    this.data.forEach((a,i)=>buf.writeFloatLE(a,8+4*i));
    this.idx.forEach((a,i)=>buf.writeUInt32LE(a,8+48*v+4*i));
    fs.writeFileSync(path.join(__dirname,file+'.bytes'),buf);
    console.log(file,v,'vertices',k/3,'triangles');
  }
}
function norm(v){let l=Math.hypot(...v);if(l<1e-8)throw Error('Zero normal');return v.map(a=>a/l)}
function seed(i){return ()=>{i=(Math.imul(i,1664525)+1013904223)>>>0;return i/4294967296}}
const sat=n=>Math.max(0,Math.min(1,n)),mix=(x,y,t)=>x+(y-x)*t;
function ss(a,b,x){let t=sat((x-a)/(b-a));return t*t*(3-2*t)}
function hash(x,z){let h=Math.sin(x*127.1+z*311.7)*43758.5453;return h-Math.floor(h)}
function noise(x,z){let i=Math.floor(x),j=Math.floor(z),u=ss(0,1,x-i),v=ss(0,1,z-j);
 return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)}
module.exports={Mesh,norm,seed,sat,mix,ss,hash,noise};
