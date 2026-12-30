'use strict'
const S=require('./Rules.cjs'),A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
function hold(n,c=2){return Array(n).fill(c)}
function oneJump(span,ext){
 let good=[]
 for(let t=0;t<96;t++){
   let k=hold(180); k[t]=6
   let z=S.run(3,span,ext,k)
   if(z.win&&z.events.some(e=>e.label.startsWith('起跳')))good.push(t)
 }
 return good
}
function lamp(span,ext){
 // One parameter distinguishes a family of clean runs. Start on the left lip in any phase, run, then creep on the last 45 units. No ink.
 const winners=[]
 for(let i=0;i<60;i++){
  let z=S.start(1,span,ext)
  let edge=(z.l-z.x)/5
  while(z.x<z.l)S.step(z,2)
  while(z.t%60!==i)S.step(z,0)
  A.equal(z.x,z.l)
  while(!z.over&&!z.open)S.step(z,z.x>=z.r-45?10:2)
  if(z.open)winners.push([i,z.peak,edge])
 }
 return winners
}
function strike(span,ext){
 // Try one jab while holding right, no roll.
 const out=[]
 for(let i=0;i<=21;i++){
   let k=hold(205);k[(360+ext-90)/5-1+18+i]=6
   let z=S.run(0,span,ext,k)
   if(z.win)out.push(i)
 }
 return out
}
function fire(span,ext){
 // Wait on the lip until one selected shot. Crouch each time a beam arrives. Never adjust aim.
 let good=[]
 let z=S.start(2,span,ext)
 let t0=(z.l-z.x)/5
 for(let i=t0;i<t0+80;i++){
    let replay=hold(t0).concat(hold(i-t0,0).map((v,h)=>S.beam(h+t0)?8:0),[4],hold(200).map((v,h)=>S.beam(h+i+1)?10:2))
    let a=S.run(2,span,ext,replay)
    if(a.win)good.push(i)
 }
 return good
}
function count(a){return a.length?a[0]+'~'+a.at(-1)+' ('+a.length+')':'—'}
function check(){
 let n=0,g=0,states=0
 let rows=['span\text\tjab delays\tquiet starts\tcompletely quiet\tshot ticks\tjump ticks\twin by practice']
 for(let span of [120,150,180,210,240])for(let ext of [0,30,60]){
   let s=lamp(span,ext),p=oneJump(span,ext),k=strike(span,ext),f=fire(span,ext),w=0
   for(let m=0;m<5;m++)for(let v=0;v<3;v++){
     let z=S.practice(m,span,ext,v)
     A.deepEqual(S.read(JSON.parse(JSON.stringify(S.data(z)))),z)
     for(let i=0;i<z.t;i+=23){
       let b=S.run(m,span,ext,z.bits.slice(0,i))
       for(let j=i;j<z.t;j++)S.step(b,z.bits[j])
       A.deepEqual(z,b);states++
     }
     if(v===0){A.equal(z.win,m!==3||span-ext<=180);n++;w+=+z.win;g+=+z.win}
   }
   A.equal(p.length,Math.max(0,Math.floor((190-span+ext)/5)+1))
   rows.push([span,ext,k.join(' '),s.map(v=>v[0]).join(' '),s.filter(v=>!v[1]).map(v=>v[0]).join(' '),f.join(' '),p.join(' '),w].join('\t'))
   if(!ext)console.log({span,jump:count(p),jab:count(k),sneak:count(s.map(v=>v[0])),noAlert:count(s.filter(v=>!v[1]).map(v=>v[0])),fire:f})
 }
 let q=S.practice(4,150,0,2)
 A.ok(!q.pin&&q.water===1)
 while(q.x>230)S.step(q,1)
 S.step(q,8);A.equal(q.pin,true)
 while(q.x<q.mid)S.step(q,2)
 S.step(q,6)
 while(!q.over)S.step(q,2)
 A.ok(q.win)
 let ok=S.data(q);A.throws(()=>S.read({...ok,keys:ok.keys.concat([3])}))
 A.throws(()=>S.read({...ok,keys:[-2]}))
 A.throws(()=>S.read({...ok,m:5}))
 if(process.argv.includes('--out'))fs.writeFileSync(path.join(__dirname,'Survey.tsv'),'\uFEFF'+rows.join('\n'))
 console.log({referenceCases:n,expectedWins:g,continuedFrom:states})
}
check()
