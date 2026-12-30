/* 山上来信. Deterministic, UI independent. All coordinates are in the original 1600x900 plate. */
(function(root){
 'use strict'
 const lenses=[35,70,140,210]
 const briefs=[
   {name:'整辆缆车',text:'把车顶的滚轮和车底都拍进去。车宽至少占画面的三成。',bounds:[903,174,1159,483],share:.30},
   {name:'窗边的两个人',text:'两扇前窗都要完整。前窗合起来至少占画面宽度的四成半。',bounds:[983,300,1143,415],share:.45},
   {name:'山下的铁桥',text:'雪峰、缆车、桥上的小火车，都要留在同一张照片里。',bounds:[518,37,1160,577],share:0}
 ]
 const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n))
 function lens(mm,x,y){
   if(!lenses.includes(mm)||!Number.isFinite(x)||!Number.isFinite(y))throw Error('Bad lens')
   let w=1600*35/mm,h=900*35/mm
   return {mm,x:clamp(x,w/2,1600-w/2),y:clamp(y,h/2,900-h/2),w,h}
 }

 function init(){return {installed:lens(35,800,450),preview:null,slots:[null,null,null],next:1,open:null,returned:null}}
 const view=s=>s.preview||s.installed
 function task(s){return briefs.findIndex((_,j)=>!s.slots.some(p=>p&&p.ok&&p.job===j))}
 const film=s=>s.slots.filter(v=>!v).length
 function examine(camera,job){
   if(job===-1)return {ok:false,msg:'三张都拍到了。点小图可存下照片。'}
   let {x,y,w,h}=camera,{bounds:[l,t,r,b],share}=briefs[job]
   let pct=(r-l)/w,cx=x-w/2,cy=y-h/2
   let why='ok',msg='构图合适'
   if(pct+1e-9<share){why='far';msg=job===0?'车太小，试长一点的镜头。':'窗还太小，换长一点的镜头。'}
   else if(w+1e-9<r-l||h+1e-9<b-t){why='near';msg='装不下全部，换短一点的镜头。'}
   else{
     let hint=(cx>l?'左':cx+w<r?'右':'')+(cy>t?'上':cy+h<b?'下':'')
     if(hint){why='aim';msg='取景往'+hint+'移一点。'}
   }
   return {ok:why==='ok',why,msg,pct}
 }
 function step(s,e){
   const same=code=>({state:s,code})
   const to=(data,code)=>({state:{...s,...data},code})
   const i=s.open,j=task(s),v=view(s)
   if(i!==null){
     if(e.op==='close'||e.op==='cancel')return to({open:null},'closed')
     if(e.op!=='refund')return same('review-first')
     let slots=s.slots.slice(),p=slots[i]
     if(e.id!==p.id)return same('stale')
     slots[i]=null
     return to({open:null,slots,returned:{item:p,index:i}},'refunded')
   }
   if(e.op==='reset')return {state:{...init(),next:s.next},code:'restart'}
   if(e.op==='try'){
     if(!lenses.includes(e.mm))return same('bad-lens')
     if(e.mm===s.installed.mm)return s.preview?to({preview:null},'cancelled'):same('already')
     if(s.preview&&s.preview.mm===e.mm)return same('same-preview')
     return to({preview:lens(e.mm,v.x,v.y)},'preview')
   }
   if(e.op==='cancel')return s.preview?to({preview:null},'cancelled'):same('idle')
   if(e.op==='mount'){
     if(!s.preview)return same('no-preview')
     return to({installed:s.preview,preview:null},'mounted')
   }
   if(e.op==='aim'){
     if(!Number.isFinite(e.x)||!Number.isFinite(e.y))return same('bad-centre')
     const target=lens(v.mm,e.x,e.y)
     if(v.x===target.x&&v.y===target.y)return same('still')
     return to(s.preview?{preview:target}:{installed:target},'aimed')
   }
   if(e.op==='shoot'){
     if(s.preview)return same('preview-first')
     if(!film(s))return same('full')
     let slots=s.slots.slice(),k=slots.indexOf(null),result=examine(v,j)
     slots[k]={id:s.next,camera:v,job:j,ok:result.ok,msg:result.msg}
     return to({slots,open:k,next:s.next+1,returned:null},result.ok?'hit':'miss')
   }
   if(e.op==='inspect'){
     if(!Number.isInteger(e.index)||!s.slots[e.index])return same('no-print')
     return to({open:e.index},'opened')
   }
   if(e.op==='undo'){
     const r=s.returned
     if(!r||s.slots[r.index])return same('expired')
     const slots=s.slots.slice();slots[r.index]=r.item
     return to({slots,returned:null},'restored')
   }
   return same('irrelevant')
 }
 function test(s){
    let fail=m=>{throw Error(m)}
    if(s.slots.length!==3)fail('capacity')
    let shots=s.slots.filter(Boolean),ids=shots.map(p=>p.id)
    if(shots.length+film(s)!==3||new Set(ids).size!==ids.length)fail('copies')
    if(s.open!==null&&!s.slots[s.open])fail('missing review')
    if(s.preview&&s.installed.mm===s.preview.mm)fail('duplicate lens')
    if(s.returned&&(s.slots[s.returned.index]||ids.includes(s.returned.item.id)))fail('refund')
    if(shots.some(p=>p.job<0||p.id>=s.next||p.ok!==examine(p.camera,p.job).ok))fail('proof')
    if(s.returned)shots.push(s.returned.item)
    for(let v of [s.installed,...(s.preview?[s.preview]:[]),...shots.map(p=>p.camera)]){
       let a=lens(v.mm,v.x,v.y)
       if(!['mm','x','y','w','h'].every(k=>a[k]===v[k]))fail('projection')
    }
    return true
 }
 function short(s){
    return [s.installed.mm,s.preview?.mm||0,film(s),task(s),s.open??-1,s.next,s.returned?.item.id||0, ...s.slots.map(q=>q?.id||0),s.installed.x,s.installed.y,s.preview?.x??null,s.preview?.y??null]
 }
 root.Darkroom={lenses,briefs,lens,init,step,test,short,view,task,film,examine}
})(typeof module==='object'?module.exports:window)
