// 可运行。P 在盒内，d 只用于求方向，不要求单位长度。
const P=[1,1,0],d=[2,1,1],C=[0,1,0],lo=[-3,0,-2],hi=[3,3,2];
const ts=d.map((v,i)=>Math.abs(v)<1e-9?Infinity:((v>0?hi[i]:lo[i])-P[i])/v);
const t=Math.min(...ts);
const Q=P.map((v,i)=>v+t*d[i]);
const lookup=Q.map((v,i)=>v-C[i]);
console.log("三个出口",ts,"最近出口",Q,"校正后方向",lookup);
console.assert(t===1 && lookup.join()==="3,1,1");
