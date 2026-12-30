const {base,len,sub,fk,solve,jacobian,rad,deg}=require('./Rules.cjs'),A=require('node:assert/strict')
const near=(a,b,eps=1e-8)=>A.ok(Math.abs(a-b)<eps,a+' '+b)
let n=0
for(let name of ['hand','foot','far','straight','crane']){
 let s=base(name)
 for(let method of (name==='crane'?['CCD','FABRIK','DLS']:['解几何','CCD','FABRIK','DLS'])){
  let w=solve(s,method)
  if(name==='straight'&&method!=='解几何')near(w.mm,190)
  if(name==='far')A.ok(w.mm>=70-1e-10)
  if(name==='hand'||name==='crane'||name==='foot')A.ok(w.mm<1)
  console.log(name,method, w.mm.toFixed(6), w.q.map(t=>(t*deg).toFixed(4)))
  for(let k=0;k<120;k++){
    let v={...s,target:[.9*Math.sin(8.4*k),.93*Math.cos(7.1*k)],limit:(20+k*7%161)*rad},z=solve(v,method)
    for(let u of z.log){
      A.ok(Number.isFinite(u.mm))
      for(let i=1;i<u.p.length;i++){
        near(len(sub(u.p[i],u.p[i-1])),v.L[i-1])
        if(i>1)A.ok(v.side*u.q[i-1]>=-1e-9&&v.side*u.q[i-1]<=v.limit+1e-9)
      }
      n++
    }
    if(method==='解几何'){
      const [a,b]=v.L,r=len(sub(v.target,v.origin)),rmin=Math.sqrt(a*a+b*b+2*a*b*Math.cos(v.limit))
      near(z.mm,1000*Math.max(0,r-a-b,rmin-r),1e-6)
    }
  }
  let P=fk(s.L,s.q,s.origin),J=jacobian(P),h=1e-6
  for(let i=0;i<s.L.length;i++){
    let at=d=>fk(s.L,s.q.map((a,j)=>a+(i===j?d:0)),s.origin).at(-1)
    let d=sub(at(h),at(-h))
    for(let j=0;j<2;j++)near(J[i][j],d[j]/(2*h),1e-7)
  }
 }
}
for(let k of [1,3,5,10,20]){
 let s=base('straight');s.q[1]=k*rad;console.log('seed',k, ['CCD','FABRIK','DLS'].map(m=>solve(s,m).mm))
}
for(let a of [.39,.4,.41]){
 let s={...base('hand'),L:[.4,a],target:[0,0],limit:Math.PI}
 near(solve(s,'解几何').mm,Math.abs(a-.4)*1000,1e-5)
}
A.throws(()=>solve({...base('hand'),lambda:0},'DLS'))
console.log(n,'pose samples checked')
