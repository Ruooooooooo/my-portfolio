const {Mesh}=require('./mesh.cjs');
for(let n of [32,128])new Mesh().grid(n,n,(u,v)=>[[24*u-12,0,24*v-12],[u,v],[0,1,0]]).save('088-Patch'+n);
