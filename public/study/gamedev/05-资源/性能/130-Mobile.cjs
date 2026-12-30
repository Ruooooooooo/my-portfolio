// Numeric CSV for teaching. Time in seconds, local monotonic clock from 0.
const head='seconds,frame_ms,cpu_ms,gpu_ms,scale,thermal'
function astc(w,h,b,mips=true){
 if(!Number.isInteger(w)||w<1||!Number.isInteger(h)||h<1||![4,5,6,8,10,12].includes(b))throw Error('需要正整数边长和有效的方块宽度')
 if(w>65536||h>65536)throw Error('请用 65536 以内的边长')
 let bytes=0,levels=[]
 for(;;){
  let size=Math.ceil(w/b)*Math.ceil(h/b)*16;bytes+=size
  levels.push([w,h,size])
  if(!mips||(w===1&&h===1))break
  w=Math.max(1,w>>1);h=Math.max(1,h>>1)
 }
 return {bytes,levels}
}
function readPhone(source){
 let lines=source.trim().replace(/^\uFEFF/,'').split(/\r?\n/),last=-1
 if(lines.shift().trim()!==head||!lines.length||lines.length>300000)throw Error('检查表头和数量（1～300000 行）')
 return lines.map((line,i)=>{
  let cols=line.trim().split(',')
  if(cols.length!==6||!cols.every(a=>/^(?:\d+\.?\d*|\.\d+)$/.test(a)&&Number.isFinite(+a)))throw Error('第 '+(i+2)+' 行需要 6 个非负数')
  let [s,f,c,g,q,t]=cols.map(Number)
  if(s<=last||s>=86400||f<=0||f>60000||c<=0||g<=0||q<=0||q>1||![0,1,2].includes(t))throw Error('第 '+(i+2)+' 行检查时钟、帧时、有效的 CPU/GPU 时间、比例和热标志')
  last=s
  return {s,f,c,g,q,t}
 })
}
function demoPhone(k){
 // Synthetic measurements, one illustrative sample every 0.25 seconds. No real phone.
 let lines=[head]
 for(let i=0;i<2880;i++){
   let s=i*.25,h=s>=300&&s<620,l=s>=180&&s<300,z=i%11*.085
   let c=(l?20.8:9.8)+z,g=(h?20.5:12.8)+z,q=1
   if(k===1||k===2){c-=l?6:0;g-=h?5.8:0;q=h?.8:1}
   let f=Math.max(c,g)+.5+(i%53===0?18:0)+(k===2&&i===1770?80:0)
   lines.push([s,f.toFixed(3),c.toFixed(3),g.toFixed(3),q,+h].join(','))
 }
 return lines.join('\n')
}
function policy(rows,fps=60){
 let limit=1000/fps
 let groups=new Map
 for(let r of rows){
   let k=Math.floor(r.s/10);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r)
 }
 let prev=-1,scale=-1,hot=0,cool=0
 return [...groups].map(([k,a])=>{
   const p=(key,r=.95)=>a.map(v=>v[key]).sort((x,y)=>x-y)[Math.ceil(a.length*r)-1]
   let cpu=p('c'),gpu=p('g'),frame=p('f'),max=p('f',1),temp=a.some(v=>v.t===1),unknown=a.some(v=>v.t===2),q=a[a.length-1].q
   let stable=a.every(v=>v.q===q),valid=stable&&a.length>=20&&a.at(-1).s-a[0].s>=8
   if(!valid||k!==prev+1||scale!==q)hot=cool=0
   prev=k;scale=q
   let why='持平',next=q
   if(!valid){hot=cool=0;why='样本不足或混档'}
   else if(frame>limit&&cpu>limit&&cpu>=gpu){
      why='查主线程与作业';hot=cool=0
   }else if(frame>limit&&gpu>limit&&gpu>cpu){
      why='观察 GPU';cool=0;hot++
      if(hot>=2){why=q>.7?'建议降一档':'已到下限';next=q>.7?Math.max(.7,q-.1):q;hot=0}
   }else if(!temp&&!unknown&&gpu<limit*.78&&cpu<limit*.78&&frame<limit*.85&&q<1){
      hot=0;cool++;why='观察余量'
      if(cool>=3){why='建议升一档';next=Math.min(1,q+.1);cool=0}
   }else{hot=cool=0;why=temp?'热警告，暂缓升档':unknown?'热状态缺测，暂缓升档':frame>limit?'查等待与呈现':'持平'}
   return {k,n:a.length,cpu,gpu,frame,max,temp,unknown,q,next:+next.toFixed(4),why,over:a.filter(v=>v.f>limit).length}
 })
}
function compare(a,b,fps=60){
 let after=new Map(b.map(r=>[r.k,r]))
 return a.map(r=>{
   let s=after.get(r.k);if(!s)return {k:r.k,error:'缺少对照'}
   const enough=doc=>doc.n>=20&&doc.why!=='样本不足或混档'
   return {k:r.k,delta:s.frame-r.frame,spike:s.max-r.max,
    flag:!enough(r)||!enough(s)?'待补样':s.max>r.max+2*1000/fps?'尖峰复查':s.frame>r.frame+1?'P95 回退':'未触发'}
 })
}
if(typeof module!=='undefined'){
 module.exports={astc,policy,readPhone,demoPhone,compare}
 if(require.main===module){
  for(let b of [4,6,8,12]){let {bytes,levels}=astc(2048,2048,b);console.log(b,levels[0][2],bytes,(bytes/(1024*1024)).toFixed(4))}
  let [a,b,c]=[0,1,2].map(k=>policy(readPhone(demoPhone(k))))
  for(let v of [a,b,c])console.log('windows',v.length,'missed samples',v.reduce((s,r)=>s+r.over,0),'slow windows',v.filter(r=>r.frame>1000/60).length,'down',v.filter(r=>r.next<r.q).length,'P95 in W44',v[44].frame,'max',v[44].max)
  console.log('A to B',compare(a,b).filter(d=>d.flag!=='未触发'))
  console.log('B to C',compare(b,c).filter(d=>d.flag!=='未触发'))
 }
}
