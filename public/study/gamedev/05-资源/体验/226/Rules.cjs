const WindChoice=(()=>{
 const modes={
  base:'只给印数',receipt:'回执解释',rule:'给出口诀',auto:'直接标层',free:'撤掉绕行',tie:'有人回信'
 }
 const deck=[6,5,2,7,0,3,1,4],all=seq=>seq.map(n=>[n>>2,(n>>1)&1,n&1])
 const vec=n=>[n>>2,(n>>1)&1,n&1]
 function target(n){let [a,b,c]=vec(n);return a===c?'U':'L'}
 function fresh(mode='base',reverse=false){
   if(!Object.hasOwn(modes,mode)||typeof reverse!=='boolean')throw Error('模式')
   return {tag:'wind/226',mode,reverse,pool:reverse?[...deck].reverse():deck.slice(),actions:[],log:[],leg:'',points:0}
 }
 function current(z){
  let i=z.log.length,n=z.pool[i],m=z.mode
  if(i>=8)return {done:true,legal:[]}
  let legal=z.leg==='A'?(z.actions.length-(z.log.at(-1)?.at||0)>1?['B']:['B','X']):z.leg==='AB'||m==='free'?['S','U','L']:['S','A']
  return {done:false,i,n,flag:vec(n),legal,show:m==='auto',memo:['rule','auto','free','tie'].includes(m),explain:m!=='base',letter:m==='tie'}
 }
 function act(z,key){
  let p=current(z)
  if(!p.legal.includes(key))throw Error('不能走这一步')
  z.actions.push(key)
  if(['A','B'].includes(key)){z.leg+=key;return null}
  if(key==='X'){z.leg='';return null}
  let high=target(p.n),remote=key!=='S',ok=remote&&high===key,stamps=ok?7:remote?1:4
  let r={i:p.i,n:p.n,via:z.leg,choice:key,target:high,ok,stamps,cost:z.actions.length-(z.log.at(-1)?.at||0),at:z.actions.length}
  z.points+=stamps;z.log.push(r);z.leg=''
  return r
 }
 function stats(z){
  const values=fn=>z.log.filter(fn).length
  let far=values(x=>x.choice!=='S'),k=values(x=>x.ok),tries=z.actions.filter(x=>x==='A').length
  return {n:z.log.length,total:z.points,far,k,tries,back:values(x=>x.via&&x.choice==='S'),x:z.actions.filter(k=>k==='X').length,extra:z.actions.length-z.log.length,plan:8-z.log.length}
 }
 function reload(d){
  let p=typeof d==='string'?JSON.parse(d):d
  if(p?.tag!=='wind/226'||!Array.isArray(p.actions)||p.actions.length>512)throw Error('记录格式')
  let z=fresh(p.mode,p.reverse)
  for(let a of p.actions)act(z,a)
  return z
 }
 function send(z){return {tag:z.tag,mode:z.mode,reverse:z.reverse,actions:z.actions.slice()}}
 return {fresh,act,modes,stats,target,current,reload,send,deck,all}
})()
if(typeof module!=='undefined')module.exports=WindChoice
