'use strict';
const Raster=require('./038-Raster.js');
const assert=require('node:assert/strict');
const q=new Raster(8,8);
const A=[1,1,.8],B=[7,1,.8],C=[7,7,.8],D=[1,7,.8],red=[250,80,23],blue=[0,0,255];
for(let rule of ['both','neither','topLeft']){
  q.clear();q.triangle(A,B,C,red,true,rule);q.triangle(A,D,C,blue,true,rule);
  let one=q.cover.filter(x=>x===1).length,two=q.cover.filter(x=>x===2).length;
  console.log(rule,'one',one,'two',two,'holes',36-one-two);
  assert.deepEqual([one,two],({both:[30,6],neither:[30,0],topLeft:[36,0]})[rule]);
}
for(let reverse of [false,true]){
  q.clear();
  for(let z of (reverse?[.9,.1]:[.1,.9]))
    q.triangle([1,1,z],[7,1,z],[7,7,z],z<.5?red:blue);
  const j=2*8+5;
  assert.deepEqual([...q.rgba.slice(j*4,j*4+3)],red);
  assert(Math.abs(q.depth[j]-.1)<1e-8);
}
let n=0;
for(let x=0;x<8;x++)for(let y=0;y<8;y++)
for(let u=0;u<8;u++)for(let v=0;v<8;v++){
  q.clear(); q.line(x,y,u,v,0,red);
  assert(q.cover[8*y+x] && q.cover[8*v+u]);
  assert.equal(q.cover.reduce((a,b)=>a+b),Math.max(Math.abs(u-x),Math.abs(v-y))+1);
  n++;
}
console.log(n,'integer lines and two depth orders OK');
