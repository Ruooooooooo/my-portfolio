const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const lamp=require('./Lamp.js')(),src=require('./Pier.js')(lamp),g=require('./Graph.js')()
const {schedule,caption,passes}=g,Expose=require('./Expose.js')
let visits=0,pixels=0,copies=0,bytesMax=0
function independently(screen,pin,force){
 const roots=[screen,pin],seen=new Set(roots),s=[],end={}
 for(let j=5;j>=0;j--){
    let [,rd,wr]=passes[j]
    if(force&&j===5||[...wr].some(key=>seen.has(key))){
      s.unshift(j)
      for(let k of rd)seen.add(k)
    }
 }
 let counts=Array(8).fill(0),l={}
 for(let j of s)for(let k of passes[j][2]){
   let last=pin===k?7:screen===k?6:s.slice().reverse().find(q=>passes[q][1].includes(k))??j
   l[k]=[j,last]
   for(let x=j;x<=last;x++)counts[x]++
 }
 return {s,counts,l}
}
const bad=[['J','C','D','dangling']],dup=[['A','','A'],['B','A','A']]
assert.throws(()=>schedule('D','',false,bad),/before/)
assert.throws(()=>schedule('A','',false,dup),/second/)
assert.throws(()=>schedule('Y'),/unknown/)
let rows=[]
for(let axis of [138,26,210]){
 let lab=Expose(src,{axis,graph:g}),all=lab.run(schedule('L','X'),{capture:true,share:false})
 assert.equal(all.log,'ABCDEF')
 const {M,C,H,L}=all.snap
 let lit=0
 for(let i=0;i<65536;i++){
   assert.equal(M[i*4],lab.check[i]);lit+=M[i*4]
   const x=i%256,y=Math.floor(i/256)
   // 13x13 independent two-dimensional kernel, no intermediate texture.
   let sum=0
   for(let dy=-6;dy<=6;dy++)for(let dx=-6;dx<=6;dx++){
      sum+=(7-Math.abs(dx))*(7-Math.abs(dy))*lab.check[256*Math.min(255,Math.max(0,y+dy))+Math.min(255,Math.max(0,x+dx))]
   }
   for(let z=0;z<3;z++){
     let r=lab.check[i]?[255,227,137][z]:C[4*i+z]+sum/2401*[405,182,46][z]
     assert.ok(Math.abs(r-L[i*4+z])<.00008,axis+'/'+i)
   }
 }
 console.log('axis',axis,'lit',lit)
 for(let output of Object.keys(caption))for(let hold of ['',...Object.keys(caption)])for(let force of [false,true]){
   let target=independently(output,hold,force)
   let plan=schedule(output,hold,force),q=lab.run(plan,{capture:true}),count=Object.keys(plan.life).length
   assert.deepEqual(plan.active,target.s)
   assert.deepEqual(plan.usage,target.counts)
   assert.equal(plan.peak,plan.slots)
   assert.equal(q.bytes,plan.peak*1048576)
   bytesMax=Math.max(q.bytes,bytesMax)
   for(let [k,m] of Object.entries(plan.life)){
     assert.deepEqual([m.j,m.end],target.l[k])
     assert.deepEqual(q.snap[k],all.snap[k])
     pixels+=65536
   }
   for(let k of new Set([output,hold]))if(k)assert.deepEqual(q.docs[k],all.snap[k])
   if(axis===138)rows.push({screen:output,hold,force,log:q.log,mb:plan.peak})
   visits++;copies+=count-plan.peak
 }
 let damaged=schedule()
 damaged.life.M.slot=damaged.life.S.slot
 assert.throws(()=>lab.run(damaged),/overlap/)
}
const p=path.resolve(__dirname,'Record.json')
if(process.argv.includes('--write'))fs.writeFileSync(p,JSON.stringify(rows,null,1)+'\n')
else assert.deepEqual(JSON.parse(fs.readFileSync(p,'utf8')),rows)
console.log({visits,pixels,copies,bytesMax})
