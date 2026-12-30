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
