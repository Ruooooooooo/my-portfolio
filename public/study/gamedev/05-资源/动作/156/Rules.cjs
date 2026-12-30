const MatchLab=(()=>{
const dt=1/30,rad=Math.PI/180
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),scale=(a,s)=>a.map(v=>v*s)
const rotate=([x,y],t)=>[x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)]
const length=a=>Math.hypot(...a),unit=t=>[Math.cos(t),Math.sin(t)]
const mix=(a,b,t)=>a+(b-a)*t,clamp=t=>Math.min(1,Math.max(0,t)),smooth=t=>clamp(t)**2*(3-2*clamp(t))
const future=[6,15,30],groups=[['foot',4,.04],['vel',4,.20],['root',2,.20],['path',6,.05],['face',6,.12]]
function advance(p,speed,turn){
 let a=p.a+turn*dt
 return {pos:add(p.pos,scale(unit(.5*(a+p.a)),speed*dt)),a}
}
function clip(id,base,end,rate,carry=true,offset=0){
 let frames=[],phase=offset
 for(let f=0;f<=90;f++){
   let fade=smooth((f-30)/9),s=mix(base,end,fade),turn=rate*rad*fade
   let p=f?advance(frames[f-1],s,turn):{pos:[0,0],a:0}
   if(f)phase+=s/30/(carry?.80:.96)
   let legs=[0,1].map(i=>{
     let u=(phase+i*.5+1e-9)%1,d=carry?.80:.96
     let x=d*(u<.5?.25-u:.5*smooth(2*u-1)-.25)
     return add(p.pos,rotate([x,(i?-.13:.13)],p.a))
   })
   frames.push({...p,legs,s,phase,plant:(phase+1e-9)%1<.5?0:1})
 }
 return {id,base,end,rate,carry,frames}
}
function paths(at,from){
 let path=[],face=[]
 for(let k of future){
   let q=at(k)
   path.push(...rotate(sub(q.pos,from.pos),-from.a))
   face.push(...unit(q.a-from.a))
 }
 return {path,face}
}
function vector(c,f){
 let q=c.frames[f],p=c.frames[f-1],u=c.frames[f+1]
 if(!p||f+30>=c.frames.length)throw Error('window')
 let local=d=>rotate(d,-q.a),vel=(a,b)=>local(scale(sub(a,b),.5/dt))
 return {foot:q.legs.flatMap(v=>local(sub(v,q.pos))),vel:u.legs.flatMap((a,i)=>vel(a,p.legs[i])),
   root:vel(u.pos,p.pos),...paths(k=>c.frames[f+k],q)}
}
function build(clips){
 if(!clips){
  clips=[]
  for(let b of [.8,1.2,1.6]){
    for(let t of [0,60,-60])clips.push(clip('C'+b+'T'+t,b,b,t))
    clips.push(clip('C'+b+'Stop',b,0,0))
  }
  clips.push(clip('C1.2Up',1.2,1.6,0),clip('C1.2Down',1.2,.8,0),clip('FreeT100',1.2,1.2,100,false),clip('FreeT-100',1.2,1.2,-100,false),clip('FreeRun',1.6,2.3,0,false))
 }
 if(new Set(clips.map(c=>c.id)).size!==clips.length)throw Error('duplicate')
 let all=[]
 for(let c of clips)for(let f=1;f<c.frames.length-30;f++)all.push({id:c.id,f,carry:c.carry,plant:c.frames[f].plant,v:vector(c,f)})
 if(!all.length)throw Error('empty database')
 let stats={}
 for(let [name,n,floor]of groups){
   stats[name]=Array.from({length:n},(_,i)=>{
     let a=all.map(r=>r.v[name][i]),m=a.reduce((s,v)=>s+v,0)/a.length
     let std=Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/a.length)
     return {mean:m,std,scale:Math.max(std,floor)}
   })
 }
 return {clips,all,stats}
}
function predict(initial,speed,turn){
 let steps=[{pos:[0,0],a:0}]
 for(let i=1;i<=30;i++){let q=smooth(i/9);steps.push(advance(steps[i-1],mix(initial,speed,q),turn*rad*q))}
 return {...paths(i=>steps[i],steps[0]),steps}
}
function query(db,opt={}){
 let {id='C1.2T0',frame=30,speed=1.2,turn=70,pose=1,plan=2,stay=.12,lock=true,plant=false,normalize=true,omit=false}=opt
 let cur=db.all.find(r=>r.id===id&&r.f===frame),src=db.clips.find(c=>c.id===id)
 if(!cur||![speed,turn,pose,plan,stay].every(Number.isFinite)||Math.min(pose,plan,stay)<0)throw Error('query')
 let prediction=predict(src.frames[frame].s,speed,turn)
 let q={...cur.v,path:prediction.path,face:prediction.face}
 let trials=[],reject=[0,0,0]
 for(let r of db.all){
   if(lock&&cur.carry!==r.carry){reject[0]++;continue}
   if(plant&&cur.plant!==r.plant){reject[1]++;continue}
   if(omit&&r.carry&&db.clips.find(c=>c.id===r.id).rate>0){reject[2]++;continue}
   let parts={},cost=0
   for(let [k,n]of groups){
     let dif=q[k].map((x,i)=>(x-r.v[k][i])/(normalize?db.stats[k][i].scale:1))
     parts[k]=dif.reduce((s,x)=>s+x*x,0)/n*(k==='path'||k==='face'?plan:pose)
     cost+=parts[k]
   }
   parts.switch=(r.id===id&&r.f===frame)?0:stay
   trials.push({...r,parts,cost:cost+parts.switch})
 }
 trials.sort((a,b)=>a.cost-b.cost||(a.id<b.id?-1:a.id>b.id?1:0)||a.f-b.f)
 return {cur,q,trials,reject,steps:prediction.steps}
}
function trajectory(db,row){
 let c=db.clips.find(c=>c.id===row.id),f=row.f,p=c.frames[f]
 return c.frames.slice(f,f+31).map((q,i)=>{
  let local=v=>rotate(sub(v,p.pos),-p.a)
  return {pos:local(q.pos),a:q.a-p.a,legs:q.legs.map(local),plant:q.plant}
 })
}
// Position and first derivative continuity for a short top-down foot patch in the query frame.
function preview(db,result,row,tail=6){
 let newSeq=trajectory(db,row),old=trajectory(db,result.cur)
 let patches=[0,1].map(j=>({
   d:sub(old[0].legs[j],newSeq[0].legs[j]),
   v:sub(result.cur.v.vel.slice(2*j,2*j+2),row.v.vel.slice(2*j,2*j+2))
 }))
 let corrected=newSeq.map((q,i)=>({...q,legs:q.legs.map((p,j)=>{
   if(i>=tail||tail<=0)return p
   let t=i/tail,T=tail*dt
   return add(p,add(scale(patches[j].d,1-3*t*t+2*t*t*t),scale(patches[j].v,T*(t-2*t*t+t*t*t))))
 })}))
 let rawGap=length(sub(old[0].legs[0],newSeq[0].legs[0]))+length(sub(old[0].legs[1],newSeq[0].legs[1]))
 let slip=0
 for(let i=1;i<=30;i++){let j=corrected[i].plant;if(j===corrected[i-1].plant)slip+=length(sub(corrected[i].legs[j],corrected[i-1].legs[j]))}
 let goalError=length(sub(result.steps[30].pos,newSeq[30].pos))
 return {old,newSeq,corrected,rawGap,slip,goalError}
}
return {build,clip,rotate,unit,groups,vector,predict,query,trajectory,preview}
})()
if(typeof module==='object')module.exports=MatchLab
