const {Press:P,Catalog:C}=require('./Rules.cjs'),fs=require('node:fs')
let rows=[]
for(let q of C.compile(C.sample).pack.sheets){
 let a=[P.create(q,q.mode==='one')],seen=new Set()
 for(let s of a){
  let key=s.ink+'/'+s.left
  if(s.end||seen.has(key))continue
  seen.add(key)
  for(let src of s.one?P.cells(s.ink):[-1])for(let i=0;i<8;i++){
   let w=P.act(s,P.axes[i],src)
   rows.push([q.id,s.ink,s.left,i,src,w.ok?1:0,w.s.ink,w.s.left,w.s.end].join('\t'))
   if(w.ok)a.push(w.s)
  }
 }
}
fs.writeFileSync(process.argv[2],rows.join('\n'))
console.log(rows.length)
