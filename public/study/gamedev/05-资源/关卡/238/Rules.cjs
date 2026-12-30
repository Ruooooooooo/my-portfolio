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
