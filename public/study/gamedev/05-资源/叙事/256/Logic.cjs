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


const Envelope=(()=>{
 const facts=[
   {y:1991,name:'工作照',front:'一男一女并肩，红围巾右下角有三针浅色缝线。',back:'纸背写着戴长青和何桂枝，由厂外师傅拍摄。'},
   {y:1998,name:'招工牌',front:'一位女工的半身像，围巾上有三道斜线。',back:'纸签要求沿用七年前的工作照，把左边的男同事裁去。'},
   {y:2001,name:'取件联',front:'班牌下站着一位戴帽子的男人和戴圆眼镜的女人。',back:'画面是戴长青、郑燕，掌镜何桂枝。同底加洗三张。'},
   {y:2005,name:'交接单',front:'戴长青清点灯泡，何桂枝还相机，郑燕收相纸。机边写着还剩一格。',back:'十点拆灯架。展柜收整幅，露脸留名先问本人。相纸可续洗。'}
 ]
 const claims=[
   {q:'招工牌上的女人就是何桂枝。',yes:1,need:[0,1],read:'先从 1991 年照背确认名字，再核 1998 年的纸签，回头看裁切范围和围巾。'},
   {q:'厂里当年问过她，才把照片印在招工牌上。',yes:0,need:[1],read:'纸签只写了怎么裁。有人同意、不同意，或当时根本不知情，这里都没有写。'},
   {q:'2001 年的摄影者是何桂枝。',yes:1,need:[2],read:'取件联有掌镜人。仅凭没有她的脸，还可能是当天没来。'},
   {q:'取件联要加洗三张，所以画面里有三个人。',yes:2,need:[2],read:'同一张纸上，人物只有两位，数量是加洗的份数。'},
   {q:'今晚还可以在这台相机上连拍三次。',yes:2,need:[3],read:'机边只剩一格，交接单允许续洗。要多拍得先改变拍摄条件。'},
   {q:'桂枝今晚一定不愿意跟同事合照。',yes:0,need:[2,3],read:'旧取件联说明她曾掌镜，今晚只写了还机。想知道她愿意拍什么、给谁看，得去问她。'}
 ]
 claims.unshift(claims.splice(2,1)[0])
 const kind=['还不知道','有材料支持','材料与它矛盾']
 function check(g,t){if(!g)throw Error(t)}
 const fresh=()=>({v:'envelope/1',notes:[]})
 function read(v){
    exactFields(v,'v notes','笔记')
    check(v.v==='envelope/1'&&Array.isArray(v.notes)&&v.notes.length<=claims.length,'请打开本页的观察笔记')
    const seen=new Set()
    for(let n of v.notes){
      exactFields(n,'i label proof after','判断')
      check(Number.isInteger(n.i)&&!!claims[n.i]&&!seen.has(n.i),'题号有误');seen.add(n.i)
      check(Number.isInteger(n.label)&&!!kind[n.label],'判断有误')
      check(Array.isArray(n.proof)&&new Set(n.proof).size===n.proof.length&&n.proof.length>0&&n.proof.every(a=>Number.isInteger(a)&&!!facts[a]),'请指明对照过哪件材料')
      check(typeof n.after==='string'&&n.after.length<=160,'追问请在 160 字以内')
    }
    return JSON.parse(JSON.stringify(v))
 }
 function put(v,n){return read({...read(v),notes:v.notes.filter(m=>m.i!==n.i).concat(n).sort((a,b)=>a.i-b.i)})}
 function explain(n){
    let c=claims[n.i],missing=c.need.filter(i=>!n.proof.includes(i)).map(i=>facts[i].y)
    return {same:c.yes===n.label,missing,msg:kind[c.yes]+'。'+c.read+(missing.length?' 可补对照 '+missing.join('、')+' 年的材料。':'')}
 }
 function sheet(v){
    return '# 春晖厂　/　相纸袋笔记\n\n'+read(v).notes.map(n=>{
       return '## '+claims[n.i].q+'\n\n我选了「'+kind[n.label]+'」。核对过 '+n.proof.map(i=>facts[i].y).join('、')+'。\n\n下一步想问　'+(n.after||'未记')+'\n\n对读　'+explain(n).msg
    }).join('\n\n')
 }
 return {facts,claims,kind,fresh,read,put,explain,sheet}
})()
if(typeof module!=='undefined')module.exports=Envelope
