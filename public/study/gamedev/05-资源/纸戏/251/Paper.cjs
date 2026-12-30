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
