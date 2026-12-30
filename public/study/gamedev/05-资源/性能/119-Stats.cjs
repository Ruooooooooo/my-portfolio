// Exact numeric sample format. No hidden filtering or winsorizing.
function Harbor119(){
 const rank=(x,p)=>x[Math.min(x.length-1,Math.max(0,Math.ceil(x.length*p)-1))]
 function read(s){
   const lines=s.replace(/^\uFEFF/,'').trim().split(/\r?\n/)
   if(lines.shift()?.trim()!=='frame,ms')throw Error('第一行必须是 frame,ms')
   if(!lines.length||lines.length>200000)throw Error('需要 1 到 200000 个时间间隔')
   return lines.map((line,i)=>{
      const v=line.trim().split(',')
      if(v.length!==2||!/^\d+$/.test(v[0])||Number(v[0])!==i)throw Error('第 '+(i+2)+' 行的帧号不连续，应为 '+i)
      if(!/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v[1])||!(Number(v[1])>0)||!Number.isFinite(Number(v[1]))||Number(v[1])>1e8)throw Error('第 '+(i+2)+' 行毫秒无效')
      return Number(v[1])
   })
 }
 function csv(a){return 'frame,ms\n'+a.map((v,i)=>i+','+v).join('\n')}
 function demo(k=0){
    // Three passes over the same 600-frame scripted route.
    const a=Array.from({length:600},(_,i)=>{
       let dock=i>=180&&i<390
       let t=(dock?15.3:12.2)+.45*Math.sin(i*.41)+.35*Math.cos(i*.1)+.19*Math.sin(i*14.3)
       if(k===2||k===3)t-=dock?2.8:1
       if((k===1||k===3)&&i>=269&&i<284)t+=9/(1+(i-269)%3)
       else if(k!==1&&k!==3&&i>=270&&i<273)t+=40
       if(k!==1&&k!==3&&(i===73||i===160||i===322||i===443||i===559))t+=23
       if(k===1||k===3)t+=.18
       return Number(t.toFixed(4))
    })
    return a
 }
 function stats(a,target=60,start=0,end=a.length){
    if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>a.length||end<=start||!(target>0))throw Error('区间错误')
    const t=1000/target,s=a.slice(start,end).sort((x,y)=>x-y)
    let n=end-start,z=0,over=0,run=0,peak=0,sum=0,slow=0,when=start,begin=0
    for(let i=start;i<end;i++){
       z+=a[i]
       if(a[i]>a[when])when=i
       if(a[i]>t){
          sum+=a[i]-t;over++;run++;slow+=a[i]
          if(run>peak){peak=run;begin=i-run+1}
       }else run=0
    }
    return {n,ms:z/n,fps:n*1000/z,p50:rank(s,.5),p95:rank(s,.95),p99:rank(s,.99),peak,begin:peak?begin:null,
      worst:s[n-1],when,over,overRatio:over/n,excess:sum,slowShare:slow/z}
 }
 return {read,csv,stats,demo,rank}
}
if(typeof module!=='undefined')module.exports=Harbor119
