const TidalLane=(()=>{
 const ids='ABCDEFGHIJKLMNOP',names=['乌篷','瓦铺','米行','榕湾','药摊','玉环','朱鼓','船坞','水轮','双鱼','金铃','西晒','水井','薄窑','纸扇','潮塔']
 const links='AB BC CD EF FG GH IJ JK KL MN NO OP AE BF DH EI FJ GK IM KO LP'.split(' ')
 const route='AEIJFGKOP',nodes=[...ids],marks=[...'AIJFGKOP'],x=id=>ids.indexOf(id)%4,y=id=>Math.floor(ids.indexOf(id)/4),pos=id=>[(x(id)-1.5)*9,(y(id)-1.5)*9+13]
 const name=id=>names[ids.indexOf(id)],dir=['北','东','南','西'],dx=[0,1,0,-1],dy=[1,0,-1,0]
 const edge=(a,b)=>a<b?a+b:b+a
 function adj(id,d,net=links){
    let i=x(id)+dx[d],j=y(id)+dy[d]
    if(i<0||i>3||j<0||j>3)return ''
    let q=ids[j*4+i]
    return net.includes(edge(id,q))?q:''
 }
 function toward(a,b){return dx.findIndex((_,i)=>adj(a,i)===b)}
 function point(at,look,to){
    let forward=(x(to)-x(at))*dx[look]+(y(to)-y(at))*dy[look]
    let right=(x(to)-x(at))*dy[look]-(y(to)-y(at))*dx[look]
    return {forward,right,angle:Math.atan2(right,forward)*180/Math.PI}
 }
 function code(path=route,d=0){
    let q=''
    for(let i=1;i<path.length;i++){
      let m=toward(path[i-1],path[i])
      if(m<0)throw Error('不相连 '+path.slice(i-1,i+1))
      q+=['','D','S','A'][(m-d+4)%4]+'W';d=m
    }
    return {q,d}
 }
 const reverse=p=>[...p].reverse().join('')
 function start(from=route[0],look=0){
    return {at:from,look,path:from,seq:'',blocked:0,turns:0,events:[]}
 }
 function step(z,c){
    if(!['W','A','S','D'].includes(c)||z.seq.length>=512)throw Error('仅 WASD，最多 512 个动作')
    let from=z.at,before=z.look,wall=false
    if(c==='W'){
      let t=adj(z.at,z.look)
      if(t){z.at=t;z.path+=t}else{wall=true;z.blocked++}
    }else{z.look=(z.look+({A:3,S:2,D:1})[c])%4;z.turns+=c==='S'?2:1}
    z.seq+=c
    let e={c,from,to:z.at,wall,before,look:z.look};z.events.push(e);return e
 }
 function run(seq='',id='A',look=0){let z=start(id,look);for(let c of seq)step(z,c);return z}
 function distance(a,b,net=links){
   let q=[a],seen=new Set(q)
   for(let i=0;i<q.length;i++){
     if(q[i].at(-1)===b)return q[i]
     for(let d=0;d<4;d++){let next=adj(q[i].at(-1),d,net);if(next&&!seen.has(next)){seen.add(next);q.push(q[i]+next)}}
   }
   return ''
 }
 function edges(p){return [...p.slice(1)].map((b,i)=>edge(p[i],b))}
 function review(z,p=reverse(route)){
    let list=z.path,wrong=-1
    for(let i=0;i<Math.max(list.length,p.length);i++)if(p[i]!==list[i]){wrong=i;break}
    let target=new Set(edges(p)),got=new Set(edges(list)),hits=[...got].filter(e=>target.has(e)).length
    let repeat=list.length-new Set(list).size
    return {wrong,hits,recall:hits/target.size,precision:hits/(got.size||1),repeat,legs:list.length-1,arrived:z.at===p.at(-1),turns:z.turns,blocked:z.blocked}
 }
 function mapScore(cells,keys=['I','J','F','G','K','O']){
   let exact=0,manhattan=0,done=0
   for(let k of keys){
     let t=cells[k]
     if(!t)continue
     if(!nodes.includes(t))throw Error('未知方格')
     done++;exact+=+(t===k);manhattan+=Math.abs(x(k)-x(t))+Math.abs(y(k)-y(t))
   }
   return {exact,done,manhattan}
 }
 function label(d){return ['前','右','后','左'][d]}
 function relative(id,view){
    return dir.map((s,j)=>adj(id,(j+view)%4)?label(j):null).filter(Boolean)
 }
 return {ids,links,route,nodes,marks,name,names,x,y,pos,edge,adj,toward,dx,dy,dir,code,reverse,start,step,run,point,edges,distance,review,mapScore,relative}
})()
if(typeof module!=='undefined')module.exports=TidalLane
const RainLock=(()=>{
 const L=TidalLane,kinds=['road','low','high','drift'],names=['石街','浅滩','浮桥','顺流'],copy=x=>JSON.parse(JSON.stringify(x))
 const check=(s,m)=>{if(!s)throw Error(m)}
 const levels=[
  {title:'一片浮桥',start:'F',exit:'G',water:0,crank:'F',get:'',road:[],low:[],high:['FG'],drift:[]},
  {title:'看向下一座桥',start:'E',exit:'K',water:0,crank:'EJ',get:'',road:['EF'],low:['JK'],high:['FJ'],drift:[]},
  {title:'带回朱鼓印',start:'E',exit:'K',water:1,crank:'E',get:'G',road:['EF','JK'],low:['FG'],high:['FJ'],drift:[]},
  {title:'隔水相望',start:'J',exit:'J',water:1,crank:'O',get:'O',road:['JN'],low:['ON'],high:['KO'],drift:['JK']},
  {title:'回收三印',start:'A',exit:'E',water:0,crank:'FO',get:'GPM',road:['AB','BF','IE'],low:['FG','ON','MN','NJ','JI','EF'],high:['FJ','KO','OP'],drift:['JK']}
 ]
 const sealed=copy(levels[3]);sealed.crank='N';sealed.title='谁也没试过的岔路'
 function validate(q){
   check(q&&typeof q.title==='string'&&q.title.trim().length&&q.title.length<=30&&[0,1].includes(q.water),'标题或初始水位不符')
   let edges=[],nodes=new Set()
   for(let [i,k] of kinds.entries()){
     check(Array.isArray(q[k])&&q[k].length<=24,'请检查 '+k)
     for(let s of q[k]){
        check(typeof s==='string'&&/^[A-P]{2}$/.test(s)&&Math.abs(L.x(s[0])-L.x(s[1]))+Math.abs(L.y(s[0])-L.y(s[1]))===1,'不是横竖邻居 '+String(s).slice(0,20))
        let a=s[0],b=s[1],id=L.edge(a,b)
        check(!edges.some(e=>e.id===id),s+' 位置重复')
        edges.push({a,b,id,k,i});nodes.add(a);nodes.add(b)
     }
   }
   check(nodes.has(q.start)&&nodes.has(q.exit),'起终点必须落在连线端')
   for(let k of ['crank','get'])check(typeof q[k]==='string'&&q[k].length<=(k==='get'?5:16)&&[...q[k]].every(t=>nodes.has(t))&&new Set(q[k]).size===q[k].length,k+' 的位置重复或缺失')
   check(q.start!==q.exit||q.get&&q.get!==q.start,'按开局即通关的图处理，加入异地目标')
   return {q:copy(q),edges,nodes:[...nodes],full:(1<<q.get.length)-1}
 }
 const key=s=>s.at+s.water+'/'+s.bits
 function arrive(t,at,water,bits){
   let i=t.q.get.indexOf(at)
   if(i>=0)bits|=1<<i
   return {at,water,bits,win:at===t.q.exit&&bits===t.full}
 }
 function enabled(e,w){return e.i===0||e.i===1&&!w||e.i>1&&!!w}
 function moves(t,s){
   if(s.win)return []
   let a=[]
   if(t.q.crank.includes(s.at))a.push({id:'+',to:arrive(t,s.at,1-s.water,s.bits)})
   for(let e of t.edges){
      if(!enabled(e,s.water))continue
      let dest=e.a===s.at?e.b:e.b===s.at&&e.k!=='drift'?e.a:''
      if(dest)a.push({id:dest,e,to:arrive(t,dest,s.water,s.bits)})
   }
   return a
 }
 function start(t){return arrive(t,t.q.start,t.q.water,0)}
 function play(q,seq=''){
   let t=validate(q),s=start(t),path=[s]
   check(typeof seq==='string'&&seq.length<=2048,'动作过长')
   for(let c of seq){
     let x=moves(t,s).find(v=>v.id===c)
     check(x,'第 '+path.length+' 步 '+c+' 走不通')
     s=x.to;path.push(s)
   }
   return {t,s,path,seq,options:moves(t,s)}
 }
 function scan(q,from=null){
   let t=validate(q),s=from||start(t)
   let root=key(s),store=new Map([[root,{s,seq:'',ways:1,back:[],forward:[]}]]),order=[root],wins=[],seen=new Set()
   for(let k of order){
      let u=store.get(k)
      if(u.s.win){wins.push(k);continue}
      for(let {id,to} of moves(t,u.s)){
         let x=key(to),v=store.get(x)
         if(!v){v={s:to,seq:u.seq+id,ways:0,back:[],forward:[]};store.set(x,v);order.push(x)}
         if(v.seq.length===u.seq.length+1)v.ways+=u.ways
         v.back.push(k);u.forward.push(x)
      }
   }
   let rev=wins.slice();for(let k of wins)seen.add(k)
   for(let k of rev)for(let j of store.get(k).back)if(!seen.has(j)){seen.add(j);rev.push(j)}
   let bad=order.filter(k=>!seen.has(k)),traps=bad.map(k=>store.get(k))
   let loss=traps.filter(p=>p.back.some(k=>seen.has(k)))
   let path=wins.length?store.get(wins[0]).seq:null,count=wins.filter(x=>store.get(x).seq.length===path?.length).reduce((a,x)=>a+store.get(x).ways,0)
   return {states:order.length,good:seen.size,bad:bad.length,traps,loss,path,count,store,order,seen,root}
 }
 function save(q,seq){
   play(q,seq)
   return {schema:'tide-map/1',map:copy(q),seq}
 }
 function read(r){check(r&&r.schema==='tide-map/1','文档版本未知');return play(r.map,r.seq)}
 function roads(q,s){
   let t=validate(q)
   return Object.fromEntries(t.edges.map(e=>[e.id,{mode:['stone','step','raft','water'][e.i],pass:enabled(e,s.water),forward:e.a}]))
 }
 return {levels,sealed,check,kinds,names,copy,key,arrive,enabled,validate,start,play,moves,scan,save,read,roads}
})()
if(typeof module!=='undefined')module.exports={RainLock,TidalLane}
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
const WharfGame=(()=>{
 const R=RainLock,L=TidalLane,base=R.levels[4],marks='GPM',turns=['','D','S','A'],faces=['直走','右转','回身','左转']
 const cap=4096
 function district(q=base,proof=true){
   let t=R.validate(q)
   if(q.start===q.exit||q.get.includes(q.start)||q.get.includes(q.exit)||!q.get.length)throw Error('街区需分开的起终点和异地印章')
   if(proof){
     let r=R.scan(q)
     if(!r.path||r.bad)throw Error('拒绝开工。原图有 '+r.bad+' 个死局，例 '+(r.traps[0]?.seq||'开局'))
   }
   let links=t.edges.map(e=>e.id),at=Object.fromEntries(t.edges.map(e=>[e.id,e]))
   return {t,links,at}
 }
 function bearings(u,v){
    return L.dx.findIndex((x,i)=>L.x(u)+x===L.x(v)&&L.y(u)+L.dy[i]===L.y(v))
 }
 function start(q=base){
    const d=district(q)
    return {q:d.t.q,d,s:R.start(d.t),look:1,seq:'',walk:'',trail:q.start,events:[],turns:0,blocks:0,films:[],hints:0}
 }
 function labels(z){return [...z.q.get].map((id,i)=>({id,taken:!!(z.s.bits&1<<i),name:L.name(id)}))}
 function here(z){
    let id=z.s.at
    return [z.q.crank.includes(id)?'有潮轮':null,z.q.get.includes(id)?'印已收':null,id===z.q.start?'起点':null,id===z.q.exit?z.s.win?'已交件':'交件处':null].filter(Boolean)
 }
 function way(z,d=z.look){
    let a=z.s.at,b=L.adj(a,d,z.d.links)
    if(!b)return {pass:false,tip:'街尾',to:'',d}
    let e=z.d.at[L.edge(a,b)],type=R.names[e.i],reverse=e.k==='drift'&&e.a!==a
    let pass=!reverse&&R.enabled(e,z.s.water),need=reverse?'不能逆流':pass?'可通':e.i===1?'等退水':'等涨水'
    return {d,pass,to:b,e,tip:type+' · '+need+'　'+b+' '+L.name(b)}
 }
 function guide(z){
   let r=R.scan(z.q,z.s),c=r.path?.[0]
   if(z.s.win)return '三印入册，委托已结。'.replace('三印',z.q.get.length===3?'三印':'诸印')
   if(!c)return '没有通向泊位的走法'
   if(c==='+')return '就地按 E '+(z.s.water?'退水':'升水')
   return faces[(bearings(z.s.at,c)-z.look+4)%4]+'，去 '+c+' '+L.name(c)
 }
 function step(z,k){
   if(z.s.win||z.seq.length>=cap||!['W','A','D','S','E','H'].includes(k))throw Error(z.s.win?'已经交件':z.seq.length>=cap?'记录已满':'未知输入')
   let from=z.s.at,prev=z.look,msg='',film='',id='',can=way(z),tag='turn',s=z.s
   if(k==='H'){msg=guide(z);z.hints++;tag='hint'}
   else if(k==='W'||k==='E'){
     let v=R.moves(z.d.t,s).find(m=>m.id===(k==='E'?'+':can.to))
     if(!v){
       tag='block';z.blocks++;msg=k==='E'?'这里没有潮轮。':'过不去。'+can.tip
     }else{
       id=v.id;z.s=v.to;z.walk+=id
       if(id==='+'){
        tag='wheel';msg=z.s.water?'水浮起木桥，石阶淹了。':'水退了，找露出来的石阶。'
        film=z.s.water?'rise':'ebb'
       }else{
        tag='move';z.trail+=id;msg='到了 '+L.name(id)
        if(v.e.k==='drift'){film='drift';msg+='。来时水急，无法逆流。'}
        if(z.s.bits!==s.bits){tag='stamp';msg='收到了'+L.name(id)+'印。';film='seal'}
        if(id===z.q.exit&&!z.s.win)msg+='。还缺 '+labels(z).filter(o=>!o.taken).map(o=>o.name).join('、')+'。'
        if(z.s.win){tag='finish';msg='药笺盖齐，药船可以离岸了。';film='send'}
       }
     }
   }else{
     let d={A:3,D:1,S:2}[k]
     z.look=(z.look+d)%4;z.turns+=d===2?2:1;msg='面向'+L.dir[z.look]
   }
   z.seq+=k
   const e={n:z.seq.length,k,from,prev,look:z.look,at:z.s.at,water:z.s.water,bits:z.s.bits,tag,msg,film,id}
   if(film)z.films.push({...e})
   z.events.push(e)
   return e
 }
 function run(seq='',q=base){
   if(typeof seq!=='string'||seq.length>cap)throw Error('错误的按键记录')
   let z=start(q)
   for(let c of seq)step(z,c)
   return z
 }
 function keysFor(z,path){
   let seq='',d=z.look,at=z.s.at
   for(let c of path){
    if(c==='+'){seq+='E';continue}
    let b=bearings(at,c)
    if(b<0)throw Error('不相邻的路 '+at+c)
    seq+=turns[(b-d+4)%4]+'W';d=b;at=c
   }
   return seq
 }
 function tour(path=R.scan(base).path,q=base){
   let z=start(q)
   let a=run(keysFor(z,path),q)
   if(a.walk!==path)throw Error('路线包含无法通过的街段')
   return a
 }
 function summary(z){
   return {location:z.s.at,facing:L.dir[z.look],status:z.s.win?'finished':'active',seals:labels(z).filter(g=>g.taken).map(g=>g.id).join(''),water:z.s.water,keys:z.seq.length,crossings:z.trail.length-1,walkMetres:(z.trail.length-1)*9,turns90:z.turns,blocked:z.blocks,hints:z.hints,flips:z.walk.split('+').length-1,films:z.films.map(v=>v.film),path:z.walk}
 }
 const save=z=>({format:'tide-quest/1',board:z.q,keys:z.seq})
 function load(v,q=base,custom=false){
   exactFields(v,'format board keys','记录')
   if(v.format!=='tide-quest/1')throw Error('请使用 tide-quest/1 存档')
   let w=v.board
   exactFields(w,'title start exit water crank get road low high drift','街区')
   if(!custom&&Object.keys(q).some(k=>JSON.stringify(q[k])!==JSON.stringify(w[k])))throw Error('此存档来自不同街区。请在对应版本读取。')
   return run(v.keys,custom?w:q)
 }
 return {start,run,step,district,bearings,labels,here,guide,way,keysFor,tour,summary,save,load,base,cap,faces}
})()
if(typeof module!=='undefined')module.exports={TidalLane,RainLock,WharfGame}
const HarborPost=(()=>{
 const R=RainLock,L=TidalLane,H=WharfGame,clone=R.copy,check=R.check,cap=2048
 function verify(v){
   exactFields(v,'format q opening short long letters','作品')
   check(v.format==='letters/1','请用 letters/1 文件')
   exactFields(v.q,'title start exit water crank get road low high drift','街段图')
   const t=R.validate(v.q)
   let line=(s,n=128)=>check(typeof s==='string'&&s.trim().length>0&&s.length<=n&&!/[\u0000-\u001f]/.test(s),'请写 1 至 '+n+' 字的一行')
   line(v.q.title,30);line(v.opening);line(v.short);line(v.long)
   check(v.q.start!==v.q.exit&&v.q.get.length&&!v.q.get.includes(v.q.start)&&!v.q.get.includes(v.q.exit),'保留分开的起点、凭印、交件点')
   check(v.q.get.length<=3,'最多三枚凭印')
   check(Array.isArray(v.letters)&&v.letters.length>=1&&v.letters.length<=4,'请放一至四封信')
   let used=new Set()
   for(let p of v.letters){
     exactFields(p,'at dir water hint line','信')
     check(t.nodes.includes(p.at)&&p.at!==v.q.exit&&!used.has(p.at),'信要在街段端点，不能放在交件处或同一地点')
     check([0,1,2,3].includes(p.dir)&&[0,1].includes(p.water),'方向或水位无效')
     line(p.hint,52);line(p.line)
     used.add(p.at)
   }
   return t
 }
 const mask=v=>(1<<v.letters.length)-1
 const at=(v,s)=>v.letters.findIndex(p=>p.at===s.at&&p.water===s.water)
 function collect(v,state,found){let i=at(v,state);return i<0?found:found|1<<i}
 // Reading a discovered note changes no gates. Take it directly in the search, then expand to explicit inputs.
 function plan(v,from,got=0){
   const t=verify(v),s=from||R.start(t),key=(s,b)=>R.key(s)+'/'+b,full=mask(v),seen=new Set(),order=[],letters=new Set()
   function push(s,b,prefix){
      let n=collect(v,s,b),k=key(s,n)
      if(seen.has(k))return
      seen.add(k)
      if(n!==b)letters.add(s.at)
      order.push({s,n,prefix})
   }
   push(s,got,'');let best=null
   for(let {s,n,prefix} of order){
      if(s.win){if(n===full&&best===null)best=prefix;continue}
      for(let m of R.moves(t,s))push(m.to,n,prefix+m.id)
   }
   return {states:seen.size,best,seen:[...letters]}
 }
 function bare(v){
    return {v,z:H.start(v.q),found:0,keys:'',reads:[],notices:[],msg:v.opening}
 }
 function inspect(v,from,found){
    let p=v.letters.find(x=>x.at===from.at)
    if(!p)return {msg:'这面只有普通铺牌。试着对照手里的线索。'}
    let i=v.letters.indexOf(p)
    if(found&1<<i)return {msg:'你已经抄过这封信。'}
    if(from.water!==p.water)return {msg:'有个暗格。'+(p.water?'水涨以后再来。':'退水以后再来。')}
    return {i,p}
 }
 function step(a,k){
    let z=a.z,v=a.v
    check(!z.s.win&&a.keys.length<cap,'已经交件或记录已满')
    let e
    if(k==='R'){
       let x=inspect(v,z.s,a.found),msg=x.msg
       if(x.p&&x.p.dir!==z.look)msg='信封不在这面。向'+L.dir[x.p.dir]+'看看。'
       if(!msg){
         msg=x.p.line;a.found|=1<<x.i
         a.reads.push({at:z.s.at,n:a.keys.length+1,index:x.i})
       }
       e={k,msg,tag:x.p&&x.p.dir===z.look?'read':'inspect',at:z.s.at}
    }else{
       e=H.step(z,k)
       if(e.tag==='finish')e.msg=a.found===mask(v)?v.long:v.short
       else if(e.tag==='stamp')e.msg=L.name(e.at)+'的掌柜给了凭印。'
    }
    a.keys+=k;a.msg=e.msg
    a.notices.push({n:a.keys.length,k,at:z.s.at,d:z.look,w:z.s.water,got:a.found,tag:e.tag,text:e.msg})
    return e
 }
 function enact(v,path,read=true){
    let a=bare(v)
    let turn=d=>{let k=['','D','S','A'][(d-a.z.look+4)%4];if(k)step(a,k)}
    function note(){
       if(!read)return
       let {p}=inspect(v,a.z.s,a.found)
       if(p){turn(p.dir);step(a,'R')}
    }
    note()
    for(let c of path){
       if(c==='+')step(a,'E')
       else{turn(H.bearings(a.z.s.at,c));step(a,'W')}
       if(!a.z.s.win)note()
    }
    check(a.z.walk===path,'行程走不通')
    return a
 }
 function audit(v){
   verify(v)
   let r=R.scan(v.q)
   check(r.path!==null,'从起点无法交件')
   check(!r.bad,r.bad+' 个可达死局。先试 '+(r.traps[0]?.seq||'开局'))
   let c=plan(v)
   let missed=v.letters.filter(o=>!c.seen.includes(o.at)).map(o=>o.at)
   check(c.best!==null,missed.length?'找不到信 '+missed.join('、'):'单封可达，不能同时带回全部信件。检查单向水路。')
   let quick=enact(v,r.path,false),all=enact(v,c.best,true)
   check(quick.z.s.win&&all.z.s.win&&all.found===mask(v),'动作无法正常复现')
   return {quick:quick.keys,all:all.keys,path:r.path,full:c.best,count:r.states,extended:c.states}
 }
 function run(v,keys='',verified=false){
   if(!verified)audit(v)
   check(typeof keys==='string'&&keys.length<=cap,'记录最多 2048 键')
   let a=bare(v);for(let k of keys)step(a,k);return a
 }
 function save(a){return {format:'letters-play/1',level:a.v,keys:a.keys}}
 function load(doc,v=null){
   exactFields(doc,'format level keys','操作档');check(doc.format==='letters-play/1','存档格式无效')
   let level=doc.level;verify(level)
   if(v)check(JSON.stringify(v)===JSON.stringify(level),'请在生成这份存档的版本里读取')
   return run(level,doc.keys)
 }
 function summary(a){return {...H.summary(a.z),totalKeys:a.keys.length,found:a.reads.map(v=>v.at),visits:a.notices}}
 return {verify,plan,run,step,save,load,mask,inspect,at,audit,clone,summary,cap,enact}
})()
if(typeof module!=='undefined')module.exports={TidalLane,RainLock,WharfGame,HarborPost}
const Quay=(()=>{
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k)
 const dot=(a,b)=>a.reduce((t,v,i)=>t+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const norm=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,t)=>add(mul(a,1-t),mul(b,t))
 const up=[0,1,0],tau=Math.PI*2
 const boards=['#916039','#996842','#805233','#946743','#825737','#a07046']
 const wood='#703f29',umber='#452a20',indigo='#284051',tile='#374653',brick='#956041',cream='#e6d5a9',linen='#ead4a7',lacquer='#be4526',stone='#978876',rope='#c89a5e',moss='#6b7949'
 const tint=['#607a82','#b68648','#cc6443','#279080','#434952','#953b26','#8da69d','#bbd582']
 const defaults={stage:3,fix:true,block:false,docked:false,open:true,simple:true}
 function make(opts={}){
  const state={stage:2,simple:false,marks:1,tide:0,...opts}
  let seed=973
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  let items=[],bounds=[],item
  function group(name,layer){item={name,layer,faces:[]};items.push(item)}
  function tri(a,b,c,color,flag=0,dir){
   let n=cross(sub(b,a),sub(c,a))
   if(Math.hypot(...n)<1e-7)return
   if(dir&&dot(n,dir)<0){let tmp=b;b=c;c=tmp}
   item.faces.push([...a,...b,...c,color,flag])
  }
  function quad(a,b,c,d,color,flag=0,dir){tri(a,b,c,color,flag,dir);tri(a,c,d,color,flag,dir)}
  function prism(p,U,V,W,col,flag=0){
   let v=[]
   for(let i=0;i<8;i++)v.push(add(p,add(mul(U,i&1?1:-1),add(mul(V,i&2?1:-1),mul(W,i&4?1:-1)))))
   for(let [a,b,c,d] of [[0,4,6,2],[1,3,7,5],[2,6,7,3],[0,1,5,4],[0,2,3,1],[4,5,7,6]]){
    quad(v[a],v[b],v[c],v[d],col,flag,sub(v[a],p))
   }
  }
  function box(x,y,z,w,h,d,col,flag=0,ang=0){
   let c=Math.cos(ang),s=Math.sin(ang)
   prism([x,y,z],[c*w*.5,0,s*w*.5],[0,h*.5,0],[-s*d*.5,0,c*d*.5],col,flag)
  }
  function beam(a,b,w,h,col,flag=0){
   let axis=norm(sub(b,a)),v=norm(cross(Math.abs(axis[1])<.95?up:[1,0,0],axis)),y=cross(axis,v)
   prism(mix(a,b,.5),mul(v,w/2),mul(y,h/2),mul(sub(b,a),.5),col,flag)
  }
  function cyl(a,b,r,col,N=8,flag=0,rt=r){
   let k=norm(sub(b,a)),i=norm(cross(Math.abs(k[1])<.9?up:[1,0,0],k)),j=cross(k,i)
   function point(t){return add(mul(i,Math.cos(t)),mul(j,Math.sin(t)))}
   for(let l=0;l<N;l++){
    let u=point(l*tau/N),v=point((l+1)*tau/N),A=add(a,mul(u,r)),B=add(a,mul(v,r)),C=add(b,mul(v,rt)),D=add(b,mul(u,rt))
    quad(A,B,C,D,col,flag,u);tri(A,B,a,col,flag,mul(k,-1));tri(C,D,b,col,flag,k)
   }
  }
  function post(x,z,lo,hi,r,col=wood,n=8){cyl([x,lo,z],[x,hi,z],r,col,n)}
  function ring(x,y,z,r,w,col,n=16,axis=0){
   let fn=t=>{let a=Math.cos(t)*r,b=Math.sin(t)*r;return axis===0?[x,y+a,z+b]:axis===1?[x+a,y,z+b]:[x+a,y+b,z]}
   for(let i=0;i<n;i++)beam(fn(i*tau/n),fn((i+1)*tau/n),w,w,col)
  }
  function roof(x,y,z,hw,hd,rise,peak,axis=0,col=tile,ends=true){
   const P=(a,b,c)=>axis?[x+c,y+b,z+a]:[x+a,y+b,z+c]
   if(state.simple&&item.name==='Opposite_Village'){
    for(let k of [-1,1]){
     let a=P(-hw,.07,k*hd),b=P(hw,.07,k*hd),c=P(peak,rise,0),d=P(-peak,rise,0)
     quad(a,b,c,d,col,0,up)
     tri(P(k*hw,.07,-hd),P(k*hw,.07,hd),P(k*peak,rise,0),tile,0,up)
    }
    return
   }
   const cold=state.stage===0?'#879695':col
   for(let sign of [-1,1]){
    let at=(u,t)=>P(u*(peak+(hw-peak)*t),rise*((1-t)**1.45)+Math.pow(Math.abs(u),4)*t*t*.36,t*hd*sign)
    for(let i=0;i<8;i++)for(let j=0;j<3;j++){
     let a=i*.25-1,b=a+.25,l=j/3,h=l+1/3
     quad(at(a,l),at(b,l),at(b,h),at(a,h),cold,0,up)
     if(j===2)beam(at(a,h),at(b,h),.115,.14,umber)
     if(state.stage>=2){
      for(let q of [a,(a+b)/2])beam(at(q,l),at(q,h),.043,.05,indigo)
     }
    }
    for(let k of [-1,1])for(let j=0;j<3;j++)beam(at(k,j/3),at(k,(j+1)/3),.11,.11,indigo)
   }
   if(ends)for(let side of [-1,1]){
    let pt=(t,u)=>P(side*(peak+(hw-peak)*t),rise*((1-t)**1.45)+Math.pow(Math.abs(u),4)*t*t*.36,t*hd*u)
    for(let m=0;m<3;m++)for(let k=-3;k<3;k++){
     let A=pt(m/3,k/3),B=pt((m+1)/3,k/3),C=pt((m+1)/3,(k+1)/3),D=pt(m/3,(k+1)/3)
     quad(A,B,C,D,cold,0,up)
     if(m===2)beam(B,C,.11,.13,umber)
     if(k&&state.stage>=2)beam(A,B,.042,.046,indigo)
    }
   }
   beam(P(-peak-.12,rise+.03,0),P(peak+.12,rise+.03,0),.18,.17,indigo)
   if(state.stage>0)for(let k of [-1,1])beam(P(k*peak,rise+.04,0),P(k*(peak+.29),rise+.21,0),.105,.14,indigo)
  }
  function rail(a,b){
   let n=Math.ceil(Math.hypot(...sub(b,a))/1.55)
   for(let i=0;i<=n;i++){
    let p=mix(a,b,i/n);post(p[0],p[2],p[1]-.1,p[1]+.94,.067,wood)
    if(state.stage>=2)post(p[0],p[2],p[1]+.85,p[1]+.91,.077,rope)
   }
   for(let h of [.42,.78])beam(add(a,[0,h,0]),add(b,[0,h,0]),.08,.075,wood)
  }
  function lantern(x,y,z,w=.42){
   post(x,z,y+.22*w/.42,y+.57*w/.42,.017,umber,6)
   for(let k of [-1,1])post(x,z,y+k*w*.61-.05,y+k*w*.61+.05,w*.43,umber,10)
   cyl([x,y-w*.55,z],[x,y+w*.55,z],w*.52,'#ff9339',10,4)
   post(x,z,y-w*1.15,y-w*.61,.025,lacquer)
  }
  function crate(x,y,z,w,h,d,col,rot=0){
   box(x,y+h/2,z,w,h,d,col,0,rot)
   for(let m of [-1,1]){
    box(x,y+h*(.5+.4*m),z,w+.035,.08,d+.035,umber,0,rot)
    let c=Math.cos(rot),s=Math.sin(rot)
    for(let a of [-1,1])box(x+m*w*.3*c-a*d*.505*s,y+h/2,z+a*d*.505*c+m*w*.3*s,.045,h,.03,rope,0,rot)
   }
  }
  function bollard(x,z,r=.12){
   post(x,z,-1.6,.53,r,umber,10)
   for(let j of [.18,.23,.28])post(x,z,j,j+.043,r+.013,rope,10)
   post(x,z,.50,.56,r+.012,wood,10)
  }
  function block(x1,z1,x2,z2,label){bounds.push({x1,z1,x2,z2,label})}



   const L=TidalLane,world=state.scale||1
   const chalk='#e5d5b0',sea='#226366',lapis='#1c535f',red='#be4927',gold='#dfa34b',teal='#298383',sl='#797975',ash='#c2af86'
   let white=state.stage===0
   const N=state.links||L.links
   group('Estuary_Water',6)
   quad([-115,state.tide?-.18:-.75,-135],[115,state.tide?-.18:-.75,-135],[115,state.tide?-.18:-.75,150],[-115,state.tide?-.18:-.75,150],'#367e78',3,up)
   group('Sienna_Hills',6)
   for(let i=0;i<3;i++)for(let j=0;j<64;j++){
    let at=(k,t)=>{
      let a=k*tau/64,r=35+i*22+4*Math.sin(11*a+i)+t*12
      return [r*Math.cos(a),t?4.8+i*4.9+Math.sin(a*9+2*i)*3.68+Math.cos(a*16)*2.1:-1,13+r*Math.sin(a)]
    }
    quad(at(j,0),at(j+1,0),at(j+1,1),at(j,1),['#677c76','#67878b','#79938d'][i],0,up)
   }
   for(let x of [-18,-9,0,9,18])for(let z of [-5,4,13,22,31]){
     seed=(973+(x+25)*73+(z+40)*3717)>>>0
     let q=(x+z)*11,j=rand(),h=2.8+Math.floor(j*3)*1.18
     let wall=['#a0ab90','#dccaa2','#dcc29b','#dbb990','#d2c9a1'][Math.floor(rand()*5)]
     let y=h*.5
     group('Shophouse_'+x+'_'+z,1)
     box(x,y-.46,z,4.72,h+1,4.72,white?'#b6bfbe':wall)
     if(white)continue
     box(x,.24,z,4.8,.54,4.8,'#79796b')
     box(x,1.97,z,4.83,.15,4.83,wood)
     box(x,h-.05,z,4.98,.18,4.98,umber)
     let color=[indigo,'#174c57','#546557','#5c5045'][Math.floor(rand()*4)]
     // 低面数歇山与挑出的檐角
     for(let v of [-1,1]){
       let a=[x-2.9,h+.03,z+v*2.9],b=[x+2.9,h+.03,z+v*2.9]
       quad(a,b,[x+2.32,h+1.19,z],[x-2.32,h+1.19,z],color,0,up)
       tri([x+v*2.9,h+.03,z-2.9],[x+v*2.9,h+.03,z+2.9],[x+v*2.32,h+1.19,z],color,0,up)
       beam(a,b,.13,.14,indigo)
       for(let m of [-1,1])beam([x+v*2.26,h+1.22,z],[x+v*3,h+.18,z+m*3],.125,.134,indigo)
     }
     box(x,h+1.23,z,5.26,.17,.23,'#283e47')
     for(let p of [-1,1]){
       for(let u of [-1,1])box(x+u*2.33,y,z+p*2.33,.19,h,.19,wood)
       for(let s of [0,1]){
        let panel=(r,e,w,l,k,col,off=0)=>box(x+(s?p*(2.39+off):r),e,z+(s?r:p*(2.39+off)),s?k:w,l,s?w:k,col)
        panel(0,1.18,2.63,1.44,.07,lapis)
        for(let i=-3;i<=3;i++)panel(i*.41,1.19,.068,1.4,.052,wood,.046)
        panel(0,1.26,2.65,.09,.07,wood,.046)
        if(h>3.8){
          panel(0,h-.88,3,1.24,.065,'#46443b')
          for(let i of [-1,0,1])panel(i*.91,h-.85,.78,.89,.05,rand()>.6?'#cd8649':sea,rand()>.5?.035:.04)
        }
        if(rand()>.51)panel(0,2.28,3.56,.11,1.03,rand()>.6?'#ab5232':sea,.38)
       }
     }
     if(j>.78){
       let a=x+1,z0=z-1
       post(a,z0,h+.5,h+3.24,.23,wood)
       for(let k=0;k<7;k++){
         let r=rand()*1.69+.64,b=[a+Math.sin(k*2.77)*1.6,h+2.66+rand()*.91,z0+Math.cos(2.77*k)*1.7]
         cyl(b,add(b,[.2,1.03,.18]),r,k%3?'#687647':'#ae7933',6,0,r*.61)
       }
     }
   }
   group('Street_Basalt',0)
   for(let id of L.nodes){
      let [x,z]=L.pos(id)
      box(x,-.77,z,4.4,1.5,4.4,white?'#cad0cc':'#958371')
      box(x,-.05,z,4.4,.1,4.4,white?'#dddde1':'#b29e80')
      if(!white){
        box(x,.008,z,2.39,.025,2.39,'#76604b',0,Math.PI/4)
        box(x,.022,z,2.15,.022,2.15,'#a89172',0,Math.PI/4)
        for(let a of [-1,1])for(let b of [-1,1]){
          post(x+a*1.99,z+b*1.99,0,3.9,.106,wood)
          post(x+a*1.99,z+b*1.99,0,.55,.17,sl)
          post(x+a*1.99,z+b*1.99,3.35,3.62,.15,gold)
        }
      }
   }
   let roads=state.roads||{}
   for(let e of N){
     let [x,z]=L.pos(e[0]),[u,v]=L.pos(e[1]),across=Math.abs(x-u)>1,mid=[(x+u)*.5,0,(z+v)*.5],m=roads[e]||{}
     const span=(j,h,w,H,d,col,offset=0,flag=0)=>box(mid[0]+(across?offset:j),h,mid[2]+(across?j:offset),across?d:w,H,across?w:d,col,flag)
     group('Way_'+e,2)
     let type=m.mode||'stone',pass=m.pass!==false
     if(pass&&type!=='water'){
       span(0,type==='stone'?-.45:-.22,4.2,type==='stone'?.84:.36,4.65,type==='stone'?sl:wood)
       for(let i=0;i<10;i++){
         let col=white?'#dfdbd7':type==='stone'?['#a59b83','#aca08c','#928976','#a3998a'][i%4]:boards[i%6]
         span(0,-.026,4.17,.05,.449,col,(i-4.5)*.46)
       }
     }
     if(!white)for(let j of [-1,1]){
       span(1.93*j,.17,.119,.19,4.71,sl)
       if(type==='stone')span(1.93*j,.072,.3,.16,4.7,sl)
       for(let k of [-2,2])span(1.93*j,.41,.22,1,.16,wood,k)
       if(type!=='stone')span(1.93*j,.81,.1,.094,4.8,wood)
     }
     if(!pass){
       for(let j of [-1,1]){
         span(0,.53,3.96,.14,.105,lacquer,j*2.02)
         for(let s of [-1,1])span(s*1.21,.66,.105,1.24,.091,wood,j*2)
       }
     }
     if(m.lock){
       for(let i=-5;i<=5;i++)span(i*.36,1.6,.2,3.34,.21,umber)
       span(0,1.1,4,.22,.3,red);span(0,2.2,4,.22,.3,red)
     }
   }
   group('End_Screens',1)
   for(let id of L.nodes){
    let [x,z]=L.pos(id)
    for(let d=0;d<4;d++){
      let dx=L.dx[d],dz=L.dy[d],u=[dz,0,-dx],f=[dx,0,dz],y=1.17
      let place=(a,b,c)=>[x+a*dz+c*dx,b,z-a*dx+c*dz]
      const slab=(a,b,c,w,h,depth,col,flag=0)=>box(...place(a,b,c),dx?depth:w,h,dx?w:depth,col,flag)
      let next=L.adj(id,d,N)
      if(!next){
        let seaGate=(id==='A'&&d===2)||(id==='P'&&d===0)||((d===1&&id==='L')||(d===3&&id==='I'))
        if(!seaGate||white){
          slab(0,1.49,2.41,4.34,3,.25,white?'#b0b6b7':chalk)
          if(!white){
            slab(0,3,2.34,4.6,.24,.61,indigo)
            slab(0,.38,2.29,4.33,.79,.18,'#9b8970')
            slab(0,1.7,2.26,1.71,1.7,.15,sea)
            for(let j=-3;j<=3;j++)slab(j*.239,1.71,2.17,.078,1.74,.063,wood)
            for(let j of [-1,1])slab(0,1.7+j*.81,2.14,1.94,.102,.08,umber)
          }
        }else{
          slab(0,.66,2.1,4.4,.09,.12,wood)
          slab(0,.34,2.1,4.4,.09,.12,wood)
          for(let j of [-1,0,1])slab(j*1.55,.41,2.1,.15,.96,.15,wood)
          if(id==='A'){
            slab(0,-.28,4.1,4,.31,1.71,wood)
            for(let j of [-1,1])slab(0,-.04,4.1+j*.73,4,.18,.16,umber)
            for(let j of [-1,0,1])cyl(place(-1+j*.52,.19,4),place(-.46+j*.52,.19,4),.81,indigo,10)
          }
          if(id==='P')for(let j=0;j<3;j++){
             let lo=j*2.81+1.1,w=3.1-j*.48
             slab(0,lo,8,w,3.9,w,j===2?red:chalk)
             slab(0,lo+1,8,w+.97,.3,w+.97,indigo)
             for(let m of [-1,1])slab(m*w*.31,lo,8-w*.5,.56,1.14,.059,gold,2)
          }
        }
      }
      if(white)continue
      slab(0,3.78,1.98,4.38,.21,.17,umber)
      slab(0,3.96,1.98,4.59,.13,.34,lapis)
      for(let k of [-1,1])beam(place(k*1.43,3.77,1.99),place(k*1.99,3.12,1.99),.114,.11,wood)
      let id2=state.marks===0?'_':L.marks.includes(id)?id:'_'
      if(state.marks===2&&id==='J')id2='F'
      if(state.marks===2&&id==='F')id2='J'
      sign(id2,place,slab,f,u,d)
    }
   }
   function sign(id,place,slab,f,u,d){
     let ox=.93,oy=2.49,oz=1.935,face=id==='_'?'#31605c':({A:'#256067',P:'#a52d19',I:'#985122',J:'#125877',F:'#2a705a',G:'#98271b',K:'#78402f',O:'#8c4d24'})[id]||sea
     let at=(x,y,z=0)=>place(ox+x,oy+y,oz-z)
     const signRect=(x,y,w,h,c,l=0)=>slab(ox+x,oy+y,oz-.065-.004*l,w,h,.06,c)
     function disc(x,y,r,c,l=0){let b=at(x,y,.123+.019*l);cyl(b,sub(b,mul(f,.015)),r,c,12,0)}
     function rod(x,y,a,b,r,c,l=0){beam(at(x,y,.143+.019*l),at(a,b,.143+.019*l),r,r,c)}
     function patch(col,pts,l=0){
       for(let i=2;i<pts.length;i++)tri(...[pts[0],pts[i-1],pts[i]].map(p=>at(...p,.136+.019*l)),col,0,mul(f,-1))
     }
     let bone='#ffebbf',butter='#ffc450'
     for(let side of [-1,1])slab(ox+side*.22,3.41,oz,.025,.78,.026,rope)
     slab(ox,oy,oz,.97,1.12,.12,umber)
     slab(ox,oy,oz+.066,.862,.988,.042,lapis)
     for(let j of [-1,1])slab(ox+.29*j,oy,oz+.099,.046,.95,.053,rope)
     signRect(0,0,.935,1.08,rope)
     signRect(0,0,.866,1.014,face,1)
     slab(ox,oy+.537,oz,1.13,.091,.21,lapis)
     slab(ox,oy-.547,oz,1.07,.07,.17,wood)
     for(let side of [-1,1])slab(ox+side*.34,oy-.696,oz,.065,.253,.066,id==='_'?rope:red)
     if(id==='I'||id==='F'||id==='_'){
       disc(0,0,.363,id==='F'?'#93e1be':bone);disc(0,0,id==='I'?.301:.2,face,1)
       if(id==='I')for(let i=0;i<4;i++){
         let t=tau*i/8;rod(.34*Math.cos(t),.34*Math.sin(t),-.34*Math.cos(t),-.34*Math.sin(t),.04,butter,2)
       }
       if(id==='F'){disc(0,.26,.071,butter,2);rod(0,.29,0,.51,.045,butter,2)}
       if(id==='_'){rod(-.31,0,.31,0,.052,bone,2);rod(0,-.31,0,.31,.052,bone,2)}
     }else if(id==='J'){
       for(let k of [-1,1]){
         let p=(x,y)=>[x*k,(y+.168)*k]
         patch(k===1?bone:butter,[p(-.38,0),p(-.17,.123),p(.09,.113),p(.213,0),p(.09,-.113),p(-.17,-.123)])
         patch(k===1?bone:butter,[p(.176,0),p(.368,.123),p(.368,-.123)])
         disc(...p(-.19,.027),.03,indigo,4)
       }
     }else if(id==='G'){
       disc(0,.064,.325,red);disc(0,.064,.265,bone,1)
       for(let k of [-1,1]){rod(.28*k,.32,-.175*k,-.38,.055,butter,2);disc(.28*k,.32,.071,red,4)}
     }else if(id==='K'){
       patch(butter,[[-.35,-.204],[-.24,-.1],[-.18,.24],[0,.36],[.18,.24],[.24,-.1],[.35,-.204]])
       disc(0,-.287,.075,bone,3);rod(-.246,-.109,.246,-.109,.031,face,3)
     }else if(id==='O'){
       for(let i=0;i<7;i++){
         let p=j=>[Math.sin(j*.297-1.0395)*.45,Math.cos(j*.297-1.0395)*.5-.128]
         patch(i%2?bone:butter,[[0,-.29],p(i),p(i+1)])
       }
       disc(0,-.288,.074,red,4)
     }else if(id==='A'){
       patch(bone,[[-.385,-.052],[.385,-.052],[.233,-.232],[-.227,-.232]])
       patch(butter,[[0,.4],[.235,.003],[0,.003]])
       rod(0,.39,0,-.06,.047,bone)
     }else if(id==='P'){
       for(let j=0;j<3;j++){let r=.182+j*.086,y=.38-j*.242;patch(butter,[[-r,y-.148],[r,y-.148],[0,y]])}
       rod(0,-.36,0,.29,.104,bone,3)
     }
   }
   
   // 同一份街段描述驱动可走面与模型
   const q=state.plan||{}, saffron='#ffc249',jade='#82c8af',verm='#e35531',height=state.tide?-.18:-.75
   let acrossPt=(a,b,s,h=0,r=0)=>{
     let [x,z]=L.pos(a),[u,v]=L.pos(b)
     return [x+(u-x)*s/9+(v-z)*r/9,h,z+(v-z)*s/9-(u-x)*r/9]
   }
   for(let e of N){
     let m=roads[e]
     if(!m)continue
     let a=m.forward,b=e[0]===a?e[1]:e[0],pt=(s,h,r=0)=>acrossPt(a,b,s,h,r)
     group('Mark_'+e,4)
     if(m.mode==='step'){
       for(let k=0;k<5;k++){
         let w=2.61+k%2*.52
         let p=pt(2.64+k*.93,m.pass?.009:-.34,.19*(k%2?1:-1))
         box(...p,a&&L.x(a)===L.x(b)?w:.86,.068,L.x(a)===L.x(b)?.86:w,white?'#d2d3d3':k%2?'#c4b39b':'#958576')
       }
     }
     if(m.mode==='raft'){
       for(let u of [-1,1]){
         cyl(pt(2.2,m.pass?-.215:-1.1,u*1.5),pt(6.8,m.pass?-.215:-1.1,u*1.5),.24,'#896134',8)
         for(let k of [2.46,6.54])post(...[pt(k,0,u*1.8)[0],pt(k,0,u*1.8)[2]],.64,1.39,.074,teal)
       }
       for(let u=0;u<5;u++){
         let p=pt(2.72+u*.92,m.pass?.018:-1.02)
         box(...p,L.x(a)===L.x(b)?3.6:.21,.043,L.x(a)===L.x(b)?.21:3.6,white?'#86898a':'#256c67')
       }
     }
     if(m.mode==='water'){
       for(let k of [2.84,4.45,6.06]){
         let h=height+.063
         for(let d of [-1,1])beam(pt(k-.35,h,d*.63),pt(k+.22,h,0),.107,.072,m.pass?'#ebcd77':sl,m.pass?2:0)
       }
       if(m.pass){
          for(let u of [-1,1]){
            cyl(pt(2.2,height+.115,u*1.02),pt(4.94,height+.115,u*1.02),.158,wood,7)
            beam(pt(4.84,height+.095,u*1.02),pt(5.42,height+.29,u*.14),.124,.147,rope)
          }
          for(let j=0;j<8;j++)beam(pt(2.55+j*.262,height+.09,-1),pt(2.55+j*.262,height+.09,1),.258,.096,boards[j%6])
       }
     }
     if(!m.pass){
       for(let k of [2.46,6.54]){
         for(let d of [-1,1])beam(pt(k,.12,.71*d),pt(k,1.32,-.71*d),.095,.105,white?'#503f3f':red)
       }
     }
     if(!white)for(let v of [-1,1]){
       for(let k of [2.33,6.67]){
         let p=pt(k,0,v*1.74)
         post(p[0],p[2],.02,1.34,.051,wood)
         post(p[0],p[2],.91,1.31,.094,m.pass?jade:saffron)
         if(v===-1)lantern(p[0],1.56,p[2],.235)
       }
     }
   }
   // 布景始终在行走胶囊以外。招牌重复四面，便于以不同姿态接近。
   for(let id of L.nodes){
     let pad=q.crank?.includes(id),idx=q.get?.indexOf(id)??-1,out=q.exit===id
     if(!pad&&idx<0&&!out)continue
     group('Quest_'+id,3)
     let [x,z]=L.pos(id),col=white?'#67848a':pad?saffron:out?'#187664':verm
     ring(x,.062,z,1.47,.068,col,20,1)
     if(pad)for(let j=0;j<8;j++){
       let p=k=>[x+Math.sin(tau*j/8)*k,.071,z+Math.cos(tau*j/8)*k]
       beam(p(.56),p(1.66),.08,.04,col)
     }
     for(let d=0;d<4;d++){
      let r=L.dy[d],f=L.dx[d],place=(u,y,w)=>[x+r*u+f*w,y,z-f*u+r*w]
      let base=(u,y,w,a,b,c,k,flag=0)=>box(...place(u,y,w),f?c:a,b,f?a:c,k,flag)
      if(pad){
        let axis=r?2:0
        ring(...place(-1.15,1.24,1.82),.54,.092,col,12,axis)
        for(let i=0;i<6;i++){
          let t=tau*i/6+(state.tide?0:.4),u=Math.cos(t)*.66,y=Math.sin(t)*.66
          beam(place(-1.15,1.24,1.82),place(u-1.15,1.24+y,1.82),.07,.072,col)
        }
        cyl(place(-1.15,1.24,1.7),place(-1.15,1.24,1.94),.169,red,10,2)
        base(-1.15,.43,1.82,.16,.91,.17,wood)
      }
      if(idx>=0){
        let u=pad?-.11:-.85,h=2.59
        let pt=(a,b)=>place(u+a,h+b,1.86)
        base(u,3.43,1.86,.045,.65,.044,rope)
        let r=.469
        let p=[pt(-r,0),pt(0,r),pt(r,0),pt(0,-r)]
        quad(...p,col,0,[-f,0,-L.dy[d]])
        for(let i=0;i<4;i++)beam(p[i],p[(i+1)%4],.068,.067,saffron,white?0:2)
        for(let v of [-1,1]){
          base(u+v*.135,h,1.81,.05,.335,.06,cream)
          base(u,h+v*.15,1.81,.31,.05,.06,cream)
        }
        base(u,1.89,1.86,.06,.376,.06,red)
      }
      if(out){
        base(-.99,1.61,1.9,.114,3.28,.12,wood)
        base(-.89,1.69,1.8,.73,1.23,.12,col)
        base(-.89,1.69,1.73,.44,.126,.044,cream)
        base(-.89,1.69,1.73,.126,.44,.044,cream)
        base(-.89,2.32,1.85,.91,.18,.29,indigo)
        if(!white)lantern(...place(-.99,2.83,1.83),.395)
      }
     }
     if(!white){
       let u=x+1.54,v=z+1.54
       group('Seller_'+id,5)
       // 木偶摊主
       for(let k of [-1,1])post(u+.105*k,v,.04,.73,.074,indigo)
       cyl([u,.53,v],[u,1.24,v],.33,col,9,0,.211)
       post(u,v,1.22,1.6,.213,'#d99f68')
       post(u,v,1.49,1.59,.231,umber)
       cyl([u,1.52,v],[u,1.89,v],.481,rope,12,0,.065)
       for(let s of [-1,1]){
         beam([u+.183*s,1.21,v],[u+.312*s,.913,v-.24],.17,.143,col)
         post(u+.311*s,v-.238,.8,.93,.074,'#dba16e')
       }
       crate(u,0,v-.531,.89,.772,.418,boards[id.charCodeAt(0)%6])
       for(let i=0;i<3;i++)post(u-.27+i*.27,v-.536,.772,.964,.089,i===1?teal:rope)
     }
   }
   
   for(let m of state.notes||[]){
     group('Mailbox_'+m.at,3)
     let [x,z]=L.pos(m.at),d=m.dir,r=L.dy[d],f=L.dx[d]
     let pt=(u,h,w=1.533)=>[x+u*r+w*f,h,z-u*f+w*r]
     let solid=(u,h,w,l,a,b,col,flag=0)=>box(...pt(u,h,w),f?b:l,a,f?l:b,col,flag)
     let on=state.tide===m.water,u=.77
     solid(u,.63,1.63,.105,1.27,.12,wood)
     solid(u,1.34,1.63,.67,.49,.23,teal)
     for(let j of [-1,1])beam(pt(u+.41*j,1.59),pt(u,1.78),.074,.084,gold)
     solid(u,1.31,1.486,.536,.337,.034,on?'#fff2c9':'#674535')
     for(let j of [-1,1])beam(pt(u+j*.26,1.46,1.456),pt(u,1.294,1.456),.026,.027,on?red:rope)
     cyl(pt(u,1.287,1.44),pt(u,1.287,1.39),.052,red,8,on?2:0)
     if(!m.water){
       solid(u,.75,1.553,.202,.685,.073,'#c4b788')
       for(let i=0;i<8;i++){
         let y=.462+i*.083
         solid(u-.026,y,1.503,i%2?.084:.139,.018,.023,i===6?red:umber)
       }
     }else{
       for(let j of [-1,1]){
        let start=pt(u,1.114,1.429),prev=start
        for(let i=1;i<=8;i++){
         let p=pt(u+j*.123*Math.sin(i*Math.PI/8),1.106-.15*Math.sin(i*tau/8),1.427)
         beam(prev,p,.028,.024,rope)
         prev=p
        }
        beam(start,pt(u+j*.146,.844,1.427),.026,.021,rope)
       }
     }
     if(on){
       let [a,h,b]=pt(u,2.01,1.635)
       post(a,b,1.78,2.27,.156,cream,10)
       for(let j of [-1,1])post(a,b,2.01+j*.228,2.054+j*.228,.168,indigo,10)
       for(let j=0;j<5;j++){
        let axis=(t,l)=>pt(u+.074*Math.sin(t),1.99+l,1.462+.032*Math.cos(t))
        beam(axis(j*.8,-.062),axis(j*.8,.116),.033,.036,'#ffa64d',2)
       }
     }
   }
   return {items,bounds,state,count:items.reduce((a,v)=>a+v.faces.length,0)}
 }
 return {tint,make,add,sub,cross,dot,norm,mul,mix}
})()
if(typeof module!=='undefined')module.exports={Quay,TidalLane}
const LaneArt=(()=>{
 const H=WharfGame,L=TidalLane,R=RainLock
 function make(q,water=0,stage=2,notes=[]){
    let d=H.district(q,false),roads=R.roads(q,{water})
    let s=Quay.make({notes,tide:water,stage,plan:q,links:d.links,roads})
    s.items=s.items.filter(v=>v.faces.length)
    return s
 }
 const pos=(id,look=1,pitch=1)=>[L.pos(id)[0],1.57,L.pos(id)[1],look*90,pitch]
 const frame=(id,d,u=0)=>pos(id,d,2+u)
 function shot(z,e,t){
    let [x,v]=L.pos(z.s.at),d=z.look,a=d*90,yaw=n=>n*90
    if(e.film==='rise'||e.film==='ebb'){
      let b=[0,1,2,3].map(i=>H.way(z,i)).find(b=>b.pass&&b.e.k!=='road')
      return [x,1.47+.12*t,v,yaw(b?.d??d)-18+19*t,-10+6*t]
    }
    if(e.film==='drift'){
      let [u,w]=L.pos(e.from)
      return [u+(x-u)*(.32+.525*t),1.11+.06*Math.sin(t*Math.PI),w+(v-w)*(.32+.525*t),a,4]
    }
    if(e.film==='seal'||e.film==='send'){
       let r=e.film==='send'
       return [x-.41*L.dx[d]*t,1.48+.09*t,v-.41*L.dy[d]*t,a-21+4*t,r?7:26-4*t]
    }
    return frame(z.s.at,d)
 }
 function descriptions(z,e){
    let po={G:'鼓面想借三声，船上的孩子却睡着了。铜印轻轻压进纸里。',P:'潮塔的印泥还温着。有人刚刚替夜船填过一张方子。',M:'井绳上系着草药。纸背沾了一滴，洇开了清苦的香。'}
    return ({rise:'水漫过浅滩。听见远处的木排撞在桥桩上。',ebb:'水线落下，石块一方接一方地露出来。',drift:'船篙收上来了。水下没有借力的石头，回去得另找路。',send:'船头的人合起药笺，轻声念了一遍药名。岸上的灯依次灭了。',seal:po[e.at]||L.name(e.at)+'把一方小印留在了纸上。'})[e.film]||e.msg
 }
 return {make,pos,frame,shot,descriptions}
})()
if(typeof module!=='undefined')module.exports={TidalLane,RainLock,WharfGame,HarborPost,Quay,LaneArt}
