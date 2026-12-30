const {L,A}=require('./Contact.cjs'),a=require('node:assert/strict')
let tested=0
for(let n of [1,2,3]){
 let u=L.enumerate(n),t=A.inspect(n)
 a.equal(t.walks,[0,10,38,108][n])
 a.equal(t.versions,[0,9,18,28][n])
 for(let path of u.all){
   a.equal(path.length,n+1)
   const out=L.run(path,n),o=out.item
   a(o)
   a.equal(o.public&&o.faces.includes('G'),false)
   a.equal(o.credit==='G',o.end==='duo'&&path.includes('sign'))
   a.equal(o.film,+!o.printed)
   a.equal(L.has(out.s,'heard'),path.includes('ad')&&path.indexOf('ad')<path.indexOf('invite'))
   for(let j=0;j<=path.length;j++){
      const p=path.slice(0,j),v=L.read(L.file(p,n)),s=L.run(v.path,n).s
      let z=path.slice(j).reduce(L.advance,s)
      a.equal(L.tag(out.s),L.tag(z));tested++
   }
 }
 for(let v of u.states){
   for(let k of [...L.topics,...L.finals]){
      if(L.available(v.s,k))a.throws(()=>L.advance(v.s,k))
      else a(u.states.some(w=>L.tag(L.advance(v.s,k))===w.id))
   }
 }
}
a.throws(()=>L.file(['sign']))
a.throws(()=>L.file(['ad','slip','home']))
a.throws(()=>L.read({v:'last-roll/1',count:1,path:['ad'],mask:42}))
a.equal(A.inspect(2).lengths[2][3],6)
console.log('156 paths and '+tested+' restore points verified')
