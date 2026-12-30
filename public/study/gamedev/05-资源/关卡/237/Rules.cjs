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
const Surge=(()=>{
 const L=TidalLane,copy=r=>JSON.parse(JSON.stringify(r))
 const paths=['ABFGKOP',L.route,'AEIMIJFGKOP'],routes=['短巷','向导路','水井支线'],modes=['按开局秒表','从玉环口算','等余浪结束']
 const defaults={path:1,leg:30,mode:1,tail:24,gap:30,last:46}
 function plan(opt={}){
   let o={...defaults,...opt}
   let {path,leg,mode,tail,gap,last}=o
   if(![path,leg,mode,tail,gap,last].every(Number.isInteger)||path<0||path>2||leg<24||leg>40||mode<0||mode>2||tail<0||tail>36||gap<12||gap>60||last<29||last>54)throw Error('配置越界')
   let p=paths[path],arch=p.indexOf('F')*leg,dry=arch+2+Math.max(1,tail),notice=[120+gap,arch+gap,dry+gap][mode],arrival=(p.length-1)*leg
   let waves=[]
   function add(id,at,len,lag,phase){
     waves.push({id,at,hit:at+len,end:at+len+lag,phase})
   }
   if(arch>=95)add('a',17,15,5,0)
   if(path===2)add('b',3*leg-18,11,6,0)
   add('c',arch-43,12,5,1)
   add('d',arch-8,10,tail,1)
   add('e',notice,10,4,2)
   add('f',notice+23,9,5,2)
   add('g',notice+last,8,6,2)
   let duration=Math.max(arrival,...waves.map(w=>w.end))+1
   let cal=[]
   for(let t=0;t<duration;t++){
     let warn=waves.filter(w=>w.at<=t&&t<w.hit),danger=waves.filter(w=>w.hit===t),foams=waves.filter(w=>w.hit<=t&&t<w.end)
     let focus=waves.filter(w=>t>=w.at&&t<Math.max(w.hit+1,w.end))
     let ready=waves.filter(w=>t>=w.hit-3&&t<=w.hit)
     const desk=t>=arch&&t<notice&&focus.length===0
     cal.push({warn,danger,foams,focus,ready,desk})
   }
   let free=cal.filter(a=>a.desk).length,best=0,run=0
   for(let r of cal){run=r.desk?run+1:0;best=Math.max(best,run)}
   let load=cal.filter(a=>a.focus.length>0).length,overlap=cal.filter(v=>v.focus.length>1).length
   return {o,p,arch,dry,notice,arrival,waves,duration,cal,free,best,load,overlap}
 }
 function boot(o){
   let a=plan(o)
   return {a,t:0,hp:4,plank:0,stamp:false,well:false,stun:0,combos:[],seq:'',marks:[],hits:[],lost:[],history:[]}
 }
 function tick(z,c='.'){
   let {a,t}=z
   if(t>=a.duration||!['.','J','K'].includes(c))throw Error('无效动作或试走已结束')
   let f=a.cal[t],log=[]
   let note=(s)=>{z.marks.push({t,s});log.push(s)}
   if(c==='J'){
     if(t<z.stun)note('护纸还未恢复')
     else{
       z.stun=t+9
       let hit=f.ready.filter(w=>!z.hits.includes(w.id)).sort((x,y)=>x.hit-y.hit)[0]
       if(hit){z.hits.push(hit.id);note('挡住 '+hit.id)}
       else note('这次按早或按空')
     }
   }
   for(let w of f.danger)if(!z.hits.includes(w.id)){
     z.hp=Math.max(0,z.hp-1);z.lost.push(w.id);note('淋湿一次 '+w.id)
   }
   if(a.o.path===2&&t===3*a.o.leg){z.well=true;note('水井拓印')}
   if(c==='K'&&f.desk&&!z.stamp){
     z.plank++
     if(z.plank===12){z.stamp=true;note('抢干一页，获得潮纹印')}
   }else if(!z.stamp)z.plank=0
   if(t===a.notice)note('第三段预告，收起印台')
   if(t===a.arrival)note('抵达塔下')
   if(t===a.duration-1)note(z.hp>0?'交件成功':'纸已湿透，试走结束')
   z.seq+=c;z.t++
   z.history.push({t,c,hp:z.hp,stamp:z.stamp,well:z.well,load:f.focus.length,log})
   return z
 }
 function run(o,seq){
   let z=boot(o)
   if(typeof seq!=='string'||seq.length>z.a.duration)throw Error('动作记录无效')
   for(let c of seq)tick(z,c)
   return z
 }
 function optimal(a){
   // 每浪的合法按键区间长度相同且一次只能护一浪。按到期次序尝试最早空位。
   let rows=[],free=0
   for(let w of [...a.waves].sort((x,y)=>x.hit-y.hit)){
     let t=Math.max(w.hit-3,free)
     if(t<=w.hit){rows.push({t,id:w.id});free=t+9}
   }
   return rows
 }
 function demo(o,mode='full'){
   let a=plan(o),out=a.cal.map(q=>q.desk&&mode!=='idle'?'K':'.')
   if(mode!=='idle'){
     let chosen=optimal(a)
     for(let [i,k] of chosen.entries())if(mode!=='late'||i%2===0)out[k.t]='J'
   }
   return run(o,out.join(''))
 }
 function report(z){
    let a=z.a
    return {t:z.t,finish:z.t===a.duration,pass:z.t===a.duration&&z.hp>0,arrival:a.arrival,hp:z.hp,guard:z.hits.length,lost:z.lost.length,stamps:+z.well+ +z.stamp,free:a.free,continuous:a.best,overlap:a.overlap,active:a.load}
 }
 function record(z){return {schema:'surge/1',config:copy(z.a.o),seq:z.seq}}
 function read(r){
   if(!r||r.schema!=='surge/1'||!r.config||Object.keys(r.config).sort().join(',')!=='gap,last,leg,mode,path,tail')throw Error('需要完整的 surge/1 记录')
   return run(r.config,r.seq)
 }
 return {paths,routes,modes,defaults,plan,boot,tick,run,demo,report,record,read,optimal}
})()
if(typeof module!=='undefined')module.exports={Surge,TidalLane}
