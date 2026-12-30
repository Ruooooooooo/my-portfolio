const assert=require('node:assert/strict'),fs=require('node:fs'),D=require('./Rules.cjs')
let pairs=0,parcels=0
for(let bridges=0;bridges<8;bridges++){
 let t=D.town({bridges}),d=t.nodes.map((a,i)=>t.nodes.map((b,j)=>i===j?0:Infinity))
 assert.equal(t.edges.length,47);assert.equal(t.blocks.length,16)
 for(let e of t.edges)if(e.open)d[e.a][e.b]=d[e.b][e.a]=e.len
 for(let k=0;k<30;k++)for(let i=0;i<30;i++)for(let j=0;j<30;j++)d[i][j]=Math.min(d[i][j],d[i][k]+d[k][j])
 for(let i=0;i<30;i++)for(let j=0;j<30;j++){
  let {cost,path}=D.route(t,i,j)
  assert.equal(cost,Number.isFinite(d[i][j])?d[i][j]:null);pairs++
  if(cost===null){assert.equal(path.length,0);continue}
  let sm=0
  for(let k=1;k<path.length;k++){
   let a=Math.min(path[k-1],path[k]),b=Math.max(path[k-1],path[k])
   sm+=t.edges.find(e=>e.open&&e.a===a&&e.b===b).len
  }
  assert.equal(sm,cost)
 }
 assert.deepEqual(t.lots,D.town().lots)
 assert.equal(t.route.cost,!bridges?null:(bridges&2)?196:260)
}
for(let desired=7;desired<=17;desired++)for(let seed=0;seed<=60;seed++){
 let t=D.town({seed,desired})
 for(let b of t.blocks)for(let side=0;side<2;side++){
  let L=t.lots.filter(l=>l.block===b.id&&l.side===side)
  if(b.zone==='square'){assert.equal(L.length,0);continue}
  let s=b.x
  for(let l of L){
   assert(l.w>7-1e-7&&Math.abs(s-l.x)<1e-7)
   assert(l.z>=b.z&&l.z+l.h<=b.z+b.h&&2*l.h===b.h-2)
   let e=t.edges.find(e=>e.id===l.road)
   assert(e.open&&!e.bridge&&l.street[1]===t.nodes[e.a].z)
   assert(l.street[0]>t.nodes[e.a].x&&l.street[0]<t.nodes[e.b].x)
   assert(Math.abs(l.front-l.street[1])===1+e.w/2)
   assert.equal(l.front,side?l.z+l.h:l.z)
   s+=l.w;parcels++
  }
  assert(Math.abs(s-b.x-b.w)<1e-7)
 }
 assert.equal(new Set(t.lots.map(a=>a.id)).size,t.lots.length)
}
console.log({pairs,parcels})
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(D.town(),null,2),{flag:'wx'})
