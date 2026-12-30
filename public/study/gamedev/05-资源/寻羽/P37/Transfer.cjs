'use strict'
const fs=require('node:fs'),path=require('node:path')
const base=f=>path.join(__dirname,f)
const MirrorWorks=require('./QC.cjs')
const Foundry=(()=>{
 const M=MirrorWorks
 function fit(v,plate,review=false){
   const a=M.audit(v)
   M.ok(a.valid,'存在不可交付的镜件')
   M.ok(!a.review.length||review,'请先复核本批的视觉提醒')
   let marker='__MIRA_ASSET__'
   M.ok(plate.split(marker).length===2,'印样缺失镜件插口')
   return plate.replace(marker,()=>JSON.stringify(M.read(v)).replaceAll('<','\\u003c'))
 }
 function report(v,base,review=false){
    let audit=M.audit(v),old=M.audit(base)
    return {...audit,previous:base.revision,change:v.colors.flatMap((to,i)=>base.colors[i]!==to?[{i,from:base.colors[i],to}]:[]),
      faces:audit.parts.map((p,i)=>p.faces-old.parts[i].faces),reviewed:!!review,release:audit.valid&&(!audit.review.length||review)}
 }
 return {report,fit}
})()
function expand(k){
  MirrorWorks.ok(Number.isFinite(k)&&k>=1&&k<=2,'本实验宽度为 1 至 2')
  let batch=MirrorWorks.read(MirrorWorks.parse(fs.readFileSync(base('Original.json'),'utf8'),1800000))
  let part=batch.parts[1],seen=[new Set(),new Set()]
  for(let i=0;i<part.tri.length;i+=4){
    let q=seen[+[8,9].includes(part.tri[i+3])]
    for(let j=0;j<3;j++)q.add(part.tri[i+j])
  }
  for(let id of seen[1]){
     MirrorWorks.ok(!seen[0].has(id),'不可与其他材质共用点号，请先拆点')
     part.xyz[3*id]=Math.round(k*part.xyz[3*id])
  }
  batch.revision=100+Math.round(k*1000)
  let a=MirrorWorks.audit(batch)
  MirrorWorks.ok(a.valid&&!a.review.length,'检查不通过，请检查羽毛和单位')
  return {batch,a,changed:seen[1].size}
}
if(require.main===module){
  let k=Number(process.argv[2]),out=process.argv[3]
  MirrorWorks.ok(out&&process.argv.length===4,'node Transfer.cjs 2 NewFolder')
  let {a,batch,changed}=expand(k)
  let plate=fs.readFileSync(base('Game.tpl'),'utf8').replace('照归　·　云头镜','照归　·　羽宽 '+k)
  let game=Foundry.fit(batch,plate)
  fs.mkdirSync(out)
  const write=(f,data)=>fs.writeFileSync(path.join(out,f),data,{flag:'wx'})
  write('Bird.json',JSON.stringify(batch))
  write('Flight.html',game)
  write('Notes.json',JSON.stringify({scale:k,changed,a},null,2))
  console.log('核对 '+changed+' 个羽毛及羽轴点号，其余坐标不变，游戏已另存。')
}
module.exports={expand}
