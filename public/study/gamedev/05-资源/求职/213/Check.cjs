const H=require('./Rules.cjs'),fs=require('node:fs'),a=require('node:assert/strict')
if(process.argv[2]){
 let q=H.read(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),z=H.graph(q.map)
 let i=z.index.get(H.key(q.s))
 console.log(q.s,q.win,q.steps.length-1,z.routes[i]);process.exit(0)
}
for(let v in H.list){
 let m=H.plan(v),g=H.graph(m),w=g.stats
 console.log(v,w.states,w.dead,w.edges,w.main?.length,w.both?.length)
 a.equal(H.run(m,w.main).win,true)
 if(w.both){let z=H.run(m,w.both);a.ok(z.win&&z.s.pearl)}
 let dead=new Set(g.dead.map(x=>H.key(x.s)))
 for(let i=0;i<g.nodes.length;i++){
  let n=g.nodes[i],s=H.run(m,n.route).s
  a.deepEqual(n.s,s)
  if(g.routes[i]!==null)a.ok(H.run(m,n.route+g.routes[i]).win)
  else for(let [b,j] of g.out[i])a.ok(dead.has(H.key(g.nodes[j].s)))
  if(g.bonus[i]!==null){let d=H.run(m,n.route+g.bonus[i]);a.ok(d.win&&d.s.pearl)}
 }
}
let f=H.plan('fixed')
a.throws(()=>H.parse(H.place(f,1,0,'.')))
a.throws(()=>H.parse(H.place(f,1,1,'*')))
a.throws(()=>H.run(f,'UUW'))
console.log('all checks passed')
