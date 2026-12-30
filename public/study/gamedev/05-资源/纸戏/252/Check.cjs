const a=require('node:assert/strict'),fs=require('node:fs'),E=require('./Desk.cjs'),S=E.S
process.chdir(__dirname)
const put=(n,v)=>fs.writeFileSync(n+'.json',JSON.stringify(v,null,1))
let checks=0,seed=4321
const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647}
let maxScreen=0,maxInverse=0
for(let j=0;j<3500;j++){
 let view=E.view(200+rand()*1730,120+rand()*1300,.4+rand()*4.6,450*(rand()-.5),480*(rand()-.5))
 let x=rand()*1080,y=rand()*624,[X,Y]=E.toScreen(view,x,y)
 let q=E.zoom(view,rand()*6,X,Y)
 let [ax,ay]=E.toLocal(q,X,Y)
 maxScreen=Math.max(maxScreen,Math.hypot(ax-x,ay-y))
 let r=rand()*Math.PI*2,k=rand()*1.6+.2,u=rand()*260-130,v=rand()*300-150
 let [px,py]=E.unrotate({x,y,s:k*100,r:r*180/Math.PI},x+k*(u*Math.cos(r)-v*Math.sin(r)),y+k*(u*Math.sin(r)+v*Math.cos(r)))
 maxInverse=Math.max(maxInverse,Math.hypot(px-u,py-v))
}
a.ok(maxInverse<1e-9&&maxScreen<1e-9)
for(let k=0;k<243;k++){
 const t=Array.from({length:5},(_,i)=>Math.floor(k/3**i)%3)
 const stage=S.stage(t)
 const loaded=E.read(S.work(t))
 a.deepEqual(E.read(stage),loaded)
 a.deepEqual(loaded.parts.map(({drive,...v})=>v),stage.parts)
 a.deepEqual(loaded,E.read(loaded))
}
for(let j=0;j<7200;j++){
 let s=E.handoff(true),ids=j%2?[2,3]:[2,4,1]
 let mode=j%3
 let r=E.move(s,ids,mode,3600*(rand()-.5),2300*(rand()-.5),{snap:!!(j%5),align:true,end:j%4===0})
 for(let u of [0,1]){
  let set=new Set
  for(let id of [1,2,3,4]){
    const p=E.end(E.find(s,id),u),q=E.end(E.find(r.s,id),u)
    if(!ids.includes(id)||mode===1-u){a.equal(p.x,q.x);a.equal(p.y,q.y)}
    if(ids.includes(id))set.add([p.x-q.x,p.y-q.y].join(','))
  }
  a.equal(set.size,1)
 }
 checks++
}
let s=E.handoff(),plus=E.add(s,1).s
let t=E.move(plus,[4],2,10,2).s
t=E.reorder(t,[4],false)
let step=E.move(t,[2],1,563,94).s
let final=E.adjust({...step,sun:1},[2],'h',208)
a.deepEqual(final,E.handoff(true))
a.deepEqual(S.pose(E.find(final,2),.5),{id:2,kind:3,x:524.5,y:152,r:0,s:85})
let h=E.history(s,[2])
for(let k=0;k<90;k++)h.preview(E.move(s,[2],1,k*2,k).s)
a.deepEqual(h.counts,[0,0]);a.ok(h.accept())
a.deepEqual(h.counts,[1,0]);h.undo()
h.preview(step);h.cancel();a.deepEqual(h.show.s,s);a.deepEqual(h.counts,[0,1])
h.commit(s);a.deepEqual(h.counts,[0,1])
h.redo();h.undo();h.commit(t);a.deepEqual(h.counts,[1,0])
a.throws(()=>h.commit({...s,parts:s.parts.concat(s.parts[0])}));a.deepEqual(h.now.s,t)
a.throws(()=>E.read({...s,parts:[{...s.parts[0],x:-4}]}))
a.throws(()=>E.read({...s,parts:[{...s.parts[1],s:0}]}))
a.throws(()=>E.read({...s,parts:[{...s.parts[2],dx:801}]}))
let r=E.move(final,[2,3],2,400,0).s
a.equal(E.find(r,3).x,574)
let copy=E.duplicate(final,[2,3])
a.equal(copy.s.parts.length,6)
a.equal(E.find(E.adjust(s,[2,3],'s',100),3).s,100)
let doc={moves:checks,transforms:3500,maxScreen,maxInverse,imports:243}
put('Wait',s);put('Meet',final);put('Board',step);put('Checks',doc)
console.log(doc)
