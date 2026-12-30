const TideDuel=(()=>{
 const names={J:'挑',K:'崩',L:'架',I:'闪',H:'回钩',O:'收链',S:'沉锚',C:'合甲'}
 const deck='HOSCHO',keys='JKLI'
 function start(order=deck,hull=12,role='counter'){
  if(!/^[HOSC]{1,9}$/.test(order)||!Number.isInteger(hull)||hull<1||hull>40||!['counter','chase'].includes(role))throw Error('检查敌序、壳值与流派')
  return {order,hull,role,hp:4,boss:hull,chi:0,k:0,end:'',log:[],code:''}
 }
 function moves(g){return g.end?[]:Array.from(keys).filter(x=>x!=='K'||g.chi>=2)}
 function step(g,key){
  if(!moves(g).includes(key))return g
  let foe=g.order[g.k],loss=foe==='H'?2:foe==='S'?3:0,hit=0,delta=0,how=''
  if(key==='J'){
   if(foe==='C')how='弹刀'
   else{hit=2;delta=g.role==='chase'?2:1;how='挑中'}
  }
  if(key==='K'){hit=foe==='C'?6:4;delta=-2;how=foe==='C'?'崩甲':'崩击'}
  if(key==='I'){how=loss?'穿过':'空闪';loss=0}
  if(key==='L'){
   if(foe==='H'){loss=0;delta=g.role==='chase'?0:2;hit=1;how='架返'}
   else how=loss?'破架':'空架'
  }
  const boss=Math.max(0,g.boss-hit),hp=Math.max(0,g.hp-loss),chi=Math.min(3,g.chi+delta),k=g.k+1
  const end=hp===0?'倒下':boss===0?'破门':k===g.order.length?'涨潮':''
  let event={k,key,foe,how,hit,loss,chi,spill:g.chi+delta-chi,boss,hp}
  return {...g,k,boss,hp,chi,end,code:g.code+key,log:[...g.log,event]}
 }
 function run(code,...args){let q=start(...args);for(let key of code){let n=step(q,key);if(q===n)throw Error('不可执行 '+key+'，位于 '+q.code+' 之后');q=n}return q}
 function all(g=start(),allowed=keys){
  let done=[];function visit(s){let M=moves(s).filter(k=>allowed.includes(k));if(!M.length){done.push(s);return}for(let k of M)visit(step(s,k))}
  visit(g)
  return done
 }
 function rank(a,b){return (b.end==='破门')-(a.end==='破门')||b.hp-a.hp||a.boss-b.boss||a.k-b.k||b.chi-a.chi||a.code.localeCompare(b.code)}
 return {names,deck,keys,start,moves,step,run,all,rank}
})()
if(typeof module!=='undefined')module.exports=TideDuel
