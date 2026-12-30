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

const BloomTrail=(()=>{
 const N=NightGarden,{int,guard,pack}=N
 const levels=[
   ['杏初','第一盏灯照在旧篱笆上。','取月得分。顺时针遮住下一枚，挡对面一手。',[1,2,9,4],0,1,0],
   ['紫藤','一串花把篱笆压弯了。','要不要把最亮的月留给青蛾？',[5,2,4,6],0,1,1],
   ['小满','田坎上飞出了第二群蛾。','青蛾这夜爱吃亮的，同分从 A 往下找。',[1,1,7,8,5,2],0,1,0],
   ['并蒂','水面上挂了两个月亮。','两枚同分。看看它们旁边是谁。',[9,7,2,4,6,9],0,1,1],
   ['新露','露水从叶尖滑进了花心。','每次遮月，若有露珠就用一滴，给被遮的月加 2。',[2,1,9,2,1,1],2,1,1],
   ['莲房','格窗映出一间绿色的屋。','加过的分一直留下。露用完了，影子还在。',[3,6,7,2,6,5],3,1,1],
   ['逆风','风把花粉吹回了山顶。','风向倒转，两只蛾都向逆时针投影。',[6,9,9,1,8,6],3,3,1],
   ['双翅','两只蛾在水面各画半个圈。','你顺时针，青蛾逆时针。',[3,8,1,6,7,2],2,2,1],
   ['八月','花窗的八枚玻璃都亮了。','回到顺时针。青蛾这次只看眼前，没有露珠。',[5,9,8,7,8,8,5,1],0,1,0],
   ['夜雨','雨丝绕过空枝。','两边都逆时针。越过空位找落点。',[8,4,7,5,9,5,4,8],3,3,1],
   ['秋分','旧枝还记着春天的方向。','两枚 8 分的月，哪枚更值得护住？',[9,1,2,8,8,4,3,5],4,2,1],
   ['破晓','天边留着一点金粉，像第一朵杏花。','最后一盘。你顺、它逆，四滴露。平分不能点亮最后一朵花。',[8,4,1,6,7,5,2,3],4,2,1]
 ].map(([name,poem,cue,r,d,w,b],id)=>({name,poem,cue,id,q:pack(r,d,w,b)}))
 const cache=new Map()
 function table(i){
    guard(int(i,0,levels.length-1),'花号不对')
    if(!cache.has(i))cache.set(i,N.table(levels[i].q))
    return cache.get(i)
 }
 const begin=()=>({v:'twelve-petals/2',index:0,moves:[],help:0,book:[]})
 function checkRound(i,hist,help){
   guard(int(help,0,1)&&Array.isArray(hist)&&hist.length%2===0,'需要一个完整回合')
   let g=table(i),z=g.replay(hist),high=g.value(g.start,g.q.brain)
   return {i,g,z,high,pass:z.done&&z.delta>0,pure:!help&&z.done&&z.delta===high&&high>0}
 }
 function read(file){
   exactFields(file,'v index moves help book','花历')
   guard(file.v==='twelve-petals/2','花历版本不同')
   guard(Array.isArray(file.book)&&file.book.length<=levels.length,'收录数量错误')
   let used=new Set(),clear=[]
   let book=file.book.map(b=>{
      exactFields(b,'level moves help','花页')
      guard(!used.has(b.level),'重复花页')
      used.add(b.level)
      let t=checkRound(b.level,b.moves,b.help);guard(t.pass,'只有胜局能留下花')
      clear.push(t)
      return {level:b.level,help:b.help,moves:b.moves.slice()}
   })
   let r=checkRound(file.index,file.moves,file.help)
   const save={v:file.v,index:file.index,help:file.help,moves:file.moves.slice(),book}
   if(r.pass){
     let f=clear.find(c=>c.i===r.i)
     guard(!!f,'花历里缺少本局的胜利')
     guard(f.z.delta>r.z.delta||f.z.delta===r.z.delta&&(f.pure||!r.pure),'还没有收下本局的最好成绩')
   }
   return {...r,save,clear}
 }
 function jump(save,i){
    const s=read(save).save
    s.index=i;s.moves=[];s.help=0
    return read(s).save
 }
 function round(save,i){
    let {g,z,save:s,i:idx}=read(save)
    guard(!z.done,'本局已结束')
    let a=g.move(z.s,i),b=g.top(a.s)
    guard(!!b,'缺少应答')
    s.moves.push(a.i,b.i)
    let t=checkRound(idx,s.moves,s.help)
    if(t.pass){
       let j=s.book.findIndex(q=>q.level===idx),p={level:idx,help:s.help,moves:s.moves.slice()}
       if(j<0)s.book.push(p)
       else{
         let h=checkRound(idx,s.book[j].moves,s.book[j].help)
         if(t.z.delta>h.z.delta||t.z.delta===h.z.delta&&t.pure&&!h.pure)s.book[j]=p
       }
    }
    return read(s).save
 }
 function guide(save){
    let s=read(save).save;s.help=1;return s
 }
 function undo(save){
    let s=read(save).save
    guard(s.moves.length>0,'还没走')
    s.moves.splice(-2);s.help=1;return s
 }
 function play(save,idx){
    let s=read(save).save,t=s.book.find(a=>a.level===idx)
    guard(!!t,'还没有留下这晚的棋谱')
    s.index=idx;s.moves=t.moves.slice();s.help=t.help
    return read(s).save
 }
 function next(s){
    let finished=new Set(s.book.map(p=>p.level))
    for(let k=1;k<=levels.length;k++){let i=(s.index+k)%levels.length;if(!finished.has(i))return i}
    return -1
 }
 return {N,levels,table,begin,read,jump,round,guide,undo,play,next,checkRound}
})()
if(typeof module!=='undefined')module.exports=BloomTrail
