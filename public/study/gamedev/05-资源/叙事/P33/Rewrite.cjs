const H=require('./Curtain.js'),fs=require('node:fs'),path=require('node:path')
const find=(v,id)=>v.scenes.find(a=>a.id===id)
function rewrite(){
 const v=H.make()
 v.edition=2;v.name='背面朝上';v.count=3
 let src=find(v,'desk')
 src.edges.find(k=>k.id==='bell').to='counter'
 find(v,'door').line='搬家那天，我给妈买了本空相册。她翻了翻，问我，照片贴死了，背面怎么看？'
 find(v,'gather').line='小满，照相馆还给人往背面印字不？给叔看看胶卷。'
 v.clips[1].beats[5].line='别贴死了，我还要在背面写字呢。'
 find(v,'roll').line='我能拿小楷笔写。可车开走了，胶卷只剩最后一格。底片有了就能多洗。'
 find(v,'home').line='第二天，妈拿四个纸角把照片别了进去。她一抠，我就看见了背面。'
 find(v,'public').line='小燕借了我的笔，在相片底下另衬了一条白纸。'
 find(v,'shut').line='妈要了两只纸角，把交接单先夹进了新相册。'
 v.scenes.splice(v.scenes.indexOf(find(v,'last')),0,
   {id:'counter',title:'相册',art:8,who:'小燕',line:'我拿铅笔来的。要留的字现在说，省得进了玻璃柜再拆。',clip:-1,edges:[
      {id:'signed',label:'拿出写好名字的信封',when:'sign',to:'onpaper',act:'go'},
      {id:'blank',label:'递过试灯班的班牌',when:'!sign',to:'noname',act:'go'}
   ]},
   {id:'onpaper',title:'端端正正',art:17,who:'林小满',line:'我妈要是掌镜，就在展柜那份下头写上她。她点过头的。',clip:-1,edges:[{id:'next',label:'把铅笔递回去',act:'go',to:'last',when:'always'}]},
   {id:'noname',title:'一行空白',art:16,who:'林小满',line:'交给展柜的，只写班名吧。她的名字我没问过。',clip:-1,edges:[{id:'next',label:'合上相册',act:'go',to:'last',when:'always'}]}
 )
 return v
}
const book=rewrite(),m=H.compile(book),A=require('node:assert/strict')
A.equal(m.report.routes,108)
let proof=[]
function visit(path,marked=false){
 const p=m.seek(path)
 if(p.at==='onpaper'||p.at==='noname'){
   A.equal(H.L.has(p.s,'sign'),p.at==='onpaper')
   A.ok(!marked);marked=true
 }
 if(p.s.end){
   A.ok(marked)
   const item=H.L.item(p.s)
   A.ok(!item.public||!item.faces.includes('G'))
   A.equal(!!item.credit,p.s.end==='duo'&&H.L.has(p.s,'sign'))
   proof.push({path,acts:p.acts,item,route:H.L.file(p.acts,3)})
 }
 for(const e of p.out)visit(path.concat(e.id),marked)
}
visit([])
A.deepEqual(proof.map(p=>p.acts.join()).sort(),H.L.enumerate(3).all.map(p=>p.join()).sort())
let routes=['slip,sign,invite,duo','slip,hands,invite,duo','slip,sign,invite,home','slip,hands,invite,mitts','slip,hands,invite,pack']
let checks=routes.map(s=>proof.find(p=>p.acts.join()===s))
if(typeof require!=='undefined'&&require.main===module){
 console.log(m.report)
 if(process.argv[2]){
   let dir=process.argv[2]
   fs.mkdirSync(dir,{recursive:true})
   const write=(name,obj)=>fs.writeFileSync(path.join(dir,name),JSON.stringify(obj,null,2))
   write('Cut2.json',book)
   checks.forEach((p,i)=>{write('Route'+(i+1)+'.json',p.route);write('Mark'+(i+1)+'.json',m.save(m.seek(p.path.slice(0,-1))))})
   write('Audit.json',{...m.report,proof})
 }
}
module.exports={book,proof,checks,m}
