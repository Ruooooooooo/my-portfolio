// JSON.parse 先核语法；核对原文中每个对象的键，拒收重复与转义别名。
// 此接口只给本册定长整数配置。遇有小数、指数或超出安全范围的数拒收。
function plainTable(s,cap=35000,depth=24) {
 if(typeof s!=='string'||s.length>cap)throw Error('需 '+cap+' 字符以内的 JSON')
 s=s.replace(/^\uFEFF/,'')
 const tree=JSON.parse(s)
 let stack=[]
 let tokens=/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[eE][+\-]?\d+)?|[{}[\]]/g,m
 while((m=tokens.exec(s))){
  let t=m[0],offset=m.index
  if(t==='{'||t==='['){
   stack.push(t==='{'?new Set():null)
   if(stack.length>depth)throw Error('层级超过 '+depth)
  }else if(t==='}'||t===']')stack.pop()
  else if(t.startsWith('"')){
    if(!/^\s*:/.test(s.slice(tokens.lastIndex)))continue
    const key=JSON.parse(t),scope=stack[stack.length-1]
    if(scope.has(key))throw Error('重复字段 '+key.slice(0,42)+'，偏移 '+offset)
    scope.add(key)
  }else if(!/^-?\d+$/.test(t)||!Number.isSafeInteger(Number(t)))throw Error('请用安全的十进制整数，偏移 '+offset)
 }
 return tree
}
function exactFields(v,fields,at){
 if(!v||Array.isArray(v)||typeof v!=='object')throw Error(at+' 需要对象')
 const names=fields.split(' ')
 for(let k of names)if(!Object.prototype.hasOwnProperty.call(v,k))throw Error(at+' 缺少字段 '+k)
 for(let k of Object.keys(v))if(!names.includes(k))throw Error(at+' 未知字段 '+k.slice(0,40))
}

const NightGarden=(()=>{
 const guard=(x,t)=>{if(!x)throw Error(t)}
 const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b
 const letter=i=>i<0?'—':'ABCDEFGH'[i]
 const explain=(s,i)=>i<0?'不遮':letter(i)+'·'+s.ring[i]
 const order=q=>{
   exactFields(q,'v ring way dew brain','花盘')
   guard(q.v==='garden-dish/1'&&[1,2,3].includes(q.way)&&[0,1].includes(q.brain),'规则标记错误')
   guard(Array.isArray(q.ring)&&[4,6,8].includes(q.ring.length)&&q.ring.every(t=>int(t,1,9)),'用 4、6、8 枚 1 至 9 的月亮')
   guard(int(q.dew,0,q.ring.length-2),'露珠要少于月亮数减一')
   return {v:q.v,ring:q.ring.slice(),way:q.way,dew:q.dew,brain:q.brain}
 }
 const pack=(ring,dew=0,way=1,brain=1)=>order({v:'garden-dish/1',ring,way,dew,brain})
 const dir=(s,q)=>q.way===1?1:q.way===2?(s.p?-1:1):-1
 const sum=r=>r.reduce((a,b)=>a+b,0)
 const live=s=>s.ring.flatMap((t,i)=>t?[i]:[])
 const vacant=(s,i)=>s.ring[i]>0&&i!==s.shade
 function table(blueprint){
   const q=order(blueprint),start={ring:q.ring.slice(),shade:-1,dew:q.dew,p:0},memo=new Map()
   function actions(s){
     let a=live(s),r=dir(s,q)
     return a.filter(i=>vacant(s,i)).map(i=>{
        let j=a.length>2?a[(a.indexOf(i)+r+a.length)%a.length]:-1
        let ring=s.ring.slice(),gain=ring[i],dust=j>=0&&s.dew>0?1:0
        ring[i]=0;if(dust)ring[j]+=2
        return {s:{ring,shade:j,dew:s.dew-dust,p:1-s.p},i,gain,dust}
     })
   }
   function move(s,i){
     let t=actions(s).find(t=>t.i===i)
     guard(!!t,'不可取 '+String(i))
     return t
   }
   const stable=(a,b)=>b.gain-a.gain||a.i-b.i
   function greedy(s){return actions(s).sort(stable)[0]}
   // mode 0 只约束青蛾取最高。mode 1 假设双方都最大化最终净分。
   function value(s,mode=1){
     const key=[mode,s.p,s.shade,s.dew,...s.ring].join()
     if(memo.has(key))return memo.get(key)
     let set=actions(s)
     if(!set.length)return 0
     if(!mode&&s.p)set=[set.sort(stable)[0]]
     let best=-Infinity
     for(let a of set)best=Math.max(best,a.gain-value(a.s,mode))
     memo.set(key,best);return best
   }
   function rank(s,mode=1){
      let a=actions(s)
      if(!mode&&s.p&&a.length)a=[a.sort(stable)[0]]
      return a.map(t=>({...t,net:t.gain-value(t.s,mode)})).sort((a,b)=>b.net-a.net||stable(a,b))
   }
   const top=(s,mode=q.brain)=>rank(s,mode)[0]
   function line(s=start,mode=q.brain){
      let walk=[]
      while(s.ring.some(Boolean)){
         let a=top(s,mode);walk.push(a.i);s=a.s
      }
      return walk
   }
   function replay(moves=[],ai=true){
     guard(Array.isArray(moves)&&moves.length<=q.ring.length,'局长不对')
     let s=start,score=[0,0],log=[]
     for(let i of moves){
       let t=move(s,i)
       if(ai&&s.p)guard(i===top(s).i,'对手走法不符')
       score[s.p]+=t.gain
       guard(sum(s.ring)===sum(t.s.ring)+t.gain-2*t.dust,'盘面分数有误')
       log.push({...t,before:s,score:score.slice()})
       s=t.s
     }
     return {s,score,log,delta:score[0]-score[1],done:!s.ring.some(Boolean),moves:moves.slice()}
   }
   const suggest=(z,mode=q.brain)=>rank(z.s,mode).map(a=>({...a,margin:(z.s.p?-1:1)*z.delta+a.net}))
   return {q,start,actions,move,greedy,value,rank,top,line,replay,suggest,memo}
 }
 function stats(q){
   const g=table(q),s=g.start
   let rows=g.rank(s,q.brain),score=g.replay(g.line()).score
   let wins=0,even=0,games=0
   function visit(s,d){
     let a=g.actions(s)
     if(!a.length){games++;if(d>0)wins++;if(d===0)even++;return}
     if(s.p){
       let best=g.top(s)
       visit(best.s,d-best.gain)
     }else for(let k of a)visit(k.s,d+k.gain)
   }
   visit(s,0)
   let greedy=[],r=s
   while(r.ring.some(Boolean)){
      let k=r.p?g.top(r):g.greedy(r)
      greedy.push(k.i);r=k.s
   }
   let delta=g.replay(greedy).delta
   return {q,max:rows[0].net,score,line:g.line(),start:g.actions(s).map(t=>rows.find(a=>a.i===t.i).net),games,wins,even,greedy,delta,cache:g.memo.size}
 }
 return {guard,int,letter,explain,order,pack,dir,sum,live,vacant,table,stats}
})()

const MothPress=(()=>{
 const N=NightGarden,{order,pack,table,guard,letter,stats}=N
 const first=()=>pack([9,8,2,6,2,9],2)
 const dated=()=>pack([6,4,1,8,7,5,2,3],4,2)
 const pretty=q=>order(q).ring.join('')+'·'+q.dew+['','S','D','N'][q.way]+(q.brain?'2':'1')
 const sign=q=>JSON.stringify(order(q))
 const encode=h=>h.map(letter).join('')
 const dirs=['','都顺时针','金顺青逆','都逆时针']
 const note=q=>dirs[q.way]+'，'+q.dew+' 滴露。青蛾'+(q.brain?'算到最后':'只取最亮')+'。'
 const combos=q=>{
   let a=order(q)
   let set=[]
   for(let i=0;i<a.ring.length-1;i++)for(let j=i+1;j<a.ring.length;j++){
     let b=order(a),v=b.ring
     if(v[i]===v[j])continue
     ;[v[i],v[j]]=[v[j],v[i]]
     set.push({i,j,id:letter(i)+' '+letter(j),r:stats(b)})
   }
   return set
 }
 function round(q,log,i){
    let g=table(q),z=g.replay(log)
    guard(log.length%2===0&&!z.done,'应在金蛾之前接手')
    let t=g.move(z.s,i),next=g.top(t.s)
    return g.replay([...log,t.i,next.i])
 }
 function read(x){
    exactFields(x,'v q moves','回函')
    guard(x.v==='moth-post/1','回函版本错误')
    let q=order(x.q),g=table(q),z
    try{z=g.replay(x.moves)}catch(error){
       if(/^不可取 /.test(error.message))throw Error('该位置已吃掉、被挡住或不在盘上。')
       throw error
    }
    guard(z.done,'请打完这盘再回信')
    let cost=0,issues=[]
    for(let k=0;k<z.moves.length;k+=2){
       let w=g.replay(z.moves.slice(0,k))
       let a=g.suggest(w),b=a.find(c=>c.i===z.moves[k]),diff=a[0].margin-b.margin
       if(diff)issues.push({k,was:b.i,best:a[0].i,diff})
       cost+=diff
    }
    guard(g.top(g.start).net-z.delta===cost,'再核一遍计分')
    return {q,z,issues,cost,receipt:{v:x.v,q,moves:z.moves}}
 }
 function letterBox(q,moves){return read({v:'moth-post/1',q,moves}).receipt}
 function playHTML(q,source){
   q=order(q)
   const g=table(q);guard(g.top(g.start).net>0,'此盘没有胜路')
   let token='__INSERT_PLATE_DATA__'
   guard(source.split(token).length===2,'印版标记错误')
   return source.replace(token,JSON.stringify(q))
 }
 return {first,dated,combos,pretty,sign,note,encode,round,read,letterBox,playHTML,dirs,N}
})()
if(typeof module!=='undefined')module.exports=MothPress
