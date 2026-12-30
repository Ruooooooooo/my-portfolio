const Crossing=(()=>{
 const base={run:3.6,cap:4.8,acc:12,gap:1.8,depth:1.8,delta:.16,r:.25,height:1.78,launch:5.2,g:16,brake:16,beam:2.7,frame:52}
 const labels={ok:'落脚并停稳',late:'起跳时前脚已越界',early:'跳回原岸',roof:'顶到横梁',face:'撞上对岸前立面',short:'前沿支承不足',over:'越过后沿',braking:'落地后刹不住',peak:'够不到平台高度'}
 function run(q,t){
  let v=Math.min(q.acc*t,q.cap)
  return {x:-q.run+v*t-v*v/(2*q.acc),v}
 }
 function solve(q){
  if(!Object.keys(base).every(k=>Number.isFinite(q[k]))||q.cap<=0||q.acc<=0||q.g<=0||q.brake<=0||q.launch<=0||q.r<=0||q.gap<=0||q.depth<=0||!Number.isInteger(q.frame)||q.frame<0)throw Error('参数缺失或不合法')
  let {x,v}=run(q,q.frame/60),{delta:h,r,launch:vy,g,gap:G,depth:L}=q
  let disc=vy*vy-2*g*h
  let time=(vy+Math.sqrt(Math.max(0,disc)))/g
  let landing=x+v*time,stop=landing+v*v/(2*q.brake)
  let high=t=>vy*t-.5*g*t*t
  let begin=v>0?(G/2-.12-r-x)/v:Infinity
  let end=v>0?(G/2+.12+r-x)/v:Infinity
  let gate=v>0?(G-r-x)/v:Infinity
  let apex=vy/g,peak=vy*vy/(2*g),ceiling=q.beam-q.height
  let margin={take:-x-r,near:landing-r-G,far:G+L-r-landing,stop:G+L-r-stop,
   crown:end<0||begin>time?null:ceiling-high(Math.max(begin,Math.min(time,end,apex))),
   face:gate<=time?high(gate)-h:null}
  let first=ceiling>peak?Infinity:(vy-Math.sqrt(vy*vy-2*g*ceiling))/g
  let roof=Math.max(0,begin,first),back=Number.isFinite(first)?2*apex-first:-Infinity
  let code='ok',hit=time
  if(margin.take< -1e-8){code='late';hit=0}
  else if(roof<Math.min(end,back,time)-1e-8){code='roof';hit=roof}
  else if(disc<0){code='peak';hit=apex}
  else if(x+v*2*apex<=-r){code='early';hit=2*apex}
  else if(margin.face!==null&&margin.face< -1e-8){code='face';hit=gate}
  else if(margin.near< -1e-8)code='short'
  else if(margin.far< -1e-8)code='over'
  else if(margin.stop< -1e-8)code='braking'
  return {x,v,time,peak,begin,end,landing,stop,margin,code,hit}
 }
 function window(q){
  let limit=Math.ceil((q.run/q.cap+q.cap/(2*q.acc)+.12)*60)
  let samples=Array.from({length:limit+1},(_,frame)=>solve({...q,frame}))
  let spans=[]
  for(let [i,s] of samples.entries())if(s.code==='ok'){
   if(!spans.length||spans.at(-1)[1]!==i-1)spans.push([i,i])
   else spans.at(-1)[1]=i
  }
  return {spans,samples,pass:samples.filter(s=>s.code==='ok').length}
 }
 return {base,labels,run,solve,window}
})()
if(typeof module!=='undefined')module.exports=Crossing
