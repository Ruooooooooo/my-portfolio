'use strict'
// node Must.cjs [your.map.json]
// Reading data does not execute it. Remove actions while keeping the original board.
const {RainLock:R}=require('./Rules.cjs'), assert=require('node:assert/strict'),fs=require('node:fs')
const sixth={...R.levels[3],title:'过灯市',road:['JN','MN']}
function find(q,ban){
 const t=R.validate(q), s=R.start(t),seen=new Set([R.key(s)]),todo=[[s,'']]
 for(let [state,path] of todo){
  if(state.win)return path
  for(let step of R.moves(t,state)){
   if(ban(state,step))continue
   const key=R.key(step.to)
   if(!seen.has(key)){todo.push([step.to,path+step.id]);seen.add(key)}
  }
 }
 return null
}
function audit(q){
 const r=R.scan(q)
 return {best:r.path,states:r.states,traps:r.bad,first:r.traps[0]?.seq??null,
  neverDrift:find(q,(s,v)=>v.e?.k==='drift'),
  skipDriftBeforeFirstSeal:find(q,(s,v)=>!s.bits&&v.e?.k==='drift'),
  skipWheelAfterFirstSeal:find(q,(s,v)=>s.bits&&v.id==='+'),
  skipWheelAfterLastSeal:find(q,(s,v)=>s.bits===(1<<q.get.length)-1&&v.id==='+')}
}
if(require.main===module){
 assert.equal(R.play(sixth,'NMNJKO+NJ').s.win,true)
 const z=audit(sixth)
 assert.ok(z.best==='KO+NJ'&&!z.traps&&z.neverDrift===null&&z.skipWheelAfterFirstSeal===null&&z.skipDriftBeforeFirstSeal===null)
 if(process.argv[2]){
  const data=JSON.parse(fs.readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,''))
  console.log(audit(data.map||data))
 }else{
  for(const q of [sixth,{...sixth,crank:'N'},{...sixth,crank:'NO'},{...sixth,drift:[],high:['KO','JK'],crank:'N'},R.levels[4]])console.log(q.title,q.crank,audit(q))
 }
}
module.exports={sixth,audit,find}
