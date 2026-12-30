// Single-queue frame graph. Versioned resources, one producer each.
// "actual" reads are a test oracle, available only to the validation phase.
function Arrange113(opt={}){
 const {fault=0,preview=false,cull=true,reuse=true,side=960}=opt
 const rows=[
    ['印色',['源'], '墨',1, v=>.8*v[0]],
    ['提亮',['源'], '亮',2, v=>Math.max(0,v[0]-1)],
    ['横滤',['亮'], '横',2, v=>.5*v[0]],
    ['纵滤',['横'], '晕',2, v=>.5*v[0]],
    ['合并',['墨','晕'],'合',1,v=>v[0]+.4*v[1]],
    ['映射',['合'],'调',1,v=>v[0]/(1+v[0])],
    ['检查',['亮'],'诊',1,v=>v[0]],
    ['交片',['调'],'屏',1,v=>v[0]]
 ]
 if(preview){rows[7][1].push('诊');rows[7][4]=v=>v[0]+v[1]*.01}
 if(fault===1){rows[7][1]=['源'];rows[7][4]=v=>v[0]}
 if(fault===4)rows[0][1]=['调']
 if(fault===5)rows[4][1]=['墨','陌']
 const passes=rows.map(([title,read,output,div,run],i)=>({i,title,read:read.slice(),actual:read.slice(),output,div,run}))
 if(fault===2)passes[4].read.pop()
 const writer=new Map(passes.map(p=>[p.output,p]))
 if(writer.size!==passes.length)return {fatal:'资源版本有多个生产者',passes}
 const temp=[],order=[],stack=new Set(),done=new Set(),slots=[],bugs=[]
 function visit(p){
    if(!p)throw Error('找不到资源的生产者')
    if(done.has(p.i))return
    if(stack.has(p.i))throw Error('循环依赖经过 '+p.title)
    stack.add(p.i)
    for(let a of p.read)if(a!=='源')visit(writer.get(a))
    order.push(p);done.add(p.i);stack.delete(p.i)
 }
 try{
    for(let p of passes)if(!cull||p.output==='屏')visit(p)
 }catch(e){return {fatal:e.message,passes}}
 const produced=new Map(),barriers=[]
 for(let [k,p] of order.entries()){
    p.time=k
    for(let id of p.read){
      if(id==='源')continue
      if(!produced.has(id))return {fatal:'尚未写入的 '+id,passes}
      let t=produced.get(id)
      if(t.last===t.first)barriers.push([t.first,k,id])
      t.last=k
    }
    if(p.output==='屏')continue
    const w=Math.ceil(side/p.div),h=Math.ceil(side*9/16/p.div)
    let t={id:p.output,first:k,last:k,w,h,bytes:w*h*8}
    produced.set(p.output,t);temp.push(t)
 }
 let livePeak=0
 for(let t of temp){
    let free=(reuse?slots.find(s=>s.w===t.w&&s.h===t.h&&(fault===3?s.last<=t.first:s.last<t.first)):null)
    if(!free){free={no:slots.length,w:t.w,h:t.h,bytes:t.bytes,last:-1};slots.push(free)}
    if(free.last>=t.first)bugs.push(t.id+' 与 '+free.id+' 在步骤 '+(1+t.first)+' 争用同一块内存')
    free.last=t.last;free.id=t.id;t.slot=free.no
 }
 const value=new Map([['源',4]])
 for(let [k,p] of order.entries()){
    let bytes=temp.reduce((a,t)=>a+(t.first<=k&&k<=t.last?t.bytes:0),0)
    livePeak=Math.max(livePeak,bytes)
    for(let id of p.actual)if(!p.read.includes(id))bugs.push(p.title+' 实际会读取 '+id+'，声明里遗漏了它')
    if(!bugs.length)value.set(p.output,p.run(p.actual.map(a=>value.get(a))))
 }
 const pool=slots.reduce((a,t)=>a+t.bytes,0)
 return {passes,order,temp,slots,bugs,barriers,pool,livePeak,result:value.get('屏'),culled:passes.filter(p=>!done.has(p.i))}
}
if(typeof module!=='undefined')module.exports=Arrange113
