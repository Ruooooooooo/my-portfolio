'use strict'
const H=require('./Curtain.js'),fs=require('node:fs'),path=require('node:path')
const A=require('node:assert/strict'),L=H.L
const initial=JSON.parse(fs.readFileSync(path.join(__dirname,'Spring.json'),'utf8'))
A.deepEqual(initial,H.make())
function all(v){
   const m=H.compile(v),routes=[],tags=new Set(),edges=new Set(),saved=new Set()
   let clocks=0
   function go(path){
      let p=m.seek(path),s=p.s,k=m.key(p)
      tags.add(k)
      A.deepEqual(s,L.run(p.acts,v.count).s)
      A.deepEqual(p,m.restore(JSON.parse(JSON.stringify(m.save(p)))))
      if(p.max>0&&!saved.has(k)){
        saved.add(k)
        let marks=new Set([0,p.max])
        for(let beat of m.reel[p.scene.clip].points){
           for(let t of [beat.start,beat.end])for(let n of [t-1,t,t+1])if(n>=0&&n<=p.max)marks.add(n)
        }
        for(let ms of marks){
           const d=H.machine(m),token=d.apply(p,true)
           A.ok(d.tick(token,ms))
           let keep=d.save();d.skip()
           A.equal(d.tick(token,p.max),false)
           d.load(keep)
           A.equal(d.tick(token,p.max),false)
           A.equal(d.view.ms,ms);A.deepEqual(d.view.s,p.s)
           A.ok(d.paused)
           if(ms<p.max)A.equal(d.pick(d.ticket,p.out[0].id),false)
           const seq=d.skip()
           A.equal(d.view.ms,p.max)
           A.equal(d.pick(seq,p.out[0].id),true)
           const z=d.save()
           A.equal(d.pick(seq,p.out[0].id),false)
           A.deepEqual(d.save(),z)
           clocks++
        }
      }
      if(s.end){
         A.ok(!p.out.length)
         let item=L.item(s)
         A.equal(item.slot,p.scene.art)
         if(item.public)A.ok(!item.faces.includes('G'))
         if(item.credit)A.ok(L.has(s,'sign')&&s.end==='duo')
         if(s.end==='home')A.ok(L.has(s,'invite')&&!item.public)
         A.equal(item.film,Number(s.end==='pack'))
         routes.push({path,actions:p.acts,s,item,words:L.describe(s).text})
      }else{
         A.ok(p.out.length)
         for(let e of p.out){
            edges.add(k+'/'+e.id)
            go(path.concat(e.id))
         }
      }
   }
   go([])
   A.equal(m.report.routes,routes.length)
   A.equal(m.report.states,tags.size)
   A.equal(m.report.edges,edges.size)
   A.deepEqual(routes.map(r=>r.actions.join('.')).sort(),L.enumerate(v.count).all.map(q=>q.join('.')).sort())
   const stub=m.save(m.seek(routes[0].path)),d=H.machine(m)
   for(let bad of [{...stub,ms:1},{...stub,edition:'x'},{...stub,path:['x']},{...stub,mask:63}]){
       const old=d.save()
       A.throws(()=>d.load(bad))
       A.deepEqual(old,d.save())
   }
   return {count:v.count,...m.report,clocks,terminals:routes}
}
let two=all(initial),three=all({...initial,count:3})
A.equal(two.routes,38);A.equal(three.routes,108)
const compileFail=(change,reason)=>{let v=H.make();change(v);A.throws(()=>H.compile(v),reason)}
const find=(v,k)=>v.scenes.find(a=>a.id===k)
compileFail(v=>find(v,'desk').edges.at(-1).to='desk',/绕回/)
compileFail(v=>v.count=1,/到不了|从不出现/)
compileFail(v=>find(v,'door').edges[0].to='lost',/缺场/)
compileFail(v=>find(v,'home').art=5,/交付物/)
compileFail(v=>find(v,'desk').edges.pop(),/没有路可走/)
compileFail(v=>find(v,'desk').edges[3].when='invite',/从不出现|到不了/)
let loose=H.make();find(loose,'desk').edges[3].when='always'
A.ok(H.compile(loose).report.routes>two.routes) // 出口可达不证明文字和条件相符
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify([two,three],null,1))
for(let x of [two,three])console.log(x.count,'rounds',x.routes,'routes',x.states,'states',x.edges,'edges',x.clocks,'clip marks',x.ends)
