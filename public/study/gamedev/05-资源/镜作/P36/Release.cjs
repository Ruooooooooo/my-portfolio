// 在 P36 文件夹执行。Node.js 24，无依赖。
'use strict'
const fs=require('node:fs'),path=require('node:path')
const MirrorWorks=require('./QC.cjs')
const input=(p)=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').trim()
const local=f=>path.join(__dirname,f)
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
function publish(filename,directory,reviewed=false){
   if(fs.statSync(filename).size>2400000)throw Error('文件上限 2.4 MB')
   const v=MirrorWorks.read(MirrorWorks.parse(input(filename),1800000))
   const base=MirrorWorks.read(MirrorWorks.parse(input(local('Original.json')),1800000))
   const a=Foundry.report(v,base,reviewed)
   if(!a.release)throw Error(JSON.stringify({errors:a.errors,review:a.review}))
   const game=Foundry.fit(v,input(local('Game.tpl')),reviewed)
   fs.mkdirSync(directory)
   const save=(name,s)=>fs.writeFileSync(path.join(directory,name),s,{encoding:'utf8',flag:'wx'})
   save('Game.html',game)
   save('MirrorPair.mira',JSON.stringify(v))
   save('Report.json',JSON.stringify(a,null,2))
   save('READY.txt','mirror-mm/1 / '+v.revision+'\n')
   return a
}
if(require.main===module){
   const [source,out,flag,...other]=process.argv.slice(2)
   if(!source||!out||other.length||(flag!=null&&flag!=='--reviewed')){
     console.error('node Release.cjs Art/Clouds.json FreshFolder [--reviewed]');process.exitCode=2
   }else try{
     const a=publish(source,out,flag==='--reviewed')
     console.log('镜件 '+a.revision+' 已写入 '+out,a.faces)
   }catch(e){console.error('未交付。\n'+e.message);process.exitCode=1}
}
module.exports={publish,Foundry}
