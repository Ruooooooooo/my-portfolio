/* Independent first exposures. This lab only observes the first attempt, not each image saved. */
(function(root,R){
'use strict'
const limit=90000,schema='first/1',version='sheet/1'
function requireThat(ok,why){if(!ok)throw Error(why)}
const validKeys=(o,names)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join(' ')===names.split(' ').sort().join(' ')
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
function checkID(id,arm,slot){
 requireThat(typeof id==='string'&&/^[0-9a-f]{12}$/.test(id)&&typeof arm==='string'&&['A','B'].includes(arm)&&Number.isInteger(slot)&&slot>=1&&slot<=800,'编号或分配无效')
}
function replay(row){
 requireThat(validKeys(row,'schema id arm slot events end elapsed')&&row.schema===schema,'请用「第一张」导出的单次记录')
 checkID(row.id,row.arm,row.slot)
 const {events,end,elapsed}=row
 requireThat(Array.isArray(events)&&events.length<=2000&&Number.isInteger(elapsed)&&elapsed>=0&&elapsed<=limit,'条目或时长异常')
 requireThat(end==='shutter'&&elapsed<limit||end==='timeout'&&elapsed===limit,'结束原因和时长不一致')
 let s=R.init(),at=0,code='timeout',tried=0,seen=false
 const states=[R.view(s)]
 for(let [i,ev] of events.entries()){
   requireThat(validKeys(ev,'n ms event code after')&&Number.isInteger(ev.ms)&&ev.ms>=at&&ev.ms<=elapsed&&ev.ms<limit&&ev.n===i+1,'时间或顺序错误')
   let e=ev.event
   requireThat(e&&typeof e.op==='string','事件无效')
   if(e.op==='aim')requireThat(validKeys(e,'op x y')&&Number.isFinite(e.x)&&Number.isFinite(e.y)&&e.x>=0&&e.x<=1600&&e.y>=0&&e.y<=900,'机位无效')
   else if(e.op==='try')requireThat(validKeys(e,'op mm')&&R.lenses.includes(e.mm),'镜头无效')
   else if(e.op==='shoot')requireThat(validKeys(e,'op')&&i===events.length-1&&end==='shutter'&&elapsed===ev.ms,'首次请求后不能再操作')
   else if(e.op==='mount'||e.op==='cancel')requireThat(validKeys(e,'op')&&s.preview,'没有试用镜头')
   else if(e.op==='guide')requireThat(validKeys(e,'op'),'构图框事件无效')
   else throw Error('非首拍任务事件')
   const res=e.op==='guide'?{state:s,code:'guide'}:R.step(s,e)
   at=ev.ms
   if(res.code==='preview')seen=true
   if(res.code==='mounted')tried++
   if(e.op==='shoot')code=res.code
   s=res.state
   requireThat(ev.code===res.code&&eq(ev.after,R.short(s))&&R.test(s),'操作结果无法重放，检查记录版本和中途改动')
   states.push(R.view(s))
 }
 requireThat((code==='timeout')===(end==='timeout'),'缺少快门')
 return {code,seen,tried,states,last:s,camera:R.view(s)}
}
function choose(n,k){
 if(k<0||k>n)return 0n
 let v=1n
 for(let i=1;i<=Math.min(k,n-k);i++)v=v*BigInt(n+1-i)/BigInt(i)
 return v
}
function counts(a,n,b,m){
 requireThat([a,n,b,m].every(Number.isInteger)&&n>0&&m>0&&a>=0&&a<=n&&b>=0&&b<=m&&Math.max(n,m)<=400,'各组分母须在 1 到 400 内，成功数不得超出分母')
}
function fisher(a,n,b,m){
 counts(a,n,b,m)
 const total=a+b,obs=choose(n,a)*choose(m,b),den=choose(n+m,total),lo=Math.max(0,total-m),hi=Math.min(n,total)
 let sum=0n,w=choose(n,lo)*choose(m,total-lo)
 for(let k=lo;k<=hi;k++){
   if(w<=obs)sum+=w
   if(k<hi)w=w*BigInt(n-k)*BigInt(total-k)/(BigInt(k+1)*BigInt(m-total+k+1))
 }
 return Number(sum)/Number(den)
}
function wilson(x,n){
 const z=1.959963984540054,p=x/n,z2=z*z
 const mid=(p+z2/(2*n))/(1+z2/n),r=z*Math.sqrt(p*(1-p)/n+z2/(4*n*n))/(1+z2/n)
 return [x===0?0:mid-r,x===n?1:mid+r]
}
function diff(a,n,b,m){
 counts(a,n,b,m)
 const [al,ah]=wilson(a,n),[bl,bh]=wilson(b,m),pa=a/n,pb=b/m,d=pb-pa
 return {delta:d,lo:d-Math.hypot(pb-bl,ah-pa),hi:d+Math.hypot(bh-pb,pa-al),p:fisher(a,n,b,m)}
}
function bounds(a,n,lostA,b,m,lostB){
 counts(a,n,b,m)
 requireThat(Number.isInteger(lostA)&&lostA>=0&&lostA<=n-a&&Number.isInteger(lostB)&&lostB>=0&&lostB<=m-b,'缺失计数不可能')
 return [b/m-(a+lostA)/n,(b+lostB)/m-a/n]
}
function validate(plan){
 requireThat(validKeys(plan,'version id arms rows')&&plan.version===version&&typeof plan.arms==='string'&&/^[AB]{2,800}$/.test(plan.arms)&&plan.arms.split('A').length===plan.arms.split('B').length,'分配表格式或人数有误')
 const {id,arms,rows}=plan
 checkID(id,arms[0],1)
 requireThat(Array.isArray(rows)&&rows.length===arms.length,'分配数和记录数对不上')
 let pending=false,busy=false
 for(let [i,row] of rows.entries()){
   if(row===null){pending=true;continue}
   requireThat(!pending&&!busy,'请按分配顺序执行')
   if(row==='open'){busy=true;continue}
   if(row==='lost')continue
   requireThat(row&&row.id===id&&row.slot===i+1&&row.arm===arms[i],'批次、位次或条件不一致')
   replay(row)
 }
 return plan
}
function create(n,rand){
 requireThat(Number.isInteger(n)&&n%2===0&&n>=2&&n<=800,'总份数请填 2 到 800 之间的偶数')
 // Draw with rejection to get a uniform integer in [0, k).
 const next=k=>{let r;do{r=rand()>>>0}while(r>=4294967296-4294967296%k);return r%k}
 let id=Array.from({length:12},()=>next(16).toString(16)).join('')
 let a=Array.from('AB'.repeat(n/2))
 for(let i=n-1;i>0;i--){let j=next(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return validate({version,id,arms:a.join(''),rows:Array(n).fill(null)})
}
function submit(plan,row){
 validate(plan)
 const i=plan.rows.indexOf('open')
 requireThat(i>=0,'没有待交回的位置')
 replay(row)
 requireThat(row.id===plan.id&&row.arm===plan.arms[i]&&row.slot===i+1,'批次、位次或条件不符。请找回当次记录')
 const rows=plan.rows.slice();rows[i]=row
 return validate({...plan,rows})
}
function review(plan){
 validate(plan)
 const cells=Array.from(plan.arms,(arm,i)=>{
  const source=plan.rows[i]
  requireThat(source&&source!=='open','整批结束后再看结果')
  const result=source==='lost'?{code:'lost'}:replay(source)
  return {...result,arm,source,slot:i+1}
 })
 let [a,b]=['A','B'].map(arm=>{
  let rows=cells.filter(x=>x.arm===arm)
  const n=code=>rows.filter(x=>x.code===code).length
  return {rows,arm,n:rows.length,hit:n('hit'),miss:n('miss'),block:n('preview-first'),time:n('timeout'),lost:n('lost')}
 })
 let range=bounds(a.hit,a.n,a.lost,b.hit,b.n,b.lost)
 let effect=a.lost+b.lost?null:diff(a.hit,a.n,b.hit,b.n)
 return {a,b,cells,effect,range}
}
root.First={limit,schema,version,checkID,replay,fisher,wilson,diff,bounds,create,validate,submit,review}
})(typeof module==='object'?module.exports:window,typeof module==='object'?require('../A17/Roll.js').Darkroom:window.Darkroom)
