const assert=require('node:assert/strict')
const A=require('./Course.js'),fs=require('node:fs'),path=require('node:path')
const {solve,read,preset,route,MinHeap,cmp}=A
function fail(cond){if(!cond)throw Error('case '+cases+' at '+boards)}
let boards=0,cases=0,edges=0,states=0,stales=0
let seed=9138225
function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
for(let k=0;k<2048;k++){
 let h=new MinHeap(),ref=[]
 for(let j=0;j<120;j++){
   if(!ref.length||random(4)){
    let item={k:random(128),f:random(32),h:random(16),serial:j}
    h.push(item);ref.push(item)
   }else{
    ref.sort(cmp);assert.equal(h.pop(),ref.shift())
   }
 }
 ref.sort(cmp);for(const item of ref)assert.equal(item,h.pop())
}
for(let v of [null,{},[],4,{schema:'pond/1',board:'not a pond'},...[null,'0',.5,6.01,2,true].map(x=>{let t=preset();t.cost[17]=x;return t}),
   {...preset(),start:0},{...preset(),end:180},{...preset(),start:'17'},{...preset(),end:-1},{...preset(),cost:Array(128)}])
 assert.throws(()=>read(v))
function test(cost,full){
 let ok=cost.flatMap((c,i)=>c?[i]:[])
 let n=ok.length
 // independent oracle by all intermediate vertices. Only for small fixtures.
 function oracle(byTime){
   let d=ok.map(a=>ok.map(b=>a===b?0:
    Math.abs(Math.floor(a/16)-Math.floor(b/16))+Math.abs(a%16-b%16)===1?(byTime?cost[b]:1):Infinity))
   for(let k=0;k<n;k++)for(let i=0;i<n;i++)if(d[i][k]<Infinity)for(let j=0;j<n;j++){
     let alt=d[i][k]+d[k][j]
     if(alt<d[i][j])d[i][j]=alt
   }
   return d
 }
 let steps=oracle(false),time=oracle(true)
 boards++
 if(!n)return
 const toCheck=full?Array.from({length:n},(_,j)=>j):Array.from(new Set([random(n),random(n)]))
 for(let j of toCheck){
   let end=ok[j],flow=solve({schema:'moon/1',cost,start:end,end},'flow')
   const starts=full?toCheck:Array.from(new Set([random(n),random(n),random(n),j]))
   for(let i=0;i<n;i++){
     let a=ok[i],b=flow.parent[a]
     fail(flow.g[a]===time[i][j])
     if(a===end||time[i][j]===Infinity)fail(b===-1)
     else fail(cost[b]+flow.g[b]===flow.g[a])
   }
   for(let i of starts){
    let start=ok[i],q={schema:'moon/1',cost,start,end}
    if(start!==end&&time[i][j]<Infinity)fail(time[i][j]-time[j][i]===cost[end]-cost[start])
    cases++
    for(let mode of ['steps','time','star','flow']){
      const r=mode==='flow'?flow:solve(q,mode,!full)
      let p=mode==='flow'?route(flow.parent,end,start,true):r.path
      if(steps[i][j]===Infinity){fail(!p.length);if(mode!=='flow')fail(r.time===null&&r.steps===null)}
      else{
        fail(p[0]===start&&p[p.length-1]===end)
        let t=0
        for(let k=1;k<p.length;k++){
          let a=p[k-1],b=p[k];fail(cost[b]>0&&Math.abs(a%16-b%16)+Math.abs((a>>4)-(b>>4))===1)
          edges++;t+=cost[b]
        }
        fail(mode==='steps'?p.length===steps[i][j]+1:t===time[i][j])
        if(mode!=='flow')fail(t===r.time&&r.steps===p.length-1)
      }
      if(mode==='flow')continue
      stales+=r.stale
      if(!full){
        let prev=-1
        for(let [k,f] of r.frames.entries()){
          states++
          if(f.item){
            fail(f.item.f>=prev);prev=f.item.f
            fail(f.skip===(f.g[f.item.k]<f.item.g))
          }
          for(let a=1;a<f.work.length;a++)fail(cmp(f.work[(a-1)>>1],f.work[a])<=0)
          let u=A.sample(r,q,k)
          if(u.trail.length)fail(u.trail[0]===start&&u.trail.at(-1)===u.tip)
        }
      }
    }
   }
 }
}
for(let k=0;k<3**9;k++){
 let q=k,c=Array(128).fill(0)
 for(let i=0;i<9;i++){
   c[(k%2?93:0)+(i%3)+16*Math.floor(i/3)]=[0,1,6][q%3];q=Math.floor(q/3)
 }
 test(c,true)
}
for(let k=0;k<384;k++)test(Array.from({length:128},()=>[0,0,1,1,1,1,6][random(7)]),false)
for(let m of ['lake','calm','block','small']){
 let q=preset(m)
 test(q.cost,false)
 let fname=path.join(__dirname,m+'.json')
 assert.deepEqual(JSON.parse(fs.readFileSync(fname,'utf8')),q)
 for(let mode of ['steps','time','star','flow']){
    let r=solve(q,mode,true)
    console.log(m,mode,r.steps,r.time,r.visits.length,r.stale)
 }
}
console.log({boards,cases,edges,states,stales})
