'use strict';
// +x right, +y down. Lower z wins. Screen edges use half-open coverage.
class Raster {
  constructor(w,h) {
    this.w=w; this.h=h;
    this.rgba=new Uint8ClampedArray(w*h*4);
    this.depth=new Float64Array(w*h);
    this.cover=new Uint32Array(w*h);
    this.clear();
  }
  clear(rgb=[16,40,55]) {
    this.depth.fill(Infinity);
    this.cover.fill(0);
    for(let i=0;i<this.depth.length;i++) this.rgba.set([...rgb,255],4*i);
  }
  put(x,y,z,rgb,test=true) {
    if(x<0 || y<0 || x>=this.w || y>=this.h) return;
    const j=y*this.w+x;
    this.cover[j]++;
    if(test && z>=this.depth[j]) return;
    this.depth[j]=z;
    this.rgba.set([...rgb,255],4*j);
  }
  line(x,y,u,v,z,color) {
    // Integer endpoints. On a diagonal correction both coordinates change.
    const dx=Math.abs(u-x), dy=-Math.abs(v-y);
    const sx=x<u?1:-1, sy=y<v?1:-1;
    let err=dx+dy;
    while(true) {
      this.put(x,y,z,color);
      if(x===u && y===v) break;
      const twice=2*err;
      if(twice>=dy) {err+=dy; x+=sx}
      if(twice<=dx) {err+=dx; y+=sy}
    }
  }
  triangle(A,B,C,color,test=true,rule='topLeft') {
    function edge(a,b,x,y) {
      return (b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);
    }
    let area=edge(A,B,C[0],C[1]);
    if(area===0) return;
    if(area<0) { [B,C]=[C,B]; area=-area; }
    function accept(e,a,b) {
      if(e!==0) return e>0;
      if(rule==='both') return true;
      if(rule==='neither') return false;
      return b[1]<a[1] || (b[1]===a[1] && b[0]>a[0]);
    }
    const x0=Math.max(0,Math.floor(Math.min(A[0],B[0],C[0])));
    const y0=Math.max(0,Math.floor(Math.min(A[1],B[1],C[1])));
    const x1=Math.min(this.w,Math.ceil(Math.max(A[0],B[0],C[0])));
    const y1=Math.min(this.h,Math.ceil(Math.max(A[1],B[1],C[1])));
    for(let y=y0;y<y1;y++) for(let x=x0;x<x1;x++) {
      const u=x+0.5,v=y+0.5;
      const a=edge(B,C,u,v), b=edge(C,A,u,v), c=edge(A,B,u,v);
      if(!accept(a,B,C)||!accept(b,C,A)||!accept(c,A,B)) continue;
      const z=(a*A[2]+b*B[2]+c*C[2])/area;
      this.put(x,y,z,color,test);
    }
  }
}
if(typeof module!=='undefined') module.exports=Raster;
