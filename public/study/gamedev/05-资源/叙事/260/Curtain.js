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

const CueBook=(()=>{
 const name={D:'戴师傅',G:'桂枝',Y:'小燕',P:'小满'},scenes=['班里人都在','只剩母女','没听完的话']
 const look=['朝镜头','看左侧','看右侧','垂眼']
 const camera=['留在桌上','推到桂枝手边','推到小满手边']
 const mood=['平声','笑意','迟疑','收住']
 const spec=[
    [
      ['D','小燕，一张进展柜，咱俩各一张。',500,2650,2,0,0],
      ['Y','三张。桂姨，相机搁这儿了。',250,2550,1,1,1],
      ['G','给我也洗一张。',750,1800,2,1,0],
      ['Y','那就四张。',150,1550,3,1,1],
      ['G','我那张，我自个儿出钱。',350,2150,3,1,3]
    ],
    [
      ['P','这回我拍。你们仨站一块儿。',500,2600,1,1,1],
      ['G','往哪儿挂？',300,1650,2,1,2],
      ['P','不挂。我想带一张去新屋。',150,2600,1,1,0],
      ['G','给我也洗一张。',1200,1850,3,2,1],
      ['P','咱俩一人一张？',250,1700,1,2,1],
      ['G','新相册你拿走。旧的，给我留着。',550,2950,2,2,1]
    ],
    [
      ['P','妈，最后一回了，你就站过去吧。',250,2700,1,2,1],
      ['G','东门那张……',450,1450,2,2,2],
      ['P','那时候的照片，多漂亮。',0,2100,1,2,1],
      ['G','你也在东门见过？',400,2000,2,1,3],
      ['P','嗯。',700,1050,3,1,0],
      ['G','我也是。',1400,1500,3,1,3]
    ]
 ]
 const people=[['D','G','Y'],['G','P'],['G','P']]
 const check=(v,m)=>{if(!v)throw Error(m)},num=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b
 const make=(scene=0)=>read({v:'line-read/1',scene,beats:spec[scene].map(([who,line,wait,dur,eye,hand,feel])=>({who,line,wait,dur,eye,hand,feel}))})
 function read(v){
    exactFields(v,'v scene beats','试排')
    const {beats,scene}=v
    check(v.v==='line-read/1'&&num(scene,0,2)&&Array.isArray(beats)&&num(beats.length,1,15),'请用 1 到 15 拍')
    for(let [i,b] of beats.entries()){
      const at='第 '+(i+1)+' 拍'
      exactFields(b,'who line wait dur eye hand feel',at)
      check(people[scene].includes(b.who),at+' 说话人不在场')
      check(typeof b.line==='string'&&[...b.line].length<=42&&!/[\u0000-\u001f<>]/.test(b.line),at+' 请用一行、42 个字以内，不用尖括号')
      check(num(b.wait,0,4500)&&num(b.dur,600,9000),at+' 时间超过范围')
      check(num(b.eye,0,3)&&num(b.hand,0,scene?2:1)&&num(b.feel,0,3),at+' 动作或表情有误')
    }
    return JSON.parse(JSON.stringify(v))
 }
 function edit(v,i,b,op=0){
    let q=read(v)
    check(q.beats[i],'请选一拍')
    if(op===1)q.beats.splice(i+1,0,b)
    else if(op===2)q.beats.splice(i,1)
    else q.beats[i]=b
    return read(q)
 }
 function clock(v){
    let q=read(v),time=0,points=q.beats.map((b,i)=>{
       let from=time,start=from+b.wait
       time=start+b.dur
       return {...b,i,from,start,end:time,old:i?q.beats[i-1].hand:(q.scene?1:0)}
    })
    return {...q,points,ms:time}
 }
 const xPos=(k,scene)=>scene?[744,458,1032][k]:[1088,720][k]
 const ease=k=>k<0?0:k>1?1:k*k*(3-2*k)
 function pose(sheet,t){
    let ms=Math.min(sheet.ms,Math.max(0,t)),b=sheet.points.find(p=>p.end>ms)||sheet.points.at(-1)
    const start=xPos(b.old,sheet.scene),end=xPos(b.hand,sheet.scene),p=ease((ms-b.from)/Math.min(630,b.end-b.from))
    let line=ms>=b.start?b.line:''
    return {scene:sheet.scene,b,ms,line,waiting:ms<b.start,x:start+(end-start)*p,progress:p,speed:[...b.line].length/(b.dur/1000)}
 }
 const mark=n=>[Math.floor(n/3600000),Math.floor(n/60000)%60,Math.floor(n/1000)%60].map(k=>String(k).padStart(2,'0')).join(':')+','+String(n%1000).padStart(3,'0')
 const srt=v=>clock(v).points.filter(b=>b.line.trim()).map((b,i)=>[i+1,mark(b.start)+' --> '+mark(b.end),name[b.who]+'　'+b.line].join('\r\n')).join('\r\n\r\n')+'\r\n'
 function script(v){
   let sh=clock(v)
   return '《多洗一张》　'+scenes[v.scene]+'\n'+sh.points.map(b=>[
     '\n'+mark(b.from)+'　'+name[b.who]+'　'+look[b.eye]+'，'+mood[b.feel]+'，相机'+camera[b.hand]+'。',
     '留 '+b.wait+' 毫秒，字幕 '+b.dur+' 毫秒。'+(b.line||'（无词）')
   ].join('\n')).join('\n')
 }
 return {name,scenes,look,camera,mood,people,make,read,edit,clock,pose,srt,script}
})()
if(typeof module!=='undefined')module.exports=CueBook
const Curtain=(()=>{
 const L=LastShift,C=CueBook,ok=L.check
 const titles=['九一年的工作照','招工牌','取件联','交接单','三人留影','两人留影','三双手套','收工后','柜门旁','灯架下','窗前','掌镜人','旧手套','红围巾','照相机','墙上的钟','交接单背面','取件联背面','试灯班','母女俩','桌边','开场']
 const commands=['go',...L.topics,...L.finals]
 const tests=['always','busy','spent',...L.keywords,...L.keywords.map(k=>'!'+k)]
 const condition=['随时','还有工夫','交接已完',...L.explanations,...L.explanations.map(x=>'非 · '+x)]
 const clone=v=>JSON.parse(JSON.stringify(v))
 const canonical=v=>JSON.stringify(v,(_,q)=>q&&typeof q==='object'&&!Array.isArray(q)?Object.fromEntries(Object.keys(q).sort().map(k=>[k,q[k]])):q)
 function make(){
   const t=(id,label,to,act='go',when='always')=>({id,label,to,act,when})
   const n=(id,title,art,who,line,edges=[],clip=-1)=>({id,title,art,who,line,edges,clip})
   const back=(label='回到桌前')=>[t('back',label,'desk')]
   return {v:'spring-show/1',name:'多洗一张',edition:1,count:2,entry:'door',clips:[0,1,2].map(C.make),scenes:[
     n('door','夜班',21,'林小满','那年搬家前，我去妈上班的地方取相机。十点一到，试灯架就要拆了。',[t('in','推开车间的门','gather')]),
     n('gather','要几张',18,'戴师傅','小满，你在照相馆学徒，帮叔看一眼，胶卷够不够？',[t('roll','把相机翻过来','roll')],0),
     n('roll','最后一格',3,'林小满','接备用胶卷的车开走了。还能拍一张。底片有了，加洗多少都成。',[t('rules','翻到单子背面','rules')]),
     n('rules','给谁看',16,'小燕','展柜里我跟老戴都能露面。照片得整张交。桂姨那份，你替我问一句？',[t('help','帮着收拾桌子','desk')]),
     n('desk','收拾',9,'','铁皮柜只剩下最后一层。门外，工人把扳手搁在了窗台上。',[
       t('ad','抚平一角红纸','poster','ad'),
       t('slip','看看小燕手里的相纸','backside','slip'),
       t('ask','问妈想不想一起拍','family','invite','!ad'),
       t('east','问妈东门那张的事','east','invite','ad'),
       t('hands','把手套配成双','mitt','hands'),
       t('sign','问妈愿不愿意署名','credit','sign'),
       t('bell','窗台上响了两声','last','go','spent')
     ]),
     n('poster','东门',1,'林小满','围巾上，三针白线。我认得。这张招工牌在东门挂过一整个春天。',[t('from','纸堆底下还有一张旧照','before')]),
     n('before','裁掉的人',0,'戴师傅','九一年请人照的。后来拿去招工，左边这个，嫌我岁数大吧。',back('收起工作照')),
     n('backside','四年前',11,'小燕','刚进班那年，我怯得很。桂姨在后面学鸟叫，逗我笑。',[t('turn','翻过来看落款','receipt')]),
     n('receipt','取件联',17,'林小满','两个人，洗了三张。拍照的人也有名字。',back('把相纸递回去')),
     n('family','新屋',19,'桂枝','自个儿留，我就站中间。说好了啊，别把我的脸挂到展柜里。',back('好，咱自己留'),1),
     n('east','路过才知道',13,'桂枝','厂里拿去招工，没跟我说过。我也得走到东门才知道。……你要带去新屋，那我站中间。别往外挂。',back('我记下了，拍了只自己留'),2),
     n('mitt','三副',12,'戴师傅','红边那副是你妈的。三双往这一摆，也够交一张了。',back('把这主意记下')),
     n('credit','掌镜',20,'桂枝','写我拍的？行，挂柜子里吧。桂花的桂，树枝的枝。别把我的脸也挂上去。',back('把名字写在信封上')),
     n('last','灯还亮着',14,'戴师傅','小满，人齐了。最后这一张，你说怎么照？',[
       t('duo','妈掌镜，老戴和小燕的合影送展柜','public','duo'),
       t('home','我拍三人，只给各家留念','home','home'),
       t('hands','拍三双手套，交给展柜','works','mitts'),
       t('pack','扣好镜头盖，把相机带回去','shut','pack')
     ]),
     n('public','两人一架灯',5,'','下个礼拜，展柜的玻璃擦干净了。'),
     n('home','各家一本',4,'','我把新屋第一张照片贴得有点儿歪。'),
     n('works','三双手',6,'','拆掉的灯架原先有这么宽。'),
     n('shut','最后一格',7,'','妈捏起那截线头，朝我比了个剪刀。')
   ]}
 }
 const id=s=>typeof s==='string'&&/^[a-z][a-z0-9_]{0,23}$/.test(s)
 const words=(s,max,blank=false)=>typeof s==='string'&&(blank||!!s.trim())&&[...s].length<=max&&!/[\x00-\x1f<>]/.test(s)
 const integer=(s,min,max)=>Number.isInteger(s)&&s>=min&&s<=max
 function read(v){
    exactFields(v,'v name edition count entry clips scenes','整本')
    ok(v.v==='spring-show/1'&&words(v.name,12)&&integer(v.edition,1,9999)&&id(v.entry),'片名、版号或起点不合法')
    L.start(v.count)
    ok(Array.isArray(v.clips)&&v.clips.length===3&&v.clips.every((c,i)=>C.read(c).scene===i),'需要合照、母女、东门三条演出')
    ok(Array.isArray(v.scenes)&&v.scenes.length&&v.scenes.length<=48,'一至四十八场')
    let ids=new Set()
    for(let a of v.scenes){
       exactFields(a,'id title art who line edges clip','分场')
       ok(id(a.id)&&!ids.has(a.id),'场号非法或重复 '+String(a.id).slice(0,24))
       ids.add(a.id)
       ok(words(a.title,16)&&words(a.who,8,true)&&words(a.line,104),'场 '+a.id+' 的标题、姓名或对白不合规格')
       ok(integer(a.art,0,titles.length-1)&&integer(a.clip,-1,2),'场 '+a.id+' 的画或演出有误')
       ok(Array.isArray(a.edges)&&a.edges.length<=10,'每场最多十个出口')
       let edges=new Set()
       for(let e of a.edges){
          exactFields(e,'id label to act when','出口')
          ok(id(e.id)&&!edges.has(e.id)&&id(e.to),'场 '+a.id+' 的出口号非法或重复，或目的场号有误')
          edges.add(e.id)
          ok(words(e.label,38)&&commands.includes(e.act)&&tests.includes(e.when),'请检查 '+a.id+' 出口 '+e.id+' 的文字、动作与条件')
       }
    }
    return clone(v)
 }
 const allowed=(s,e)=>{
   let k=e.when
   if(s.end||e.act!=='go'&&L.available(s,e.act))return false
   return k==='always'?true:k==='spent'?!s.left:k==='busy'?s.left>0:k.startsWith('!')?!L.has(s,k.slice(1)):L.has(s,k)
 }
 const priority=s=>s.end?'已收工':s.left?'还能做 '+s.left+' 件事':'决定最后一格'
 function compile(draft){
    const book=read(draft),map=new Map(book.scenes.map(a=>[a.id,a])),edition=canonical(book)
    ok(map.has(book.entry),'找不到起点 '+book.entry)
    for(let a of book.scenes)for(let e of a.edges)ok(map.has(e.to),a.id+' → '+e.id+' 缺场 '+e.to)
    const reel=book.clips.map(C.clock)
    const make=(at,s)=>({at,s}),start=()=>make(book.entry,L.start(book.count)),key=p=>p.at+' / '+L.tag(p.s)
    const options=p=>map.get(p.at).edges.filter(e=>allowed(p.s,e))
    const step=(p,id)=>{
      let e=options(p).find(e=>e.id===id)
      ok(e,'这一步不能走 '+p.at+' → '+String(id).slice(0,24))
      return make(e.to,e.act==='go'?p.s:L.advance(p.s,e.act))
    }
    const duration=p=>reel[map.get(p.at).clip]?.ms??0
    const audit=()=>{
      let counts=new Map(),active=new Set(),seen=new Set(),used=new Set(),stats={edges:0,states:0,longest:0,examples:{},routes:0,ends:{}}
      const visit=(p,path)=>{
         let k=key(p)
         ok(!active.has(k),'会绕回原处 '+path.join(' → ')+' ／ '+p.at)
         if(counts.has(k))return counts.get(k)
         ok(path.length<=88&&++stats.states<6000,'展开过大，请拆开送检')
         let a=map.get(p.at),links=options(p),ways=Object.fromEntries(L.finals.map(x=>[x,0])),depth=0
         active.add(k);seen.add(p.at)
         if(p.s.end){
            ok(!a.edges.length&&a.art===L.item(p.s).slot&&a.clip===-1,'尾页 '+a.id+' 须无出口、无演出，且画面吻合交付物')
            ways[p.s.end]=1
            stats.examples[p.s.end]??=path
         }else{
            ok(links.length,'没有路可走 '+p.at+' ／ '+path.join(' → '))
            ok(new Set(links.map(e=>e.label.trim())).size===links.length,p.at+' 有两个可见选项同名')
            for(let e of links){
              used.add(a.id+'.'+e.id);stats.edges++
              let v=visit(step(p,e.id),path.concat(e.id))
              depth=Math.max(depth,v.depth+1)
              for(let end of L.finals){ways[end]+=v.ways[end];ok(ways[end]<=200000,'走法过多，请分卷')}
            }
         }
         active.delete(k)
         counts.set(k,{ways,depth})
         return counts.get(k)
      }
      let t=visit(start(),[])
      stats.ends=t.ways;stats.longest=t.depth
      ok(t.depth<=88,'单次路径太深')
      for(let a of book.scenes){
        ok(seen.has(a.id),'到不了场 '+a.id)
        for(let e of a.edges)ok(used.has(a.id+'.'+e.id),'从不出现的出口 '+a.id+'.'+e.id)
      }
      for(let x of L.finals){ok(stats.ends[x],'结尾走不到 '+x);stats.routes+=stats.ends[x]}
      return stats
    }
    const report=audit()
    function seek(path,ms=0){
       ok(Array.isArray(path)&&path.length<=report.longest,'走法长度不对')
       let p=start(),acts=[]
       for(let id of path){
         let q=step(p,id),e=map.get(p.at).edges.find(v=>v.id===id)
         if(e.act!=='go')acts.push(e.act)
         p=q
       }
       let max=duration(p)
       ok(integer(ms,0,max),'超出演出时间')
       return {...p,ms,max,path:path.slice(),acts,scene:map.get(p.at),out:options(p)}
    }
    function save(p){return {v:'curtain-stub/1',edition,path:p.path.slice(),ms:p.ms}}
    function restore(t){
       exactFields(t,'v edition path ms','书签')
       ok(t.v==='curtain-stub/1'&&t.edition===edition,'书签与本版剧本不符')
       return seek(t.path,t.ms)
    }
    return {book,report,start,seek,step,options,duration,key,reel,map,save,restore}
 }
 function machine(m){
    let p=m.seek([]),seq=0,paused=true
    const apply=(next,play=false)=>{p=next;seq++;paused=!play||next.ms>=next.max;return seq}
    const tick=(ticket,ms)=>{
        if(ticket!==seq||paused||!integer(ms,p.ms,p.max))return false
        p={...p,ms};if(p.ms===p.max){paused=true;seq++}
        return true
    }
    const pick=(ticket,id)=>{
       if(ticket!==seq||p.ms<p.max)return false
       apply(m.seek(p.path.concat(id)),true);return true
    }
    return {get view(){return p},get ticket(){return seq},get paused(){return paused},apply,tick,pick,
      pause:()=>apply(p),play:()=>apply(p,true),skip:()=>apply({...p,ms:p.max}),load:s=>apply(m.restore(s)),save:()=>m.save(p),
      undo:()=>apply(m.seek(p.path.slice(0,-1))),reset:()=>apply(m.seek([]))}
 }
 function print(draft,html){
   let {book}=compile(draft)
   ok(html.split('__CUR'+'TAIN__').length===2,'印版损坏')
   return html.replace('__CUR'+'TAIN__',()=>canonical(book).replaceAll('<','\\u003c'))
 }
 return {L,C,make,titles,commands,tests,condition,read,compile,priority,clone,canonical,machine,print}
})()
if(typeof module!=='undefined')module.exports=Curtain
