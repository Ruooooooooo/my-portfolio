// 独立复查状态转移与两类解的最短拍数，Node 18+
const Q=require('./Rules.cjs'), assert=require('node:assert/strict')
let transitions=0, states=0
let data=[]
for(let m=0;m<32;m++)for(let e=0;e<3;e++){
 let start=Q.start(m,e)
 let q=[start],seen=new Set(),best={bell:null,hit:null}
 for(let i=0;i<q.length;i++){
  let s=q[i],key=JSON.stringify({...s,t:s.t%4})
  if(seen.has(key))continue
  seen.add(key);states++
  if(s.end){if(s.end==='done'&&best[s.by]===null)best[s.by]=s.t;continue}
  let {x,y,t,aim,hp,by}=s,d=t%4
  for(let k of Q.actions){
   let u=x+(k==='R')-(k==='L'),v=y+(k==='D')-(k==='U')
   let ox=u-3,oy=v-3,dist=Math.abs(ox)+Math.abs(oy)
   let usable=by?u===5&&v===3:dist===1&&d===3&&aim!=='-'
   let tile=(v<=2&&Math.abs(ox)===1?1<<((v-1)*2+(u===4)):v===1&&u===3?16:0)
   let ok=k==='E'?usable:Math.abs(ox)<=2&&Math.abs(oy)<=2&&dist>0&&!(tile&m)
   let w=Q.move(s,k);transitions++;assert.equal(w.ok,ok)
   if(!ok){assert.deepEqual(w.s,s);continue}
   let n={...s,x:u,y:v,t:t+1}
   let line=ox*oy!==0?'-':oy<0?'U':oy>0?'D':ox<0?'L':'R'
   if(by&&k==='E')n.end='done'
   if(!by){
    if(d===0)n.aim=line
    if(d===1&&aim!=='-'){
     if(line===aim)n.end='lost'
     else if(aim==='U'&&m<16){n.by='bell';n.aim='-'}
    }
    if(d===3){
     n.aim='-'
     if(k==='E'&&!--n.hp)n.by='hit'
    }
   }
   assert.deepEqual(w.s,n)
   q.push(n)
  }
 }
 for(let method of ['bell','hit']){
  let a=Q.solve(start,method)
  assert.equal(a?.path.length??null,best[method])
  if(a)assert.deepEqual(Q.run(start,a.path).at(-1),a.s)
 }
 assert.equal(best.bell===null,m>=15)
 assert.notEqual(best.hit,null)
 data.push({m,e,...best})
}
console.log({states,transitions,n:data.length,bell:data.filter(a=>a.bell!==null).length,hit:data.filter(a=>a.hit!==null).length})
console.table(data.filter(x=>[7,14,15,16].includes(x.m)))
