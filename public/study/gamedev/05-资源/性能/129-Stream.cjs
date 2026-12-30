// Fixed-step thought experiment. 1 tick = 0.25s. Detailed reservations = 24 MiB apiece.
// A 32 MiB proxy package stays resident and is NOT part of the detailed-slot budget.
function stream({speed=32,delay=6,ahead=2,slots=6,warp=false,proxy=true,steps=80}={}){
 let live=new Map,flights=[],generation=0,stale=0,evicted=0,wait=0,zeros=0,history=[]
 for(let t=0;t<=steps;t++){
  let x=640+t*.25*speed+(warp&&t>=28?2048:0),lo=Math.floor((x-16)/64),hi=Math.floor((x+80)/64)
  let demand=Array.from({length:hi-lo+1},(_,j)=>lo+j)
  if(t===0)for(let id of demand.slice(0,slots))live.set(id,-1)
  if(t===28&&warp){generation++;evicted+=live.size;live.clear()}
  let events=[]
  // Old requests retain a reservation through completion.
  flights=flights.filter(f=>{
   if(f.done>t)return true
   if(f.gen!==generation){stale++;events.push('过期 '+f.id+' 释放')}
   else{live.set(f.id,t);events.push('就绪 '+f.id)}
   return false
  })
  for(let id of demand)if(live.has(id))live.set(id,t)
  let order=demand.concat(Array.from({length:ahead},(_,j)=>hi+j+1)),protectedSet=new Set(order.slice(0,slots))
  for(let id of protectedSet){
   if(live.has(id)||flights.some(f=>f.gen===generation&&f.id===id))continue
   if(flights.length>=2)break
   if(live.size+flights.length>=slots){
    let victim=[...live.keys()].filter(j=>!protectedSet.has(j)&&!demand.includes(j)).sort((a,b)=>live.get(a)-live.get(b)||a-b)[0]
    if(victim===undefined)break
    live.delete(victim);evicted++;events.push('逐出 '+victim)
   }
   flights.push({id,gen:generation,start:t,done:t+delay+id%3})
   events.push('发起 '+id)
  }
  let missing=demand.filter(id=>!live.has(id))
  if(missing.length)wait++
  if(!proxy&&missing.length)zeros++
  if(live.size+flights.length>slots)throw Error('reservation overflow')
  if(new Set([...live.keys(),...flights.filter(f=>f.gen===generation).map(f=>f.id)]).size!==live.size+flights.filter(f=>f.gen===generation).length)throw Error('duplicate')
  history.push({t,x,lo,hi,order,generation,live:[...live.keys()],flights:flights.slice(),missing,stale,evicted,events,wait,zeros,mib:(proxy?32:0)+24*(live.size+flights.length)})
 }
 return history
}
function checks(){
 for(let speed of [16,32,48,80])for(let slots of [2,3,6,10])for(let ahead of [0,1,2,4,6])for(let warp of [true,false])for(let proxy of [true,false]){
  let h=stream({speed,slots,ahead,warp,proxy})
  if(h.some(f=>f.mib>24*slots+(proxy?32:0)||f.zeros!==(proxy?0:f.wait)))throw Error('accounting')
  if(warp&&h.slice(28).some(f=>f.live.some(k=>k<42)))throw Error('stale publication')
 }
 return 320
}
if(typeof module!=='undefined'){
 module.exports={stream,checks}
 if(require.main===module){
  console.log('runs',checks())
  for(let o of [{},{ahead:0},{slots:3},{speed:80},{speed:80,warp:true},{warp:true},{slots:2,proxy:false}]){
    let h=stream(o),f=h.at(-1)
    console.log(JSON.stringify(o),f.wait,f.zeros,f.evicted,f.stale,Math.max(...h.map(q=>q.mib)))
  }
 }
}
