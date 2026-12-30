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

const PullShow=(()=>{
 const check=(test,msg)=>{if(!test)throw Error(msg)}
 const between=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b
 const names=['蓝鲸','拖船','小飞机','橘猫','红鲤','海鹦','花伞','气球','风车']
 const groups=['谁来接','乘客','带什么','机关','天色']
 const cams=['一块升空','把乘客抛走','行李先飞']
 const sky=['晴天','晚霞','蓝夜']
 const opts=[names.slice(0,3),names.slice(3,6),names.slice(6),cams,sky]
 const examples=[
  {title:'鲸鱼电梯',t:[0,0,0,0,0]},
  {title:'空中放生',t:[2,1,1,1,1]},
  {title:'港口起风了',t:[1,2,2,2,2]}
 ]
 function row(t){
   check(Array.isArray(t)&&t.length===5&&t.every(v=>between(v,0,2)),'请选齐五种纸件')
   return t.slice()
 }
 const work=(t=examples[0].t)=>({v:'paper-pull/1',t:row(t),from:[]})
 function read(v){
    exactFields(v,'v t from','纸戏')
    check(v.v==='paper-pull/1','不是纸戏原稿')
    check(Array.isArray(v.from)&&v.from.length<=4,'只保留近四份来源')
    return {v:v.v,t:row(v.t),from:v.from.map(row)}
 }
 function change(v,i,k,asCopy=false){
    let r=read(v)
    check(between(i,0,4)&&between(k,0,2),'纸件位置不对')
    if(k!==r.t[i]){
      if(asCopy)r.from=[r.t.slice(),...r.from].slice(0,4)
      r.t[i]=k
    }
    return r
 }
 const code=t=>row(t).map(k=>k+1).join('')
 const parse=s=>{check(typeof s==='string'&&/^[1-3]{5}$/.test(s),'小票要填 5 个 1 至 3 的数字');return work([...s].map(v=>v-1))}
 const diff=(a,b)=>row(a).flatMap((v,i)=>v===row(b)[i]?[]:[{i,label:groups[i],old:opts[i][v],now:opts[i][b[i]]}])
 function stage(t){
    let [base,rider,hat,act,sun]=row(t)
    let x=[510,524,500][base],y=[336,327,334][base]
    const mov=(id,kind,x,y,s,r,dx,dy,spin,h)=>({id,kind,x,y,s,r,dx,dy,spin,h})
    let body=mov(1,base,[565,548,552][base],[474,482,482][base],100,0,act===2?-72:0,act===0?10:0,act===1?5:0,0)
    let passenger=mov(2,rider+3,x,y,100,0,act===1?345:act===2?-72:0,act===1?86:act===2?0:-108,act===1?52:0,act===1?220:0)
    let prop=mov(3,6+hat,x+[65,68,90][hat],y-[108,105,115][hat],hat===2?86:100,0,act===1?-261:act===2?192:0,act===1?-66:act===2?-86:-108,act===1?-33:act===2?32:0,act===2?28:0)
    return {v:'pull-stage/1',sun,parts:[body,passenger,prop]}
 }
 function pose(p,t){
    t=Math.max(0,Math.min(1,t))
    return {id:p.id,kind:p.kind,x:p.x+p.dx*t,y:p.y+p.dy*t-4*p.h*t*(1-t),r:p.r+p.spin*t,s:p.s}
 }
 const str=t=>opts.map((words,i)=>words[t[i]]).join(' · ')
 
 return {check,between,names,groups,cams,sky,opts,examples,work,read,change,code,parse,diff,stage,pose,str}
})()
if(typeof module!=='undefined')module.exports=PullShow


const PaperDesk=(()=>{
 const S=PullShow,{between:int,check}=S
 const cap=12,W=1080,H=624
 const clamp=(v,l,h)=>Math.min(h,Math.max(l,v))
 const norm=t=>((t+180)%360+360)%360-180
 const end=(p,t)=>({x:p.x+t*p.dx,y:p.y+t*p.dy,r:p.r+t*p.spin})
 function read(x){
    if(x?.v==='paper-pull/1')return read(S.stage(S.read(x).t))
    exactFields(x,'v sun parts','舞台')
    check(x.v==='pull-stage/1'||x.v==='pull-stage/2','请用拉纸戏原稿或摆台稿')
    const old=x.v==='pull-stage/1'
    check(int(x.sun,0,2),'天色要在三种里选')
    check(Array.isArray(x.parts)&&x.parts.length<=cap,'最多放 '+cap+' 张纸件')
    const seen=new Set()
    let parts=x.parts.map((p,k)=>{
       let msg='第 '+(k+1)+' 张纸件'
       exactFields(p,'id kind x y s r dx dy spin h'+(old?'':' drive'),msg)
       let {id,kind,x,y,s,r,dx,dy,spin,h}=p
       let drive=old?+(kind<=2&&dx!==-72):p.drive
       check(int(id,1,4095)&&!seen.has(id),msg+' 的编号重复或越界');seen.add(id)
       check(int(kind,0,8)&&int(drive,0,kind<=2?1:0),msg+' 纸件或动力不符')
       check(int(x,0,W)&&int(y,0,H)&&int(dx,-W,W)&&int(dy,-H,H)&&int(x+dx,0,W)&&int(y+dy,0,H),msg+' 起点或落点不在舞台上')
       check(int(s,20,180)&&int(r,-180,179)&&int(spin,-360,360)&&int(h,-260,260),msg+' 比例、转角或抛高超过范围')
       return {id,kind,x,y,s,r,dx,dy,spin,h,drive}
    })
    return {v:'pull-stage/2',sun:x.sun,parts}
 }
 const fresh=()=>read({v:'pull-stage/2',sun:0,parts:[]})
 const ticket=(number='11111')=>read(S.parse(number))
 const bird=()=>({id:4,kind:1,x:826,y:482,s:88,r:0,dx:0,dy:0,spin:0,h:0,drive:0})
 function handoff(complete=false){
    let s=ticket(),[w,c,u]=s.parts
    s.sun=complete?1:0
    Object.assign(w,{x:285,y:478,s:76,dy:6})
    Object.assign(c,{x:243,y:367,s:85,dx:complete?563:0,dy:complete?-14:-108,h:complete?208:0})
    Object.assign(u,{x:300,y:273,s:85,dy:-108})
    if(complete)s.parts.unshift(bird())
    return read(s)
 }
 const find=(s,k)=>s.parts.find(v=>v.id===k)
 const nextId=s=>{let id=1;while(find(s,id))id++;return id}
 function add(s,kind){
    let q=read(s),id=nextId(q),n=q.parts.length
    let x=kind<3?816:764,y=kind<3?480:240
    while(q.parts.some(p=>p.x===x&&p.y===y)){x-=36;y-=18}
    let p={id,kind,x,y,s:kind<3?88:90,r:0,dx:0,dy:0,spin:0,h:0,drive:0}
    q.parts.push(p);return {s:read(q),ids:[id]}
 }
 function reorder(s,ids,toFront=true){
    const q=read(s),sel=q.parts.filter(p=>ids.includes(p.id)),other=q.parts.filter(p=>!ids.includes(p.id))
    q.parts=toFront?[...other,...sel]:[...sel,...other]
    return q
 }
 const axis=(v,m,k)=>v[k]+m*v['d'+k]
 function bound(s,ids,mode,k){
    let side=k==='x'?W:H,lo=-side,hi=side
    for(let p of s.parts)if(ids.includes(p.id))for(let u of mode===2?[0,1]:[mode]){
       let a=axis(p,u,k)
       lo=Math.max(lo,-a);hi=Math.min(hi,side-a)
    }
    return [lo,hi]
 }
 function move(s,ids,mode,dx,dy,opt={}){
    check(ids.length&&ids.every(id=>find(s,id))&&new Set(ids).size===ids.length,'请选纸件')
    check(int(mode,0,2)&&Number.isFinite(dx)&&Number.isFinite(dy),'移动量不对')
    let q=read(s),primary=find(q,ids.at(-1)),guide={}
    for(let k of ['x','y']){
       let [lo,hi]=bound(s,ids,mode,k)
       let d=k==='x'?dx:dy,t=mode===1?1:mode===0?0:opt.end?1:0
       let start=axis(primary,t,k)
       if(opt.snap&&Math.abs(d)>1e-7){
          let candidates=[{v:Math.round((start+d)/12)*12,kind:0}]
          if(opt.align)for(let p of q.parts)if(!ids.includes(p.id))candidates.push({v:axis(p,t,k),kind:p.id})
          let best=candidates.filter(a=>a.v>=start+lo&&a.v<=start+hi&&Math.abs(a.v-start-d)<=(opt.tol??6)+1e-9)
            .sort((a,b)=>(!!b.kind-!!a.kind)||Math.abs(a.v-start-d)-Math.abs(b.v-start-d)||a.kind-b.kind)[0]
          if(best){d=best.v-start;guide[k]=best}
       }
       d=clamp(Math.round(d),lo,hi)
       for(let p of q.parts)if(ids.includes(p.id)){
          if(mode!==1)p[k]+=d
          if(mode!==2)p['d'+k]+=(mode===1?d:-d)
       }
    }
    return {s:read(q),guide}
 }
 function adjust(s,ids,k,v){
   check(Number.isFinite(v)&&ids.length&&ids.every(id=>find(s,id)),'请给选中的纸件一个数')
   check(['s','r','spin','h','drive'].includes(k),'无法更改此项')
   let q=read(s),m=find(q,ids.at(-1)),n=Math.round(v)
   check(k==='r'||int(n,...({spin:[-360,360],s:[20,180],h:[-260,260],drive:[0,1]})[k]),'数值超出范围')
   let delta=n-m[k]
   for(let p of q.parts)if(ids.includes(p.id)){
     let val=p[k]+delta
     if(k==='r')p.r=norm(val)
     else if(k==='s')p.s=clamp(Math.round(p.s*(n/mBase())),20,180)
     else if(k==='drive'){if(p.kind<3)p.drive=n}
     else p[k]=k==='h'?clamp(val,-260,260):clamp(val,-360,360)
   }
   function mBase(){return find(s,ids.at(-1)).s}
   return read(q)
 }
 function duplicate(s,ids){
    let q=read(s),newIds=[]
    for(let p of s.parts)if(ids.includes(p.id)){
       let id=nextId(q)
       q.parts.push({...p,id});newIds.push(id)
    }
    check(newIds.length,'选出要复制的纸件')
    return {s:move(read(q),newIds,2,24,24).s,ids:newIds}
 }
 function view(w,h,z=1,px=0,py=0){
    check([w,h,z].every(a=>Number.isFinite(a)&&a>0),'画布尺寸不对')
    let k=Math.min(w/W,h/H)*z
    return {w,h,z,k,x:(w-W*k)/2+px,y:(h-H*k)/2+py,px,py}
 }
 const toLocal=(v,x,y)=>[(x-v.x)/v.k,(y-v.y)/v.k]
 const toScreen=(v,x,y)=>[x*v.k+v.x,y*v.k+v.y]
 function zoom(v,z,X,Y){
    let [cx,cy]=toLocal(v,X,Y),q=view(v.w,v.h,clamp(z,.4,5))
    return view(q.w,q.h,q.z,X-(q.x+cx*q.k),Y-(q.y+cy*q.k))
 }
 function unrotate(z,x,y){
    let k=z.s/100,d=z.r*Math.PI/180,dx=x-z.x,dy=y-z.y
    return [(dx*Math.cos(d)+dy*Math.sin(d))/k,(-dx*Math.sin(d)+dy*Math.cos(d))/k]
 }
 function history(first,sel=[],max=90){
   let past=[],future=[],now={s:read(first),ids:[...sel]},draft=null
   function validate(s,ids){
     let q=read(s)
     return {s:q,ids:[...new Set(ids.filter(id=>find(q,id)))]}
   }
   function select(ids){check(!draft,'拖动未完');now=validate(now.s,ids)}
   function commit(s,ids=now.ids){
      let t=validate(s,ids);draft=null
      if(JSON.stringify(now.s)===JSON.stringify(t.s)){now=t;return false}
      past.push(now);if(past.length>max)past.shift()
      future=[];now=t;return true
   }
   function preview(s,ids=now.ids){draft=validate(s,ids)}
   function cancel(){draft=null}
   function accept(){if(!draft)return false;return commit(draft.s,draft.ids)}
   function undo(){if(draft)return cancel();if(past.length){future.push(now);now=past.pop()}}
   function redo(){if(draft)return cancel();if(future.length){past.push(now);now=future.pop()}}
   return {select,commit,preview,cancel,accept,undo,redo,get now(){return now},get show(){return draft||now},get dirty(){return !!draft},get counts(){return [past.length,future.length]}}
 }
 return {S,W,H,norm,clamp,read,fresh,ticket,handoff,cap,find,add,end,duplicate,reorder,move,adjust,view,toLocal,toScreen,zoom,unrotate,history}
})()
if(typeof module!=='undefined')module.exports=PaperDesk


const PaperTest=(()=>{
 const E=PaperDesk,S=E.S,{check,between}=S
 const goals=[
  ['把猫送到船上','开场时，猫还得坐在鲸背上。收场时，让它落在船上的圈里。'],
  ['让伞一路跟到中间','把伞移到两个圈里。开场靠下，收场靠上，升高的距离照旧。'],
  ['救回开场的猫','接手时，猫已经能上船，开场却悬在海上。修好这段，保留伞的新位置。']
 ]
 const fresh=(seat=1,group=0,source=0)=>({v:'rehearse/1',seat,group,source,runs:[]})
 function task(i){
   check(between(i,0,2),'第几幕？')
   const id=i===1?3:2
   let want=E.handoff(true)
   if(i!==0)want=E.move(want,[3],2,240,0).s
   let init=E.move(want,[id],i===1?2:1,i===1?-240:-200,0).s
   const h=E.history(init,[id],300)
   if(i===2)h.commit(E.move(init,[id],2,200,0).s)
   return {id,h,want,i,mode:2,firstMove:-1,changed:false,help:false,gap:false,wrong:0,undo:0,moves:0,stop:null,time:0,firstGood:-1,recoveries:0}
 }
 function status(u){
   const get=(s,t)=>{let {x,y}=E.end(E.find(s,u.id),t);return [x,y]}
   let actual=[0,1].map(t=>get(u.h.now.s,t)),goal=[0,1].map(t=>get(u.want,t))
   let ok=goal.map((q,i)=>q.every((x,k)=>x===actual[i][k]))
   return {goal,actual,ok,good:ok.every(Boolean),mistake:u.i===0?!ok[0]:u.i===1?(actual[0][0]!==actual[1][0]||actual[0][1]-actual[1][1]!==108):false}
 }
 const ops=['mode','move','undo','redo','preview','start','end','hint','pause','send','pass','limit']
 function step(u,event){
   check(Array.isArray(event),'动作格式错')
   let [ms,k,x,y]=event
   check(!u.stop&&between(ms,u.time,90000)&&ops.includes(k)&&event.length===(k==='move'?4:k==='mode'?3:2),'时间或动作错')
   check(k==='limit'?ms===90000:ms<90000,'超过单幕时限')
   let z=status(u)
   if(k==='mode'){check(between(x,1,2),'无此模式');u.mode=x}
   if(k==='move'){
      check(between(x,0,1080)&&between(y,0,624),'越界')
      const [a,b]=z.actual[1]
      let next=E.move(u.h.now.s,[u.id],u.mode,x-a,y-b).s
      if(u.h.commit(next)){
        if(u.firstMove===-1)u.firstMove=ms
        u.moves++
      }
   }
   if(k==='undo'){check(u.h.counts[0]>0,'不能撤回');u.h.undo();u.undo++}
   if(k==='redo'){check(u.h.counts[1]>0,'不能重做');u.h.redo()}
   if(k==='pause')u.gap=true
   if(k==='hint')u.help=true
   if(k==='send'||k==='pass'||k==='limit')u.stop=k
   let zz=status(u)
   if(!z.mistake&&zz.mistake)u.wrong++
   if(z.mistake&&!zz.mistake)u.recoveries++
   if(u.firstGood<0&&zz.good)u.firstGood=ms
   u.time=ms
   return u
 }
 function metric(u){
   let z=status(u)
   const result=u.stop==='send'?z.good?(u.help?'提示后完成':'独立完成'):'错交':u.stop==='limit'?'到时':u.stop==='pass'?'跳过':'进行中'
   return {act:u.i,ms:u.time,result,complete:z.good&&u.stop==='send',independent:z.good&&u.stop==='send'&&!u.help,firstGood:u.firstGood,firstMove:u.firstMove,wrong:u.wrong,undo:u.undo,moves:u.moves,help:u.help,gap:u.gap,recoveries:u.recoveries}
 }
 function inspect(file){
   exactFields(file,'v seat group source runs','记录')
   const {v,seat,group,source,runs}=file
   check(v==='rehearse/1'&&between(seat,1,999)&&between(group,0,1)&&between(source,0,2),'场次或组别不对')
   check(Array.isArray(runs)&&between(runs.length,1,3),'需一至三幕')
   return runs.map((run,i)=>{
      check(Array.isArray(run)&&between(run.length,1,301),'动作数不符')
      const u=task(i)
      for(let a of run)step(u,a)
      check(u.stop,'有一幕还未收工')
      return metric(u)
   })
 }
 function analysis(files){
   check(Array.isArray(files)&&between(files.length,1,160),'一次复看 1 到 160 份')
   let seats=new Set()
   let detail=files.map(f=>{
      const metrics=inspect(f)
      check(f.source===files[0].source,'样例、自练和采集请分开')
      check(!seats.has(f.seat),'场号重复 '+f.seat);seats.add(f.seat)
      return {seat:f.seat,g:f.group,metrics}
   })
   let rows=[0,1].map(g=>[0,1,2].map(i=>{
     let group=detail.filter(r=>r.g===g),all=group.map(r=>r.metrics[i]).filter(Boolean),ok=all.filter(m=>m.independent)
     let times=ok.map(m=>m.ms).sort((a,b)=>a-b),n=times.length
     return {g,i,enrolled:group.length,arrived:all.length,n,median:n?(times[n>>1]+times[(n-1)>>1])/2:null,times,
       wrong:all.filter(r=>r.wrong>0).length,gaps:all.filter(r=>r.gap).length,help:all.filter(r=>r.help).length,
       first:all.filter(r=>r.firstGood>=0).length,undo:all.filter(r=>r.undo>0).length}
   }))
   return {source:files[0].source,rows,detail}
 }
 function example(){
    return Array.from({length:12},(_,n)=>{
      const g=+(n>5),k=n%6
      let f=fresh(n+1,g,2)
      const jump=[8000,'move',806,353],only=[3000,'mode',1],fix=[11000,'undo'],back=[12500,'mode',1],again=[14000,'move',806,353],submit=t=>[t*1000,'send']
      f.runs.push(g?[
         [only,jump,submit(10)],[only,jump,submit(12)],[only,jump,submit(14)],[jump,submit(11)],[jump,[19000,'hint'],[22000,'undo'],[28000,'mode',1],[33000,'move',806,353],submit(40)],[jump,[90000,'limit']]
      ][k]:[
         [only,jump,submit(15)],[jump,fix,back,again,submit(18)],[[1000,'start'],[4000,'end'],only.map((v,j)=>j?v:7000),jump,submit(21)],[jump,fix,back,again,submit(25)],[jump,fix,back,again,[17000,'pause'],[32000,'preview'],submit(37)],[jump,[44000,'pass']]
      ][k])
      if(n===11)return f
      const umbrella=[7000,'move',540,165]
      let fail=k>=4-g
      f.runs.push(fail?[only,umbrella,submit(12+k)]:[umbrella,[9000,'preview'],submit(11+k)])
      if(n!==5)f.runs.push(k===3?[only,[6000,'move',606,353],[32000,'pass']]:[[3000,'undo'],[4200,'mode',1],[8000,'move',806,353],submit(12+2*k)])
      return f
    })
 }
 function table(files){
    let {source,detail}=analysis(files)
    let keys=Object.keys(detail[0].metrics[0])
    return '\uFEFF'+[['source','seat','group',...keys],...detail.flatMap(r=>r.metrics.map(m=>[source,r.seat,r.g,...keys.map(k=>m[k])]))].map(v=>v.join('\t')).join('\r\n')
 }
 return {E,goals,fresh,task,status,step,metric,inspect,analysis,example,table}
})()
if(typeof module!=='undefined')module.exports=PaperTest
