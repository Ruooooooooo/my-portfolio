const DeskTiming=(()=>{
const bits=(d,w)=>Math.log2(1+d/w)
function entropy(counts){
 if(!counts.length||counts.some(q=>!Number.isFinite(q)||q<0))throw Error('频数必须非负')
 const sum=counts.reduce((a,b)=>a+b,0)
 if(!sum)throw Error('没有事件')
 return counts.reduce((a,b)=>b?a-b/sum*Math.log2(b/sum):a,0)
}
function reg(rows){
 if(rows.length<2)return null
 let x=0,y=0
 for(let p of rows){x+=p.x;y+=p.y}x/=rows.length;y/=rows.length
 let xx=0,xy=0,yy=0
 for(let p of rows){let u=p.x-x,v=p.y-y;xx+=u*u;xy+=u*v;yy+=v*v}
 if(xx<1e-12)return null
 let slope=xy/xx,base=y-x*slope
 return {slope,base,r2:yy?xy*xy/(xx*yy):null,n:rows.length}
}
function order(seed){
 let s=seed>>>0
 return list=>{let a=list.slice()
   for(let i=a.length-1;i>0;i--){
    s=(Math.imul(1664525,s)+1013904223)>>>0
    let j=Math.floor((s/4294967296)*(i+1))
    ;[a[i],a[j]]=[a[j],a[i]]
   }
   return a
 }
}
function targets(seed=11){
 let items=[]
 for(let d of [96,192,288])for(let w of [24,48])for(let dir of [-1,1])for(let rep=0;rep<2;rep++)items.push({d,w,dir})
 return order(seed)(items)
}
function options(mode,seed=11){
 const sets=[[0,8,8,0],[4,4,4,4],[0,12,4,0]]
 if(!sets[mode])throw Error('模式无效')
 let a=sets[mode],pool=a.flatMap((n,k)=>Array(n).fill(k))
 return {frequency:a,entropy:entropy(a),items:order(seed)(pool)}
}
const cost={M:1.05,P:.74,B:.16,K:.21,H:.36,R:.42}
function klm(seq,values=cost){
 let list=seq.trim().toUpperCase().split(/\s+/)
 if(!list[0]||list.length>80||list.some(q=>!Object.hasOwn(cost,q)||!Number.isFinite(values[q])||values[q]<0))throw Error('用空格分隔 M P B K H R，时间非负且每项有值。')
 let t=0,spans=[]
 for(let op of list){spans.push({op,start:t,seconds:values[op]});t+=values[op]}
 return {seconds:t,spans}
}
function analyze(rows){
 let cells=[]
 for(let d of [96,192,288])for(let w of [24,48]){
   let set=rows.filter(a=>a.d===d&&a.w===w),hit=set.filter(a=>a.ok)
   let mean=hit.length?hit.reduce((s,x)=>s+x.ms,0)/hit.length:null
   cells.push({d,w,x:bits(d,w),trials:set.length,hits:hit.length,y:mean})
 }
 return {cells,fit:reg(cells.filter(c=>c.y!==null))}
}
return {bits,entropy,reg,order,targets,options,cost,klm,analyze}
})()
if(typeof module==='object')module.exports=DeskTiming
