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


const sheets=[{"code":"q0","t":0,"s":800,"nodes":[[1,0],[3,1],[3,2],[0,1],[0,0],[4,1],[2,2],[1,1],[2,1],[3,0]],"hits":3,"lit":true,"aim":4,"points":[[514,241],[777,343],[789,464],[367,343],[387,241],[913,343],[640,464],[503,343],[640,343],[766,241]],"stamp":1.22,"x0":325,"y0":195,"w":113,"h":144,"count":1606,"strong":922,"roi":645,"sum":45976,"extent":[[38,40],[38,46]]},{"code":"q1","t":1,"s":145,"nodes":[[3,0],[4,2],[0,2],[3,1],[1,2],[2,2],[2,0],[0,1],[1,0],[0,0]],"hits":2,"lit":false,"aim":1,"points":[[766,241],[937,464],[343,464],[777,343],[491,464],[640,464],[640,241],[367,343],[514,241],[387,241]],"stamp":1.5899999999999999,"x0":866,"y0":416,"w":107,"h":164,"count":1396,"strong":955,"roi":800,"sum":49139,"extent":[[37,45],[37,48]]},{"code":"q2","t":2,"s":920,"nodes":[[3,0],[4,0],[1,0],[0,2],[3,1],[2,0],[3,2],[4,1],[1,2],[0,0]],"hits":5,"lit":false,"aim":1,"points":[[766,241],[893,241],[514,241],[343,464],[777,343],[640,241],[789,464],[913,343],[491,464],[387,241]],"stamp":1.96,"x0":852,"y0":195,"w":70,"h":161,"count":997,"strong":432,"roi":404,"sum":29040,"extent":[[31,40],[31,46]]},{"code":"q3","t":3,"s":216,"nodes":[[3,1],[0,1],[1,0],[2,0],[4,2],[1,2],[4,1],[0,0],[3,0],[3,2]],"hits":2,"lit":true,"aim":1,"points":[[777,343],[367,343],[514,241],[640,241],[937,464],[491,464],[913,343],[387,241],[766,241],[789,464]],"stamp":2.33,"x0":297,"y0":296,"w":128,"h":154,"count":1889,"strong":1147,"roi":750,"sum":54374,"extent":[[42,43],[42,47]]},{"code":"q4","t":4,"s":741,"nodes":[[2,1],[4,0],[1,2],[4,1],[1,1],[3,2],[0,1],[2,0],[0,2],[1,0]],"hits":2,"lit":false,"aim":2,"points":[[640,343],[893,241],[491,464],[913,343],[503,343],[789,464],[367,343],[640,241],[343,464],[514,241]],"stamp":2.7,"x0":415,"y0":420,"w":116,"h":167,"count":1760,"strong":1266,"roi":662,"sum":56042,"extent":[[35,45],[35,45]]},{"code":"q5","t":5,"s":765,"nodes":[[3,1],[2,0],[1,2],[1,0],[3,0],[0,0],[0,1],[4,0],[2,1],[0,2]],"hits":3,"lit":false,"aim":4,"points":[[777,343],[640,241],[491,464],[514,241],[766,241],[387,241],[367,343],[893,241],[640,343],[343,464]],"stamp":3.0700000000000003,"x0":732,"y0":201,"w":62,"h":144,"count":777,"strong":519,"roi":482,"sum":37275,"extent":[[34,40],[34,40]]},{"code":"q6","t":6,"s":429,"nodes":[[0,1],[4,1],[3,0],[1,1],[0,2],[0,0],[2,0],[3,1],[1,2],[1,0]],"hits":2,"lit":true,"aim":4,"points":[[367,343],[913,343],[766,241],[503,343],[343,464],[387,241],[640,241],[777,343],[491,464],[514,241]],"stamp":3.4399999999999995,"x0":269,"y0":416,"w":140,"h":164,"count":2062,"strong":1349,"roi":933,"sum":66010,"extent":[[47,45],[47,48]]},{"code":"q7","t":7,"s":5,"nodes":[[1,2],[3,2],[0,1],[2,2],[0,0],[1,0],[1,1],[3,1],[0,2],[4,1]],"hits":2,"lit":false,"aim":9,"points":[[491,464],[789,464],[367,343],[640,464],[387,241],[514,241],[503,343],[777,343],[343,464],[913,343]],"stamp":3.8099999999999996,"x0":848,"y0":296,"w":97,"h":154,"count":1249,"strong":703,"roi":600,"sum":37686,"extent":[[33,43],[33,47]]},{"code":"q8","t":8,"s":163,"nodes":[[3,0],[1,2],[4,1],[1,0],[2,2],[3,2],[1,1],[0,2],[3,1],[4,2]],"hits":7,"lit":true,"aim":3,"points":[[766,241],[491,464],[913,343],[514,241],[640,464],[789,464],[503,343],[343,464],[777,343],[937,464]],"stamp":4.18,"x0":451,"y0":195,"w":101,"h":144,"count":1117,"strong":754,"roi":632,"sum":41192,"extent":[[34,40],[34,46]]},{"code":"q9","t":9,"s":751,"nodes":[[0,2],[3,2],[1,0],[2,1],[3,0],[2,0],[2,2],[0,0],[4,1],[4,2]],"hits":3,"lit":true,"aim":1,"points":[[343,464],[789,464],[514,241],[640,343],[766,241],[640,241],[640,464],[387,241],[913,343],[937,464]],"stamp":4.55,"x0":705,"y0":420,"w":118,"h":167,"count":2002,"strong":1511,"roi":883,"sum":74626,"extent":[[41,45],[41,45]]},{"code":"q10","t":0,"s":922,"nodes":[[0,1],[4,1],[3,1],[2,0],[1,0],[0,0],[4,2],[4,0],[3,0],[2,2]],"hits":3,"lit":true,"aim":5,"points":[[367,343],[913,343],[777,343],[640,241],[514,241],[387,241],[937,464],[893,241],[766,241],[640,464]],"stamp":5.659999999999999,"x0":325,"y0":195,"w":115,"h":144,"count":1330,"strong":809,"roi":646,"sum":44145,"extent":[[38,40],[38,46]]},{"code":"q11","t":1,"s":33,"nodes":[[1,2],[2,2],[4,2],[1,0],[3,1],[2,1],[4,1],[0,1],[0,0],[3,2]],"hits":3,"lit":false,"aim":2,"points":[[491,464],[640,464],[937,464],[514,241],[777,343],[640,343],[913,343],[367,343],[387,241],[789,464]],"stamp":6.029999999999999,"x0":866,"y0":416,"w":107,"h":164,"count":1271,"strong":915,"roi":798,"sum":48252,"extent":[[37,45],[37,48]]},{"code":"q12","t":2,"s":93,"nodes":[[3,0],[4,2],[2,2],[0,2],[2,1],[2,0],[0,0],[3,2],[4,0],[3,1]],"hits":4,"lit":false,"aim":8,"points":[[766,241],[937,464],[640,464],[343,464],[640,343],[640,241],[387,241],[789,464],[893,241],[777,343]],"stamp":6.3999999999999995,"x0":853,"y0":195,"w":69,"h":153,"count":850,"strong":413,"roi":406,"sum":28423,"extent":[[31,40],[31,46]]},{"code":"q13","t":3,"s":79,"nodes":[[3,1],[0,0],[3,2],[3,0],[1,1],[0,1],[0,2],[4,2],[2,2],[1,0]],"hits":2,"lit":true,"aim":5,"points":[[777,343],[387,241],[789,464],[766,241],[503,343],[367,343],[343,464],[937,464],[640,464],[514,241]],"stamp":6.77,"x0":297,"y0":296,"w":128,"h":154,"count":1966,"strong":1205,"roi":749,"sum":56506,"extent":[[42,43],[42,47]]},{"code":"q14","t":4,"s":891,"nodes":[[3,2],[1,0],[2,1],[0,0],[4,2],[1,2],[2,0],[0,2],[4,0],[3,1]],"hits":3,"lit":false,"aim":5,"points":[[789,464],[514,241],[640,343],[387,241],[937,464],[491,464],[640,241],[343,464],[893,241],[777,343]],"stamp":7.14,"x0":415,"y0":420,"w":117,"h":167,"count":1874,"strong":1423,"roi":663,"sum":59564,"extent":[[35,45],[35,45]]},{"code":"q15","t":5,"s":713,"nodes":[[2,0],[1,0],[4,0],[0,0],[1,1],[1,2],[2,1],[3,0],[4,2],[2,2]],"hits":4,"lit":false,"aim":7,"points":[[640,241],[514,241],[893,241],[387,241],[503,343],[491,464],[640,343],[766,241],[937,464],[640,464]],"stamp":7.51,"x0":732,"y0":201,"w":62,"h":152,"count":1026,"strong":544,"roi":481,"sum":38143,"extent":[[34,40],[34,40]]},{"code":"q16","t":6,"s":853,"nodes":[[4,0],[1,2],[4,1],[1,0],[1,1],[2,1],[0,1],[0,2],[3,2],[3,0]],"hits":2,"lit":true,"aim":7,"points":[[893,241],[491,464],[913,343],[514,241],[503,343],[640,343],[367,343],[343,464],[789,464],[766,241]],"stamp":7.88,"x0":269,"y0":416,"w":141,"h":164,"count":2112,"strong":1253,"roi":886,"sum":63974,"extent":[[47,45],[47,48]]},{"code":"q17","t":7,"s":422,"nodes":[[2,1],[0,1],[2,2],[1,2],[4,1],[2,0],[0,2],[3,2],[4,0],[1,0]],"hits":2,"lit":false,"aim":4,"points":[[640,343],[367,343],[640,464],[491,464],[913,343],[640,241],[343,464],[789,464],[893,241],[514,241]],"stamp":8.25,"x0":847,"y0":296,"w":98,"h":154,"count":1247,"strong":707,"roi":600,"sum":38192,"extent":[[33,43],[33,47]]},{"code":"q18","t":8,"s":644,"nodes":[[1,0],[3,2],[0,2],[2,1],[4,1],[1,2],[0,0],[2,2],[3,1],[2,0]],"hits":7,"lit":true,"aim":0,"points":[[514,241],[789,464],[343,464],[640,343],[913,343],[491,464],[387,241],[640,464],[777,343],[640,241]],"stamp":8.620000000000001,"x0":451,"y0":195,"w":99,"h":148,"count":1370,"strong":813,"roi":642,"sum":40915,"extent":[[34,40],[34,46]]},{"code":"q19","t":9,"s":1003,"nodes":[[3,2],[0,1],[4,1],[3,0],[1,0],[0,2],[1,1],[0,0],[2,1],[3,1]],"hits":3,"lit":true,"aim":0,"points":[[789,464],[367,343],[913,343],[766,241],[514,241],[343,464],[503,343],[387,241],[640,343],[777,343]],"stamp":8.99,"x0":705,"y0":420,"w":118,"h":167,"count":2099,"strong":1566,"roi":881,"sum":76043,"extent":[[41,45],[41,45]]},{"code":"p0","t":10,"s":813,"nodes":[[2,2],[4,2],[0,2],[3,0],[2,1],[1,1],[0,0],[4,1],[1,2],[2,0]],"hits":3,"lit":false,"aim":4,"points":[[640,464],[937,464],[343,464],[766,241],[640,343],[503,343],[387,241],[913,343],[491,464],[640,241]],"stamp":4.92,"x0":573,"y0":296,"w":91,"h":154,"count":1338,"strong":882,"roi":760,"sum":50367,"extent":[[32,43],[32,47]]},{"code":"p1","t":11,"s":451,"nodes":[[0,2],[2,0],[4,0],[2,2],[1,1],[3,2],[1,0],[3,0],[1,2],[2,1]],"hits":2,"lit":false,"aim":1,"points":[[343,464],[640,241],[893,241],[640,464],[503,343],[789,464],[514,241],[766,241],[491,464],[640,343]],"stamp":5.29,"x0":572,"y0":201,"w":90,"h":143,"count":1277,"strong":928,"roi":516,"sum":39959,"extent":[[30,40],[30,40]]}]
const Study=(()=>{
 const plan='plume/1', limit=4000, early=2000, size=[1024,576]
 const order=[2,4,0,9,8,7,3,6,1,5,19,12,17,14,13,11,15,18,16,10],sides='ABAABBABBABBAABABAAB'
 function list(group){
   let a=order.map((item,j)=>({code:'q'+item,side:'AB'[Number(sides[j]==='B')^(group&1)]}))
   return group<2?a:a.reverse()
 }
 const practice=g=>[0,1].map(i=>({code:'p'+i,side:'AB'[i]}))
 const check=(a,msg)=>{if(!a)throw Error(msg)}
 const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b
 const scene=code=>sheets.find(r=>r.code===code)
 function hit(code,x,y){
    return scene(code).points.findIndex(([a,b])=>x>=a-56&&x<a+56&&y>=b-50&&y<b+50)
 }
 const stop=['hidden','focus','resize','clock','device']
 function decode(v){
    exactFields(v,'plan key kind group width height trials','记录')
    check(v.plan===plan&&int(v.group,0,3),'计划号或序列不合')
    check(v.width===size[0]&&v.height===size[1],'画幅不一致')
    check(['sample','session'].includes(v.kind),'缺少采集类型')
    check(typeof v.key==='string'&&(v.kind==='sample'?/^SIM[0-9]{3}$/:/^R[0-9A-F]{12}$/).test(v.key),'研究号格式不合')
    check(Array.isArray(v.trials)&&v.trials.length===order.length,'缺失正式轮次，不能列入')
    const script=list(v.group)
    const trials=v.trials.map((q,k)=>{
       const label='第 '+(k+1)+' 轮'
       exactFields(q,'code side event x y ms',label)
       check(q.code===script[k].code&&q.side===script[k].side,label+' 与序列表不合')
       let clean=!stop.includes(q.event)
       if(q.event==='tap'){
          check(int(q.ms,0,limit-1)&&int(q.x,0,1279)&&int(q.y,0,719),label+' 点击越界')
       }else{
          check(q.event==='late'||!clean,label+' 类型无效')
          check(q.x===null&&q.y===null&&q.ms===(clean?limit:null),label+' 缺测标记有误')
       }
       const spec=scene(q.code),chosen=q.event==='tap'?hit(q.code,q.x,q.y):-1
       const good=chosen===spec.aim,fast=good&&q.ms<=early
       return {...q,chosen,aim:spec.aim,t:spec.t,good,fast,clean,lit:spec.lit,k}
    })
    return {...v,trials}
 }
 function parse(text){return decode(plainTable(text,36000,6))}
 const sum=a=>a.reduce((v,z)=>v+Number(z),0)
 const mean=a=>a.length?sum(a)/a.length:null
 function median(a){
   if(!a.length)return null
   let q=a.slice().sort((a,b)=>a-b),h=Math.floor(q.length/2)
   return q.length%2?q[h]:(q[h-1]+q[h])*.5
 }
 function profile(rows){
   let hit=rows.filter(t=>t.good),lost=rows.filter(t=>t.event==='late'),bad=rows.filter(t=>t.event==='tap'&&!t.good)
   return {n:rows.length,fast:sum(rows.map(t=>t.fast)),good:hit.length,wrong:bad.length,late:lost.length,elsewhere:bad.filter(t=>t.chosen<0).length,mid:median(hit.map(t=>t.ms))}
 }
 function one(o){
   const halves=['A','B'].map(j=>profile(o.trials.filter(t=>t.side===j)))
   const [A,B]=halves
   const bIndex=o.trials.filter(t=>!t.clean).map(t=>[t.k+1,t.event])
   return {key:o.key,group:o.group,A,B,excluded:bIndex.length>0,bIndex,d:B.fast-A.fast,med:B.mid===null||A.mid===null?null:B.mid-A.mid}
 }
 // 完整研究号整体换 A、B。对两侧和的分布做离散卷积，不需要生成 2^n 个数组。
 function flip(d){
    if(!d.length)return null
    let x=[1],radius=0
    for(let v of d){
       let w=Math.abs(v)
       if(!w)continue
       let next=new Float64Array(x.length+2*w)
       for(let k=0;k<x.length;k++){next[k]+=.5*x[k];next[k+2*w]+=.5*x[k]}
       radius+=w;x=next
    }
    const observed=Math.abs(sum(d))
    if(!observed)return 1
    let p=0
    for(let i=0;i<x.length;i++)if(Math.abs(i-radius)>=observed)p+=x[i]
    return Math.min(1,p)
 }
 function describe(rows){
    check(rows.length<=500,'分批工具仅容纳 500 份')
    const ids=new Set()
    for(let r of rows){
       check(!ids.has(r.key),'重复研究号 '+r.key+'，整批保留原状')
       ids.add(r.key)
       check(r.kind===rows[0].kind,'演示与现场记录不能合并')
    }
    const pairs=rows.map(one),included=pairs.filter(q=>!q.excluded),ok=rows.filter((q,j)=>!pairs[j].excluded)
    const all=ok.flatMap(q=>q.trials),d=included.map(o=>o.d),rt=included.filter(o=>o.med!==null).map(o=>o.med)
    const summarise=(q,k)=>profile(q.filter(t=>t.side===k))
    const partial=rows.flatMap(o=>{
       let bad=new Set(o.trials.filter(t=>!t.clean).map(t=>t.t))
       return o.trials.filter(t=>!bad.has(t.t))
    })
    const sub=q=>{let A=summarise(q,'A'),B=summarise(q,'B')
       return {A,B,pp:A.n&&B.n?100*(B.fast/B.n-A.fast/A.n):null}}
    return {plan,kind:rows[0]?.kind||null,n:included.length,count:rows.length,excluded:pairs.length-included.length,
       orderBalance:[0,1,2,3].map(j=>included.filter(p=>p.group===j).length),
       pairs,primary:sub(all),p:flip(d),medDiff:median(rt),rtN:rt.length,
       direction:[d.filter(x=>x>0).length,d.filter(x=>x===0).length,d.filter(x=>x<0).length],
       first:sub(all.filter(t=>t.k<10)),last:sub(all.filter(t=>t.k>=10)),lit:sub(all.filter(t=>t.lit)),unlit:sub(all.filter(t=>!t.lit)),sensitivity:sub(partial)}
 }
 function make(group,key,kind,trials){return {plan,key,kind,group,width:size[0],height:size[1],trials}}
 const noentry=(q,event)=>({...q,event,x:null,y:null,ms:event==='late'?limit:null})
 return {plan,limit,early,size,list,practice,scene,hit,check,decode,parse,sum,mean,median,profile,one,flip,describe,make,noentry}
})()
if(typeof module!=='undefined')module.exports=Study
