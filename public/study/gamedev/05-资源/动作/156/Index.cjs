// All comparisons use the same synthetic corpus, fixed query scale and deterministic tie break.
const M=require('./Rules.cjs'),A=require('node:assert/strict')
function bake(db,width=12){
 if(width<1||!Number.isInteger(width))throw Error('block size')
 let blocks=[]
 for(let i=0;i<db.all.length;i+=width){
  let rows=db.all.slice(i,i+width),bounds={}
  for(let [k,n]of M.groups)bounds[k]=Array.from({length:n},(_,j)=>{
    let vals=rows.map(r=>r.v[k][j])
    return [Math.min(...vals),Math.max(...vals)]
  })
  blocks.push({rows,bounds})
 }
 return blocks
}
function scan(db,blocks,opt){
 const {pose,plan,stay,lock,plant,frame,turn,speed,normalize}=opt
 let r=db.all.find(t=>t.id==='C1.2T0'&&t.f===frame),f=M.predict(1.2,speed,turn)
 let q={...r.v,path:f.path,face:f.face}
 function score(r,box){
  let sum=0
  for(let [k,n]of M.groups){
    let part=0
    for(let j=0;j<n;j++){
     let x=q[k][j],y=box?Math.max(box[k][j][0],Math.min(x,box[k][j][1])):r.v[k][j]
     part+=((x-y)/(normalize?db.stats[k][j].scale:1))**2
    }
    sum+=part/n*(k==='face'||k==='path'?plan:pose)
  }
  return sum
 }
 let best=null,visited=0,skip=0,valid=0
 let groups=blocks.map(b=>({b,min:score(null,b.bounds)})).sort((a,b)=>a.min-b.min)
 for(let {b,min}of groups){
   let list=b.rows.filter(z=>(!lock||z.carry)&&(!plant||z.plant===r.plant))
   valid+=list.length
   if(best&&min>best.cost+1e-12){skip+=list.length;continue}
   for(let z of list){
     visited++
     let t=score(z)+((z.f===r.f&&z.id===r.id)?0:stay)
     if(!best||t<best.cost||(t===best.cost&&(z.id<best.id||(z.id===best.id&&z.f<best.f))))best={id:z.id,f:z.f,cost:t}
   }
 }
 return {best,visited,skip,valid}
}
if(require.main===module){
 let db=M.build(),blocks=bake(db),n=0,touched=0,valid=0
 for(let turn=-120;turn<=120;turn+=20)for(let speed of [0,.8,1.2,1.8,2.4])for(let frame of [1,30,60])for(let mode of [0,1,2,3]){
  const opt={turn,speed,frame,pose:mode===0?.15:1,plan:2,stay:.12,lock:mode!==1,plant:mode===2,normalize:mode!==3}
  let z=scan(db,blocks,opt),w=M.query(db,opt).trials[0]
  A.equal(z.best.id,w.id);A.equal(z.best.f,w.f);A.ok(Math.abs(z.best.cost-w.cost)<1e-8)
  n++;touched+=z.visited;valid+=z.valid
  if(turn===60&&speed===1.2&&frame===30&&mode===1)console.log(opt,z)
 }
 console.log({n,touched,valid,fraction:touched/valid})
}
module.exports={bake,scan}
