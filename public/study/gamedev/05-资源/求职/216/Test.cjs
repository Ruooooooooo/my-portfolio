const K=require('./Wrapper.cjs'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
let w=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(path.join(__dirname,'Relay.wasm')))).exports
if(process.argv[2]){
 let q=JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
 for(let i=0;i<2;i++){let r=K.run(w,q,i);console.table(r.steps.filter(t=>t.events||q.event[t.frame]));console.log(r.end)}
 process.exit(0)
}
let points=K.points,close=(i,j)=>(points[i][0]-points[j][0])**2+(points[i][1]-points[j][1])**2<=5
let best=[],count=0
for(let b=0;b<512;b+=2){
 let min=99
 let visit=(p,used,t)=>{
  if(p===8){min=Math.min(min,t);return}
  for(let v=1;v<=8;v++)if(!((used|b)>>v&1)&&close(p,v))visit(v,used|(1<<v),t+1)
 }
 visit(0,1,0)
 for(let lim=1;lim<=8;lim++){
  let d=K.plan({id:'relay-1',budget:lim,event:{0:[1,b]}}),r=K.run(w,d,1)
  let wins=r.steps.filter(s=>s.events&4)
  a.equal(wins.length,+(min<=lim))
  if(min<=lim){a.equal(wins[0].frame,32+(min-1)*6);a.equal(r.hits.length,min)}
  if(lim===4){
   let t=K.run(w,d,0)
   if(t.steps.some(q=>q.events&4))best.push({b,n:b.toString(2).split('1').length-1,via:t.hits})
  }
  count++
 }
}
for(let [k,o] of Object.entries(require('./Trace.json')))a.deepEqual(o,[0,1].map(j=>K.run(w,K.preset(k),j)))
let min=Math.min(...best.map(x=>x.n))
console.log(count,'static cases',best.length,'nearest wins at 4',min,best.filter(q=>q.n===min))
