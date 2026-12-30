const SealTrial=(()=>{
const empty=()=>({dx:0,dz:0,press:false})
const setup=()=>({x:.8,z:0,guard:-100,f:-1,event:null,verdict:'ready',health:100,hitCount:0})
const cut=(x,v)=>Math.max(-v,Math.min(x,v))
function step(s,cmd,cancelAt=-1) {
 if(s.f>=72)throw Error('end')
 let {dx,dz,press}=cmd
 if(![-1,0,1].includes(dx)||![-1,0,1].includes(dz)||typeof press!=='boolean')throw Error('invalid command')
 let f=s.f+1,g=press&&s.guard<0?f:s.guard,r=.08/Math.max(1,Math.hypot(dx,dz))
 let x=cut(s.x+dx*r,4.3),z=cut(s.z+dz*r,2.88)
 let active=g>=0&&f>=g+3&&f<g+9,ended=s.verdict!=='ready'
 let out={...s,x,z,f,guard:g,active,event:null}
 if(ended)return out
 if(cancelAt>=0&&cancelAt===f&&f<=36){out.event='cancel';out.verdict='cancel';return out}
 if(f===36){
   let d=Math.hypot(x,z),blocked=active&&d<=2.4+1e-9
   out.verdict=out.event=d>2.4+1e-9?'safe':blocked?'block':'hit'
   out.hitCount=1
   if(out.verdict==='hit')out.health-=30
 }
 return out
}
const commands=(walk=80,guard=-1,z=0)=>Array.from({length:73},(_,f)=>({dx:+(f>=walk&&f<=36),dz:f>=walk&&f<=36?z:0,press:f===guard}))
function replay(cmds,cancelAt=-1,hold=1){
 if(!Array.isArray(cmds)||cmds.length!==73||!Number.isInteger(cancelAt)||cancelAt< -1||cancelAt>72)throw Error('need 73 commands and cancelAt in -1..72')
 if(!Number.isInteger(hold)||hold<1||hold>73)throw Error('hold')
 let records=[],presented=[],s=setup()
 for(let n=0;n<=72;n+=hold){
  for(let j=n;j<n+hold&&j<=72;j++){s=step(s,cmds[j],cancelAt);records.push(s)}
  presented.push(s.f)
 }
 return {records,presented}
}
function validate(doc){
 if(doc?.schema!=='harbor-seal-1'||doc.logicHz!==60)throw Error('unknown format')
 let check=replay(doc.commands,doc.cancelAt)
 return {commands:doc.commands.map(({dx,dz,press})=>({dx,dz,press})),cancelAt:doc.cancelAt,records:check.records}
}
function snapshot(commands,cancelAt,notes={}){
 let r=replay(commands,cancelAt)
 return {schema:'harbor-seal-1',logicHz:60,cancelAt,commands,notes,events:r.records.filter(q=>q.event),outcome:r.records[72].verdict}
}
return {setup,step,empty,replay,commands,validate,snapshot}
})()
if(typeof module==='object')module.exports=SealTrial
