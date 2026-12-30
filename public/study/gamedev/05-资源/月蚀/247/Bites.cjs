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

const Ginger=(()=>{
 const varieties=['留一口','掰一角','糖盖子','你先挑']
 const cards=[
    '取一块。顺时针盖住下一块，挡对方一手。只剩最后一块时揭盖。',
    '取一块，再从顺时针下一块掰 1 分给自己。每块至少留 1 分。',
    '取一块，照常盖住下一块。每盖一次加 2 分糖霜，共三勺。用完仍盖。',
    '点一块，连同顺时针下一块递给对面。对面先挑，余下的归你。挑的人接着配下一盘。'
 ]
 const preset={format:'treats/1',recipe:0,ring:[8,1,7,6,4,5]}
 const letter=i=>i<0?'—':'ABCDEF'[i]
 const names=['李子','栗子']
 function start(q=preset){
   exactFields(q,'format recipe ring','点单')
   if(q.format!==preset.format||![0,1,2,3].includes(q.recipe))throw Error('请用本册四份点单')
   if(!Array.isArray(q.ring)||q.ring.length!==6||!q.ring.every(x=>Number.isInteger(x)&&x>0&&x<=9))throw Error('请填六个 1 至 9 的整数')
   let r=q.recipe
   let base={ring:q.ring.slice(),p:0,lid:-1,sugar:r===2?3:0,offer:[],pts:[0,0]}
   const alive=z=>z.ring.flatMap((v,i)=>v?[i]:[])
   const options=z=>{
     if(z.offer.length)return z.offer.slice()
     let a=alive(z)
     if(r===3&&a.length===2)return a.slice(0,1)
     return a.filter(i=>i!==z.lid)
   }
   function next(z,i){
     if(!options(z).includes(i))throw Error('这一步不能选 '+letter(i))
     const a=alive(z),j=a.length>1?a[(a.indexOf(i)+1)%a.length]:-1
     let ring=z.ring.slice(),p=z.p,pts=z.pts.slice(),offer=[],lid=-1,sugar=z.sugar,t=1-p,delta=0
     let text=names[p]+'取 '+letter(i)+' 得 '+ring[i]
     if(r===3&&!z.offer.length){
       offer=[i,j];text=names[p]+'递出 '+letter(i)+' 和 '+letter(j)
     }else{
       pts[p]+=ring[i];ring[i]=0
       if(r===3){
          let k=z.offer.find(k=>k!==i)
          pts[1-p]+=ring[k];text+='，'+names[1-p]+'得 '+letter(k)+' 的 '+ring[k]
          ring[k]=0;t=p
       }else if(r===1){
          if(j>=0&&ring[j]>1){pts[p]++;ring[j]--;text+='，再掰 '+letter(j)+' 的 1';delta=1}
          else if(j>=0)text+='，'+letter(j)+' 已不能再掰'
       }else if(a.length>2){
          lid=j;text+='，盖 '+letter(j)
          if(sugar>0){delta=2;sugar--;ring[j]+=2;text+='，加 2 分'}
       }
     }
     return {z:{p:t,ring,lid,sugar,offer,pts},i,j,text,delta}
   }
   const after=z=>z.pts[0]-z.pts[1]
   function tree(z){
     let opts=options(z),children=opts.map(i=>{let item=next(z,i);return {...item,...tree(item.z)}})
     let ranked=children.slice().sort((a,b)=>(z.p?1:-1)*(a.value-b.value)||a.i-b.i)
     return {children,value:ranked[0]?.value??after(z),best:ranked[0]?.i??-1,
       count:1+children.reduce((n,c)=>n+c.count,0),leaves:children.length?children.reduce((n,c)=>n+c.leaves,0):1}
   }
   let root={z:base,...tree(base)}
   function follow(actions=[]){
     if(!Array.isArray(actions)||actions.length>6)throw Error('步骤应在六手以内')
     let s=root,log=[]
     for(let i of actions){
       let t=s.children.find(a=>a.i===i)
       if(!t)throw Error('不合法的步骤 '+(log.length+1))
       log.push(t);s=t
     }
     return {s,log,z:s.z,end:s.best<0}
   }
   function bestLine(s=root){
     let list=[]
     while(s.best>=0){list.push(s.best);s=s.children.find(k=>k.i===s.best)}
     return list
   }
   return {q:{...q,ring:q.ring.slice()},root,next,options,alive,bestLine,follow}
 }
 function load(v){
   exactFields(v,'format order moves','茶点局')
   if(v.format!=='tea-plate/1')throw Error('版本不符')
   let g=start(v.order)
   g.follow(v.moves)
   return {g,moves:v.moves.slice()}
 }
 return {start,load,letter,varieties,names,cards,preset}
})()
if(typeof module!=='undefined')module.exports=Ginger
