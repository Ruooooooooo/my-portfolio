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


const PaperWire=(()=>{
 const E=PaperDesk,S=E.S,{between:int,check}=S
 const names={tap:'点纸件',cross:'向右越线',land:'落到船上',return:'拉回起点'}
 const tests=['无条件','有船票','没船票','灯已亮','灯还暗','入夜','没放过花']
 const labels=['给船票','收船票','点灯','熄灯','放烟花','入夜','天亮','收烟花']
 const goals=['点亮灯塔','放烟花','亮灯并放烟花','入夜后点亮灯塔']
 const slot=['stub','stub','lamp','lamp','bloom','night','night','bloom']
 const writes=[1,0,1,0,1,1,0,0]
 const part=(s,id)=>E.find(s,id)
 const tag=(s,id)=>{let p=part(s,id);return p?S.names[p.kind]+String(id).padStart(2,'0'):'缺件'+id}
 const rule=(id,when,a,b,test,doit,cap=0)=>({id,when,a,b,test,doit,cap})
 const make=(s,rows=[],goal=2)=>read({v:'pull-wire/1',stage:s,rules:rows,goal})
 function read(x){
    exactFields(x,'v stage rules goal','机关纸')
    check(x.v==='pull-wire/1','请用接线稿')
    let stage=E.read(x.stage),ids=new Set()
    check(int(x.goal,0,goals.length-1),'请选目标')
    check(Array.isArray(x.rules)&&x.rules.length<=9,'至多九条接线')
    let rules=x.rules.map((r,j)=>{
       let at='第 '+(j+1)+' 条'
       exactFields(r,'id when a b test doit cap',at)
       const {id,when,a,b,test,doit,cap}=r
       check(int(id,1,999)&&!ids.has(id),at+' 编号重复或不合适');ids.add(id)
       check(Object.hasOwn(names,when)&&typeof when==='string',at+' 触发种类错误')
       if(when==='tap')check(int(a,1,4095)&&part(stage,a)&&b===0,at+' 缺少能点的纸件')
       if(when==='land'){
         check(int(a,1,4095)&&int(b,1,4095)&&part(stage,a)?.kind===3&&part(stage,b)?.kind===1,at+' 落船要一只橘猫和一只拖船')
       }
       if(when==='cross')check(int(a,1,100)&&b===0,at+' 刻度应为 1 至 100')
       if(when==='return')check(a===0&&b===0,at+' 回程不带编号')
       check(int(test,0,tests.length-1)&&int(doit,0,labels.length-1)&&int(cap,0,3),at+' 条件、结果或次数不在范围内')
       return rule(id,when,a,b,test,doit,cap)
    })
    return {v:x.v,stage,rules,goal:x.goal}
 }
 function demo(mode='double'){
    let s=E.handoff(true)
    let list=[rule(1,'tap',4,0,0,0,1),rule(2,'land',2,4,1,2,1),rule(3,'land',2,4,mode==='double'?3:1,4,1)]
    if(mode==='miss')part(s,4).x=610
    if(mode==='collision')list.push(rule(4,'land',2,4,0,3))
    if(mode==='evening'){list[2].test=5;list.splice(1,0,rule(4,'cross',60,0,0,5,1))}
    return make(s,list)
 }
 function attach(q,stage){
   return read({...q,stage:E.read(stage)})
 }
 function describe(q,r){
    let s=q.stage
    return r.when==='tap'?'点 '+tag(s,r.a):r.when==='land'?tag(s,r.a)+' → '+tag(s,r.b):r.when==='cross'?'过 '+r.a+'%':'拉回起点'
 }
 function probe(s,a,b){
    let p=S.pose(part(s,a),1),ship=S.pose(part(s,b),1)
    let angle=p.r*Math.PI/180
    let fx=p.x-70*p.s/100*Math.sin(angle),fy=p.y+70*p.s/100*Math.cos(angle)
    let [x,y]=E.unrotate(ship,fx,fy)
    let gap=y+83
    return {x,y,gap,fx,fy,hit:x>=-123&&x<=133&&Math.abs(gap)<=10}
 }
 const start=q=>({pos:0,stub:0,lamp:0,bloom:0,night:+(q.stage.sun===2),uses:q.rules.map(()=>0)})
 const goal=(q,s)=>!![s.lamp,s.bloom,s.lamp&&s.bloom,s.night&&s.lamp][q.goal]
 const test=(m,s)=>!![1,s.stub,!s.stub,s.lamp,!s.lamp,s.night,!s.bloom][m]
 const given=(q,m)=>{
    exactFields(m,'type n','操作')
    check(m.type==='set'?int(m.n,0,100):m.type==='tap'&&int(m.n,1,4095)&&part(q.stage,m.n),'请点已有纸件或设置 0 至 100 的拉杆值')
    return {type:m.type,n:m.n}
 }
 const set=n=>({type:'set',n}),tap=n=>({type:'tap',n})
 const label=(q,m)=>m.type==='tap'?'点 '+tag(q.stage,m.n):'拉到 '+m.n+'%'
 function step(q,s,m){
    given(q,m)
    let down=m.type==='set',pos=down?m.n:s.pos
    let draft={...s,pos,uses:s.uses.slice()},log=[],writesHere=new Map(),err=''
    q.rules.forEach((r,i)=>{
       let point=null
       if(r.when==='tap'&&(down||m.n!==r.a))return
       if(r.when==='cross'&&!(s.pos<r.a&&pos>=r.a))return
       if(r.when==='return'&&!(s.pos>0&&pos===0))return
       if(r.when==='land'){
          if(!(s.pos<100&&pos===100))return
          point=probe(q.stage,r.a,r.b)
       }
       let status=point&&!point.hit?'没接住':r.cap&&s.uses[i]>=r.cap?'次数用完':!test(r.test,s)?'条件未到':'执行'
       let entry={id:r.id,status,point,cond:r.test,slot:slot[r.doit],value:writes[r.doit]}
       log.push(entry)
       if(status!=='执行')return
       let k=entry.slot,other=writesHere.get(k)
       if(other&&other.value!==entry.value){
         err='第 '+other.id+' 号和 '+r.id+' 号接线同时要求相反的结果。'
         entry.status=other.status='写入冲突'
       }else writesHere.set(k,entry)
       draft[k]=entry.value
       if(r.cap)draft.uses[i]++
    })
    if(err)for(let k of log)if(k.status==='执行')k.status='随整步退回'
    return {s:err?s:draft,log,err,done:goal(q,err?s:draft)}
 }
 function replay(source,moves){
    const q=read(source)
    check(Array.isArray(moves)&&moves.length<=128,'走法限 128 步')
    let s=start(q),log=[]
    for(let m of moves){
       let z=step(q,s,m)
       check(!z.err,z.err)
       log.push({before:s,m,after:z.s,log:z.log})
       s=z.s
    }
    return {s,done:goal(q,s),log}
 }
 function short(s){return [s.pos,s.stub,s.lamp,s.bloom,s.night,...s.uses].join('/')}
 function visit(q,budget=12000){
    q=read(q)
    let points=[0,...new Set(q.rules.filter(r=>r.when==='cross').map(r=>r.a).concat([1,100]))].sort((a,b)=>a-b)
    let taps=Array.from(new Set(q.rules.filter(r=>r.when==='tap').map(r=>r.a))).map(tap)
    let commands=taps.concat(points.map(set))
    let head=start(q),queue=[{s:head,path:[]}],best=null,conflict=null,complete=true
    let seen=new Set([short(head)]),hits=new Set(),pass=new Set(),tested=0
    for(let i=0;i<queue.length;i++){
      let {s,path}=queue[i]
      if(!best&&goal(q,s))best=path
      for(let m of commands){
         if(m.type==='set'&&s.pos===m.n)continue
         let t=step(q,s,m);tested++
         for(let l of t.log){
            hits.add(l.id)
            if(l.status==='执行')pass.add(l.id)
         }
         if(t.err){if(!conflict)conflict={path:path.concat(m),msg:t.err};continue}
         let k=short(t.s)
         if(seen.has(k))continue
         if(queue.length>=budget){complete=false;continue}
         seen.add(k);queue.push({s:t.s,path:path.concat(m)})
      }
    }
    return {points,states:seen.size,tested,best,conflict,complete,quiet:q.rules.filter(r=>!hits.has(r.id)).map(r=>r.id),blocked:q.rules.filter(r=>!pass.has(r.id)).map(r=>r.id)}
 }
 return {E,S,check,int,part,tag,names,tests,labels,goals,slot,rule,make,read,demo,attach,describe,probe,start,goal,test,given,set,tap,label,step,replay,short,visit}
})()
if(typeof module!=='undefined')module.exports=PaperWire


const ShowHouse=(()=>{
 const G=PaperWire,{check,int}=G
 const cap=16
 const blank=(name='鲸背来客')=>({v:'show-house/1',name:valid(name),events:[]})
 function valid(t){
    check(typeof t==='string'&&t.length>=1&&t.length<=16&&/^[\u3400-\u9fffA-Za-z0-9 \-·]+$/.test(t)&&t.trim()===t,'片名限 1 至 16 个汉字、英数、间隔号或短线，首尾不留空格')
    return t
 }
 const status={draft:'草稿',waiting:'待审',back:'退修',clear:'通过',stop:'暂扣'}
 const reasons=['未注明','片名或说明没说清','来源待查','画面挡住操作','需要更易用的输入','自行撤回']
 const tags=['没留意见','没找到第一步','节奏不合适','图太难认','想再玩一次','建议复核']
 const exposure=['未放映','只凭票','进目录']
 const suggestion=q=>{
    let r=G.visit(q,7200)
    let reason=!r.complete?'检查未走完':r.conflict?r.conflict.msg:!r.best?'目标不可达':!r.best.length?'一开始就完成了目标':r.best.length>128?'示范走法过长':''
    return {ok:!reason,reason,r}
 }
 function get(v,k){
    let r=v.rows[k-1]
    check(int(k,1,cap)&&r&&r.id===k,'版本号不在架上');return r
 }
 const pack=(name,id,q)=>({v:'pull-reel/2',name:valid(name),id,q:G.read(q)})
 function open(t){
    let out
    if(t?.v==='pull-reel/1'){
       exactFields(t,'v title number show','旧戏票')
       out=pack(t.title,t.number,t.show)
    }else{
       exactFields(t,'v name id q','戏票')
       check(t.v==='pull-reel/2','票面版本读不了')
       out=pack(t.name,t.id,t.q)
    }
    check(int(out.id,1,cap),'票面片号错误')
    return out
 }
 const rights=(v,k)=>v.live===k&&get(v,k).state==='clear'&&v.scope>0
 const issue=(v,k=v.live)=>{check(rights(v,k),'这版不在放映');return pack(v.name,k,get(v,k).q)}
 function receipt(ticket,person,moves,stars,tag){
    let t=open(ticket)
    check(int(person,1,999),'座号 1 至 999')
    check(int(stars,0,5)&&int(tag,0,tags.length-1),'反馈范围不对')
    check(stars||tag,'至少留一项')
    let z=G.replay(t.q,moves)
    check(z.log.some(it=>it.before.pos!==it.after.pos||it.log.length),'请实际拉动或触发一条接线')
    return {v:'post-show/1',ticket:t,person,moves:z.log.map(x=>G.given(t.q,x.m)),stars,tag}
 }
 function checkReceipt(r){
    exactFields(r,'v ticket person moves stars tag','回条')
    check(r.v==='post-show/1','回条版本不符')
    return receipt(r.ticket,r.person,r.moves,r.stars,r.tag)
 }
 function summary(row){
    let a=row.notes,star=a.filter(n=>n.stars)
    let bins=[1,2,3,4,5].map(v=>star.filter(n=>n.stars===v).length)
    return {responses:a.length,done:a.filter(n=>n.solved).length,stars:star.length,bins,average:star.length?star.reduce((s,n)=>s+n.stars,0)/star.length:null,reports:a.filter(n=>n.tag===5).length}
 }
 function apply(v,e){
   const k=e?.id,x=e?.op,at='第 '+(v.events.length+1)+' 笔'
   check(v.events.length<168,'簿子已满')
   let out={...v,rows:v.rows.slice(),events:v.events.slice()}
   const fields=str=>exactFields(e,'op '+str,at)
   if(x==='save'){
      fields('parent q')
      check(e.parent===0||!!get(v,e.parent),'来源不存在')
      let id=v.rows.length+1
      check(id<=cap,'最多留 '+cap+' 版')
      let q=G.read(e.q)
      out.rows.push({id,q,parent:e.parent,ever:false,state:'draft',notes:[],reason:0})
      out.events.push({op:x,parent:e.parent,q})
   }else{
     let last=get(v,k),row={...last};out.rows[k-1]=row
     if(x==='submit'){
        fields('id')
        check(row.state==='draft','请把修改另存为草稿')
        let a=suggestion(row.q)
        check(a.ok,'没能送审。'+a.reason)
        row.state='waiting'
     }else if(x==='review'){
        fields('id reason');check(int(e.reason,0,4)&&row.state==='waiting','待审稿才能决定是否通过')
        row.state=e.reason?'back':'clear';row.reason=e.reason
     }else if(x==='show'){
        fields('id scope')
        check(row.state==='clear'&&int(e.scope,1,2),'先通过，再决定观众怎么找到')
        check(v.live!==k||v.scope!==e.scope,'已在这个位置放映')
        row.ever=true;out.live=k;out.scope=e.scope
     }else if(x==='hide'){
        fields('id')
        check(k===v.live,'选择正在放映的一版')
        out.live=0;out.scope=0
     }else if(x==='hold'){
        fields('id reason')
        check(row.ever&&row.state==='clear'&&int(e.reason,1,5),'已经公开过的通过稿才可暂扣')
        row.state='stop';row.reason=e.reason
        if(k===v.live){out.live=0;out.scope=0}
     }else if(x==='note'){
        fields('id person moves stars tag')
        check(row.ever,'此版从未放映过')
        let t=receipt(pack(v.name,k,row.q),e.person,e.moves,e.stars,e.tag)
        check(!row.notes.some(n=>n.person===t.person),'同一版同一座号已收过回条')
        row.notes=row.notes.concat({person:t.person,stars:t.stars,tag:t.tag,solved:G.replay(row.q,t.moves).done})
        e={op:x,id:k,person:t.person,moves:t.moves,stars:t.stars,tag:t.tag}
     }else throw Error(at+' 动作无法识别')
     out.events.push({...e})
   }
   return out
 }
 function read(file){
   exactFields(file,'v name events','放映簿')
   check(file.v==='show-house/1'&&Array.isArray(file.events)&&file.events.length<=168,'无法读放映簿')
   let v={...blank(file.name),rows:[],live:0,scope:0}
   for(let e of file.events)v=apply(v,e)
   return v
 }
 const file=v=>({v:'show-house/1',name:v.name,events:v.events})
 function collect(v,paper){
    let t=checkReceipt(paper),id=t.ticket.id
    check(JSON.stringify(pack(v.name,id,get(v,id).q))===JSON.stringify(t.ticket),'票上的题面、片名或版本不属于这份记录')
    return apply(v,{op:'note',id,person:t.person,moves:t.moves,stars:t.stars,tag:t.tag})
 }
 const save=(v,q,parent=0)=>apply(v,{op:'save',q,parent})
 function demo(){
   let v=save(read(blank()),G.demo('double'))
   v=apply(v,{op:'submit',id:1})
   v=apply(v,{op:'review',id:1,reason:0})
   return apply(v,{op:'show',id:1,scope:2})
 }
 return {G,cap,blank,valid,status,reasons,tags,exposure,suggestion,get,pack,open,rights,issue,receipt,checkReceipt,summary,apply,read,file,collect,save,demo}
})()
if(typeof module!=='undefined')module.exports=ShowHouse


const SailPress=(()=>{
 const H=ShowHouse,G=H.G,E=G.E
 function wire(fast=false){
    let s=E.handoff(true);s.sun=0
    Object.assign(E.find(s,1),{x:801,dy:0})
    Object.assign(E.find(s,2),{x:762,dx:-526,h:224,spin:-360})
    Object.assign(E.find(s,3),{x:838,y:262,dx:-218,dy:-125,spin:23,h:24})
    Object.assign(E.find(s,4),{x:256})
    let r=G.rule
    return G.make(s,[
       r(1,'tap',3,0,0,0,1),
       r(2,'cross',44,0,0,5,1),
       r(3,'land',2,4,1,2,1),
       r(4,fast?'land':'return',fast?2:0,fast?4:0,fast?1:3,4,1),
       r(5,'return',0,0,3,6,1),
       r(6,'return',0,0,3,1,1)
    ])
 }
 function start(){
    let v=H.save(H.read(H.blank('借风还伞')),wire())
    v=H.apply(v,{op:'submit',id:1})
    v=H.apply(v,{op:'review',id:1,reason:0})
    v=H.apply(v,{op:'show',id:1,scope:1})
    return H.save(v,wire(true),1)
 }
 function sheet(v){
    let t=H.issue(v)
    let possible=H.suggestion(t.q)
    G.check(possible.ok,'未通过复检。'+possible.reason)
    return t
 }
 function print(v,html){
    let t=sheet(v)
    G.check(html.split('__PRINT_SAIL__').length===2,'印版有误')
    return html.replace('__PRINT_SAIL__',()=>JSON.stringify(t).replaceAll('<','\\u003c'))
 }
 return {H,G,E,wire,start,sheet,print}
})()
if(typeof module!=='undefined')module.exports=SailPress
