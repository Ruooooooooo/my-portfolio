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


const LastShift=(()=>{
 const topics=['ad','slip','invite','hands','sign']
 const finals=['duo','home','mitts','pack']
 const captions={
    ad:'翻看东门那块招工牌',slip:'看看小燕的取件联',invite:'问妈妈想不想站进去',hands:'捡起桌边的旧手套',sign:'问桂枝能否署名',
    duo:'桂枝拍两人，交展柜',home:'我拍三人，各自带回家',mitts:'只拍手套，交展柜',pack:'合上镜头盖，归还相机'
 }
 const labels={ad:'招工牌',slip:'取件联',invite:'问合影',hands:'旧手套',sign:'问署名',duo:'两人一架灯',home:'各家一本',mitts:'三双手',pack:'最后一格'}
 const keywords=['ad','slip','invite','hands','sign','heard']
 const explanations=['看过招工牌','看过掌镜记录','已同意私人合影','提出了静物方案','同意公开署名','听过东门往事']
 const images={ad:1,slip:2,invite:0,hands:6,sign:2,duo:5,home:4,mitts:6,pack:7}
 const flag=key=>1<<keywords.indexOf(key)
 const has=(s,key)=>keywords.includes(key)&&!!(s.mask&flag(key))
 const check=(v,m)=>{if(!v)throw Error(m)}
 const start=(count=2)=>{
    check([1,2,3].includes(count),'整理只留一至三轮')
    return {count,left:count,mask:0,end:''}
 }
 const tag=s=>[s.count,s.left,s.mask,s.end].join('~')
 function available(s,k){
   if(s.end)return '已经收机'
   if(topics.includes(k)){
     if(!s.left)return '已轮到最后一格'
     if(has(s,k))return '已经做过'
     if(k==='sign'&&!has(s,'slip'))return '先看小燕手里记掌镜人的那张纸'
   }else if(finals.includes(k)){
     if(s.left)return '等交接完毕'
     if(k==='home'&&!has(s,'invite'))return '还没问过桂枝愿不愿意入镜'
     if(k==='mitts'&&!has(s,'hands'))return '未提出用手套留影'
   }else return '没有这一步'
   return ''
 }
 function choices(s){return (s.left?topics:finals).filter(k=>!available(s,k))}
 function advance(s,k){
    let why=available(s,k)
    check(!why,why)
    if(finals.includes(k))return {...s,end:k}
    let mask=s.mask|flag(k)
    if(k==='invite'&&has(s,'ad'))mask|=flag('heard')
    return {...s,mask,left:s.left-1}
 }
 function item(s){
   if(!s.end)return null
   let e=s.end,printed=e!=='pack',pub=e==='duo'||e==='mitts',signed=e==='duo'&&has(s,'sign')
   return {end:e,printed,public:pub,film:+!printed,slot:images[e],faces:e==='duo'?'DY':e==='home'?'DGY':'',credit:signed?'G':'',copies:({duo:4,home:4,mitts:1,pack:0})[e]}
 }
 function describe(s){
    const r=item(s)
    if(!r)return {heading:s.left?'交接还剩 '+s.left+' 次':'按快门前',text:s.left?'帮忙时可以翻翻物件，或问一句。':'展柜只收整幅。今晚相机还剩一格。'}
    let title=labels[s.end],pair=!!r.credit,heard=has(s,'heard')
    let suffix=has(s,'invite')?'小满把两本相册分开放好。':'小满把背带卷了两圈。'
    if(s.end==='duo')return {heading:title,text:pair?'展柜下多了一行小字。摄影，何桂枝。小燕把剩下三张分给了三个人。':'一张挂进展柜，另外三张分完。有人指着照片问，小燕，试灯班就你俩？'}
    if(s.end==='home')return {heading:title,text:heard?'东门没多一张脸。新屋的相册里，三个人第一次挨着站。妈妈在自己那本写下了拍照人的名字。':'老戴和小燕各带走一张。剩下两张，一张进新相册，一张留给妈妈。展柜里只有班牌。'}
    if(s.end==='mitts')return {heading:title,text:'玻璃柜里三副手套，红边那副拇指短了一截。有人站了半天，指着磨薄的地方说，这是干试灯的。'}
    return {heading:title,text:'十点。灯泡挨个暗下去。'+suffix+'相机交回去的时候，计数器还停在原处。'}
 }
 function scene(before,key,out){
   let records={
    ad:['小满','红围巾右下角，三针白线。妈，这是你？'],
    slip:['小燕','那回也是两个人站着。后头有名字，掌镜，何桂枝。'],
    invite:has(out,'heard')?['桂枝','东门那张，我是路过才知道。要是咱自己留，你来拍。别把我的脸挂出去。']:['桂枝','往哪儿挂？你说带回家？那我站中间。别往柜里送啊。'],
    hands:['老戴','红边的是她的。三副摆在一起，也够交一张了。'],
    sign:['桂枝','掌镜那行？写吧。桂花的桂，树枝的枝。']
   }
   let z=records[key]||['',describe(out).text]
   return {who:z[0],line:z[1],image:images[key],headline:labels[key]}
 }
 function run(path,count=2){
   check(Array.isArray(path)&&path.length<=4,'步数有误')
   let s=start(count),log=[]
   for(let k of path){
      let next=advance(s,k)
      log.push({k,before:s,after:next,cue:scene(s,k,next)})
      s=next
   }
   return {s,log,item:item(s),choices:choices(s)}
 }
 const file=(path,count=2)=>{run(path,count);return {v:'last-roll/1',count,path:path.slice()}}
 function read(v){
   exactFields(v,'v count path','走法')
   check(v.v==='last-roll/1'&&Number.isInteger(v.count),'走法版本不对')
   return file(v.path,v.count)
 }
 function enumerate(count=2){
   let all=[],states=new Map(),edges=new Map(),totals=Object.fromEntries(finals.map(k=>[k,0]))
   function visit(s,path){
      let id=tag(s)
      if(!states.has(id))states.set(id,{s,id,prefixes:[]})
      states.get(id).prefixes.push(path)
      if(s.end){all.push(path);totals[s.end]++;return}
      let c=choices(s)
      check(c.length,'有一条路走不下去')
      for(let k of c){
         let t=advance(s,k),key=id+'|'+k
         edges.set(key,{id,k,to:tag(t)})
         visit(t,path.concat(k))
      }
   }
   visit(start(count),[])
   return {all,states:[...states.values()],edges:[...edges.values()],totals}
 }
 function variants(s){
   return [s.end,item(s)?.credit||'',describe(s).text].join('~')
 }
 function compare(x,y){
    let a=read(x),b=read(y)
    check(a.count===b.count,'先对齐整理轮数')
    let A=run(a.path,a.count),B=run(b.path,b.count)
    const only=(a,b)=>a.filter(x=>!b.includes(x))
    return {A,B,changed:keywords.filter(k=>has(A.s,k)!==has(B.s,k)),same:tag(A.s)===tag(B.s),visible:A.s.end&&B.s.end?variants(A.s)===variants(B.s):null,left:only(A.choices,B.choices),right:only(B.choices,A.choices)}
 }
 return {captions,labels,explanations,images,topics,finals,keywords,check,start,has,tag,available,choices,advance,item,scene,describe,run,file,read,enumerate,variants,compare}
})()
if(typeof module!=='undefined')module.exports=LastShift

const ShiftAudit=(()=>{
 const L=LastShift
 function partition(n){
    let g=L.enumerate(n),bins=new Map(),lookup=new Map(),words=new Map()
    for(let k=-1;k<=n;k++){
       for(let a of g.states.filter(a=>k===-1?!!a.s.end:!a.s.end&&a.s.left===k)){
         let s=a.s
         if(lookup.has(a.id))continue
         const sig=s.end?L.variants(s):L.choices(s).map(cmd=>{
           let t=L.advance(s,cmd)
           return [cmd,L.scene(s,cmd,t),lookup.get(L.tag(t))]
         })
         const key=JSON.stringify(sig)
         if(!bins.has(key))bins.set(key,bins.size+1)
         lookup.set(a.id,bins.get(key));words.set(a.id,sig)
       }
    }
    return {lookup,bins,words}
 }
 function inspect(n){
    let g=L.enumerate(n),cut=partition(n)
    let lengths=Array.from({length:n+2},(_,step)=>{
      let states=g.states.filter(q=>q.s.end?n+1===step:n-q.s.left===step)
      let prefixes=states.reduce((total,r)=>total+r.prefixes.length,0)
      return [step,prefixes,states.length,new Set(states.map(q=>cut.lookup.get(q.id))).size]
    })
    return {walks:g.all.length,states:g.states.length,edges:g.edges.length,lengths,versions:cut.bins.size}
 }
 function rows(n){
    let g=L.enumerate(n),cut=partition(n)
    return [['state','left','mask','end','prefixes','bucket','example'],...g.states.map(q=>[q.id,q.s.left,q.s.mask,q.s.end,q.prefixes.length,cut.lookup.get(q.id),q.prefixes[0].join(' ')])].map(a=>a.join('\t')).join('\n')
 }
 return {partition,inspect,rows}
})()
if(typeof module!=='undefined')module.exports={L:LastShift,A:ShiftAudit}
